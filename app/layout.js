import './globals.css';
import Link from 'next/link';
import { Plus_Jakarta_Sans } from 'next/font/google';
import Nav from '@/components/Nav';
import { getSessionUser } from '@/lib/auth';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

export const metadata = {
  title: 'SpendWise | Personal Finance & Expense Analytics',
  description: 'Track income, expenses, and visual spending analytics with SpendWise.',
};

export default async function RootLayout({ children }) {
  const user = await getSessionUser();

  return (
    <html lang="en" className={jakarta.className}>
      <body>
        <header className="site-header">
          <div className="nav-inner">
            <Link className="brand" href={user ? '/' : '/login'}>
              <span className="brand-mark" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
              </span>
              <span>SpendWise</span>
            </Link>
            <Nav user={user} />
          </div>
        </header>
        <main className="main-container">{children}</main>
        <footer className="site-footer">
          <div className="footer-inner">
            <span>SpendWise · Personal Finance &amp; Expense Analytics</span>
            <span>Secure local workspace</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
