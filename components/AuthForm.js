'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function AuthForm({ mode = 'login' }) {
  const isSignup = mode === 'signup';
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);
  const [error, setError] = useState('');

  const onChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (isSignup && form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      const endpoint = isSignup ? '/api/auth/signup' : '/api/auth/login';
      const payload = isSignup
        ? { name: form.name, email: form.email, password: form.password }
        : { email: form.email, password: form.password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed.');

      router.push('/');
      router.refresh();
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDemo() {
    setError('');
    setDemoBusy(true);
    try {
      const res = await fetch('/api/auth/demo', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not start demo.');
      router.push('/');
      router.refresh();
    } catch (err) {
      setError(err.message || 'Could not start demo.');
    } finally {
      setDemoBusy(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-showcase">
        <div className="auth-badge">Personal Finance Suite</div>
        <h1>
          Take control of every rupee with{' '}
          <span className="text-gradient">SpendWise</span>
        </h1>
        <p className="auth-lead">
          Track income and expenses, spot spending patterns with interactive
          visual analytics, and stay on top of your monthly savings goals.
        </p>
        <div className="auth-highlights">
          <div className="auth-highlight-item">
            <span className="highlight-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
            </span>
            <div>
              <strong>Visual Analytics</strong>
              <span>Interactive category donuts, cashflow trends &amp; monthly comparisons</span>
            </div>
          </div>
          <div className="auth-highlight-item">
            <span className="highlight-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </span>
            <div>
              <strong>Private &amp; Scoped</strong>
              <span>Your transactions are securely isolated to your personal account</span>
            </div>
          </div>
          <div className="auth-highlight-item">
            <span className="highlight-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            </span>
            <div>
              <strong>Real-Time Balance</strong>
              <span>Instant income, expense &amp; savings rate calculations</span>
            </div>
          </div>
        </div>
      </div>

      <div className="panel auth-card">
        <div className="auth-card-header">
          <h2>{isSignup ? 'Create your account' : 'Welcome back'}</h2>
          <p>
            {isSignup
              ? 'Start tracking your personal finances in seconds.'
              : 'Sign in to access your SpendWise dashboard.'}
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {isSignup && (
            <label>
              <span>Full name</span>
              <input
                name="name"
                type="text"
                autoComplete="name"
                placeholder="e.g. Aarav Sharma"
                value={form.name}
                onChange={onChange}
                required
                minLength={2}
                maxLength={80}
              />
            </label>
          )}

          <label>
            <span>Email address</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={onChange}
              required
            />
          </label>

          <label>
            <span>Password</span>
            <div className="password-wrap">
              <input
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                placeholder={isSignup ? 'Minimum 6 characters' : 'Enter your password'}
                value={form.password}
                onChange={onChange}
                required
                minLength={6}
              />
              <button
                type="button"
                className="ghost-icon-btn"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </label>

          {isSignup && (
            <label>
              <span>Confirm password</span>
              <input
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                value={form.confirmPassword}
                onChange={onChange}
                required
                minLength={6}
              />
            </label>
          )}

          {error && (
            <div className="alert-error" role="alert">
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-full" disabled={busy || demoBusy}>
            {busy
              ? isSignup
                ? 'Creating account…'
                : 'Signing in…'
              : isSignup
              ? 'Create account'
              : 'Sign in'}
          </button>
        </form>

        {!isSignup && (
          <>
            <div className="auth-divider">
              <span>or</span>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-full"
              onClick={handleDemo}
              disabled={busy || demoBusy}
            >
              {demoBusy ? 'Loading demo workspace…' : 'Try Demo Account (with sample data)'}
            </button>
          </>
        )}

        <p className="auth-switch">
          {isSignup ? (
            <>
              Already have an account? <Link href="/login">Sign in</Link>
            </>
          ) : (
            <>
              New to SpendWise? <Link href="/signup">Create an account</Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
