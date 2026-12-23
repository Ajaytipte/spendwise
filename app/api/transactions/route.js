import { NextResponse } from 'next/server';
import { allTransactions, createTransaction, validate } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    return NextResponse.json(await allTransactions(user.id));
  } catch {
    return NextResponse.json({ error: 'Could not read local data.' }, { status: 500 });
  }
}

export async function POST(request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  let t;
  try {
    t = validate(await request.json());
  } catch {
    return NextResponse.json({ error: 'Please enter valid transaction details.' }, { status: 400 });
  }
  try {
    const id = await createTransaction(t, user.id);
    return NextResponse.json({ id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Could not save local data. Check folder permissions.' }, { status: 500 });
  }
}
