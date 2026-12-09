import Link from 'next/link';
import { ChevronRight, Globe, Languages, PhoneOff, Users } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { CampaignLeadsView } from '@/components/CampaignLeadsView';
import { fetchCampaignDetail, fetchDashboardSummary } from '@/lib/server-api';
import { formatCampaignLanguage } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function CampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [{ connected }, detail] = await Promise.all([
    fetchDashboardSummary(),
    fetchCampaignDetail(id),
  ]);

  if (!detail) {
    return (
      <AppShell connected={connected}>
        <main className="mx-auto max-w-7xl px-6 py-10">
          <div className="flex items-center gap-1.5 text-xs text-zinc-500">
            <Link href="/" className="hover:text-zinc-800 dark:hover:text-zinc-300">
              Overview
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href="/campaigns" className="hover:text-zinc-800 dark:hover:text-zinc-300">
              Campaigns
            </Link>
          </div>
          <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">
            Campaign not found or backend API is offline.
          </p>
        </main>
      </AppShell>
    );
  }

  const noWebsite = detail.stats.total - detail.stats.withWebsite;

  return (
    <AppShell connected={connected}>
      <main className="mx-auto max-w-7xl space-y-6 px-6 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-zinc-500">
              <Link href="/" className="hover:text-zinc-800 dark:hover:text-zinc-300">
                Overview
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link href="/campaigns" className="hover:text-zinc-800 dark:hover:text-zinc-300">
                Campaigns
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="text-zinc-700 dark:text-zinc-300">
                {detail.campaign.name}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
              {detail.campaign.name}
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {detail.campaign.category} in {detail.campaign.city}
              {detail.campaign.nicheTemplate
                ? ` • ${detail.campaign.nicheTemplate}`
                : ''}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-brand-700 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-brand-400 dark:shadow-none">
              <Languages className="h-3.5 w-3.5" />
              <span>{formatCampaignLanguage(detail.campaign)}</span>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-700 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300 dark:shadow-none">
              <Users className="h-3.5 w-3.5 text-zinc-400" />
              <span>{detail.stats.total} Total</span>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs text-brand-700 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-brand-400 dark:shadow-none">
              <Globe className="h-3.5 w-3.5" />
              <span>{detail.stats.withWebsite} Websites</span>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs text-amber-700 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-amber-400 dark:shadow-none">
              <PhoneOff className="h-3.5 w-3.5" />
              <span>{noWebsite} No Website</span>
            </div>
          </div>
        </div>

        <CampaignLeadsView
          campaignId={detail.campaign.id}
          campaignCity={detail.campaign.city}
          campaignName={detail.campaign.name}
          initialLeads={detail.leads}
        />
      </main>
    </AppShell>
  );
}
