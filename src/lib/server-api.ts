import { backendFetch } from './session';
import type { DashboardSummary, CampaignDetailResponse, CrmLeadRecord, OutreachSummary, NichePlaybook, HistoryResponse } from './api';

export async function fetchDashboardSummary(): Promise<{
  connected: boolean;
  data: DashboardSummary;
}> {
  try {
    const res = await backendFetch(`/api/dashboard`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as DashboardSummary;
    return { connected: true, data };
  } catch {
    return {
      connected: false,
      data: {
        campaignsCount: 0,
        sentToday: 0,
        dailyLimit: 25,
        approvalGate: true,
        campaigns: [],
      },
    };
  }
}

export async function fetchCampaignDetail(
  id: string
): Promise<CampaignDetailResponse | null> {
  try {
    const res = await backendFetch(`/api/campaigns/${id}`);
    if (!res.ok) return null;
    return (await res.json()) as CampaignDetailResponse;
  } catch {
    return null;
  }
}

export async function fetchCrmData(): Promise<{
  leads: CrmLeadRecord[];
  summary: OutreachSummary;
  playbooks: NichePlaybook[];
}> {
  try {
    const res = await backendFetch(`/api/crm`);
    if (!res.ok) throw new Error('Failed to load CRM');
    return await res.json();
  } catch {
    return {
      leads: [],
      summary: { totalSent: 0, totalReplied: 0, totalClosed: 0, replyRatePct: 0 },
      playbooks: [],
    };
  }
}

export async function fetchHistory(params?: {
  date?: string;
  days?: number;
  status?: string;
}): Promise<HistoryResponse> {
  try {
    const sp = new URLSearchParams();
    if (params?.date) sp.set('date', params.date);
    if (params?.days) sp.set('days', String(params.days));
    if (params?.status) sp.set('status', params.status);
    const qs = sp.toString();
    const res = await backendFetch(`/api/history${qs ? `?${qs}` : ''}`);
    if (!res.ok) throw new Error('Failed to load history');
    return (await res.json()) as HistoryResponse;
  } catch {
    return {
      date: params?.date ?? null,
      days: params?.days ?? 14,
      dailySummary: [],
      logs: [],
    };
  }
}
