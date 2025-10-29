import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const username = data?.username;
    const password = data?.password;

    const ADMIN_USER = process.env.ADMIN_USER;
    const ADMIN_PASS = process.env.ADMIN_PASS;
    const ADMIN_SECRET = process.env.ADMIN_SECRET;

    if (!ADMIN_USER || !ADMIN_PASS || !ADMIN_SECRET) {
      console.log('ADMIN vars missing', { ADMIN_USER: !!ADMIN_USER, ADMIN_PASS: !!ADMIN_PASS, ADMIN_SECRET: !!ADMIN_SECRET });
      return NextResponse.json({ error: 'Server not configured' }, { status: 500 });
    }

    // Debug: log lengths to avoid printing secrets
    try {
      console.log('Login attempt - incoming lengths', { usernameLen: String(username || '').length, passwordLen: String(password || '').length });
      console.log('Env lengths', { ADMIN_USER_LEN: String(ADMIN_USER).length, ADMIN_PASS_LEN: String(ADMIN_PASS).length });
    } catch (e) {
      // ignore
    }

    if (username !== ADMIN_USER || password !== ADMIN_PASS) {
      console.log('Credential mismatch', { username, passwordProvided: !!password });
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const res = NextResponse.json({ ok: true });
    // set cookie for 7 days
    res.cookies.set('admin-token', ADMIN_SECRET, {
      httpOnly: true,
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    });
    return res;
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Bad request' }, { status: 400 });
  }
}
