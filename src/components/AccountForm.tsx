'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

type Mode = 'login' | 'invite' | 'forgot' | 'reset';
const titles = { login: 'Sign in', invite: 'Accept your invitation', forgot: 'Forgot password', reset: 'Choose a new password' };
const inputClass = 'mt-1 w-full rounded-lg border border-zinc-300 bg-white p-2.5 dark:border-zinc-700 dark:bg-zinc-900';

async function post(path: string, body: Record<string, string>) {
  const response = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || data.error || 'Unable to complete the request.');
  return data;
}

export function AccountForm({ mode }: { mode: Mode }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get('password') || '');
    let email = String(form.get('email') || '').trim();
    const token = window.location.hash.slice(1);
    setBusy(true); setError(''); setMessage('');
    try {
      if (mode === 'forgot') {
        await post('/api/auth/request-password-reset', { email });
        setMessage('If your account exists, check your email for a reset link.');
      } else if (mode === 'reset') {
        await post('/api/auth/reset-password', { token, newPassword: password });
        window.location.replace('/login?reset=1');
      } else {
        if (mode === 'invite') {
          const account = await post('/api/invitations/accept', { token, name: String(form.get('name') || ''), password });
          email = account.email;
          window.history.replaceState(null, '', '/login');
        }
        await post('/api/auth/sign-in/email', { email, password });
        window.location.replace('/');
      }
    } catch (err) { setError(err instanceof Error ? err.message : 'Please try again.'); }
    finally { setBusy(false); }
  }
  return <main className="grid min-h-screen place-items-center px-5">
    <section className="glass-card w-full max-w-md space-y-6 rounded-2xl border border-zinc-200 p-8 shadow-sm dark:border-zinc-800">
      <p className="font-bold text-brand-600">AutoCloser</p>
      <h1 className="text-2xl font-semibold">{titles[mode]}</h1>
      <form className="space-y-4 text-sm" onSubmit={submit}>
        {mode === 'invite' && <label className="block">Full name<input className={inputClass} name="name" autoComplete="name" required maxLength={160}/></label>}
        {(mode === 'login' || mode === 'forgot') && <label className="block">Email address<input className={inputClass} name="email" type="email" autoComplete="email" required/></label>}
        {mode !== 'forgot' && <label className="block">{mode === 'login' ? 'Password' : 'New password (at least 12 characters)'}
          <input className={inputClass} name="password" type="password" required minLength={mode === 'login' ? 1 : 12} maxLength={128} autoComplete={mode === 'login' ? 'current-password' : 'new-password'}/>
        </label>}
        {error && <p role="alert" className="text-rose-600">{error}</p>}
        {message && <p role="status">{message}</p>}
        <button disabled={busy} className="w-full rounded-lg bg-brand-600 px-4 py-2.5 font-semibold text-white disabled:opacity-60">
          {busy ? 'Please wait…' : mode === 'forgot' ? 'Send reset link' : titles[mode]}
        </button>
      </form>
      <Link className="text-sm text-brand-600 underline" href={mode === 'login' ? '/forgot-password' : '/login'}>
        {mode === 'login' ? 'Forgot password?' : 'Back to sign in'}
      </Link>
    </section>
  </main>;
}
