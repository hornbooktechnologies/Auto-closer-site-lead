'use client';

import { workspaceFetch } from '@/lib/client-api';

import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  Power,
  QrCode,
  RefreshCw,
  ShieldAlert,
  Smartphone,
} from 'lucide-react';

interface WhatsAppStatusResponse {
  status: 'disconnected' | 'connecting' | 'qr_ready' | 'connected';
  qrDataUrl: string | null;
  phoneNumber: string | null;
  lastError: string | null;
  sentToday: number;
  dailyLimit: number;
  minDelaySec: number;
  maxDelaySec: number;
  businessHourStart: number;
  businessHourEnd: number;
  requireApproval: boolean;
}

export function WhatsAppConnectCard() {
  const [mounted, setMounted] = useState(false);
  const [data, setData] = useState<WhatsAppStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);

  async function fetchStatus() {
    try {
      const res = await workspaceFetch(`/api/whatsapp/status`, {
        cache: 'no-store',
      });
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setMounted(true);
    void fetchStatus();
  }, []);

  useEffect(() => {
    if (!data) return;
    const shouldPoll =
      data.status === 'connecting' ||
      data.status === 'qr_ready' ||
      Boolean(data.lastError?.includes('reconnecting'));
    if (!shouldPoll) return;

    const timer = setInterval(() => {
      void fetchStatus();
    }, 2000);
    return () => clearInterval(timer);
  }, [data?.status, data?.lastError]);

  async function handleConnect() {
    setConnecting(true);
    try {
      await workspaceFetch(`/api/whatsapp/connect`, { method: 'POST' });
      await fetchStatus();
    } finally {
      setConnecting(false);
    }
  }

  async function handleDisconnect() {
    setDisconnecting(true);
    try {
      await workspaceFetch(`/api/whatsapp/disconnect`, {
        method: 'POST',
      });
      await fetchStatus();
    } finally {
      setDisconnecting(false);
    }
  }

  if (!mounted || loading) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-white p-8 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading WhatsApp session status...
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="glass-card rounded-xl border border-zinc-200/80 p-6 shadow-xs dark:border-zinc-800/80 dark:shadow-none">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
              WhatsApp Web Session (Baileys)
            </h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Pair a dedicated outreach SIM via WhatsApp Linked Devices. Never use your main agency number.
            </p>
          </div>
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
              data?.status === 'connected'
                ? 'bg-brand-500/10 text-brand-700 ring-1 ring-brand-500/30 dark:text-brand-400'
                : data?.status === 'qr_ready'
                  ? 'bg-amber-500/10 text-amber-700 ring-1 ring-amber-500/30 dark:text-amber-400'
                  : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
            }`}
          >
            {data?.status?.replace('_', ' ') ?? 'offline'}
          </span>
        </div>

        <div className="mt-6 flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-950/60">
          {data?.status === 'connected' ? (
            <div className="text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-brand-500" />
              <p className="mt-3 text-sm font-semibold text-zinc-900 dark:text-white">
                WhatsApp Connected
              </p>
              <p className="mt-1 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                +{data.phoneNumber ?? 'Paired Device'}
              </p>
            </div>
          ) : data?.status === 'qr_ready' && data.qrDataUrl ? (
            <div className="text-center">
              <img
                src={data.qrDataUrl}
                alt="WhatsApp QR Code"
                className="mx-auto h-52 w-52 rounded-lg border border-zinc-200 bg-white p-2"
              />
              <p className="mt-3 text-xs text-zinc-600 dark:text-zinc-400">
                Open WhatsApp → Linked Devices → Link a Device and scan this QR.
              </p>
            </div>
          ) : data?.status === 'connecting' ? (
            <div className="text-center text-xs text-zinc-500 dark:text-zinc-400">
              <Loader2 className="mx-auto h-8 w-8 animate-spin text-brand-500" />
              <p className="mt-3">Generating WhatsApp Web QR code...</p>
            </div>
          ) : (
            <div className="text-center">
              <QrCode className="mx-auto h-10 w-10 text-zinc-400 dark:text-zinc-600" />
              <p className="mt-3 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                No Active Session
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Click Connect WhatsApp below to generate a QR code.
              </p>
            </div>
          )}
        </div>

        {data?.lastError && (
          <p className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-400">
            {data.lastError}
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-2.5">
          {data?.status !== 'connected' ? (
            <button
              type="button"
              onClick={handleConnect}
              disabled={connecting}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-xs font-medium text-white hover:bg-brand-500 disabled:opacity-50"
            >
              {connecting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Smartphone className="h-3.5 w-3.5" />
              )}
              {connecting ? 'Connecting...' : 'Connect WhatsApp'}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleDisconnect}
              disabled={disconnecting}
              className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-500/20 disabled:opacity-50 dark:text-red-400"
            >
              {disconnecting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Power className="h-3.5 w-3.5" />
              )}
              {disconnecting ? 'Disconnecting...' : 'Disconnect Session'}
            </button>
          )}

          <button
            type="button"
            onClick={() => void fetchStatus()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh Status
          </button>
        </div>
      </div>

      <div className="glass-card rounded-xl border border-zinc-200/80 p-6 shadow-xs dark:border-zinc-800/80 dark:shadow-none">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-amber-500" />
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
            Anti-Ban Guardrails
          </h2>
        </div>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Configured via <code className="rounded bg-zinc-100 px-1 py-0.5 dark:bg-zinc-800">autocloser-node/.env</code> to protect your outreach SIM.
        </p>

        <dl className="mt-5 space-y-3 text-xs">
          <div className="flex items-center justify-between border-b border-zinc-200 pb-2.5 dark:border-zinc-800">
            <dt className="text-zinc-500 dark:text-zinc-400">Sent Today / Daily Cap</dt>
            <dd className="font-semibold text-zinc-900 dark:text-white">
              {data?.sentToday ?? 0} / {data?.dailyLimit ?? 25} messages
            </dd>
          </div>
          <div className="flex items-center justify-between border-b border-zinc-200 pb-2.5 dark:border-zinc-800">
            <dt className="text-zinc-500 dark:text-zinc-400">Random Delay Between Sends</dt>
            <dd className="font-semibold text-zinc-900 dark:text-white">
              {Math.round((data?.minDelaySec ?? 180) / 60)}–
              {Math.round((data?.maxDelaySec ?? 420) / 60)} minutes
            </dd>
          </div>
          <div className="flex items-center justify-between border-b border-zinc-200 pb-2.5 dark:border-zinc-800">
            <dt className="text-zinc-500 dark:text-zinc-400">Allowed Sending Window (IST)</dt>
            <dd className="font-semibold text-zinc-900 dark:text-white">
              {data?.businessHourStart ?? 10}:00 – {data?.businessHourEnd ?? 19}:00
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-zinc-500 dark:text-zinc-400">Manual Approval Gate</dt>
            <dd className="font-semibold text-brand-600 dark:text-brand-400">
              {data?.requireApproval ? 'Enabled (1-Click Approve)' : 'Auto-Send'}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
