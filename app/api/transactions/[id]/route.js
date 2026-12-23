import { NextResponse } from 'next/server';
import { validate, oneTransaction, updateTransaction, deleteTransaction } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

const valid = (id) => /^\d+$/.test(id) && Number(id) > 0 && Number(id) <= 2147483647;
const bad = () => NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
const missing = () => NextResponse.json({ error: 'Not found' }, { status: 404 });
const unauthorized = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
const failed = () => NextResponse.json({ error: 'Could not access local data.' }, { status: 500 });

export async function GET(request, { params }) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  const { id } = await params;
  if (!valid(id)) return bad();
  try {
    const t = await oneTransaction(id, user.id);
    return t ? NextResponse.json(t) : missing();
  } catch {
    return failed();
  }
}

export async function PUT(request, { params }) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  const { id } = await params;
  if (!valid(id)) return bad();
  let t;
  try {
    t = validate(await request.json());
  } catch {
    return NextResponse.json({ error: 'Please enter valid transaction details.' }, { status: 400 });
  }
  try {
    return (await updateTransaction(id, t, user.id)) ? NextResponse.json({ ok: true }) : missing();
  } catch {
    return failed();
  }
}

export async function DELETE(request, { params }) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  const { id } = await params;
  if (!valid(id)) return bad();
  try {
    return (await deleteTransaction(id, user.id)) ? NextResponse.json({ ok: true }) : missing();
  } catch {
    return failed();
  }
}
