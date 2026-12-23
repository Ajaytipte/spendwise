'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const categories = [
  'Food',
  'Travel',
  'Shopping',
  'Bills',
  'Education',
  'Health',
  'Salary',
  'Other',
];

export default function TransactionForm({ initial }) {
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState(
    initial || {
      title: '',
      type: 'expense',
      category: 'Food',
      amount: '',
      date: today,
    }
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch(
        '/api/transactions' + (initial ? '/' + initial.id : ''),
        {
          method: initial ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.push('/transactions');
      router.refresh();
    } catch (err) {
      setError(err.message || 'Request failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="panel form-card form-grid" onSubmit={submit}>
      <div>
        <span style={{ display: 'block', fontSize: 14, fontWeight: 600, marginBottom: 6 }}>
          Transaction type
        </span>
        <div className="segmented">
          <button
            type="button"
            className={form.type === 'expense' ? 'active-expense' : ''}
            onClick={() => setForm({ ...form, type: 'expense' })}
          >
            Expense
          </button>
          <button
            type="button"
            className={form.type === 'income' ? 'active-income' : ''}
            onClick={() => setForm({ ...form, type: 'income' })}
          >
            Income
          </button>
        </div>
      </div>

      <label>
        <span>Title</span>
        <input
          name="title"
          value={form.title}
          onChange={change}
          required
          maxLength={120}
          placeholder="e.g. Monthly Salary or Grocery Run"
        />
      </label>

      <label>
        <span>Category</span>
        <select name="category" value={form.category} onChange={change}>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span>Amount (₹)</span>
        <input
          name="amount"
          type="number"
          min="0.01"
          max="9999999999.99"
          step="0.01"
          value={form.amount}
          onChange={change}
          placeholder="0.00"
          required
        />
      </label>

      <label>
        <span>Date</span>
        <input
          name="date"
          type="date"
          value={form.date}
          onChange={change}
          required
        />
      </label>

      {error && <div className="alert-error">{error}</div>}

      <div className="form-actions">
        <button type="submit" className="btn" disabled={busy}>
          {busy
            ? 'Saving…'
            : initial
            ? 'Update transaction'
            : 'Save transaction'}
        </button>
        <Link href="/transactions" className="btn btn-secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}
