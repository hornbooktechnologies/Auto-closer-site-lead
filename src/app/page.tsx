import Link from 'next/link';
import {
  ArrowRight,
  FolderKanban,
  Globe,
  Plus,
  Send,
  ShieldCheck,
  Users,
  Clock,
  Cpu,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { fetchDashboardSummary } from '@/lib/server-api';
import { formatCampaignLanguage } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const { connected, data } = await fetchDashboardSummary();
  const visibleCampaigns = data.campaigns.filter((c) => (c.total ?? 0) > 0);

  const totalLeads = visibleCampaigns.reduce((acc, c) => acc + (c.total ?? 0), 0);
  const totalWithWebsite = visibleCampaigns.reduce(
    (acc, c) => acc + (c.withWebsite ?? 0),
    0
  );
  const quotaPercent = Math.min(
    100,
    Math.round((data.sentToday / Math.max(1, data.dailyLimit)) * 100)
  );
  const outreach = data.outreachSummary ?? {
    totalSent: 0,
    totalReplied: 0,
    totalClosed: 0,
    replyRatePct: 0,
  };
  const quota = data.quota ?? {
    geminiTokensUsedToday: 0,
    geminiDailyTokenLimit: 1_000_000,
    geminiTokensRemaining: 1_000_000,
    geminiRequestsToday: 0,
    placesCallsUsedToday: 0,
    placesDailyCallLimit: 200,
    placesCallsRemaining: 200,
  };
  const geminiUsedPct = Math.min(
    100,
    Math.round(
      (quota.geminiTokensUsedToday / Math.max(1, quota.geminiDailyTokenLimit)) *
        100
    )
  );
  const placesUsedPct = Math.min(
    100,
    Math.round(
      (quota.placesCallsUsedToday / Math.max(1, quota.placesDailyCallLimit)) *
        100
    )
  );

  return (
    <AppShell connected={connected}>
      <main className="mx-auto max-w-7xl space-y-8 px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Outreach Command Center
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Monitor lead discovery, AI website audits, video renders, and safe WhatsApp delivery.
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

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="glass-card relative overflow-hidden rounded-xl border border-[#0f766e]/25 bg-gradient-to-br from-[#0f766e]/12 via-[#14b8a6]/5 to-transparent p-5 shadow-xs dark:border-[#2dd4bf]/25 dark:shadow-none">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#115e59] dark:text-[#5eead4]">
                Campaigns
              </p>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f766e]/15 text-[#0f766e] dark:bg-[#2dd4bf]/20 dark:text-[#2dd4bf]">
                <FolderKanban className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-[#134e4a] dark:text-[#5eead4]">
              {visibleCampaigns.length}
            </p>
            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
              City &amp; niche outreach tracks
            </p>
          </div>

          <div className="glass-card relative overflow-hidden rounded-xl border border-[#0f766e]/25 bg-gradient-to-br from-[#0f766e]/12 via-[#14b8a6]/5 to-transparent p-5 shadow-xs dark:border-[#2dd4bf]/25 dark:shadow-none">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#115e59] dark:text-[#5eead4]">
                Discovered Leads
              </p>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f766e]/15 text-[#0f766e] dark:bg-[#2dd4bf]/20 dark:text-[#2dd4bf]">
                <Users className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-[#134e4a] dark:text-[#5eead4]">
              {totalLeads}
            </p>
            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
              Deduplicated by Place ID &amp; phone
            </p>
          </div>

          <div className="glass-card relative overflow-hidden rounded-xl border border-[#0284c7]/25 bg-gradient-to-br from-[#0284c7]/12 via-[#0ea5e9]/5 to-transparent p-5 shadow-xs dark:border-[#38bdf8]/25 dark:shadow-none">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0369a1] dark:text-[#7dd3fc]">
                Website Leads
              </p>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0284c7]/15 text-[#0284c7] dark:bg-[#38bdf8]/20 dark:text-[#38bdf8]">
                <Globe className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-[#0c4a6e] dark:text-[#7dd3fc]">
              {totalWithWebsite}
            </p>
            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
              {totalLeads - totalWithWebsite} without a website
            </p>
          </div>

          <div className="glass-card relative overflow-hidden rounded-xl border border-[#b45309]/25 bg-gradient-to-br from-[#b45309]/12 via-[#d97706]/5 to-transparent p-5 shadow-xs dark:border-[#fbbf24]/25 dark:shadow-none">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#92400e] dark:text-[#fcd34d]">
                Sent Today
              </p>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#b45309]/15 text-[#b45309] dark:bg-[#fbbf24]/20 dark:text-[#fbbf24]">
                <Send className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-[#78350f] dark:text-[#fcd34d]">
              {data.sentToday}
              <span className="text-base font-normal text-[#b45309]/70 dark:text-[#fbbf24]/70">
                {' '}
                / {data.dailyLimit}
              </span>
            </p>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#b45309]/15 dark:bg-zinc-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#d97706] to-[#f59e0b] transition-all"
                style={{ width: `${quotaPercent}%` }}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-zinc-600 dark:text-zinc-400">
              <span>
                Reply rate:{' '}
                <span className="font-semibold text-[#b45309] dark:text-[#fbbf24]">
                  {outreach.replyRatePct}%
                </span>{' '}
                ({outreach.totalReplied}/{outreach.totalSent})
              </span>
              <Link
                href="/history?range=yesterday"
                className="font-medium text-[#b45309] hover:underline dark:text-[#fbbf24]"
              >
                Yesterday →
              </Link>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
                Recent Campaigns
              </h2>
              <Link
                href="/campaigns"
                className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
              >
                View all campaigns <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="glass-card overflow-hidden rounded-xl border border-zinc-200/80 shadow-xs dark:border-zinc-800/80 dark:shadow-none">
              {visibleCampaigns.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-sm text-zinc-700 dark:text-zinc-300">
                    No campaigns with leads yet.
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Create your first city &amp; niche discovery campaign to start auditing websites.
                  </p>
                  <Link
                    href="/campaigns/new"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-brand-500"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Launch First Campaign
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-brand-700 bg-brand-600 text-xs font-semibold uppercase tracking-wider text-white dark:border-brand-600 dark:bg-brand-700 dark:text-white">
                      <tr>
                        <th className="px-4 py-3">Campaign</th>
                        <th className="px-4 py-3">City &amp; Category</th>
                        <th className="px-4 py-3">Language</th>
                        <th className="px-4 py-3">Leads</th>
                        <th className="px-4 py-3">Websites</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/80">
                      {visibleCampaigns.slice(0, 6).map((c) => (
                        <tr
                          key={c.id}
                          className="hover:bg-zinc-50/70 dark:hover:bg-zinc-900/70"
                        >
                          <td className="px-4 py-3.5 font-medium text-zinc-900 dark:text-white">
                            {c.name}
                          </td>
                          <td className="px-4 py-3.5 text-sm text-zinc-600 dark:text-zinc-400">
                            {c.category} • {c.city}
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="rounded-md bg-brand-500/10 px-2.5 py-0.5 text-xs font-medium text-brand-700 dark:text-brand-400">
                              {formatCampaignLanguage(c)}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-sm text-zinc-700 dark:text-zinc-300">
                            {c.total ?? 0}
                          </td>
                          <td className="px-4 py-3.5 text-sm font-medium text-brand-600 dark:text-brand-400">
                            {c.withWebsite ?? 0}
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <Link
                              href={`/campaigns/${c.id}`}
                              className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline dark:text-brand-400"
                            >
                              Open <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <aside className="space-y-4">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
              Safety &amp; Pipeline Guardrails
            </h2>
            <div className="glass-card space-y-3 rounded-xl border border-zinc-200/80 p-5 shadow-xs dark:border-zinc-800/80 dark:shadow-none">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-brand-500/15 text-brand-600 dark:text-brand-400">
                  <ShieldCheck className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="text-xs font-medium text-zinc-900 dark:text-white">
                    {data.approvalGate
                      ? 'Approval Gate Active'
                      : 'Auto-Send Enabled'}
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                    Videos wait for 1-click review before entering the WhatsApp queue.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-zinc-200 pt-3 dark:border-zinc-800/80">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#b45309]/15 text-[#b45309] dark:text-[#fbbf24]">
                  <Clock className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="text-xs font-medium text-zinc-900 dark:text-white">
                    Anti-Ban Throttling
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                    Cap: {data.dailyLimit} msgs/day • 3–7 min randomized delay • 10 AM – 7 PM IST.
                  </p>
                </div>
              </div>

              <div className="border-t border-zinc-200 pt-3 dark:border-zinc-800/80">
                <Link
                  href="/campaigns"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-brand-500/30 bg-brand-500/10 px-3 py-2 text-xs font-medium text-brand-700 transition hover:bg-brand-500/20 dark:text-brand-300"
                >
                  Manage All Campaigns
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <h2 className="pt-2 text-base font-semibold text-zinc-900 dark:text-white">
              Daily AI &amp; API Quota
            </h2>
            <div className="glass-card space-y-4 rounded-xl border border-zinc-200/80 p-5 shadow-xs dark:border-zinc-800/80 dark:shadow-none">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-zinc-900 dark:text-white">
                    <Cpu className="h-3.5 w-3.5 text-brand-500" />
                    AI Tokens Remaining
                  </span>
                  <span className="font-mono text-[11px] text-brand-600 dark:text-brand-400">
                    {quota.geminiTokensRemaining.toLocaleString()} left
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                  <div
                    className={`h-full rounded-full transition-all ${
                      geminiUsedPct > 80
                        ? 'bg-[#d97706]'
                        : 'bg-gradient-to-r from-[#0f766e] to-[#2dd4bf]'
                    }`}
                    style={{ width: `${geminiUsedPct}%` }}
                  />
                </div>
                <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                  Used {quota.geminiTokensUsedToday.toLocaleString()} /{' '}
                  {quota.geminiDailyTokenLimit.toLocaleString()} ({quota.geminiRequestsToday} AI calls today)
                </p>
              </div>

              <div className="border-t border-zinc-200 pt-3 dark:border-zinc-800/80">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-900 dark:text-white">
                    Google Places Calls Left
                  </span>
                  <span className="font-mono text-[11px] text-[#0f766e] dark:text-[#2dd4bf]">
                    {quota.placesCallsRemaining} / {quota.placesDailyCallLimit}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                  <div
                    className={`h-full rounded-full transition-all ${
                      placesUsedPct > 80
                        ? 'bg-[#d97706]'
                        : 'bg-gradient-to-r from-[#0f766e] to-[#2dd4bf]'
                    }`}
                    style={{ width: `${placesUsedPct}%` }}
                  />
                </div>
                <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                  Used {quota.placesCallsUsedToday} API page calls today
                </p>
              </div>
            </div>
          </aside>
        </section>
      </main>
    </AppShell>
  );
}
