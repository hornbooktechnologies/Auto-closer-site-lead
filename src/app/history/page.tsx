import { AppShell } from '@/components/AppShell';
import { HistoryDashboard } from '@/components/HistoryDashboard';
import { fetchDashboardSummary, fetchHistory } from '@/lib/server-api';

export const dynamic = 'force-dynamic';

export default async function HistoryPage({
  searchParams,
}: {
  searchParams?: Promise<{ range?: string }>;
}) {
  const sp = searchParams ? await searchParams : {};
  const initialRange =
    sp.range === 'today' ||
    sp.range === 'yesterday' ||
    sp.range === '7d' ||
    sp.range === '30d'
      ? sp.range
      : 'yesterday';

  const [{ connected }, initialData] = await Promise.all([
    fetchDashboardSummary(),
    fetchHistory({ days: 14 }),
  ]);

  return (
    <AppShell connected={connected}>
      <main className="mx-auto max-w-7xl space-y-6 px-6 py-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Activity &amp; Past Records
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Review yesterday&apos;s and past days&apos; WhatsApp sends, replies, delivery errors, AI tokens, and Places API usage.
          </p>
        </div>

        <HistoryDashboard
          initialData={initialData}
          initialRange={initialRange}
        />
      </main>
    </AppShell>
  );
}
