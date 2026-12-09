export type LanguageCode = 'english' | 'hindi' | 'gujarati' | 'custom';

export interface CampaignSummary {
  id: string;
  name: string;
  city: string;
  category: string;
  nicheTemplate: string | null;
  languageCode?: LanguageCode;
  customLanguage?: string | null;
  ttsVoice?: string | null;
  customPromptNote?: string | null;
  status: 'draft' | 'active' | 'paused' | 'completed';
  dailyLimit: number;
  createdAt: string;
  total?: number;
  withWebsite?: number;
}

export interface LeadItem {
  id: string;
  campaignId: string;
  placeId: string;
  businessName: string;
  phoneE164: string | null;
  email: string | null;
  websiteUrl: string | null;
  hasWebsite: boolean;
  rating: number | null;
  address: string | null;
  pipelineStatus: string;
  whatsappStatus: 'not_sent' | 'queued' | 'sent' | 'failed' | 'replied';
  whatsappSenderName: string | null;
  createdAt: string;
}

export interface QuotaSummary {
  geminiTokensUsedToday: number;
  geminiDailyTokenLimit: number;
  geminiTokensRemaining: number;
  geminiRequestsToday: number;
  placesCallsUsedToday: number;
  placesDailyCallLimit: number;
  placesCallsRemaining: number;
}

export interface OutreachSummary {
  totalSent: number;
  totalReplied: number;
  totalClosed: number;
  replyRatePct: number;
}

export type DealStage =
  | 'new_reply'
  | 'demo_scheduled'
  | 'proposal_sent'
  | 'advance_paid'
  | 'prototype_approved'
  | 'live_final'
  | 'amc_active'
  | 'lost';

export interface CrmLeadRecord {
  leadId: string;
  campaignId: string;
  campaignName: string;
  city: string;
  category: string;
  nicheTemplate: string | null;
  businessName: string;
  phoneE164: string | null;
  email: string | null;
  websiteUrl: string | null;
  pipelineStatus: string;
  sentCount?: number;
  lastSentAt?: string | null;
  firstSenderName: string | null;
  lastFollowupAt: string | null;
  lastFollowupByName: string | null;
  deal: {
    id: string;
    leadId: string;
    stage: DealStage;
    dealValueInr: number;
    amcValueInr: number;
    demoUrl: string | null;
    notes: string | null;
    nextFollowupAt: string | null;
    followupScheduledByName: string | null;
  } | null;
}

export interface NichePlaybook {
  id: string;
  name: string;
  priceRangeInr: string;
  suggestedDealInr: number;
  amcRatePercent: number;
  targetIndustries: string;
  outcomePitch: string;
  followUpTemplate: string;
}

export interface DashboardSummary {
  campaignsCount: number;
  sentToday: number;
  dailyLimit: number;
  approvalGate: boolean;
  outreachSummary?: OutreachSummary;
  quota?: QuotaSummary;
  campaigns: CampaignSummary[];
}

export interface CampaignDetailResponse {
  campaign: CampaignSummary;
  leads: LeadItem[];
  stats: { total: number; withWebsite: number };
}

export function formatCampaignLanguage(c: {
  languageCode?: LanguageCode;
  customLanguage?: string | null;
}): string {
  if (c.languageCode === 'hindi') return 'Hindi (हिन्दी)';
  if (c.languageCode === 'gujarati') return 'Gujarati (ગુજરાતી)';
  if (c.languageCode === 'custom') return c.customLanguage?.trim() || 'Custom';
  return 'English';
}




export interface DailyHistorySummary {
  date: string;
  sent: number;
  replied: number;
  failed: number;
  queued: number;
  geminiTokens: number;
  geminiRequests: number;
  placesCalls: number;
}

export interface OutreachHistoryLog {
  senderName: string | null;
  messageKind: 'text' | 'audit_video' | 'follow_up' | null;
  id: string;
  leadId: string;
  businessName: string;
  phoneE164: string | null;
  city: string;
  category: string;
  campaignId: string;
  campaignName: string;
  waMessageId: string | null;
  status: 'queued' | 'sent' | 'replied' | 'failed';
  errorMessage: string | null;
  sentAt: string | null;
  createdAt: string;
}

export function outreachLabel(kind: OutreachHistoryLog['messageKind']) {
  if (kind === 'follow_up') return 'Follow-up';
  if (kind === 'audit_video') return 'Audit video';
  if (kind === 'text') return 'Text pitch';
  return 'WhatsApp message';
}

export interface HistoryResponse {
  date: string | null;
  days: number;
  dailySummary: DailyHistorySummary[];
  logs: OutreachHistoryLog[];
}
