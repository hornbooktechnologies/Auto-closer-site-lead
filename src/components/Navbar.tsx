'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Briefcase,
  FolderKanban,
  LayoutDashboard,
  MessageSquare,
  Plus,
} from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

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
          id="navLogoBg"
          x1="0"
          y1="0"
          x2="40"
          y2="40"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#0f766e" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#navLogoBg)" />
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
  { href: '/crm', label: 'CRM', icon: Briefcase },
  { href: '/whatsapp', label: 'WhatsApp', icon: MessageSquare },
] as const;

export function Navbar({ connected }: { connected: boolean }) {
  const pathname = usePathname();
  const activeIndex = pathname.startsWith('/campaigns')
    ? 1
    : pathname.startsWith('/crm')
      ? 2
      : pathname.startsWith('/whatsapp')
        ? 3
        : 0;

  const navRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(
    null
  );

  useEffect(() => {
    const activeEl = itemRefs.current[activeIndex];
    if (!activeEl) return;
    setIndicator({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
    });
  }, [activeIndex]);

  useEffect(() => {
    function handleResize() {
      const activeEl = itemRefs.current[activeIndex];
      if (!activeEl) return;
      setIndicator({
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
      });
    }
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [activeIndex]);

  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 8);
    }
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      data-scrolled={scrolled}
      className="glass-header sticky top-0 z-40"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3">
        {/* Brand Lockup */}
        <Link
          href="/"
          className="group flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <AutoCloserLogo />
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="text-[15px] font-bold tracking-tight text-zinc-900 dark:text-white">
                Auto<span className="text-brand-600 dark:text-brand-400">Closer</span>
              </span>
            </div>
            <p className="hidden text-[10px] font-medium uppercase tracking-widest text-zinc-400 sm:block dark:text-zinc-500">
              AI Outreach Engine
            </p>
          </div>
        </Link>

        {/* Smooth Sliding Segmented Pill Navigation */}
        <nav
          ref={navRef}
          aria-label="Primary navigation"
          className="relative flex items-center gap-1 rounded-full border border-white/50 bg-white/30 p-1 shadow-inner shadow-zinc-900/5 backdrop-blur-md dark:border-white/10 dark:bg-white/5"
        >
          {indicator && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-brand-600 shadow-sm shadow-brand-600/30 transition-all duration-300 ease-out"
              style={{
                width: `${indicator.width}px`,
                transform: `translateX(${indicator.left}px)`,
              }}
            />
          )}

          {NAV_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            const isActive = idx === activeIndex;
            return (
              <Link
                key={item.href}
                href={item.href}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative z-10 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                  isActive
                    ? 'text-white'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/campaigns/new"
            className="hidden items-center gap-1.5 rounded-full bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:bg-brand-600 dark:hover:bg-brand-500 md:inline-flex"
          >
            <Plus className="h-3.5 w-3.5" />
            New Campaign
          </Link>

          <ThemeToggle />

          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${
              connected
                ? 'bg-brand-500/10 text-brand-700 ring-1 ring-brand-500/25 dark:text-brand-400'
                : 'bg-amber-500/10 text-amber-700 ring-1 ring-amber-500/25 dark:text-amber-400'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                connected
                  ? 'animate-pulse bg-brand-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] dark:bg-brand-400'
                  : 'bg-amber-500 dark:bg-amber-400'
              }`}
            />
            <span className="hidden sm:inline">
              {connected ? 'Connected' : 'Offline'}
            </span>
          </span>
        </div>
      </div>
    </header>
  );
}
