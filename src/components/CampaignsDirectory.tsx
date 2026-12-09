'use client';

import { workspaceFetch } from '@/lib/client-api';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  Globe,
  Languages,
  Loader2,
  MapPin,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { formatCampaignLanguage, type CampaignSummary } from '@/lib/api';

export function CampaignsDirectory({
  campaigns,
  canDelete,
}: {
  canDelete: boolean;
  campaigns: CampaignSummary[];
}) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [items, setItems] = useState<CampaignSummary[]>(
    campaigns.filter((c) => (c.total ?? 0) > 0)
  );
  const [query, setQuery] = useState('');
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setItems(campaigns.filter((c) => (c.total ?? 0) > 0));
  }, [campaigns]);

  if (!mounted) return null;

  const cities = Array.from(new Set(items.map((c) => c.city))).sort();

  const filtered = items.filter((c) => {
    const matchesCity = cityFilter === 'all' || c.city === cityFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q);
    return matchesCity && matchesQuery;
  });

  function requestDelete(e: React.MouseEvent, id: string, name: string) {
    e.preventDefault();
    e.stopPropagation();
    setDeleteError(null);
    setConfirmTarget({ id, name });
  }

  async function confirmDelete() {
    if (!confirmTarget) return;
    const { id } = confirmTarget;
    setDeletingId(id);
    setDeleteError(null);
    try {
      const res = await workspaceFetch(`/api/campaigns/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setDeleteError(
          typeof body.error === 'string'
            ? body.error
            : 'Failed to delete campaign. Please try again.'
        );
        return;
      }
      setItems((prev) => prev.filter((c) => c.id !== id));
      setConfirmTarget(null);
      router.refresh();
    } catch {
      setDeleteError('Network error while deleting campaign.');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-400 dark:text-zinc-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by city, niche, or name..."
            className="w-full rounded-lg border border-zinc-200 bg-white py-2 pl-9 pr-3 text-xs text-zinc-900 placeholder-zinc-400 shadow-xs outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-white dark:placeholder-zinc-500 dark:shadow-none"
          />
        </div>

        {cities.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCityFilter('all')}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                cityFilter === 'all'
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                  : 'bg-zinc-200/70 text-zinc-600 hover:text-zinc-900 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              All Cities
            </button>
            {cities.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => setCityFilter(city)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  cityFilter === city
                    ? 'bg-brand-600 text-white dark:bg-brand-500 dark:text-zinc-950'
                    : 'bg-zinc-200/70 text-zinc-600 hover:text-zinc-900 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                {city}
              </button>
            ))}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card rounded-xl border border-zinc-200/80 p-10 text-center text-sm text-zinc-500 shadow-xs dark:border-zinc-800/80 dark:text-zinc-400 dark:shadow-none">
          {items.length === 0
            ? 'No campaigns with leads yet. Click "+ New Campaign" to launch a discovery campaign.'
            : 'No campaigns match your search filter.'}
        </div>
      ) : (
        <div className="glass-card overflow-hidden rounded-xl border border-zinc-200/80 shadow-xs dark:border-zinc-800/80 dark:shadow-none">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-brand-700 bg-brand-600 text-xs font-semibold uppercase tracking-wider text-white dark:border-brand-600 dark:bg-brand-700 dark:text-white">
                <tr>
                  <th className="px-4 py-3.5 font-medium">Campaign</th>
                  <th className="px-4 py-3.5 font-medium">City &amp; Category</th>
                  <th className="px-4 py-3.5 font-medium">Language</th>
                  <th className="px-4 py-3.5 font-medium">Niche Package</th>
                  <th className="px-4 py-3.5 font-medium">Leads / Websites</th>
                  <th className="px-4 py-3.5 font-medium">Status</th>
                  <th className="px-4 py-3.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80">
                {filtered.map((c) => {
                  const total = c.total ?? 0;
                  const withSite = c.withWebsite ?? 0;
                  const sitePct = total > 0 ? Math.round((withSite / total) * 100) : 0;
                  const isDeleting = deletingId === c.id;

                  return (
                    <tr
                      key={c.id}
                      className="transition hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40"
                    >
                      <td className="px-4 py-4 font-medium text-zinc-900 dark:text-white">
                        <Link
                          href={`/campaigns/${c.id}`}
                          className="hover:text-brand-600 dark:hover:text-brand-400"
                        >
                          {c.name}
                        </Link>
                      </td>
                      <td className="px-4 py-4 text-zinc-600 dark:text-zinc-300">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
                            {c.city}
                          </span>
                          <span className="text-zinc-400">•</span>
                          <span>{c.category}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="inline-flex items-center gap-1 rounded-md bg-brand-500/10 px-2.5 py-0.5 text-xs font-medium text-brand-700 dark:text-brand-400">
                          <Languages className="h-3.5 w-3.5" />
                          {formatCampaignLanguage(c)}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        {c.nicheTemplate ? (
                          <span className="inline-block rounded-md bg-zinc-100 px-2.5 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800/80 dark:text-zinc-300">
                            {c.nicheTemplate}
                          </span>
                        ) : (
                          <span className="text-zinc-400 dark:text-zinc-500">—</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3 text-sm">
                          <span className="inline-flex items-center gap-1 text-zinc-600 dark:text-zinc-300">
                            <Users className="h-3.5 w-3.5 text-zinc-400" />
                            {total}
                          </span>
                          <span className="inline-flex items-center gap-1 font-medium text-brand-600 dark:text-brand-400">
                            <Globe className="h-3.5 w-3.5" />
                            {withSite} ({sitePct}%)
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-28 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                          <div
                            className="h-full rounded-full bg-brand-500 transition-all"
                            style={{ width: `${sitePct}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs capitalize text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                          {c.status}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <Link
                            href={`/campaigns/${c.id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-brand-600 transition hover:border-brand-500/40 hover:bg-brand-500/5 dark:border-zinc-700 dark:bg-zinc-900 dark:text-brand-400 dark:hover:bg-brand-500/10"
                          >
                            Open
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                          {canDelete && <button
                            type="button"
                            onClick={(e) => requestDelete(e, c.id, c.name)}
                            disabled={isDeleting}
                            title="Delete campaign"
                            aria-label={`Delete ${c.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/25 bg-rose-500/10 text-rose-600 transition hover:bg-rose-500/20 disabled:opacity-50 dark:text-rose-400"
                          >
                            {isDeleting ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                          </button>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {confirmTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => {
            if (!deletingId) setConfirmTarget(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-campaign-title"
            className="glass-card w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
                  <AlertTriangle className="h-5 w-5" />
                </span>
                <div>
                  <h3
                    id="delete-campaign-title"
                    className="text-base font-semibold text-zinc-900 dark:text-white"
                  >
                    Delete Campaign
                  </h3>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    Are you sure you want to delete{' '}
                    <span className="font-semibold text-zinc-900 dark:text-white">
                      {confirmTarget.name}
                    </span>{' '}
                    and all its leads, audits, and outreach logs? This action cannot be undone.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setConfirmTarget(null)}
                disabled={Boolean(deletingId)}
                aria-label="Close confirmation dialog"
                className="rounded-lg p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 disabled:opacity-50 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {deleteError && (
              <p className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-400">
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmTarget(null)}
                disabled={Boolean(deletingId)}
                className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={Boolean(deletingId)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-rose-500 disabled:opacity-50"
              >
                {deletingId ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                {deletingId ? 'Deleting...' : 'Delete Campaign'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
