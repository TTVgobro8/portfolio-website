import nodemailer from 'nodemailer';
import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const { email, item, budget } = data;

    if (!email || !item || !budget) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    // Read SMTP config from environment variables. Set these in .env.local
    const host = process.env.SMTP_HOST;
    const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const secure = process.env.SMTP_SECURE === 'true';

    const subject = `Commission Request from ${email}`;
    const text = `Email: ${email}\nWhat you want to buy: ${item}\nWhat is your budget: ${budget}`;

    // If SMTP is configured, try to send email via Nodemailer
    if (host && user && pass) {
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: {
          user,
          pass,
        },
      });

      await transporter.sendMail({
        from: user,
        to: 'thomaslauber12@gmail.com',
        replyTo: email,
        subject,
        text,
      });

      return NextResponse.json({ ok: true, via: 'smtp' });
    }

    // Fallback: save request to a local file (dev mode). This ensures submissions
    // are captured even without SMTP credentials. You can later configure SMTP or
    // switch to an API provider.
    const dataDir = path.join(process.cwd(), 'data');
    const filePath = path.join(dataDir, 'requests.json');

    try {
      await fs.mkdir(dataDir, { recursive: true });
    } catch (e) {
      // ignore
    }

    let arr: any[] = [];
    try {
      const existing = await fs.readFile(filePath, 'utf8');
      arr = JSON.parse(existing);
      if (!Array.isArray(arr)) arr = [];
    } catch (e) {
      // file might not exist yet
      arr = [];
    }

    arr.push({ email, item, budget, receivedAt: new Date().toISOString() });
    await fs.writeFile(filePath, JSON.stringify(arr, null, 2), 'utf8');

    console.log('Saved contact request to', filePath);
    return NextResponse.json({ ok: true, via: 'file', path: filePath });
  } catch (err: any) {
    console.error('Error handling contact request:', err);
    return NextResponse.json({ error: err?.message ?? 'Unknown error' }, { status: 500 });
  }
}
