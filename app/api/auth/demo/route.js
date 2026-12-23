import { NextResponse } from 'next/server';
import { ensureDemoUser, setSessionCookie } from '@/lib/auth';
import { seedDemoTransactions } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    const user = await ensureDemoUser();
    await seedDemoTransactions(user.id);
    await setSessionCookie(user);
    return NextResponse.json({ user });
  } catch {
    return NextResponse.json(
      { error: 'Could not start demo session.' },
      { status: 500 }
    );
  }
}
