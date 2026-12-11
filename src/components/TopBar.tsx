'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, Plus } from 'lucide-react';
import type { Member } from '@/lib/session';

const SECTIONS: Array<{ prefix: string; label: string }> = [
  { prefix: '/campaigns/new', label: 'New Campaign' },
  { prefix: '/campaigns', label: 'Campaigns' },
  { prefix: '/crm', label: 'CRM & Deals' },
  { prefix: '/history', label: 'Activity & History' },
  { prefix: '/whatsapp', label: 'WhatsApp & Branding' },
  { prefix: '/team', label: 'Team' },
];

function sectionLabel(pathname: string): string {
  if (pathname === '/') return 'Overview';
  return SECTIONS.find((s) => pathname.startsWith(s.prefix))?.label ?? 'Overview';
}

function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || '?'
  );
}

export function useScrolled(threshold = 8): boolean {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > threshold);
    }
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [threshold]);
  return scrolled;
}

export function TopBar({ member }: { member: Member }) {
  const pathname = usePathname();
  const scrolled = useScrolled();
  const label = sectionLabel(pathname);

  return (
    <header
      data-scrolled={scrolled}
      className="glass-header sticky top-0 z-30 hidden lg:block"
    >
      <div className="flex h-16 items-center justify-between gap-4 px-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
          <span className="font-medium text-zinc-500 dark:text-zinc-400">
            {member.workspaceName}
          </span>
          <ChevronRight className="h-4 w-4 text-zinc-400 dark:text-zinc-600" />
          <span className="font-semibold text-zinc-900 dark:text-white">{label}</span>
        </nav>

        <div className="flex items-center gap-3">
          {!pathname.startsWith('/campaigns/new') && (
            <Link
              href="/campaigns/new"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/50 bg-white/40 px-3.5 py-1.5 text-xs font-semibold text-zinc-800 shadow-sm backdrop-blur-md transition hover:bg-white/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-white/10 dark:bg-white/5 dark:text-zinc-100 dark:hover:bg-white/10"
            >
              <Plus className="h-3.5 w-3.5" />
              New Campaign
            </Link>
          )}

          <div className="flex items-center gap-2.5 rounded-full border border-white/50 bg-white/30 py-1 pl-1 pr-3.5 backdrop-blur-md dark:border-white/10 dark:bg-white/5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-linear-to-br from-brand-500 to-brand-700 text-[11px] font-bold text-white">
              {initials(member.name)}
            </span>
            <div className="leading-tight">
              <p className="text-xs font-semibold text-zinc-900 dark:text-white">{member.name}</p>
              <p className="text-[10px] capitalize text-zinc-500 dark:text-zinc-400">
                {member.isSuperAdmin ? 'Super admin' : member.role}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
