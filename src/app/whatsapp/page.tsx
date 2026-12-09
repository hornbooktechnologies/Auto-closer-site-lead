import Link from 'next/link';
import { requireOwner } from '@/lib/session';
import { ChevronRight } from 'lucide-react';
import { AgencySettingsCard } from '@/components/AgencySettingsCard';
import { AppShell } from '@/components/AppShell';
import { WhatsAppConnectCard } from '@/components/WhatsAppConnectCard';
import { fetchDashboardSummary } from '@/lib/server-api';

export const dynamic = 'force-dynamic';

export default async function WhatsAppPage() {
  await requireOwner();
  const { connected } = await fetchDashboardSummary();

  return (
    <AppShell connected={connected}>
      <main className="mx-auto max-w-7xl space-y-6 px-6 py-8">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-zinc-500">
            <Link href="/" className="hover:text-zinc-800 dark:hover:text-zinc-300">
              Overview
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-zinc-700 dark:text-zinc-300">WhatsApp</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            WhatsApp Outreach &amp; QR Pairing
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Connect your dedicated outreach SIM and monitor daily anti-ban send limits.
          </p>
        </div>

        <WhatsAppConnectCard />
        <AgencySettingsCard />
      </main>
    </AppShell>
  );
}
