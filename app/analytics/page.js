import Link from 'next/link';
import { redirect } from 'next/navigation';
import { allTransactions } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import {
  CategoryDonutChart,
  MonthlyBarChart,
  CashflowTrendChart,
} from '@/components/AnalyticsCharts';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Analytics | SpendWise',
};

function money(n) {
  return (
    '₹' +
    Number(n || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

export default async function AnalyticsPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const items = await allTransactions(user.id);
  const expenses = items.filter((t) => t.type === 'expense');
  const totalIncome = items
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + t.amount, 0);
  const totalExpense = expenses.reduce((s, t) => s + t.amount, 0);
  const netBalance = totalIncome - totalExpense;
  const savingsRate =
    totalIncome > 0 ? ((netBalance / totalIncome) * 100).toFixed(1) : '0.0';

  const catMap = {};
  for (const t of expenses) {
    catMap[t.category] = (catMap[t.category] || 0) + t.amount;
  }
  const sortedCategories = Object.entries(catMap).sort((a, b) => b[1] - a[1]);

  const monthMap = {};
  for (const t of items) {
    const m = t.date.slice(0, 7);
    monthMap[m] ??= { month: m, income: 0, expense: 0 };
    monthMap[m][t.type] += t.amount;
  }
  const chronologicalMonths = Object.values(monthMap).sort((a, b) =>
    a.month.localeCompare(b.month)
  );
  const descendingMonths = [...chronologicalMonths].reverse();

  return (
    <>
      <div className="heading">
        <div>
          <h1>Visual Analytics</h1>
          <p>Interactive breakdown of your spending, cashflow, and monthly trends.</p>
        </div>
        <div className="heading-actions">
          <Link className="btn" href="/add">
            + Add transaction
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Income</span>
          </div>
          <p className="kpi-value income">{money(totalIncome)}</p>
          <span className="kpi-meta">All recorded inflows</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Expenses</span>
          </div>
          <p className="kpi-value expense">{money(totalExpense)}</p>
          <span className="kpi-meta">Across {sortedCategories.length} categories</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Net Savings</span>
          </div>
          <p className={`kpi-value ${netBalance >= 0 ? 'income' : 'expense'}`}>
            {money(netBalance)}
          </p>
          <span className="kpi-meta">Income minus expenses</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Savings Rate</span>
          </div>
          <p className="kpi-value">{savingsRate}%</p>
          <span className="kpi-meta">Share of income retained</span>
        </div>
      </div>

      <div className="analytics-grid">
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>Expense by Category</h2>
              <p className="panel-subtitle">Hover a slice or item to inspect</p>
            </div>
          </div>
          <CategoryDonutChart
            categories={sortedCategories}
            totalExpense={totalExpense}
          />
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>Monthly Income vs. Expense</h2>
              <p className="panel-subtitle">Side-by-side cashflow comparison</p>
            </div>
            <div className="chart-header-legend">
              <span className="chart-key">
                <span className="legend-dot" style={{ background: '#059669' }} />
                Income
              </span>
              <span className="chart-key">
                <span className="legend-dot" style={{ background: '#e11d48' }} />
                Expense
              </span>
            </div>
          </div>
          <MonthlyBarChart monthlyData={chronologicalMonths} />
        </div>
      </div>

      <div className="panel analytics-full">
        <div className="panel-header">
          <div>
            <h2>Net Cashflow Trend</h2>
            <p className="panel-subtitle">Monthly net surplus or deficit over time</p>
          </div>
        </div>
        <CashflowTrendChart monthlyData={chronologicalMonths} />
      </div>

      <div className="panel">
        <div className="panel-header">
          <div>
            <h2>Monthly Summary Ledger</h2>
            <p className="panel-subtitle">Detailed month-by-month breakdown</p>
          </div>
        </div>
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th>Income</th>
                <th>Expense</th>
                <th>Net Balance</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {descendingMonths.map((v) => {
                const net = v.income - v.expense;
                return (
                  <tr key={v.month}>
                    <td>
                      <strong>{v.month}</strong>
                    </td>
                    <td className="income tabular">{money(v.income)}</td>
                    <td className="expense tabular">{money(v.expense)}</td>
                    <td className={`tabular ${net >= 0 ? 'income' : 'expense'}`}>
                      <strong>{money(net)}</strong>
                    </td>
                    <td>
                      <span className={`badge ${net >= 0 ? 'badge-income' : 'badge-expense'}`}>
                        {net >= 0 ? 'Surplus' : 'Deficit'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!items.length && (
            <div className="empty-state">
              <p>No transactions recorded yet.</p>
              <Link className="btn" href="/add">
                + Add your first transaction
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
