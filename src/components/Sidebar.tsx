'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Briefcase,
  FolderKanban,
  History,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Plus,
  X,
} from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { useScrolled } from './TopBar';
import { Users } from 'lucide-react';
import type { Member } from '@/lib/session';

function AutoCloserLogo() {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      className="h-9 w-9 shrink-0 drop-shadow-sm"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="sidebarLogoBg"
          x1="0"
          y1="0"
          x2="40"
          y2="40"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#14b8a6" />
          <stop offset="100%" stopColor="#0f766e" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#sidebarLogoBg)" />
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="10"
        stroke="#ffffff"
        strokeOpacity="0.22"
        strokeWidth="1.2"
      />
      <path
        d="M22.5 8.5L12 22h7.6L17.5 31.5 28 18h-7.6l2.1-9.5z"
        fill="#ffffff"
      />
    </svg>
  );
}

const NAV_ITEMS = [
  { href: '/', label: 'Overview', icon: LayoutDashboard },
  { href: '/campaigns', label: 'Campaigns', icon: FolderKanban },
  { href: '/crm', label: 'CRM & Deals', icon: Briefcase },
  { href: '/history', label: 'Activity & History', icon: History },
  { href: '/whatsapp', label: 'WhatsApp & Branding', icon: MessageSquare },
  { href: '/team', label: 'Team', icon: Users },
] as const;

function SidebarContent({
  member,
  connected,
  onNavigate,
}: {
  member: Member;
  connected: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const [logoutError, setLogoutError] = useState('');
  async function signOut() {
    try {
      const response = await fetch('/api/auth/sign-out', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      if (!response.ok) throw new Error();
      window.location.replace('/login');
    } catch { setLogoutError('Unable to sign out. Please retry.'); }
  }

  function isRouteActive(href: string): boolean {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  }

  return (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        {/* Brand Lockup */}
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl px-2 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <AutoCloserLogo />
          <div className="leading-tight">
            <span className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white">
              Auto
              <span className="text-brand-600 dark:text-brand-400">
                Closer
              </span>
            </span>
            <p className="text-[11px] font-medium uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
              AI Outreach Engine
            </p>
          </div>
        </Link>

        {/* Primary CTA */}
        <Link
          href="/campaigns/new"
          onClick={onNavigate}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-brand-600/25 transition hover:bg-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <Plus className="h-[18px] w-[18px]" />
          New Campaign
        </Link>

        {/* Vertical Nav Links */}
        <nav aria-label="Primary navigation" className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            if (member.role !== 'owner' && (item.href === '/team' || item.href === '/whatsapp')) return null;
            const Icon = item.icon;
            const active = isRouteActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                  active
                    ? 'bg-brand-600 text-white shadow-sm shadow-brand-600/25'
                    : 'text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100'
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <section className="mt-auto px-2 py-5 text-sm">
        <p className="font-semibold">{member.name}</p>
        <p className="break-words text-xs text-zinc-500">{member.workspaceName} · {member.isSuperAdmin ? 'Super admin' : member.role}</p>
        <button type="button" className="mt-2 text-brand-600 underline" onClick={signOut}>Sign out</button>
        {logoutError && <p role="alert">{logoutError}</p>}
      </section>
      <div className="flex items-center justify-between gap-2 border-t border-zinc-200/80 pt-4 dark:border-zinc-800/80">
        <span
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${
            connected
              ? 'bg-brand-500/10 text-brand-700 ring-1 ring-brand-500/25 dark:text-brand-400'
              : 'bg-amber-500/10 text-amber-700 ring-1 ring-amber-500/25 dark:text-amber-400'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              connected
                ? 'animate-pulse bg-brand-500 dark:bg-brand-400'
                : 'bg-amber-500 dark:bg-amber-400'
            }`}
          />
          {connected ? 'Connected' : 'Offline'}
        </span>

        <ThemeToggle />
      </div>
    </div>
  );
}

export function Sidebar({ connected, member }: { connected: boolean; member: Member }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const scrolled = useScrolled();

  return (
    <>
      {/* Desktop Sticky Left Sidebar */}
      <aside className="glass-card hidden w-64 shrink-0 border-r border-zinc-200/80 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col dark:border-zinc-800/80">
        <SidebarContent connected={connected} member={member} />
      </aside>

      {/* Mobile Top Bar */}
      <header
        data-scrolled={scrolled}
        className="glass-header sticky top-0 z-40 flex items-center justify-between px-4 py-3 lg:hidden"
      >
        <Link href="/" className="flex items-center gap-2.5">
          <AutoCloserLogo />
          <span className="text-sm font-bold tracking-tight text-zinc-900 dark:text-white">
            Auto<span className="text-brand-600 dark:text-brand-400">Closer</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Sidebar */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-50 flex bg-black/50 backdrop-blur-xs lg:hidden"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="relative h-full w-72 border-r border-zinc-200 bg-white/95 shadow-2xl backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/95"
          >
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-4 rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContent
              member={member}
              connected={connected}
              onNavigate={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      )}
    </>
  );
}
