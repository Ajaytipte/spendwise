import Link from 'next/link';
import { redirect } from 'next/navigation';
import { allTransactions } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const CAT_COLORS = ['#3b5bdb', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899'];

function money(n) {
  return (
    '₹' +
    Number(n || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

export default async function Dashboard() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const items = await allTransactions(user.id);
  const income = items
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + t.amount, 0);
  const expense = items
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;
  const savingsRate = income > 0 ? ((balance / income) * 100).toFixed(1) : '0.0';

  const catTotals = {};
  for (const t of items) {
    if (t.type === 'expense') {
      catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
    }
  }
  const topCategories = Object.entries(catTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const firstName = user.name.split(/\s+/)[0] || user.name;

  return (
    <>
      <div className="heading">
        <div>
          <h1>Welcome back, {firstName}</h1>
          <p>Here is your personal finance overview and recent activity.</p>
        </div>
        <div className="heading-actions">
          <Link className="btn btn-secondary" href="/analytics">
            View Analytics
          </Link>
          <Link className="btn" href="/add">
            + Add transaction
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Income</span>
            <span className="kpi-icon income-bg" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>
            </span>
          </div>
          <p className="kpi-value income">{money(income)}</p>
          <span className="kpi-meta">
            {items.filter((t) => t.type === 'income').length} income entries
          </span>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Expenses</span>
            <span className="kpi-icon expense-bg" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg>
            </span>
          </div>
          <p className="kpi-value expense">{money(expense)}</p>
          <span className="kpi-meta">
            {items.filter((t) => t.type === 'expense').length} expense entries
          </span>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Net Balance</span>
            <span className="kpi-icon primary-bg" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/></svg>
            </span>
          </div>
          <p className={`kpi-value ${balance < 0 ? 'expense' : ''}`}>
            {money(balance)}
          </p>
          <span className="kpi-meta">Available net cashflow</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Savings Rate</span>
            <span className="kpi-icon primary-bg" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
            </span>
          </div>
          <p className="kpi-value">{savingsRate}%</p>
          <span className="kpi-meta">Of total income saved</span>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>Recent Transactions</h2>
              <p className="panel-subtitle">Latest 5 entries in your ledger</p>
            </div>
            <Link href="/transactions">View all →</Link>
          </div>

          {items.length ? (
            <div className="recent-list">
              {items.slice(0, 5).map((t) => (
                <div className="recent-item" key={t.id}>
                  <div className="recent-info">
                    <span className="recent-title">{t.title}</span>
                    <div className="recent-sub">
                      <span className="badge">{t.category}</span>
                      <span>{t.date}</span>
                    </div>
                  </div>
                  <strong className={`tabular ${t.type}`}>
                    {t.type === 'income' ? '+' : '−'}
                    {money(t.amount)}
                  </strong>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>No transactions yet. Add your first income or expense.</p>
              <Link className="btn" href="/add">
                + Add transaction
              </Link>
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>Top Spending Categories</h2>
              <p className="panel-subtitle">Where your money goes</p>
            </div>
            <Link href="/analytics">Visual charts →</Link>
          </div>

          {topCategories.length ? (
            <div>
              {topCategories.map(([cat, amount], idx) => {
                const pct = expense ? ((amount / expense) * 100).toFixed(1) : 0;
                return (
                  <div className="mini-bar-row" key={cat}>
                    <div className="mini-bar-head">
                      <span>{cat}</span>
                      <span className="tabular">
                        {money(amount)} ({pct}%)
                      </span>
                    </div>
                    <div className="track">
                      <div
                        className="track-fill"
                        style={{
                          width: `${pct}%`,
                          background: CAT_COLORS[idx % CAT_COLORS.length],
                        }}
                      />
                    </div>
                  </div>
                );
              })}
              <Link className="panel-footer-link" href="/analytics">
                Open interactive charts →
              </Link>
            </div>
          ) : (
            <div className="empty-state">
              <p>Record an expense to see your category breakdown.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
