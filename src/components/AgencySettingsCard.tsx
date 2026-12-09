'use client';

import { workspaceFetch } from '@/lib/client-api';

import { useEffect, useState } from 'react';
import { Building2, CheckCircle2, Globe, Loader2, Save } from 'lucide-react';

interface AgencySettingsState {
  companyName: string;
  portfolioUrl: string;
  ctaLine: string;
  includeInWhatsapp: boolean;
}

export function AgencySettingsCard() {
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [form, setForm] = useState<AgencySettingsState>({
    companyName: 'AutoCloser',
    portfolioUrl: '',
    ctaLine: '',
    includeInWhatsapp: true,
  });

  useEffect(() => {
    setMounted(true);
    workspaceFetch(`/api/settings`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setForm({
            companyName: data.companyName ?? 'AutoCloser',
            portfolioUrl: data.portfolioUrl ?? '',
            ctaLine: data.ctaLine ?? '',
            includeInWhatsapp: data.includeInWhatsapp ?? true,
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (!mounted) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(null);
    try {
      const res = await workspaceFetch(`/api/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setSavedNotice('Company branding saved! New captions and WhatsApp sends will include this.');
      } else {
        setSavedNotice('Failed to save settings.');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-card rounded-xl border border-zinc-200/80 p-6 shadow-xs dark:border-zinc-800/80 dark:shadow-none"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
            Company Branding &amp; Portfolio (WhatsApp Signature)
          </h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Automatically included in AI-generated WhatsApp captions and direct pitches.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading branding settings...
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                <Building2 className="h-3.5 w-3.5 text-brand-500" />
                Company / Agency Name
              </label>
              <input
                type="text"
                required
                value={form.companyName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, companyName: e.target.value }))
                }
                placeholder="e.g. PixelCraft Solutions"
                className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                <Globe className="h-3.5 w-3.5 text-brand-500" />
                Portfolio URL
              </label>
              <input
                type="url"
                value={form.portfolioUrl}
                onChange={(e) =>
                  setForm((f) => ({ ...f, portfolioUrl: e.target.value }))
                }
                placeholder="https://youragency.in/portfolio"
                className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Optional CTA Line
            </label>
            <input
              type="text"
              value={form.ctaLine}
              onChange={(e) =>
                setForm((f) => ({ ...f, ctaLine: e.target.value }))
              }
              placeholder="e.g. Reply 'DEMO' for a free 15-min consultation"
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={form.includeInWhatsapp}
              onChange={(e) =>
                setForm((f) => ({ ...f, includeInWhatsapp: e.target.checked }))
              }
              className="h-4 w-4 rounded border-zinc-300 text-brand-600 focus:ring-brand-500"
            />
            Automatically include Company Name &amp; Portfolio in every WhatsApp message
          </label>

          {savedNotice && (
            <p className="inline-flex w-full items-center gap-2 rounded-lg border border-brand-500/30 bg-brand-500/10 px-3 py-2 text-xs text-brand-700 dark:text-brand-400">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {savedNotice}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-xs font-medium text-white hover:bg-brand-500 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            {saving ? 'Saving...' : 'Save Branding Settings'}
          </button>
        </div>
      )}
    </form>
  );
}
