import { notFound, redirect } from 'next/navigation';
import { oneTransaction } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import TransactionForm from '@/components/TransactionForm';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Edit Transaction | SpendWise',
};

export default async function Edit({ params }) {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const { id } = await params;
  if (!/^\d+$/.test(id) || Number(id) < 1 || Number(id) > 2147483647) {
    notFound();
  }
  const item = await oneTransaction(id, user.id);
  if (!item) notFound();

  return (
    <>
      <div className="heading">
        <div>
          <h1>Edit Transaction</h1>
          <p>Update details for &ldquo;{item.title}&rdquo;.</p>
        </div>
      </div>
      <TransactionForm initial={item} />
    </>
  );
}
