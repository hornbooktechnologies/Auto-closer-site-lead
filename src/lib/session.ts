import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export interface Member {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'member';
  isSuperAdmin: boolean;
  workspaceName: string;
}

export async function backendFetch(path: string) {
  const jar = await cookies();
  const cookie = jar.getAll().filter(({ name }) => /^(?:__Secure-)?autocloser\./.test(name))
    .map(({ name, value }) => name + '=' + value).join('; ');
  const backend = process.env.BACKEND_API_URL || 'http://127.0.0.1:4000';
  return fetch(backend + path, { cache: 'no-store', headers: { cookie }, redirect: 'error' });
}

export const requireMember = cache(async (): Promise<Member> => {
  const jar = await cookies();
  if (!jar.has('autocloser.session_token') && !jar.has('__Secure-autocloser.session_token')) redirect('/login');
  const response = await backendFetch('/api/me').catch(() => null);
  if (!response) redirect('/workspace-unavailable');
  if (response.status === 401) redirect('/login');
  if (!response.ok) redirect('/workspace-unavailable');
  return response.json();
});

export async function requireOwner() {
  const member = await requireMember();
  if (member.role !== 'owner') redirect('/');
  return member;
}
