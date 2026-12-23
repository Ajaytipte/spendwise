import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import TransactionForm from '@/components/TransactionForm';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Add Transaction | SpendWise',
};

export default async function Add() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  return (
    <>
      <div className="heading">
        <div>
          <h1>Add Transaction</h1>
          <p>Record a new income or expense entry in your ledger.</p>
        </div>
      </div>
      <TransactionForm />
    </>
  );
}
