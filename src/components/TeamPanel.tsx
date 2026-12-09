'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { workspaceFetch } from '@/lib/client-api';

type Role = 'member' | 'owner';
interface TeamEntry { id: string; email: string; role: Role }
interface Team {
  members: (TeamEntry & { name: string; isSuperAdmin: boolean })[];
  invitations: (TeamEntry & { expiresAt: string })[];
}

const panel = 'glass-card space-y-4 rounded-xl border border-zinc-200 p-5 dark:border-zinc-800';
const field = 'rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900';
const action = 'rounded-lg px-3 py-2 text-sm font-medium text-brand-700 hover:bg-brand-50 disabled:opacity-50 dark:text-brand-300 dark:hover:bg-zinc-800';

export function TeamPanel({ team, ownerId, isSuperAdmin }: { team: Team; ownerId: string; isSuperAdmin: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [link, setLink] = useState('');
  const soleOwner = team.members.filter(person => person.role === 'owner').length === 1;
  async function change(path: string, method: string, body?: Record<string, string>) {
    setBusy(true); setError(''); setNotice(''); setLink('');
    try {
      const response = await workspaceFetch('/api/team/' + path, {
        method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body),
      });
      if (!response.ok) throw new Error((await response.json()).error || 'Team update failed.');
      if (response.status === 201 && path === 'invitations') {
        const invitation = await response.json();
        setLink(invitation.link);
        setNotice(invitation.emailed ? 'Invitation emailed.' : 'Share this private invitation link with the recipient.');
      } else if (response.status === 201) setNotice('Account created. The user can sign in now.');
      else setNotice('Team updated.');
      router.refresh();
      return true;
    } catch (err) { setError(err instanceof Error ? err.message : 'Please try again.'); return false; }
    finally { setBusy(false); }
  }
  function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    void change('invitations', 'POST', { email: String(values.get('email')), role: String(values.get('role')) });
  }
  async function createUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    if (await change('members', 'POST', {
      name: String(values.get('name')), email: String(values.get('email')),
      role: String(values.get('role')), password: String(values.get('password')),
    })) form.reset();
  }
  return <div className="space-y-5">
    {isSuperAdmin && <section className={panel}>
      <h2 className="font-semibold">Create user account</h2>
      <form onSubmit={createUser} className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">Full name<input name="name" className={field} required maxLength={160}/></label>
        <label className="grid gap-1 text-sm">Login email<input name="email" type="email" className={field} required maxLength={254}/></label>
        <label className="grid gap-1 text-sm">Password (at least 12 characters)<input name="password" type="password" autoComplete="new-password" className={field} required minLength={12} maxLength={128}/></label>
        <label className="grid gap-1 text-sm">Account role<select name="role" className={field}>
          <option value="member">Member</option><option value="owner">Owner</option>
        </select></label>
        <button disabled={busy} className="justify-self-start rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white">Create account</button>
      </form>
    </section>}
    {notice && <p role="status" className="text-sm">{notice}</p>}
    {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
    <section className={panel}>
      <h2 className="font-semibold">Invite a teammate</h2>
      <form onSubmit={invite} className="flex flex-wrap items-end gap-3">
        <label className="grid grow gap-1 text-sm">Email address<input name="email" type="email" required className={field}/></label>
        <label className="grid gap-1 text-sm">Role<select name="role" className={field}>
          <option value="member">Member</option><option value="owner">Owner</option>
        </select></label>
        <button disabled={busy} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white">Invite</button>
      </form>
      {link && <label className="grid gap-1 text-sm">Private invitation link<input className={field} readOnly value={link} onFocus={event => event.target.select()}/></label>}
    </section>
    <section className={panel}><h2 className="font-semibold">Members</h2>
      <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">{team.members.map(person => {
        const protectedOwner = person.isSuperAdmin || (soleOwner && person.role === 'owner');
        return <li key={person.id} className="flex flex-wrap items-center gap-3 py-3">
          <div className="min-w-48 grow"><p className="font-medium">{person.name}{person.id === ownerId && ' (you)'}</p><p className="text-sm text-zinc-500">{person.email}</p></div>
          {person.isSuperAdmin ? <span className="px-3 py-2 text-sm font-medium">Super admin</span> : <select aria-label={'Role for ' + person.email} className={field} value={person.role} disabled={busy || protectedOwner}
            onChange={event => void change('members/' + person.id, 'PATCH', { role: event.target.value })}>
            <option value="member">Member</option><option value="owner">Owner</option>
          </select>}
          <button disabled={busy || protectedOwner} className={action} onClick={() => {
            if (window.confirm('Remove workspace access for ' + person.email + '?')) void change('members/' + person.id, 'DELETE');
          }}>Remove</button>
        </li>;
      })}</ul>
    </section>
    <section className={panel}><h2 className="font-semibold">Pending invitations</h2>
      {team.invitations.length === 0 && <p className="text-sm text-zinc-500">No pending invitations.</p>}
      <ul>{team.invitations.map(invite => <li key={invite.id} className="flex flex-wrap items-center gap-2 py-2">
        <div className="grow"><p className="text-sm font-medium">{invite.email}</p><p className="text-xs text-zinc-500">{invite.role} · Expires {new Date(invite.expiresAt).toISOString().slice(0, 10)}</p></div>
        <button className={action} disabled={busy} onClick={() => void change('invitations', 'POST', { email: invite.email, role: invite.role })}>Reissue</button>
        <button className={action} disabled={busy} onClick={() => void change('invitations/' + invite.id, 'DELETE')}>Revoke</button>
      </li>)}</ul>
    </section>
  </div>;
}
