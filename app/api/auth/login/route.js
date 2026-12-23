import { NextResponse } from 'next/server';
import { authenticateUser, setSessionCookie } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const { email, password } = await request.json();
    const user = await authenticateUser(email, password);
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }
    await setSessionCookie(user);
    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ error: 'Login failed.' }, { status: 400 });
  }
}
