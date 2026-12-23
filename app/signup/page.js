import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import AuthForm from '@/components/AuthForm';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Create Account | SpendWise',
};

export default async function SignupPage() {
  const user = await getSessionUser();
  if (user) redirect('/');
  return <AuthForm mode="signup" />;
}
