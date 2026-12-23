'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

function getInitials(name) {
  return String(name || 'U')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export default function Nav({ user }) {
  const path = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function handleLogout() {
    setSigningOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  if (!user) {
    return (
      <nav className="nav-links" aria-label="Authentication">
        <Link href="/login" className={path === '/login' ? 'active' : ''}>
          Sign in
        </Link>
        <Link href="/signup" className="nav-cta">
          Get started
        </Link>
      </nav>
    );
  }

  const links = [
    ['/', 'Dashboard'],
    ['/transactions', 'Transactions'],
    ['/analytics', 'Analytics'],
  ];

  return (
    <div className="nav-right">
      <nav className="nav-links" aria-label="Primary">
        {links.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            className={
              href === '/'
                ? path === '/'
                  ? 'active'
                  : ''
                : path.startsWith(href)
                ? 'active'
                : ''
            }
          >
            {label}
          </Link>
        ))}
        <Link href="/add" className={`nav-cta ${path === '/add' ? 'active-cta' : ''}`}>
          + Add
        </Link>
      </nav>

      <div className="user-menu">
        <div className="user-pill" title={user.email}>
          <span className="user-avatar">{getInitials(user.name)}</span>
          <span className="user-name">{user.name}</span>
        </div>
        <button
          type="button"
          className="btn-logout"
          onClick={handleLogout}
          disabled={signingOut}
        >
          {signingOut ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
    </div>
  );
}
