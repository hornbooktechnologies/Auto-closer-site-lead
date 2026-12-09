import { Sidebar } from './Sidebar';
import { requireMember } from '@/lib/session';

export async function AppShell({
  connected,
  children,
}: {
  connected: boolean;
  children: React.ReactNode;
}) {
  const member = await requireMember();
  return (
    <div className="min-h-screen lg:flex">
      <Sidebar connected={connected} member={member} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
