import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { CrmDashboard } from '@/components/CrmDashboard';
import { fetchCrmData, fetchDashboardSummary } from '@/lib/server-api';

export const dynamic = 'force-dynamic';

export default async function CrmPage() {
  const [{ connected }, crmData] = await Promise.all([
    fetchDashboardSummary(),
    fetchCrmData(),
  ]);

  return (
    <AppShell connected={connected}>
      <main className="mx-auto max-w-7xl space-y-6 px-6 py-8">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-zinc-500">
            <Link href="/" className="hover:text-zinc-800 dark:hover:text-zinc-300">
              Overview
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-zinc-700 dark:text-zinc-300">CRM &amp; Deals</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            CRM Pipeline, Playbooks &amp; AMC Tracker
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Track replies, send niche demo links, and manage 40/30/20% project milestones + 15–20% annual AMC.
          </p>
        </div>

        <CrmDashboard
          initialLeads={crmData.leads}
          summary={crmData.summary}
          playbooks={crmData.playbooks}
        />
      </main>
    </AppShell>
  );
}
