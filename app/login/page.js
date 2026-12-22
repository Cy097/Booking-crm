'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      router.replace('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth">
      <section className="card auth-card" aria-labelledby="signin-title">
        <div className="auth-head">
          <span className="auth-logo" aria-hidden="true"><i className="fa-solid fa-calendar-check"></i></span>
          <h1 id="signin-title">Sign in</h1>
          <p>Access your Booking Hub ledger</p>
        </div>

        {error && (
          <p className="auth-error" role="alert">
            <i className="fa-solid fa-circle-exclamation" aria-hidden="true"></i> {error}
          </p>
        )}

        <form className="stack" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn p cta" disabled={loading}>
            <span>{loading ? 'Signing in…' : 'Sign in'}</span>
            <i className={`fa-solid ${loading ? 'fa-circle-notch fa-spin' : 'fa-arrow-right'}`} aria-hidden="true"></i>
          </button>
        </form>

        <p className="auth-foot">
          Don&apos;t have an account? <Link href="/signup">Create an account</Link>
        </p>
      </section>
    </main>
  );
}
