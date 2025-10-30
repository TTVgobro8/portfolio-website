import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const username = data?.username;
    const password = data?.password;

    // Hardcode credentials temporarily for testing
    const ADMIN_USER = "archivethomas";
    const ADMIN_PASS = "Thom@$81511";
    const ADMIN_SECRET = "portfolio_secret_key_2025";

    if (!ADMIN_USER || !ADMIN_PASS || !ADMIN_SECRET) {
      console.log('ADMIN vars missing', { ADMIN_USER: !!ADMIN_USER, ADMIN_PASS: !!ADMIN_PASS, ADMIN_SECRET: !!ADMIN_SECRET });
      return NextResponse.json({ error: 'Server not configured' }, { status: 500 });
    }

    // Debug: log lengths to avoid printing secrets
    try {
      console.log('Login attempt - debug info', { 
        incomingUsername: username,
        incomingPassword: password,
        envUsername: ADMIN_USER,
        envPassword: ADMIN_PASS
      });
      console.log('Env lengths', { ADMIN_USER_LEN: String(ADMIN_USER).length, ADMIN_PASS_LEN: String(ADMIN_PASS).length });
    } catch (e) {
      // ignore
    }

    // Ensure exact string comparison
    const usernameMatch = String(username).trim() === String(ADMIN_USER).trim();
    const passwordMatch = String(password).trim() === String(ADMIN_PASS).trim();
    
    if (!usernameMatch || !passwordMatch) {
      console.log('Credential mismatch', { 
        usernameMatch,
        passwordMatch,
        expectedUsername: ADMIN_USER,
        receivedUsername: username,
      });
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // Create response and set cookie
    const res = NextResponse.json({ ok: true });
    res.cookies.set('admin-token', ADMIN_SECRET, {
      httpOnly: true,
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
      secure: false, // Temporarily disable secure for testing
      sameSite: 'lax',
    });
    
    console.log('Login success - setting cookie:', {
      cookieValue: ADMIN_SECRET,
      cookieSet: true
    });
    return res;
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Bad request' }, { status: 400 });
  }
}
