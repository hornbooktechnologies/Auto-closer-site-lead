'use client';

import { workspaceFetch } from '@/lib/client-api';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Copy,
  IndianRupee,
  Loader2,
  MessageSquare,
  Send,
  TrendingUp,
  X,
} from 'lucide-react';
import type {
  CrmLeadRecord,
  DealStage,
  NichePlaybook,
  OutreachSummary,
} from '@/lib/api';

const DEAL_STAGES: Array<{ value: DealStage; label: string }> = [
  { value: 'new_reply', label: 'New Reply' },
  { value: 'demo_scheduled', label: 'Demo Scheduled' },
  { value: 'proposal_sent', label: 'Proposal Sent' },
  { value: 'advance_paid', label: '40–50% Advance Paid' },
  { value: 'prototype_approved', label: '30% Prototype Approved' },
  { value: 'live_final', label: '20% Live Final' },
  { value: 'amc_active', label: 'AMC Active (15–20%/yr)' },
  { value: 'lost', label: 'Lost' },
];

type CrmFilter = 'all' | 'due' | 'replied' | 'sent' | 'deals';

function getTodayIso(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function isFollowUpDue(lead: CrmLeadRecord): boolean {
  if (lead.pipelineStatus !== 'sent') return false;
  const today = getTodayIso();
  if (lead.deal?.nextFollowupAt) {
    return lead.deal.nextFollowupAt <= today;
  }
  if (!lead.lastSentAt) return true;
  const diffMs = Date.now() - new Date(lead.lastSentAt).getTime();
  return diffMs >= 2 * 24 * 60 * 60 * 1000;
}

function getFollowUpStepLabel(sentCount = 0): string {
  if (sentCount <= 0) return 'Not Sent';
  return `${sentCount} message${sentCount === 1 ? '' : 's'} sent`;
}

function OutreachPeople({ lead }: { lead: CrmLeadRecord }) {
  return <div className="space-y-0.5 text-xs text-zinc-600 dark:text-zinc-400">
    {(lead.sentCount ?? 0) > 0 && <p>First message by <strong>{lead.firstSenderName ?? 'Unknown sender'}</strong></p>}
    {lead.lastFollowupAt && <p>Last follow-up by <strong>{lead.lastFollowupByName ?? 'Unknown sender'}</strong></p>}
    {lead.deal?.nextFollowupAt && <p>Next follow-up scheduled by <strong>{lead.deal.followupScheduledByName ?? 'Unknown user'}</strong></p>}
  </div>;
}

function buildFollowUpPreset(
  preset: 'nudge' | 'value' | 'final',
  lead: CrmLeadRecord,
  demoUrl: string,
  playbookTemplate?: string
): string {
  if (preset === 'nudge') {
    return `Hi ${lead.businessName} team, just checking in on the website audit video I shared earlier. Did you get a chance to review the 3 quick improvements we found for ${lead.category} customers in ${lead.city}?`;
  }
  if (preset === 'value') {
    if (playbookTemplate) {
      const base = playbookTemplate.replace(/\{\{businessName\}\}/g, lead.businessName);
      return demoUrl ? `${base}\n\nLive Demo Preview: ${demoUrl}` : base;
    }
    return `Hi ${lead.businessName}, we recently helped a ${lead.category} business in ${lead.city} boost their Google & WhatsApp inquiries with a fast mobile-ready redesign.${demoUrl ? `\n\nHere's a quick preview link: ${demoUrl}` : ''} Happy to walk you through a 5-min demo today.`;
  }
  return `Hi ${lead.businessName}, final quick follow-up from my side so I don't clutter your WhatsApp. If upgrading your website isn't a priority this month, no worries at all — just reply "LATER" and I'll check back next quarter.`;
}

export function CrmDashboard({
  initialLeads,
  summary,
  playbooks,
}: {
  initialLeads: CrmLeadRecord[];
  summary: OutreachSummary;
  playbooks: NichePlaybook[];
}) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [leads, setLeads] = useState<CrmLeadRecord[]>(initialLeads);
  const [filter, setFilter] = useState<CrmFilter>('all');
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const selectedLead = leads.find(lead => lead.leadId === selectedLeadId);
  const [stage, setStage] = useState<DealStage>('new_reply');
  const [dealValueInr, setDealValueInr] = useState(75000);
  const [amcValueInr, setAmcValueInr] = useState(13500);
  const [demoUrl, setDemoUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [nextFollowupAt, setNextFollowupAt] = useState('');
  const [followUpMsg, setFollowUpMsg] = useState('');
  const [nextFollowupDays, setNextFollowupDays] = useState<number>(3);
  const [savingDeal, setSavingDeal] = useState(false);
  const [sendingFollowUp, setSendingFollowUp] = useState(false);
  const [markingId, setMarkingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setLeads(initialLeads);
  }, [initialLeads]);

  if (!mounted) return null;

  const activePipelineInr = leads.reduce((sum, l) => {
    if (!l.deal || l.deal.stage === 'lost') return sum;
    return sum + l.deal.dealValueInr;
  }, 0);

  const activeAmcInr = leads.reduce((sum, l) => {
    if (!l.deal || l.deal.stage === 'lost') return sum;
    return sum + l.deal.amcValueInr;
  }, 0);

  const dueCount = leads.filter(isFollowUpDue).length;

  const filtered = leads.filter((l) => {
    if (filter === 'due') return isFollowUpDue(l);
    if (filter === 'replied') return l.pipelineStatus === 'replied';
    if (filter === 'sent') return l.pipelineStatus === 'sent';
    if (filter === 'deals') return Boolean(l.deal && l.deal.stage !== 'lost');
    return true;
  });

  function openDealModal(lead: CrmLeadRecord) {
    setSelectedLeadId(lead.leadId);
    setNotice(null);
    const matchingPlaybook =
      playbooks.find((p) => p.name === lead.nicheTemplate) ?? playbooks[0];

    const defaultDeal =
      lead.deal?.dealValueInr ?? matchingPlaybook?.suggestedDealInr ?? 60000;
    const defaultAmc =
      lead.deal?.amcValueInr ?? Math.round(defaultDeal * 0.18);

    setStage(lead.deal?.stage ?? 'new_reply');
    setDealValueInr(defaultDeal);
    setAmcValueInr(defaultAmc);
    setDemoUrl(lead.deal?.demoUrl ?? '');
    setNotes(lead.deal?.notes ?? '');
    setNextFollowupAt(lead.deal?.nextFollowupAt ?? '');

    const sentCount = lead.sentCount ?? 1;
    const defaultPreset =
      sentCount <= 1 ? 'nudge' : sentCount === 2 ? 'value' : 'final';
    setNextFollowupDays(sentCount <= 1 ? 3 : sentCount === 2 ? 4 : 0);
    setFollowUpMsg(
      buildFollowUpPreset(
        defaultPreset,
        lead,
        lead.deal?.demoUrl ?? '',
        matchingPlaybook?.followUpTemplate
      )
    );
  }

  async function handleSaveDeal(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedLead) return;
    setSavingDeal(true);
    setNotice(null);
    try {
      const res = await workspaceFetch(
        `/api/crm/leads/${selectedLead.leadId}/deal`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            stage,
            dealValueInr: Number(dealValueInr) || 0,
            amcValueInr: Number(amcValueInr) || 0,
            demoUrl: demoUrl.trim() || null,
            notes: notes.trim() || null,
            nextFollowupAt: nextFollowupAt || null,
          }),
        }
      );
      if (res.ok) {
        setNotice('Deal & AMC milestones saved.');
        router.refresh();
      } else {
        setNotice('Failed to save deal.');
      }
    } finally {
      setSavingDeal(false);
    }
  }

  async function handleSendFollowUp() {
    if (!selectedLead || !followUpMsg.trim()) return;
    setSendingFollowUp(true);
    setNotice(null);
    try {
      const msg =
        demoUrl.trim() && !followUpMsg.includes(demoUrl.trim())
          ? `${followUpMsg.trim()}\n\nDemo Link: ${demoUrl.trim()}`
          : followUpMsg.trim();
      const res = await workspaceFetch(
        `/api/leads/${selectedLead.leadId}/send-followup`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: msg,
            nextFollowupDays,
          }),
        }
      );
      const body = await res.json();
      if (res.ok) {
        const nextDate = body.nextFollowupAt ?? null;
        const nextCount = (selectedLead.sentCount ?? 0) + 1;
        const nowIso = new Date().toISOString();
        setNextFollowupAt(nextDate ?? '');
        setLeads((prev) =>
          prev.map((l) =>
            l.leadId === selectedLead.leadId
              ? {
                  ...l,
                  sentCount: nextCount,
                  lastSentAt: nowIso,
                  firstSenderName: nextCount === 1 ? body.senderName : l.firstSenderName,
                  lastFollowupAt: nowIso,
                  lastFollowupByName: body.senderName,
                  deal: l.deal
                    ? { ...l.deal, nextFollowupAt: nextDate, followupScheduledByName: nextDate ? body.senderName : null }
                    : l.deal,
                }
              : l
          )
        );
        setNotice(
          nextDate
            ? `Follow-up sent! Next reminder scheduled for ${nextDate}.`
            : 'Follow-up WhatsApp message sent!'
        );
        router.refresh();
      } else {
        setNotice(body.error || 'Failed to send follow-up');
      }
    } finally {
      setSendingFollowUp(false);
    }
  }

  async function handleMarkReplied(leadId: string) {
    setMarkingId(leadId);
    try {
      await workspaceFetch(`/api/crm/leads/${leadId}/mark-replied`, {
        method: 'POST',
      });
      setLeads((prev) =>
        prev.map((l) =>
          l.leadId === leadId ? { ...l, pipelineStatus: 'replied' } : l
        )
      );
      router.refresh();
    } finally {
      setMarkingId(null);
    }
  }

  function handleCopyPlaybook(playbook: NichePlaybook) {
    void navigator.clipboard.writeText(playbook.followUpTemplate);
    setCopiedId(playbook.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  return (
    <div className="space-y-8">
      {/* CRM KPI Row */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-card rounded-xl border border-zinc-200/80 p-5 shadow-xs dark:border-zinc-800/80 dark:shadow-none">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Total Pitched
            </p>
            <Send className="h-4 w-4 text-zinc-400" />
          </div>
          <p className="mt-3 text-3xl font-semibold text-zinc-900 dark:text-white">
            {summary.totalSent}
          </p>
          <p className="mt-1 text-xs text-zinc-500">Sent audit videos &amp; pitches</p>
        </div>

        <div className="glass-card rounded-xl border border-zinc-200/80 p-5 shadow-xs dark:border-zinc-800/80 dark:shadow-none">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Reply Rate
            </p>
            <TrendingUp className="h-4 w-4 text-brand-500" />
          </div>
          <p className="mt-3 text-3xl font-semibold text-brand-600 dark:text-brand-400">
            {summary.replyRatePct}%
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {summary.totalReplied} replies (15–20% target)
          </p>
        </div>

        <div className="glass-card rounded-xl border border-zinc-200/80 p-5 shadow-xs dark:border-zinc-800/80 dark:shadow-none">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Active Pipeline
            </p>
            <IndianRupee className="h-4 w-4 text-zinc-400" />
          </div>
          <p className="mt-3 text-3xl font-semibold text-zinc-900 dark:text-white">
            ₹{activePipelineInr.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {summary.totalClosed} closed deals
          </p>
        </div>

        <div className="glass-card rounded-xl border border-zinc-200/80 p-5 shadow-xs dark:border-zinc-800/80 dark:shadow-none">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Annual AMC
            </p>
            <Briefcase className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-3 text-3xl font-semibold text-zinc-900 dark:text-white">
            ₹{activeAmcInr.toLocaleString('en-IN')}
            <span className="text-sm font-normal text-zinc-500">/yr</span>
          </p>
          <p className="mt-1 text-xs text-zinc-500">15–20% recurring retainer</p>
        </div>
      </section>

      {/* Niche Playbooks */}
      {playbooks.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
            High-Margin Niche Playbooks
          </h2>
          <div className="glass-card overflow-hidden rounded-xl border border-zinc-200/80 shadow-xs dark:border-zinc-800/80 dark:shadow-none">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-brand-700 bg-brand-600 text-xs font-semibold uppercase tracking-wider text-white dark:border-brand-600 dark:bg-brand-700 dark:text-white">
                  <tr>
                    <th className="px-4 py-3.5 font-medium">Package</th>
                    <th className="px-4 py-3.5 font-medium">Price Range (₹)</th>
                    <th className="px-4 py-3.5 font-medium">Target Industries</th>
                    <th className="px-4 py-3.5 font-medium">Outcome Pitch</th>
                    <th className="px-4 py-3.5 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80">
                  {playbooks.map((pb) => (
                    <tr
                      key={pb.id}
                      className="transition hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40"
                    >
                      <td className="px-4 py-4 font-semibold text-zinc-900 dark:text-white">
                        {pb.name}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 font-mono font-medium text-brand-600 dark:text-brand-400">
                        {pb.priceRangeInr}
                      </td>
                      <td className="px-4 py-4 text-zinc-600 dark:text-zinc-300">
                        {Array.isArray(pb.targetIndustries)
                          ? pb.targetIndustries.join(', ')
                          : pb.targetIndustries || '—'}
                      </td>
                      <td className="max-w-md px-4 py-4 text-zinc-500 dark:text-zinc-400">
                        {pb.outcomePitch}
                      </td>
                      <td className="px-4 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleCopyPlaybook(pb)}
                          className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                          {copiedId === pb.id ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-brand-500" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          {copiedId === pb.id ? 'Copied Script!' : 'Copy Follow-up Script'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* CRM Pipeline Table */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
            Outreach &amp; Deal Pipeline
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', 'All'],
                ['due', `Follow-up Due (${dueCount})`],
                ['replied', 'Replied'],
                ['sent', 'Sent'],
                ['deals', 'Active Deals'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  filter === key
                    ? key === 'due'
                      ? 'bg-[#b45309] text-white'
                      : 'bg-brand-600 text-white'
                    : key === 'due' && dueCount > 0
                      ? 'border border-amber-500/30 bg-amber-500/10 text-amber-700 hover:bg-amber-500/20 dark:text-amber-300'
                      : 'bg-zinc-200/70 text-zinc-600 hover:text-zinc-900 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="glass-card overflow-hidden rounded-xl border border-zinc-200/80 shadow-xs dark:border-zinc-800/80 dark:shadow-none">
          {filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
              No pitched or replied leads in this view yet. Approve &amp; send an audit video from a campaign to start tracking deals here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-brand-700 bg-brand-600 text-xs font-semibold uppercase tracking-wider text-white dark:border-brand-600 dark:bg-brand-700 dark:text-white">
                  <tr>
                    <th className="px-4 py-3">Business</th>
                    <th className="px-4 py-3">Contact</th>
                    <th className="px-4 py-3">Outreach Status</th>
                    <th className="px-4 py-3">Deal Stage</th>
                    <th className="px-4 py-3">Deal / AMC (₹)</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/80">
                  {filtered.map((item) => (
                    <tr
                      key={item.leadId}
                      className="hover:bg-zinc-50 dark:hover:bg-zinc-900/80"
                    >
                      <td className="px-4 py-3">
                        <p className="font-medium text-zinc-900 dark:text-white">
                          {item.businessName}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {item.category} • {item.city}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-sm">
                        <p className="font-mono text-zinc-700 dark:text-zinc-300">
                          {item.phoneE164 ? `+${item.phoneE164}` : '—'}
                        </p>
                        {item.email && (
                          <p className="text-xs text-zinc-500">{item.email}</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col items-start gap-1">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                              item.pipelineStatus === 'replied'
                                ? 'bg-brand-500/15 text-brand-700 dark:text-brand-400'
                                : item.pipelineStatus === 'closed'
                                  ? 'bg-teal-500/15 text-teal-700 dark:text-teal-300'
                                  : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                            }`}
                          >
                            {item.pipelineStatus}
                          </span>
                          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                            {getFollowUpStepLabel(item.sentCount)}
                            {item.deal?.nextFollowupAt
                              ? ` • Next: ${item.deal.nextFollowupAt}`
                              : ''}
                          </span>
                          {isFollowUpDue(item) && (
                            <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                              <CalendarClock className="h-3 w-3" />
                              Follow-up Due
                            </span>
                          )}
                          <OutreachPeople lead={item} />
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-sm text-zinc-700 dark:text-zinc-300">
                        {item.deal
                          ? DEAL_STAGES.find((s) => s.value === item.deal?.stage)
                              ?.label ?? item.deal.stage
                          : '—'}
                      </td>
                      <td className="px-4 py-3.5 text-sm">
                        {item.deal ? (
                          <div>
                            <p className="font-semibold text-zinc-900 dark:text-white">
                              ₹{item.deal.dealValueInr.toLocaleString('en-IN')}
                            </p>
                            <p className="text-xs text-zinc-500">
                              AMC: ₹{item.deal.amcValueInr.toLocaleString('en-IN')}/yr
                            </p>
                          </div>
                        ) : (
                          <span className="text-zinc-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-2">
                          {item.pipelineStatus === 'sent' && item.phoneE164 && (
                            <button
                              type="button"
                              onClick={() => openDealModal(item)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#16a34a] px-2.5 py-1 text-xs font-medium text-white shadow-xs transition hover:bg-[#15803d]"
                            >
                              <Send className="h-3 w-3" />
                              Follow-up
                            </button>
                          )}
                          {item.pipelineStatus === 'sent' && (
                            <button
                              type="button"
                              onClick={() => handleMarkReplied(item.leadId)}
                              disabled={markingId === item.leadId}
                              className="inline-flex items-center gap-1 rounded-lg border border-brand-500/30 bg-brand-500/10 px-2.5 py-1 text-xs font-medium text-brand-700 hover:bg-brand-500/20 disabled:opacity-50 dark:text-brand-400"
                            >
                              {markingId === item.leadId && (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              )}
                              Mark Replied
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openDealModal(item)}
                            className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                          >
                            Manage Deal
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Deal & Follow-up Modal */}
      {selectedLead && (
        <div
          onClick={() => setSelectedLeadId(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs dark:bg-black/75"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white/95 shadow-2xl backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/95"
          >
            <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
              <div>
                <h3 className="text-base font-semibold text-zinc-900 dark:text-white">
                  {selectedLead.businessName}
                </h3>
                <p className="text-xs text-zinc-500">
                  {selectedLead.category} • {selectedLead.city}
                  {selectedLead.nicheTemplate
                    ? ` • ${selectedLead.nicheTemplate}`
                    : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLeadId(null)}
                className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-6 overflow-y-auto p-6 md:grid-cols-2">
              <form onSubmit={handleSaveDeal} className="space-y-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Deal &amp; Payment Milestones
                </h4>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Pipeline Stage
                  </label>
                  <select
                    value={stage}
                    onChange={(e) => setStage(e.target.value as DealStage)}
                    className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                  >
                    {DEAL_STAGES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      Deal Value (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={dealValueInr}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setDealValueInr(val);
                        setAmcValueInr(Math.round(val * 0.18));
                      }}
                      className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      Annual AMC (18% ₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={amcValueInr}
                      onChange={(e) => setAmcValueInr(Number(e.target.value))}
                      className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Next Follow-up Date
                  </label>
                  <input
                    type="date"
                    value={nextFollowupAt}
                    onChange={(e) => setNextFollowupAt(e.target.value)}
                    className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Notes
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Client requirements, call summary, advance status..."
                    className="w-full rounded-lg border border-zinc-300 bg-zinc-50 p-2.5 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingDeal}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-800 dark:hover:bg-zinc-700"
                >
                  {savingDeal && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {savingDeal ? 'Saving...' : 'Save Deal Milestone'}
                </button>
              </form>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    WhatsApp Follow-Up Flow
                  </h4>
                  <span className="rounded-full bg-brand-500/10 px-2.5 py-0.5 text-[11px] font-medium text-brand-700 dark:text-brand-300">
                    {getFollowUpStepLabel(selectedLead.sentCount)}
                  </span>
                </div>

                <OutreachPeople lead={selectedLead} />

                {/* Sequence Step Indicator */}
                <div className="grid grid-cols-4 gap-1.5 text-center text-[10px] font-medium">
                  {[
                    '1. Initial',
                    '2. Nudge',
                    '3. Value',
                    '4. Final',
                  ].map((stepLabel, idx) => {
                    const active = (selectedLead.sentCount ?? 0) >= idx + 1;
                    return (
                      <div
                        key={stepLabel}
                        className={`rounded-md border px-1.5 py-1 ${
                          active
                            ? 'border-[#16a34a]/30 bg-[#16a34a]/10 text-[#15803d] dark:text-[#4ade80]'
                            : 'border-zinc-200 bg-zinc-50 text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-500'
                        }`}
                      >
                        {stepLabel}
                      </div>
                    );
                  })}
                </div>

                {/* Quick Preset Chips */}
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['nudge', 'Gentle Reminder'],
                      ['value', 'Value / Case Study'],
                      ['final', 'Final Check-in'],
                    ] as const
                  ).map(([presetKey, label]) => {
                    const matchingPlaybook =
                      playbooks.find((p) => p.name === selectedLead.nicheTemplate) ??
                      playbooks[0];
                    return (
                      <button
                        key={presetKey}
                        type="button"
                        onClick={() =>
                          setFollowUpMsg(
                            buildFollowUpPreset(
                              presetKey,
                              selectedLead,
                              demoUrl.trim(),
                              matchingPlaybook?.followUpTemplate
                            )
                          )
                        }
                        className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-700 transition hover:border-brand-500/40 hover:bg-brand-500/10 hover:text-brand-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:text-brand-300"
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Ready-Made Demo URL (optional)
                  </label>
                  <input
                    type="url"
                    value={demoUrl}
                    onChange={(e) => setDemoUrl(e.target.value)}
                    placeholder="https://demo.youragency.in/..."
                    className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Follow-Up WhatsApp Message
                  </label>
                  <textarea
                    rows={5}
                    value={followUpMsg}
                    onChange={(e) => setFollowUpMsg(e.target.value)}
                    className="w-full rounded-lg border border-zinc-300 bg-zinc-50 p-2.5 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                  />
                  <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                    Company name &amp; portfolio branding will be appended automatically if enabled.
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Schedule Next Reminder After Send
                  </label>
                  <select
                    value={nextFollowupDays}
                    onChange={(e) => setNextFollowupDays(Number(e.target.value))}
                    className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                  >
                    <option value={2}>In 2 days</option>
                    <option value={3}>In 3 days (Recommended)</option>
                    <option value={5}>In 5 days</option>
                    <option value={0}>No further reminder</option>
                  </select>
                </div>

                {notice && (
                  <p className="rounded-lg border border-[#16a34a]/30 bg-[#16a34a]/10 px-3 py-2 text-xs text-[#15803d] dark:text-[#4ade80]">
                    {notice}
                  </p>
                )}

                {selectedLead.phoneE164 && (
                  <button
                    type="button"
                    onClick={handleSendFollowUp}
                    disabled={sendingFollowUp || !followUpMsg.trim()}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#16a34a] px-4 py-2.5 text-xs font-medium text-white shadow-xs transition hover:bg-[#15803d] disabled:opacity-50"
                  >
                    {sendingFollowUp ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Send className="h-3.5 w-3.5" />
                    )}
                    {sendingFollowUp ? 'Sending...' : 'Send Follow-Up on WhatsApp'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
