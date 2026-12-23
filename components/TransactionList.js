'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

function money(n) {
  return (
    '₹' +
    Number(n || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

export default function TransactionList({ items }) {
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [category, setCategory] = useState('all');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(null);
  const router = useRouter();

  const categories = Array.from(new Set(items.map((t) => t.category))).sort();

  const filtered = items.filter(
    (t) =>
      (type === 'all' || t.type === type) &&
      (category === 'all' || t.category === category) &&
      `${t.title} ${t.category}`.toLowerCase().includes(search.toLowerCase())
  );

  async function remove(id) {
    if (!confirm('Delete this transaction?')) return;
    setBusy(id);
    setError('');
    try {
      const r = await fetch('/api/transactions/' + id, { method: 'DELETE' });
      if (!r.ok) throw new Error('Could not delete transaction');
      router.refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <div className="filters-bar">
        <input
          placeholder="Search by title or category…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="all">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {error && <div className="alert-error" style={{ marginBottom: 14 }}>{error}</div>}

      <div className="panel tablewrap">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Type</th>
              <th>Date</th>
              <th>Amount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => (
              <tr key={t.id}>
                <td>
                  <strong>{t.title}</strong>
                </td>
                <td>
                  <span className="badge">{t.category}</span>
                </td>
                <td>
                  <span
                    className={`badge ${
                      t.type === 'income' ? 'badge-income' : 'badge-expense'
                    }`}
                  >
                    {t.type === 'income' ? 'Income' : 'Expense'}
                  </span>
                </td>
                <td>{t.date}</td>
                <td className={`tabular ${t.type}`}>
                  <strong>
                    {t.type === 'income' ? '+' : '−'}
                    {money(t.amount)}
                  </strong>
                </td>
                <td>
                  <div className="action-links">
                    <Link className="action-edit" href={'/transactions/' + t.id}>
                      Edit
                    </Link>
                    <button
                      type="button"
                      className="delete-btn"
                      disabled={busy === t.id}
                      onClick={() => remove(t.id)}
                    >
                      {busy === t.id ? 'Deleting…' : 'Delete'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!filtered.length && (
          <div className="empty-state">
            <p>No matching transactions found.</p>
            <Link className="btn" href="/add">
              + Add transaction
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
