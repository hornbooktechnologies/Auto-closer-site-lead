'use client';

import { workspaceFetch } from '@/lib/client-api';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ExternalLink,
  RefreshCw,
  Globe,
  PhoneOff,
  Sparkles,
  X,
  ShieldCheck,
  ShieldAlert,
  Smartphone,
  Loader2,
  Send,
  Ban,
  Languages,
  Mail,
  Video,
  UserPlus,
  Eye,
  Copy,
  Check,
  FileSpreadsheet,
  ChevronLeft,
  ChevronRight,
  Search,
} from 'lucide-react';
import { outreachLabel, type LanguageCode, type LeadItem, type OutreachHistoryLog } from '@/lib/api';
import {
  REGIONAL_CUSTOM_VOICES,
  suggestLanguageForLocation,
} from '@/lib/location-language';

const whatsappLabels = {
  not_sent: 'Not sent',
  queued: 'Queued',
  sent: 'Sent',
  failed: 'Failed',
  replied: 'Replied',
} satisfies Record<LeadItem['whatsappStatus'], string>;

type FilterTab = 'all' | 'with_website' | 'no_website';

interface AuditRecord {
  httpStatus: number | null;
  sslValid: boolean;
  pagespeedScore: number | null;
  isMobileFriendly: boolean;
  desktopScreenshotPath: string | null;
  mobileScreenshotPath: string | null;
  painPointsJson: string[];
  voiceoverScript: string | null;
  whatsappCaption: string | null;
  languageCode?: LanguageCode | null;
  customLanguage?: string | null;
  ttsVoice?: string | null;
}

const DRAWER_LANGUAGES: Array<{
  code: LanguageCode;
  label: string;
  defaultVoice: string;
  voices: Array<{ id: string; label: string }>;
}> = [
  {
    code: 'english',
    label: 'English',
    defaultVoice: 'en-IN-PrabhatNeural',
    voices: [
      { id: 'en-IN-PrabhatNeural', label: 'Prabhat (EN-IN Male)' },
      { id: 'en-IN-NeerjaNeural', label: 'Neerja (EN-IN Female)' },
    ],
  },
  {
    code: 'hindi',
    label: 'Hindi',
    defaultVoice: 'hi-IN-MadhurNeural',
    voices: [
      { id: 'hi-IN-MadhurNeural', label: 'Madhur (HI-IN Male)' },
      { id: 'hi-IN-SwaraNeural', label: 'Swara (HI-IN Female)' },
    ],
  },
  {
    code: 'gujarati',
    label: 'Gujarati',
    defaultVoice: 'gu-IN-NiranjanNeural',
    voices: [
      { id: 'gu-IN-NiranjanNeural', label: 'Niranjan (GU-IN Male)' },
      { id: 'gu-IN-DhwaniNeural', label: 'Dhwani (GU-IN Female)' },
    ],
  },
  {
    code: 'custom',
    label: 'Custom',
    defaultVoice: 'en-IN-PrabhatNeural',
    voices: REGIONAL_CUSTOM_VOICES,
  },
];

interface VideoRecord {
  finalMp4Path: string | null;
  durationSec: number | null;
  fileSizeMb: number | null;
  renderStatus: 'pending' | 'rendering' | 'ready' | 'failed';
}

type LeadMessage = Pick<OutreachHistoryLog, 'id' | 'leadId' | 'messageKind' | 'senderName' | 'status' | 'sentAt' | 'createdAt'>;

export function CampaignLeadsView({
  campaignId,
  campaignCity,
  campaignName,
  initialLeads,
}: {
  campaignId: string;
  campaignCity?: string;
  campaignName?: string;
  initialLeads: LeadItem[];
}) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [leads, setLeads] = useState<LeadItem[]>(initialLeads);
  const [discovering, setDiscovering] = useState(initialLeads.length === 0);
  const [tab, setTab] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [scraping, setScraping] = useState(false);
  const [auditingAll, setAuditingAll] = useState(false);
  const [enriching, setEnriching] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedLead, setSelectedLead] = useState<LeadItem | null>(null);
  const [auditData, setAuditData] = useState<AuditRecord | null>(null);
  const [videoData, setVideoData] = useState<VideoRecord | null>(null);
  const [messages, setMessages] = useState<LeadMessage[]>([]);
  const [loadingAudit, setLoadingAudit] = useState(false);
  const [loadingLeadId, setLoadingLeadId] = useState<string | null>(null);
  const [triggeringAudit, setTriggeringAudit] = useState(false);
  const [auditingLead, setAuditingLead] = useState(false);
  const [triggeringRender, setTriggeringRender] = useState(false);
  const [approvingSend, setApprovingSend] = useState(false);
  const [skippingLead, setSkippingLead] = useState(false);
  const [captionDraft, setCaptionDraft] = useState('');
  const [scriptDraft, setScriptDraft] = useState('');
  const [drawerLang, setDrawerLang] = useState<LanguageCode>('english');
  const [scriptLang, setScriptLang] = useState<LanguageCode>('english');
  const [drawerCustomLang, setDrawerCustomLang] = useState('');
  const [drawerVoice, setDrawerVoice] = useState('en-IN-PrabhatNeural');
  const [drawerPromptNote, setDrawerPromptNote] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [regeneratingCopy, setRegeneratingCopy] = useState(false);
  const [manualWebsite, setManualWebsite] = useState('');
  const [savingWebsite, setSavingWebsite] = useState(false);
  const [directPitch, setDirectPitch] = useState('');
  const [sendingText, setSendingText] = useState(false);
  const [agencyBranding, setAgencyBranding] = useState<{
    companyName?: string;
    portfolioUrl?: string | null;
    ctaLine?: string | null;
    includeInWhatsapp?: boolean;
  } | null>(null);
  const [sendNotice, setSendNotice] = useState<string | null>(null);
  const [videoVersion, setVideoVersion] = useState(0);

  useEffect(() => {
    setMounted(true);
    workspaceFetch(`/api/settings`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setAgencyBranding(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLeads(initialLeads);
    if (initialLeads.length > 0) {
      setDiscovering(false);
    }
  }, [initialLeads]);

  // Auto-poll when a newly created campaign has 0 leads yet (up to 30s)
  useEffect(() => {
    if (!discovering) return;

    let attempts = 0;
    const interval = setInterval(async () => {
      attempts++;
      try {
        const res = await workspaceFetch(
          `/api/campaigns/${campaignId}/leads`,
          { cache: 'no-store' }
        );
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.leads) && data.leads.length > 0) {
            setLeads(data.leads);
            setDiscovering(false);
            router.refresh();
            return;
          }
        }
      } catch {
        // Ignore transient poll errors
      }
      if (attempts >= 15) {
        setDiscovering(false);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [discovering, campaignId, router]);

  useEffect(() => {
    if (!selectedLead) return;
    const isRendering =
      videoData?.renderStatus === 'pending' ||
      videoData?.renderStatus === 'rendering';
    if (!isRendering) return;

    const leadId = selectedLead.id;
    const interval = setInterval(async () => {
      try {
        const res = await workspaceFetch(`/api/leads/${leadId}/audit`);
        if (!res.ok) return;
        const data = await res.json();
        if (data.audit) setAuditData(data.audit);
        if (data.video) {
          setVideoData(data.video);
          if (
            data.video.renderStatus === 'ready' ||
            data.video.renderStatus === 'failed'
          ) {
            setVideoVersion(Date.now());
            router.refresh();
          }
        }
      } catch {
        // Ignore transient poll errors
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [selectedLead, videoData?.renderStatus, router]);

  // Auto-poll when Run Audit Now / Re-run Audit was triggered inside the drawer
  useEffect(() => {
    if (!selectedLead || !auditingLead) return;

    const leadId = selectedLead.id;
    const prevAuditedAt = auditData ? JSON.stringify(auditData) : null;
    let attempts = 0;

    const interval = setInterval(async () => {
      attempts++;
      try {
        const res = await workspaceFetch(`/api/leads/${leadId}/audit`, {
          cache: 'no-store',
        });
        if (res.ok) {
          const data = await res.json();
          if (data.audit) {
            const nextStr = JSON.stringify(data.audit);
            if (!prevAuditedAt || nextStr !== prevAuditedAt) {
              setAuditData(data.audit);
              setVideoData(data.video ?? null);
              setCaptionDraft(data.audit.whatsappCaption ?? '');
              setScriptDraft(data.audit.voiceoverScript ?? '');
              const lang = (data.audit.languageCode as LanguageCode) || 'english';
              setDrawerLang(lang);
              setScriptLang(lang);
              setAuditingLead(false);
              void handleRefresh();
              return;
            }
          }
        }
      } catch {
        // Ignore transient poll errors
      }
      if (attempts >= 24) {
        setAuditingLead(false);
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [selectedLead, auditingLead]);

  if (!mounted) return null;

  const withWebsiteCount = leads.filter((l) => l.hasWebsite).length;
  const noWebsiteCount = leads.length - withWebsiteCount;

  const filtered = leads.filter((lead) => {
    if (tab === 'with_website' && !lead.hasWebsite) return false;
    if (tab === 'no_website' && lead.hasWebsite) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      lead.businessName.toLowerCase().includes(q) ||
      (lead.phoneE164 ?? '').toLowerCase().includes(q) ||
      (lead.email ?? '').toLowerCase().includes(q) ||
      (lead.websiteUrl ?? '').toLowerCase().includes(q) ||
      (lead.address ?? '').toLowerCase().includes(q) ||
      lead.pipelineStatus.toLowerCase().includes(q)
    );
  });

  async function handleRescrape() {
    setScraping(true);
    try {
      await workspaceFetch(`/api/campaigns/${campaignId}/scrape`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ maxResults: 20 }),
      });
      setDiscovering(true);
      router.refresh();
    } finally {
      setScraping(false);
    }
  }

  async function handleAuditAll() {
    setAuditingAll(true);
    try {
      await workspaceFetch(`/api/campaigns/${campaignId}/audit-all`, {
        method: 'POST',
      });
      router.refresh();
    } finally {
      setAuditingAll(false);
    }
  }

  async function handleEnrich() {
    setEnriching(true);
    try {
      await workspaceFetch(`/api/campaigns/${campaignId}/enrich`, {
        method: 'POST',
      });
      await handleRefresh();
    } finally {
      setEnriching(false);
    }
  }

  async function handleRefresh() {
    setRefreshing(true);
    try {
      const res = await workspaceFetch(
        `/api/campaigns/${campaignId}/leads`,
        { cache: 'no-store' }
      );
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.leads)) setLeads(data.leads);
      }
      router.refresh();
    } finally {
      setTimeout(() => setRefreshing(false), 300);
    }
  }

  async function openAuditDrawer(lead: LeadItem) {
    setSelectedLead(lead);
    setMessages([]);
    setLoadingLeadId(lead.id);
    setLoadingAudit(true);
    setAuditingLead(false);
    setAuditData(null);
    setVideoData(null);
    setSendNotice(null);
    setManualWebsite('');
    const brandingLines: string[] = [];
    if (agencyBranding?.includeInWhatsapp !== false) {
      if (agencyBranding?.ctaLine) brandingLines.push(agencyBranding.ctaLine);
      if (agencyBranding?.companyName) brandingLines.push(`— ${agencyBranding.companyName}`);
      if (agencyBranding?.portfolioUrl) {
        brandingLines.push(`Portfolio: ${agencyBranding.portfolioUrl}`);
      }
    }
    const footer = brandingLines.length > 0 ? `\n\n${brandingLines.join('\n')}` : '';
    setDirectPitch(
      `Namaste ${lead.businessName}, tamari Google Business profile joyi. Tamara business mate ek modern website ane WhatsApp inquiry automation banaviye to roz navi customer inquiries aavi shake che. Shu hu tamne ek 2-minute no sample demo moklu?${footer}`
    );
    try {
      const res = await workspaceFetch(`/api/leads/${lead.id}/audit`);
      const data = await res.json();
      setMessages(data.outreachLogs ?? []);
      setAuditData(data.audit ?? null);
      setVideoData(data.video ?? null);
      setCaptionDraft(data.audit?.whatsappCaption ?? '');
      setScriptDraft(data.audit?.voiceoverScript ?? '');
      const lang = (data.audit?.languageCode as LanguageCode) || 'english';
      setDrawerLang(lang);
      setScriptLang(lang);
      setDrawerCustomLang(data.audit?.customLanguage ?? '');
      const preset = DRAWER_LANGUAGES.find((l) => l.code === lang);
      setDrawerVoice(data.audit?.ttsVoice || preset?.defaultVoice || 'en-IN-PrabhatNeural');
    } finally {
      setLoadingAudit(false);
      setLoadingLeadId(null);
    }
  }

  async function triggerSingleAudit(leadId: string) {
    setTriggeringAudit(true);
    setSendNotice(null);
    try {
      const res = await workspaceFetch(`/api/leads/${leadId}/audit`, {
        method: 'POST',
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setSendNotice(body.error || 'Failed to queue audit');
        return;
      }
      setAuditingLead(true);
    } finally {
      setTriggeringAudit(false);
    }
  }

  async function triggerVideoRender(leadId: string) {
    setTriggeringRender(true);
    setSendNotice(null);
    try {
      let activeScript = scriptDraft;

      // If user switched language in the drawer without clicking Regenerate first,
      // auto-translate the script & WhatsApp caption before rendering the video.
      if (drawerLang !== scriptLang || !activeScript.trim()) {
        setSendNotice(`Translating script & WhatsApp message to ${drawerLang}...`);
        const regenRes = await workspaceFetch(
          `/api/leads/${leadId}/regenerate-copy`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              languageCode: drawerLang,
              customLanguage:
                drawerLang === 'custom'
                  ? drawerCustomLang.trim() || 'Custom'
                  : null,
              ttsVoice: drawerVoice,
              customPromptNote: drawerPromptNote.trim() || null,
            }),
          }
        );
        const regenData = await regenRes.json();
        if (!regenRes.ok || !regenData.audit) {
          setSendNotice(regenData.error || 'Failed to translate script before rendering');
          return;
        }
        setAuditData(regenData.audit);
        activeScript = regenData.audit.voiceoverScript ?? '';
        setScriptDraft(activeScript);
        setCaptionDraft(regenData.audit.whatsappCaption ?? '');
        setScriptLang(drawerLang);
      }

      setVideoData({
        finalMp4Path: null,
        durationSec: null,
        fileSizeMb: null,
        renderStatus: 'pending',
      });
      setSendNotice(null);

      await workspaceFetch(`/api/leads/${leadId}/render`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          voiceoverScript: activeScript,
          ttsVoice: drawerVoice,
        }),
      });
      router.refresh();
    } finally {
      setTriggeringRender(false);
    }
  }

  async function handleRegenerateCopy(leadId: string) {
    setRegeneratingCopy(true);
    setSendNotice(null);
    try {
      const res = await workspaceFetch(`/api/leads/${leadId}/regenerate-copy`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          languageCode: drawerLang,
          customLanguage:
            drawerLang === 'custom' ? drawerCustomLang.trim() || 'Custom' : null,
          ttsVoice: drawerVoice,
          customPromptNote: drawerPromptNote.trim() || null,
        }),
      });
      const data = await res.json();
      if (res.ok && data.audit) {
        setAuditData(data.audit);
        setScriptDraft(data.audit.voiceoverScript ?? '');
        setCaptionDraft(data.audit.whatsappCaption ?? '');
        setScriptLang(drawerLang);
        setSendNotice('Script & WhatsApp caption regenerated in selected language.');
      } else {
        setSendNotice(data.error || 'Failed to regenerate copy');
      }
    } finally {
      setRegeneratingCopy(false);
    }
  }

  async function handleApproveAndSend(leadId: string) {
    setApprovingSend(true);
    setSendNotice(null);
    try {
      const res = await workspaceFetch(`/api/leads/${leadId}/approve-send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ caption: captionDraft }),
      });
      const body = await res.json();
      if (!res.ok) {
        setSendNotice(body.error || 'Failed to queue WhatsApp send');
      } else {
        setSendNotice('Approved & queued for WhatsApp delivery (with 3–7 min anti-ban spacing).');
        router.refresh();
      }
    } finally {
      setApprovingSend(false);
    }
  }

  async function handleSkipLead(leadId: string) {
    setSkippingLead(true);
    try {
      await workspaceFetch(`/api/leads/${leadId}/skip`, {
        method: 'POST',
      });
      setSelectedLead(null);
      router.refresh();
    } finally {
      setSkippingLead(false);
    }
  }

  async function handleSaveManualWebsite(leadId: string) {
    if (!manualWebsite.trim()) return;
    setSavingWebsite(true);
    setSendNotice(null);
    try {
      const res = await workspaceFetch(`/api/leads/${leadId}/website`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ websiteUrl: manualWebsite.trim() }),
      });
      const body = await res.json();
      if (!res.ok) {
        setSendNotice(body.error || 'Failed to save website');
        return;
      }
      if (body.lead) {
        setSelectedLead(body.lead);
        setLeads((prev) =>
          prev.map((l) => (l.id === body.lead.id ? { ...l, ...body.lead } : l))
        );
      }
      setAuditingLead(true);
    } finally {
      setSavingWebsite(false);
    }
  }

  async function handleSendDirectText(leadId: string) {
    if (!directPitch.trim()) return;
    setSendingText(true);
    setSendNotice(null);
    try {
      const res = await workspaceFetch(`/api/leads/${leadId}/send-text`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: directPitch.trim() }),
      });
      const body = await res.json();
      if (!res.ok) {
        setSendNotice(body.error || 'Failed to send WhatsApp message');
      } else {
        setSendNotice(`WhatsApp pitch sent by ${body.senderName}.`);
        const details = await workspaceFetch(`/api/leads/${leadId}/audit`);
        if (details.ok) setMessages((await details.json()).outreachLogs ?? []);
      }
      void handleRefresh();
    } finally {
      setSendingText(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search business, phone, email, site..."
              aria-label="Search campaign leads"
              className="w-full rounded-lg border border-zinc-200 bg-white py-1.5 pl-8 pr-7 text-xs text-zinc-900 placeholder-zinc-400 shadow-xs outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:placeholder-zinc-500 dark:shadow-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setPage(1);
                }}
                aria-label="Clear search"
                className="absolute right-2 top-2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setTab('all');
              setPage(1);
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              tab === 'all'
                ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                : 'bg-zinc-200/70 text-zinc-600 hover:text-zinc-900 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-white'
            }`}
          >
            All ({leads.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('with_website');
              setPage(1);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              tab === 'with_website'
                ? 'bg-brand-600 text-white dark:bg-brand-500 dark:text-zinc-950'
                : 'bg-zinc-200/70 text-zinc-600 hover:text-zinc-900 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-white'
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            Has Website ({withWebsiteCount})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('no_website');
              setPage(1);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              tab === 'no_website'
                ? 'bg-amber-500 text-white dark:bg-amber-400 dark:text-zinc-950'
                : 'bg-zinc-200/70 text-zinc-600 hover:text-zinc-900 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-white'
            }`}
          >
            <PhoneOff className="h-3.5 w-3.5" />
            No Website ({noWebsiteCount})
          </button>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              const escapeCsv = (val: string) =>
                `"${val.replace(/"/g, '""')}"`;
              const headers = [
                'Business Name',
                'Address',
                'Phone',
                'Email',
                'Website',
                'Has Website',
                'Status',
                'WhatsApp status',
                'WhatsApp user',
              ];
              const rows = filtered.map((l) => [
                escapeCsv(l.businessName || ''),
                escapeCsv(l.address || ''),
                l.phoneE164 ? `="+${l.phoneE164}"` : '""',
                escapeCsv(l.email || ''),
                escapeCsv(l.websiteUrl || ''),
                escapeCsv(l.hasWebsite ? 'Yes' : 'No'),
                escapeCsv(l.pipelineStatus.replace('_', ' ')),
                escapeCsv(whatsappLabels[l.whatsappStatus]),
                escapeCsv(l.whatsappSenderName ?? ''),
              ]);
              const csvContent =
                '\uFEFF' +
                [headers.map(escapeCsv).join(','), ...rows.map((r) => r.join(','))].join(
                  '\r\n'
                );
              const blob = new Blob([csvContent], {
                type: 'text/csv;charset=utf-8;',
              });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `campaign-${campaignId.slice(0, 8)}-${tab}-leads.csv`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
            }}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#16a34a]/30 bg-[#16a34a]/10 px-3 py-1.5 text-xs font-medium text-[#15803d] transition hover:bg-[#16a34a]/20 disabled:opacity-50 dark:border-[#4ade80]/30 dark:text-[#4ade80] dark:hover:bg-[#4ade80]/20"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Export Excel
          </button>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 shadow-xs hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:shadow-none dark:hover:bg-zinc-800"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
          <button
            type="button"
            onClick={handleEnrich}
            disabled={enriching}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#0f766e]/30 bg-[#0f766e]/10 px-3 py-1.5 text-xs font-medium text-[#0f766e] transition hover:bg-[#0f766e]/20 disabled:opacity-50 dark:border-[#2dd4bf]/30 dark:text-[#2dd4bf] dark:hover:bg-[#2dd4bf]/20"
          >
            {enriching ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Mail className="h-3.5 w-3.5" />
            )}
            {enriching ? 'Checking .in/.com/.org...' : 'Find Websites & Emails'}
          </button>
          <button
            type="button"
            onClick={handleAuditAll}
            disabled={auditingAll}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white shadow-xs transition hover:bg-brand-500 disabled:opacity-50"
          >
            {auditingAll ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {auditingAll ? 'Queueing Audits...' : 'Audit Pending Sites'}
          </button>
          <button
            type="button"
            onClick={handleRescrape}
            disabled={scraping}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#b45309] px-3 py-1.5 text-xs font-medium text-white shadow-xs transition hover:bg-[#d97706] disabled:opacity-50"
          >
            {scraping ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <UserPlus className="h-3.5 w-3.5" />
            )}
            {scraping ? 'Queueing...' : 'Fetch More Leads'}
          </button>
        </div>
      </div>

      <div className="glass-card overflow-hidden rounded-xl border border-zinc-200/80 shadow-xs dark:border-zinc-800/80 dark:shadow-none">
        {filtered.length === 0 ? (
          discovering ? (
            <div className="flex flex-col items-center justify-center gap-3 p-10 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-brand-500" />
              <div>
                <p className="text-sm font-medium text-zinc-900 dark:text-white">
                  Discovering leads via Google Places...
                </p>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Fetching business contacts, normalizing phone numbers, and queueing website audits automatically.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
              No leads found in this view yet. Try clicking{' '}
              <strong className="text-zinc-800 dark:text-zinc-200">
                Fetch More Leads
              </strong>{' '}
              or{' '}
              <strong className="text-zinc-800 dark:text-zinc-200">
                Refresh
              </strong>
              .
            </div>
          )
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-brand-700 bg-brand-600 text-xs font-semibold uppercase tracking-wider text-white dark:border-brand-600 dark:bg-brand-700 dark:text-white">
                <tr>
                  <th className="px-4 py-3">Business</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Website</th>
                  <th className="px-4 py-3">Pipeline</th>
                  <th className="px-4 py-3">WhatsApp status</th>
                  <th className="px-4 py-3 text-right">Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/80">
                {(() => {
                  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
                  const safePage = Math.min(page, totalPages);
                  const paginatedLeads = filtered.slice(
                    (safePage - 1) * pageSize,
                    safePage * pageSize
                  );
                  return paginatedLeads.map((lead) => (
                  <tr
                    key={lead.id}
                    className="hover:bg-zinc-50 dark:hover:bg-zinc-900/80"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-zinc-900 dark:text-white">
                        {lead.businessName}
                      </p>
                      {lead.address && (
                        <p className="mt-0.5 max-w-xs truncate text-xs text-zinc-500">
                          {lead.address}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-sm text-zinc-600 dark:text-zinc-300">
                      {lead.phoneE164 ? (
                        <div className="inline-flex items-center gap-1.5">
                          <span>+{lead.phoneE164}</span>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(`+${lead.phoneE164}`);
                                setCopiedField(`phone-${lead.id}`);
                                setTimeout(() => {
                                  setCopiedField((c) =>
                                    c === `phone-${lead.id}` ? null : c
                                  );
                                }, 1500);
                              } catch {
                                // ignore
                              }
                            }}
                            title="Copy phone number"
                            aria-label={`Copy phone number for ${lead.businessName}`}
                            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 transition hover:bg-zinc-200/70 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                          >
                            {copiedField === `phone-${lead.id}` ? (
                              <Check className="h-3.5 w-3.5 text-[#16a34a] dark:text-[#4ade80]" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-sm">
                      {lead.email ? (
                        <div className="inline-flex items-center gap-1.5">
                          <a
                            href={`mailto:${lead.email}`}
                            className="text-zinc-700 hover:text-brand-600 hover:underline dark:text-zinc-300 dark:hover:text-brand-400"
                          >
                            {lead.email}
                          </a>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(lead.email || '');
                                setCopiedField(`email-${lead.id}`);
                                setTimeout(() => {
                                  setCopiedField((c) =>
                                    c === `email-${lead.id}` ? null : c
                                  );
                                }, 1500);
                              } catch {
                                // ignore
                              }
                            }}
                            title="Copy email"
                            aria-label={`Copy email for ${lead.businessName}`}
                            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 transition hover:bg-zinc-200/70 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                          >
                            {copiedField === `email-${lead.id}` ? (
                              <Check className="h-3.5 w-3.5 text-[#16a34a] dark:text-[#4ade80]" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      ) : (
                        <span className="text-zinc-400 dark:text-zinc-600">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-sm">
                      {lead.websiteUrl ? (
                        <a
                          href={lead.websiteUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-brand-600 hover:underline dark:text-brand-400"
                        >
                          <span className="max-w-[200px] truncate">
                            {lead.websiteUrl.replace(/^https?:\/\//, '')}
                          </span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        </a>
                      ) : (
                        <span className="rounded bg-amber-500/10 px-2 py-0.5 text-xs text-amber-700 dark:text-amber-400">
                          No Website
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs capitalize text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                        {lead.pipelineStatus.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`whitespace-nowrap text-xs font-semibold ${
                        lead.whatsappStatus === 'sent' || lead.whatsappStatus === 'replied'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : lead.whatsappStatus === 'failed'
                            ? 'text-red-700 dark:text-red-400'
                            : 'text-zinc-600 dark:text-zinc-400'
                      }`}>
                        {whatsappLabels[lead.whatsappStatus]}
                      </span>
                      {lead.whatsappSenderName && (
                        <div className="text-xs text-zinc-500 dark:text-zinc-400">{lead.whatsappSenderName}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openAuditDrawer(lead)}
                        disabled={loadingLeadId === lead.id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-brand-500/30 bg-brand-500/10 px-3 py-1.5 text-xs font-medium text-brand-700 transition hover:bg-brand-500/20 disabled:opacity-50 dark:text-brand-300"
                      >
                        {loadingLeadId === lead.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : lead.hasWebsite ? (
                          <Eye className="h-3.5 w-3.5" />
                        ) : (
                          <Globe className="h-3.5 w-3.5" />
                        )}
                        {lead.hasWebsite ? 'View Audit' : 'Pitch / Add Site'}
                      </button>
                    </td>
                  </tr>
                  ));
                })()}
              </tbody>
            </table>

            {filtered.length > 0 && (() => {
              const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
              const safePage = Math.min(page, totalPages);
              const startIdx = (safePage - 1) * pageSize + 1;
              const endIdx = Math.min(filtered.length, safePage * pageSize);

              return (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200/80 bg-zinc-50/60 px-4 py-3 text-xs text-zinc-600 dark:border-zinc-800/80 dark:bg-zinc-950/40 dark:text-zinc-400">
                  <div className="flex items-center gap-3">
                    <span>
                      Showing <strong className="text-zinc-900 dark:text-white">{startIdx}</strong>–
                      <strong className="text-zinc-900 dark:text-white">{endIdx}</strong> of{' '}
                      <strong className="text-zinc-900 dark:text-white">{filtered.length}</strong> leads
                    </span>
                    <select
                      value={pageSize}
                      onChange={(e) => {
                        setPageSize(Number(e.target.value));
                        setPage(1);
                      }}
                      aria-label="Rows per page"
                      className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-xs text-zinc-700 outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                    >
                      <option value={10}>10 / page</option>
                      <option value={15}>15 / page</option>
                      <option value={25}>25 / page</option>
                      <option value={50}>50 / page</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={safePage <= 1}
                      aria-label="Previous page"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200/90 bg-white text-zinc-600 shadow-xs transition hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>

                    {(() => {
                      const pages: Array<number | 'ellipsis'> = [];
                      if (totalPages <= 7) {
                        for (let i = 1; i <= totalPages; i++) pages.push(i);
                      } else {
                        pages.push(1);
                        if (safePage > 3) pages.push('ellipsis');
                        const start = Math.max(2, safePage - 1);
                        const end = Math.min(totalPages - 1, safePage + 1);
                        for (let i = start; i <= end; i++) pages.push(i);
                        if (safePage < totalPages - 2) pages.push('ellipsis');
                        pages.push(totalPages);
                      }
                      return pages.map((item, idx) =>
                        item === 'ellipsis' ? (
                          <span
                            key={`ellipsis-${idx}`}
                            className="inline-flex h-9 w-7 items-center justify-center text-xs text-zinc-400"
                          >
                            …
                          </span>
                        ) : (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setPage(item)}
                            aria-current={safePage === item ? 'page' : undefined}
                            className={`inline-flex h-9 w-9 items-center justify-center rounded-xl text-xs font-semibold transition ${
                              safePage === item
                                ? 'bg-brand-600 text-white shadow-sm shadow-brand-600/25'
                                : 'border border-zinc-200/90 bg-white text-zinc-700 shadow-xs hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
                            }`}
                          >
                            {item}
                          </button>
                        )
                      );
                    })()}

                    <button
                      type="button"
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={safePage >= totalPages}
                      aria-label="Next page"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200/90 bg-white text-zinc-600 shadow-xs transition hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>

      {selectedLead && (
        <div
          onClick={() => setSelectedLead(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs dark:bg-black/75"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-[90vh] w-[90vw] flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white/95 shadow-2xl backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/95"
          >
            <div className="sticky top-0 z-10 border-b border-zinc-200/80 bg-white/80 px-6 py-4 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/80">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
              <div className="min-w-0">
                <h3 className="truncate text-lg font-semibold text-zinc-900 dark:text-white">
                  {selectedLead.businessName}
                </h3>
                <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                  {selectedLead.websiteUrl && (
                    <a
                      href={selectedLead.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-brand-600 hover:underline dark:text-brand-400"
                    >
                      {selectedLead.websiteUrl}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {selectedLead.phoneE164 && (
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(`+${selectedLead.phoneE164}`);
                          setCopiedField('modal-phone');
                          setTimeout(() => {
                            setCopiedField((c) => (c === 'modal-phone' ? null : c));
                          }, 1500);
                        } catch {
                          // ignore
                        }
                      }}
                      title="Copy phone number"
                      className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono transition hover:bg-zinc-200/70 dark:hover:bg-zinc-800"
                    >
                      <span>+{selectedLead.phoneE164}</span>
                      {copiedField === 'modal-phone' ? (
                        <Check className="h-3 w-3 text-[#16a34a] dark:text-[#4ade80]" />
                      ) : (
                        <Copy className="h-3 w-3 text-zinc-400" />
                      )}
                    </button>
                  )}
                  {selectedLead.email && (
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(selectedLead.email || '');
                          setCopiedField('modal-email');
                          setTimeout(() => {
                            setCopiedField((c) => (c === 'modal-email' ? null : c));
                          }, 1500);
                        } catch {
                          // ignore
                        }
                      }}
                      title="Copy email"
                      className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 transition hover:bg-zinc-200/70 dark:hover:bg-zinc-800"
                    >
                      <span>{selectedLead.email}</span>
                      {copiedField === 'modal-email' ? (
                        <Check className="h-3 w-3 text-[#16a34a] dark:text-[#4ade80]" />
                      ) : (
                        <Copy className="h-3 w-3 text-zinc-400" />
                      )}
                    </button>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                aria-label="Close modal"
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" />
                Close
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-6">
            <div className="mx-auto max-w-7xl">
            {messages.some(message => message.leadId === selectedLead.id) && (
              <section className="mb-5 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
                <h4 className="text-sm font-semibold">WhatsApp activity</h4>
                <ul className="mt-2 space-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                  {messages.filter(message => message.leadId === selectedLead.id).map(message => (
                    <li key={message.id}>
                      {outreachLabel(message.messageKind)} · {message.status} · <strong>{message.senderName ?? 'Name not recorded'}</strong>
                      {' · '}{new Date(message.sentAt ?? message.createdAt).toLocaleString()}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {loadingAudit ? (
              <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">
                Loading audit...
              </p>
            ) : !selectedLead.hasWebsite ? (
              <div className="mt-6 space-y-6">
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-300">
                  No website was found automatically for this business. You can either add their website URL manually to run an audit, or send a direct WhatsApp pitch right away.
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Add Website URL Manually
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={manualWebsite}
                      onChange={(e) => setManualWebsite(e.target.value)}
                      placeholder="https://example.com"
                      className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveManualWebsite(selectedLead.id)}
                      disabled={savingWebsite || !manualWebsite.trim()}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-2 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-800 dark:hover:bg-zinc-700"
                    >
                      {savingWebsite && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      Save &amp; Audit
                    </button>
                  </div>
                </div>

                {selectedLead.phoneE164 && (
                  <div className="space-y-2 border-t border-zinc-200 pt-5 dark:border-zinc-800">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Direct WhatsApp Pitch (No Website Needed)
                    </label>
                    <textarea
                      rows={4}
                      value={directPitch}
                      onChange={(e) => setDirectPitch(e.target.value)}
                      className="w-full rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                    />
                    {sendNotice && (
                      <p className="rounded-lg border border-brand-500/30 bg-brand-500/10 px-3 py-2 text-xs text-brand-700 dark:text-brand-400">
                        {sendNotice}
                      </p>
                    )}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleSendDirectText(selectedLead.id)}
                        disabled={sendingText || !directPitch.trim()}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#16a34a] px-3.5 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-[#15803d] disabled:opacity-50"
                      >
                        {sendingText ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Send className="h-3.5 w-3.5" />
                        )}
                        {sendingText ? 'Sending...' : 'Send WhatsApp Pitch'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSkipLead(selectedLead.id)}
                        disabled={skippingLead}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700 transition hover:bg-rose-500/20 disabled:opacity-50 dark:text-rose-400"
                      >
                        {skippingLead ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Ban className="h-3.5 w-3.5" />
                        )}
                        Skip
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : !auditData ? (
              <div className="mt-6 space-y-4">
                {auditingLead ? (
                  <div className="flex items-center gap-2.5 rounded-lg border border-brand-500/30 bg-brand-500/10 p-4 text-xs text-brand-700 dark:text-brand-400">
                    <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                    <span>
                      Running website audit (Playwright + PageSpeed + Gemini AI)... Results will appear here automatically.
                    </span>
                  </div>
                ) : (
                  <>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                      No audit recorded yet for this website.
                    </p>
                    {sendNotice && (
                      <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
                        {sendNotice}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => triggerSingleAudit(selectedLead.id)}
                      disabled={triggeringAudit}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-brand-500 disabled:opacity-50"
                    >
                      {triggeringAudit ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      {triggeringAudit ? 'Queueing Audit...' : 'Run Audit Now'}
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="grid gap-8 lg:grid-cols-2">
                <div className="space-y-6">
                  <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900/60">
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      PageSpeed
                    </p>
                    <p className="mt-1 text-xl font-semibold text-zinc-900 dark:text-white">
                      {auditData.pagespeedScore ?? 'N/A'}
                      <span className="text-xs text-zinc-400 dark:text-zinc-500">
                        /100
                      </span>
                    </p>
                  </div>
                  <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900/60">
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      HTTPS / SSL
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 text-sm font-medium">
                      {auditData.sslValid ? (
                        <span className="inline-flex items-center gap-1 text-brand-600 dark:text-brand-400">
                          <ShieldCheck className="h-4 w-4" /> Valid
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400">
                          <ShieldAlert className="h-4 w-4" /> Not Secure
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900/60">
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Mobile View
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 text-sm font-medium">
                      <Smartphone className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
                      <span
                        className={
                          auditData.isMobileFriendly
                            ? 'text-brand-600 dark:text-brand-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }
                      >
                        {auditData.isMobileFriendly ? 'Responsive' : 'Broken'}
                      </span>
                    </p>
                  </div>
                </div>

                {auditData.painPointsJson.length > 0 && (
                  <div>
                    <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      3 AI-Detected Pain Points
                    </h4>
                    <ul className="space-y-2">
                      {auditData.painPointsJson.map((point, idx) => (
                        <li
                          key={idx}
                          className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-200"
                        >
                          {idx + 1}. {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Screenshots in Left Column */}
                {(auditData.desktopScreenshotPath ||
                  auditData.mobileScreenshotPath) && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {auditData.desktopScreenshotPath && (
                      <div>
                        <p className="mb-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                          Desktop
                        </p>
                        <img
                          src={`/api/media/${auditData.desktopScreenshotPath}`}
                          alt="Desktop screenshot"
                          className="rounded-lg border border-zinc-200 dark:border-zinc-800"
                        />
                      </div>
                    )}
                    {auditData.mobileScreenshotPath && (
                      <div>
                        <p className="mb-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                          Mobile
                        </p>
                        <img
                          src={`/api/media/${auditData.mobileScreenshotPath}`}
                          alt="Mobile screenshot"
                          className="rounded-lg border border-zinc-200 dark:border-zinc-800"
                        />
                      </div>
                    )}
                  </div>
                )}
                </div>

                {/* Right Column: Language, Scripts, Video & Actions */}
                <div className="space-y-5">
                {/* Language & Voiceover Controls */}
                <div className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/50">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                      <Languages className="h-3.5 w-3.5 text-brand-500" />
                      Language &amp; Voice
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {DRAWER_LANGUAGES.map((l) => (
                        <button
                          key={l.code}
                          type="button"
                          onClick={() => {
                            setDrawerLang(l.code);
                            setDrawerVoice(l.defaultVoice);
                          }}
                          className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                            drawerLang === l.code
                              ? 'bg-brand-600 text-white'
                              : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300'
                          }`}
                        >
                          {l.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {(() => {
                    const suggestion = suggestLanguageForLocation(
                      `${campaignCity ?? ''} ${campaignName ?? ''} ${selectedLead?.address ?? ''}`
                    );
                    if (!suggestion) return null;
                    const alreadyApplied =
                      drawerLang === suggestion.languageCode &&
                      (suggestion.languageCode !== 'custom' ||
                        drawerCustomLang.toLowerCase() ===
                          suggestion.customLanguage.toLowerCase()) &&
                      drawerVoice === suggestion.ttsVoice;

                    return (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-brand-500/25 bg-brand-500/10 px-2.5 py-1.5 text-[11px]">
                        <span className="text-zinc-700 dark:text-zinc-300">
                          Suggested for{' '}
                          <strong className="text-zinc-900 dark:text-white">
                            {suggestion.matchedCity}
                          </strong>
                          :{' '}
                          <strong className="text-brand-700 dark:text-brand-300">
                            {suggestion.languageLabel} ({suggestion.voiceLabel})
                          </strong>
                        </span>
                        {!alreadyApplied ? (
                          <button
                            type="button"
                            onClick={() => {
                              setDrawerLang(suggestion.languageCode);
                              setDrawerCustomLang(suggestion.customLanguage);
                              setDrawerVoice(suggestion.ttsVoice);
                            }}
                            className="rounded bg-brand-600 px-2 py-0.5 font-medium text-white transition hover:bg-brand-500"
                          >
                            Apply {suggestion.languageLabel}
                          </button>
                        ) : (
                          <span className="font-medium text-[#16a34a] dark:text-[#4ade80]">
                            Applied
                          </span>
                        )}
                      </div>
                    );
                  })()}

                  <div className="grid gap-2 sm:grid-cols-2">
                    <select
                      value={drawerVoice}
                      onChange={(e) => setDrawerVoice(e.target.value)}
                      className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                    >
                      {(
                        DRAWER_LANGUAGES.find((l) => l.code === drawerLang)?.voices ??
                        DRAWER_LANGUAGES[0].voices
                      ).map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.label}
                        </option>
                      ))}
                    </select>

                    {drawerLang === 'custom' ? (
                      <input
                        type="text"
                        value={drawerCustomLang}
                        onChange={(e) => setDrawerCustomLang(e.target.value)}
                        placeholder="Custom language (e.g. Marathi)"
                        className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                      />
                    ) : (
                      <input
                        type="text"
                        value={drawerPromptNote}
                        onChange={(e) => setDrawerPromptNote(e.target.value)}
                        placeholder="Optional tone note (e.g. Hinglish)"
                        className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                      />
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRegenerateCopy(selectedLead.id)}
                    disabled={regeneratingCopy}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"
                  >
                    {regeneratingCopy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5 text-brand-500" />
                    )}
                    {regeneratingCopy
                      ? 'Regenerating...'
                      : 'Regenerate Script & WhatsApp Msg'}
                  </button>
                </div>

                <div>
                  <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Editable Video Voiceover Script
                  </h4>
                  <textarea
                    rows={4}
                    value={scriptDraft}
                    onChange={(e) => setScriptDraft(e.target.value)}
                    placeholder="Enter or edit the script to be spoken in the video..."
                    className="w-full rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 text-xs leading-relaxed text-zinc-800 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                  />
                </div>

                <div>
                  <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Editable WhatsApp Caption
                  </h4>
                  <textarea
                    rows={3}
                    value={captionDraft}
                    onChange={(e) => setCaptionDraft(e.target.value)}
                    placeholder="WhatsApp message sent with the video..."
                    className="w-full rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 text-xs text-zinc-900 outline-none focus:border-brand-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                  />
                </div>

                {videoData?.renderStatus === 'ready' && videoData.finalMp4Path && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        Generated Audit Video
                      </h4>
                      <div className="flex items-center gap-3 text-[11px] text-zinc-500 dark:text-zinc-400">
                        <span>
                          {videoData.durationSec ?? '?'}s • {videoData.fileSizeMb ?? '?'} MB
                        </span>
                        <a
                          href={`/api/media/${videoData.finalMp4Path}`}
                          download={`${selectedLead.businessName.replace(/[^a-z0-9]/gi, '_')}_audit.mp4`}
                          target="_blank"
                          rel="noreferrer"
                          className="font-medium text-brand-600 hover:underline dark:text-brand-400"
                        >
                          Download MP4
                        </a>
                      </div>
                    </div>
                    <video
                      src={`/api/media/${videoData.finalMp4Path}${videoVersion ? `?v=${videoVersion}` : ''}`}
                      controls
                      className="w-full rounded-lg border border-zinc-200 bg-black dark:border-zinc-800"
                    />
                  </div>
                )}

                {sendNotice && (
                  <p className="rounded-lg border border-brand-500/30 bg-brand-500/10 px-3 py-2 text-xs text-brand-700 dark:text-brand-400">
                    {sendNotice}
                  </p>
                )}

                {videoData && videoData.renderStatus !== 'ready' && (
                  <p className="inline-flex w-full items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
                    {(videoData.renderStatus === 'pending' ||
                      videoData.renderStatus === 'rendering') && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-500" />
                    )}
                    <span>
                      Video status:{' '}
                      <span className="font-medium capitalize text-zinc-900 dark:text-white">
                        {videoData.renderStatus}
                      </span>
                      {(videoData.renderStatus === 'pending' ||
                        videoData.renderStatus === 'rendering') &&
                        ' (auto-updating...)'}
                    </span>
                  </p>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => triggerSingleAudit(selectedLead.id)}
                    disabled={triggeringAudit}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-brand-500/35 bg-brand-500/10 px-3.5 py-2 text-xs font-medium text-brand-700 transition hover:bg-brand-500/20 disabled:opacity-50 dark:text-brand-300"
                  >
                    {triggeringAudit ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    {triggeringAudit ? 'Queueing Audit...' : 'Re-run Audit'}
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerVideoRender(selectedLead.id)}
                    disabled={triggeringRender}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#7e22ce] px-3.5 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-[#9333ea] disabled:opacity-50"
                  >
                    {triggeringRender ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Video className="h-3.5 w-3.5" />
                    )}
                    {triggeringRender
                      ? 'Queueing Video...'
                      : videoData?.renderStatus === 'ready'
                        ? 'Re-render Video'
                        : 'Generate Video'}
                  </button>
                  {videoData?.renderStatus === 'ready' && selectedLead.phoneE164 && (
                    <button
                      type="button"
                      onClick={() => handleApproveAndSend(selectedLead.id)}
                      disabled={approvingSend}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#16a34a] px-3.5 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-[#15803d] disabled:opacity-50"
                    >
                      {approvingSend ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Send className="h-3.5 w-3.5" />
                      )}
                      {approvingSend ? 'Queueing Send...' : 'Approve & Send WhatsApp'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleSkipLead(selectedLead.id)}
                    disabled={skippingLead}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-700 transition hover:bg-rose-500/20 disabled:opacity-50 dark:text-rose-400"
                  >
                    {skippingLead ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Ban className="h-3.5 w-3.5" />
                    )}
                    Skip
                  </button>
                </div>
                </div>
              </div>
            )}
            </div>
          </div>
          </div>
        </div>
      )}
    </div>
  );
}
