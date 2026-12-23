import Link from 'next/link';
import { redirect } from 'next/navigation';
import { allTransactions } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import TransactionList from '@/components/TransactionList';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Transactions | SpendWise',
};

export default async function Transactions() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const items = await allTransactions(user.id);
  return (
    <>
      <div className="heading">
        <div>
          <h1>Transactions</h1>
          <p>Search, filter, and manage all your income and expenses.</p>
        </div>
        <Link className="btn" href="/add">
          + Add transaction
        </Link>
      </div>
      <TransactionList items={items} />
    </>
  );
}
