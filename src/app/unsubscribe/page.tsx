'use client';

import React, { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

function UnsubscribeContent() {
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get('email') || '';
  const [email, setEmail] = useState(initialEmail);
  const [status, setStatus] = useState<'idle' | 'loading' | 'unsubscribed' | 'resubscribed'>('idle');
  const [message, setMessage] = useState('');

  const handleUnsubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus('loading');
    try {
      const res = await fetch('/api/unsubscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus('unsubscribed');
        setMessage(data.message || 'You have been successfully unsubscribed.');
      } else {
        alert(data.error || 'Failed to unsubscribe. Please try again.');
        setStatus('idle');
      }
    } catch {
      alert('An error occurred. Please try again.');
      setStatus('idle');
    }
  };

  const handleResubscribe = async () => {
    if (!email) return;

    setStatus('loading');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus('resubscribed');
        setMessage('Welcome back! You have been re-subscribed.');
      } else {
        alert(data.error || 'Failed to re-subscribe.');
        setStatus('idle');
      }
    } catch {
      alert('An error occurred. Please try again.');
      setStatus('idle');
    }
  };

  return (
    <div style={{ maxWidth: '600px', width: '100%', margin: 'auto' }}>
      <div className="brutal-card">
        <div
          style={{
            display: 'inline-block',
            background: 'var(--border-color)',
            color: '#FFFFFF',
            padding: '0.25rem 0.75rem',
            fontWeight: 700,
            fontSize: '0.875rem',
            marginBottom: '1.5rem',
            textTransform: 'uppercase',
          }}
        >
          SUBSCRIPTION PREFERENCES
        </div>

        <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>
          {status === 'unsubscribed'
            ? 'YOU ARE UNSUBSCRIBED'
            : status === 'resubscribed'
            ? 'YOU ARE SUBSCRIBED!'
            : 'UNSUBSCRIBE FROM TRANSMISSIONS'}
        </h2>

        <p style={{ marginBottom: '2rem', background: 'transparent' }}>
          {status === 'unsubscribed' || status === 'resubscribed'
            ? message
            : 'We only send high-signal AI insights for builders. If you still want to leave, enter your email below.'}
        </p>

        {status === 'unsubscribed' ? (
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="brutal-btn"
              onClick={handleResubscribe}
              style={{ flex: 1 }}
            >
              Changed your mind? Re-subscribe
            </button>
            <Link
              href="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                textDecoration: 'none',
                color: 'var(--text-primary)',
                fontWeight: 700,
                border: '3px solid var(--border-color)',
                padding: '1rem 1.5rem',
                background: '#FFFFFF',
                boxShadow: '4px 4px 0px var(--border-color)',
              }}
            >
              Back to Home &rarr;
            </Link>
          </div>
        ) : status === 'resubscribed' ? (
          <Link
            href="/"
            className="brutal-btn"
            style={{
              display: 'inline-block',
              textAlign: 'center',
              textDecoration: 'none',
              width: '100%',
              boxSizing: 'border-box',
            }}
          >
            Back to Home &rarr;
          </Link>
        ) : (
          <form onSubmit={handleUnsubscribe} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <input
              type="email"
              placeholder="ENTER YOUR EMAIL..."
              className="brutal-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={status === 'loading'}
            />
            <button
              type="submit"
              className="brutal-btn"
              disabled={status === 'loading'}
              style={{ background: '#FF5C5C', color: '#FFFFFF' }}
            >
              {status === 'loading' ? 'PROCESSING...' : 'CONFIRM UNSUBSCRIBE'}
            </button>
            <Link
              href="/"
              style={{
                textAlign: 'center',
                marginTop: '0.5rem',
                color: 'var(--text-primary)',
                fontWeight: 700,
                textTransform: 'uppercase',
                textDecoration: 'underline',
              }}
            >
              Nevermind, take me back
            </Link>
          </form>
        )}
      </div>
    </div>
  );
}

export default function UnsubscribePage() {
  return (
    <main className="container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', padding: '2rem 1.5rem' }}>
      <nav
        style={{
          padding: '1.5rem 0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '3px solid var(--border-color)',
          marginBottom: '3rem',
        }}
      >
        <Link href="/" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '-1px' }}>
            Tavyn<span style={{ color: 'var(--accent-color)' }}>Newsletter</span>
          </div>
        </Link>
      </nav>

      <Suspense fallback={<div className="brutal-card">Loading preferences...</div>}>
        <UnsubscribeContent />
      </Suspense>
    </main>
  );
}
