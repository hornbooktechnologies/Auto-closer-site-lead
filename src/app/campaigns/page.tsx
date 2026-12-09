import Link from 'next/link';
import { requireMember } from '@/lib/session';
import { ChevronRight, Plus } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { CampaignsDirectory } from '@/components/CampaignsDirectory';
import { fetchDashboardSummary } from '@/lib/server-api';

export const dynamic = 'force-dynamic';

export default async function CampaignsPage() {
  const [{ connected, data }, member] = await Promise.all([fetchDashboardSummary(), requireMember()]);

  return (
    <AppShell connected={connected}>
      <main className="mx-auto max-w-7xl space-y-8 px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-zinc-500">
              <Link href="/" className="hover:text-zinc-800 dark:hover:text-zinc-300">
                Overview
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="text-zinc-700 dark:text-zinc-300">Campaigns</span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Lead Discovery Campaigns
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Browse active city/niche campaigns or launch a new Google Places discovery run.
            </p>
          </div>
          <Link
            href="/campaigns/new"
            className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-500"
          >
            <Plus className="h-4 w-4" />
            New Campaign
          </Link>
        </div>

        <CampaignsDirectory campaigns={data.campaigns} canDelete={member.role === 'owner'} />
      </main>
    </AppShell>
  );
}
