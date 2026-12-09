import { AppShell } from '@/components/AppShell';
import { TeamPanel } from '@/components/TeamPanel';
import { backendFetch, requireOwner } from '@/lib/session';

export default async function TeamPage() {
  const owner = await requireOwner();
  const response = await backendFetch('/api/team');
  if (!response.ok) throw new Error('Unable to load the team.');
  return <AppShell connected>
    <main className="mx-auto max-w-4xl space-y-6 px-6 py-8">
      <h1 className="text-2xl font-bold">Team</h1>
      <TeamPanel team={await response.json()} ownerId={owner.id} isSuperAdmin={owner.isSuperAdmin}/>
    </main>
  </AppShell>;
}
