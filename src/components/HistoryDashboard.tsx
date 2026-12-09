'use client';

import { workspaceFetch } from '@/lib/client-api';
import { outreachLabel } from '@/lib/api';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Cpu,
  Globe,
  Loader2,
  MessageSquare,
  RefreshCw,
  Send,
} from 'lucide-react';
import type {
  DailyHistorySummary,
  HistoryResponse,
  OutreachHistoryLog,
} from '@/lib/api';

type RangePreset = 'today' | 'yesterday' | '7d' | '30d' | 'custom';
type StatusFilter = 'all' | 'sent' | 'replied' | 'failed' | 'queued';

function formatIsoDate(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function formatReadableDate(dateStr: string): string {
  const today = formatIsoDate(0);
  const yesterday = formatIsoDate(-1);
  if (dateStr === today) return `Today (${dateStr})`;
  if (dateStr === yesterday) return `Yesterday (${dateStr})`;
  return dateStr;
}

function formatDateTime(value: string | null): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

const STATUS_BADGES: Record<string, string> = {
  sent: 'bg-[#16a34a]/15 text-[#15803d] dark:text-[#4ade80]',
  replied: 'bg-brand-500/15 text-brand-700 dark:text-brand-300',
  failed: 'bg-rose-500/15 text-rose-700 dark:text-rose-400',
  queued: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
};

export function HistoryDashboard({
  initialData,
  initialRange = 'yesterday',
}: {
  initialData: HistoryResponse;
  initialRange?: RangePreset;
}) {
  const [mounted, setMounted] = useState(false);
  const [range, setRange] = useState<RangePreset>(initialRange);
  const [customDate, setCustomDate] = useState<string>(() =>
    initialRange === 'today' ? formatIsoDate(0) : formatIsoDate(-1)
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [dailySummary, setDailySummary] = useState<DailyHistorySummary[]>(
    initialData.dailySummary
  );
  const [logs, setLogs] = useState<OutreachHistoryLog[]>(initialData.logs);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  async function loadHistory(
    nextRange: RangePreset,
    nextDate: string,
    nextStatus: StatusFilter
  ) {
    setLoading(true);
    try {
      const sp = new URLSearchParams();
      if (nextRange === 'today') {
        sp.set('date', formatIsoDate(0));
        sp.set('days', '14');
      } else if (nextRange === 'yesterday') {
        sp.set('date', formatIsoDate(-1));
        sp.set('days', '14');
      } else if (nextRange === 'custom' && nextDate) {
        sp.set('date', nextDate);
        sp.set('days', '30');
      } else if (nextRange === '30d') {
        sp.set('days', '30');
      } else {
        sp.set('days', '7');
      }

      if (nextStatus !== 'all') {
        sp.set('status', nextStatus);
      }

      const res = await workspaceFetch(`/api/history?${sp.toString()}`, {
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data = (await res.json()) as HistoryResponse;
      setDailySummary(data.dailySummary ?? []);
      setLogs(data.logs ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!mounted) return;
    void loadHistory(range, customDate, statusFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, range, customDate, statusFilter]);

  const activeDateString = useMemo(() => {
    if (range === 'today') return formatIsoDate(0);
    if (range === 'yesterday') return formatIsoDate(-1);
    if (range === 'custom') return customDate;
    return null;
  }, [range, customDate]);

  const periodTotals = useMemo(() => {
    const rows = activeDateString
      ? dailySummary.filter((d) => d.date === activeDateString)
      : dailySummary;
    return rows.reduce(
      (acc, r) => ({
        sent: acc.sent + r.sent,
        replied: acc.replied + r.replied,
        failed: acc.failed + r.failed,
        geminiTokens: acc.geminiTokens + r.geminiTokens,
        placesCalls: acc.placesCalls + r.placesCalls,
      }),
      { sent: 0, replied: 0, failed: 0, geminiTokens: 0, placesCalls: 0 }
    );
  }, [dailySummary, activeDateString]);

  if (!mounted) {
    return (
      <div className="glass-card rounded-xl border border-zinc-200/80 p-8 text-sm text-zinc-500 dark:border-zinc-800/80 dark:text-zinc-400">
        Loading activity history...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filter Controls */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200/80 p-4 shadow-xs dark:border-zinc-800/80 dark:shadow-none">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ['today', 'Today'],
              ['yesterday', 'Yesterday'],
              ['7d', 'Last 7 Days'],
              ['30d', 'Last 30 Days'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setRange(key)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                range === key
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200/80 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}

          <div className="flex items-center gap-2 pl-1">
            <label
              htmlFor="history-date-picker"
              className="text-xs font-medium text-zinc-500 dark:text-zinc-400"
            >
              Pick Date:
            </label>
            <input
              id="history-date-picker"
              type="date"
              value={customDate}
              max={formatIsoDate(0)}
              onChange={(e) => {
                setCustomDate(e.target.value);
                setRange('custom');
              }}
              className={`rounded-lg border px-2.5 py-1 text-xs outline-none transition ${
                range === 'custom'
                  ? 'border-brand-500 bg-brand-500/10 text-brand-700 dark:text-brand-300'
                  : 'border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
              }`}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ['all', 'All Status'],
              ['sent', 'Sent'],
              ['replied', 'Replied'],
              ['failed', 'Failed'],
              ['queued', 'Queued'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                statusFilter === key
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200/80 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800'
              }`}
            >
              {label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => loadHistory(range, customDate, statusFilter)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            Refresh
          </button>
        </div>
      </div>

      {/* Period KPI Summary Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-card rounded-xl border border-[#16a34a]/25 bg-gradient-to-br from-[#16a34a]/10 via-[#16a34a]/5 to-transparent p-5 shadow-xs dark:border-[#4ade80]/25 dark:shadow-none">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#15803d] dark:text-[#4ade80]">
              WhatsApp Sent
            </p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16a34a]/15 text-[#16a34a] dark:text-[#4ade80]">
              <Send className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold text-[#14532d] dark:text-[#4ade80]">
            {periodTotals.sent}
          </p>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            {periodTotals.replied} replied in this period
          </p>
        </div>

        <div className="glass-card rounded-xl border border-rose-500/25 bg-gradient-to-br from-rose-500/10 via-rose-500/5 to-transparent p-5 shadow-xs dark:shadow-none">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-400">
              Failed / Errors
            </p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400">
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold text-rose-700 dark:text-rose-400">
            {periodTotals.failed}
          </p>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            Delivery errors logged
          </p>
        </div>

        <div className="glass-card rounded-xl border border-[#0f766e]/25 bg-gradient-to-br from-[#0f766e]/10 via-[#14b8a6]/5 to-transparent p-5 shadow-xs dark:border-[#2dd4bf]/25 dark:shadow-none">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#115e59] dark:text-[#5eead4]">
              AI Tokens Used
            </p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f766e]/15 text-[#0f766e] dark:text-[#2dd4bf]">
              <Cpu className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold text-[#134e4a] dark:text-[#5eead4]">
            {periodTotals.geminiTokens.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            Gemini audit &amp; script tokens
          </p>
        </div>

        <div className="glass-card rounded-xl border border-[#0f766e]/25 bg-gradient-to-br from-[#0f766e]/10 via-[#14b8a6]/5 to-transparent p-5 shadow-xs dark:border-[#2dd4bf]/25 dark:shadow-none">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#115e59] dark:text-[#5eead4]">
              Places API Calls
            </p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f766e]/15 text-[#0f766e] dark:text-[#2dd4bf]">
              <Globe className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold text-[#134e4a] dark:text-[#5eead4]">
            {periodTotals.placesCalls}
          </p>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            Google Places discovery pages
          </p>
        </div>
      </section>

      {/* Daily Breakdown Table */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
            Daily Activity Breakdown
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Click any date row to inspect that day&apos;s WhatsApp messages
          </p>
        </div>
        <div className="glass-card overflow-hidden rounded-xl border border-zinc-200/80 shadow-xs dark:border-zinc-800/80 dark:shadow-none">
          {dailySummary.length === 0 ? (
            <div className="p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
              No daily activity recorded in this window yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-brand-700 bg-brand-600 text-xs font-semibold uppercase tracking-wider text-white dark:border-brand-600 dark:bg-brand-700 dark:text-white">
                  <tr>
                    <th className="px-4 py-3.5 font-medium">Date</th>
                    <th className="px-4 py-3.5 font-medium">WhatsApp Sent</th>
                    <th className="px-4 py-3.5 font-medium">Replied</th>
                    <th className="px-4 py-3.5 font-medium">Failed</th>
                    <th className="px-4 py-3.5 font-medium">AI Tokens</th>
                    <th className="px-4 py-3.5 font-medium">Places Calls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80">
                  {dailySummary.map((row) => {
                    const isSelected = activeDateString === row.date;
                    return (
                      <tr
                        key={row.date}
                        onClick={() => {
                          setCustomDate(row.date);
                          setRange('custom');
                        }}
                        className={`cursor-pointer transition ${
                          isSelected
                            ? 'bg-brand-500/10 dark:bg-brand-500/15'
                            : 'hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40'
                        }`}
                      >
                        <td className="px-4 py-3.5 font-medium text-zinc-900 dark:text-white">
                          {formatReadableDate(row.date)}
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-[#16a34a] dark:text-[#4ade80]">
                          {row.sent}
                        </td>
                        <td className="px-4 py-3.5 font-medium text-brand-600 dark:text-brand-400">
                          {row.replied}
                        </td>
                        <td className="px-4 py-3.5 font-medium text-rose-600 dark:text-rose-400">
                          {row.failed}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-zinc-700 dark:text-zinc-300">
                          {row.geminiTokens.toLocaleString()}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-zinc-700 dark:text-zinc-300">
                          {row.placesCalls}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Detailed WhatsApp Outreach Log Table */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
            WhatsApp Outreach Logs{' '}
            {activeDateString ? `— ${formatReadableDate(activeDateString)}` : ''}
          </h2>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            {logs.length} record{logs.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="glass-card overflow-hidden rounded-xl border border-zinc-200/80 shadow-xs dark:border-zinc-800/80 dark:shadow-none">
          {logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 p-10 text-center">
              <MessageSquare className="h-6 w-6 text-zinc-400" />
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                No WhatsApp outreach records found for this filter.
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Try switching to Last 7 Days or Last 30 Days to see earlier outreach.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-brand-700 bg-brand-600 text-xs font-semibold uppercase tracking-wider text-white dark:border-brand-600 dark:bg-brand-700 dark:text-white">
                  <tr>
                    <th className="px-4 py-3.5 font-medium">Time</th>
                    <th className="px-4 py-3.5 font-medium">Business</th>
                    <th className="px-4 py-3.5 font-medium">Campaign</th>
                    <th className="px-4 py-3.5 font-medium">Phone</th>
                    <th className="px-4 py-3.5 font-medium">Message / initiated by</th>
                    <th className="px-4 py-3.5 font-medium">Status</th>
                    <th className="px-4 py-3.5 font-medium">Details</th>
                    <th className="px-4 py-3.5 text-right font-medium">Open</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80">
                  {logs.map((log) => (
                    <tr
                      key={log.id}
                      className="transition hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40"
                    >
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-zinc-500 dark:text-zinc-400">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5" />
                          {formatDateTime(log.sentAt || log.createdAt)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-zinc-900 dark:text-white">
                          {log.businessName}
                        </p>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          {log.category} • {log.city}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-sm text-zinc-700 dark:text-zinc-300">
                        {log.campaignName}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-sm text-zinc-700 dark:text-zinc-300">
                        {log.phoneE164 ? `+${log.phoneE164}` : '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        <p>{outreachLabel(log.messageKind)}</p>
                        <p className="text-xs text-zinc-500">{log.senderName ?? 'Name not recorded'}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                            STATUS_BADGES[log.status] ??
                            'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                          }`}
                        >
                          {log.status === 'sent' || log.status === 'replied' ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : log.status === 'failed' ? (
                            <AlertTriangle className="h-3 w-3" />
                          ) : (
                            <Clock className="h-3 w-3" />
                          )}
                          {log.status}
                        </span>
                      </td>
                      <td className="max-w-xs truncate px-4 py-3.5 text-xs text-zinc-500 dark:text-zinc-400">
                        {log.errorMessage
                          ? log.errorMessage
                          : log.waMessageId
                            ? `Msg ID: ${log.waMessageId}`
                            : 'Queued for delivery'}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Link
                          href={`/campaigns/${log.campaignId}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
                        >
                          Campaign
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
