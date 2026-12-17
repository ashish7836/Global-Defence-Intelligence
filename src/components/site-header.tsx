'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X, ShieldHalf, Search, Lock, UserCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SearchCommand } from './search-command';

const NAV = [
  { href: '/', label: 'Dashboard' },
  { href: '/countries', label: 'Countries' },
  { href: '/branches/army', label: 'Branches' },
  { href: '/programmes', label: 'Programmes' },
  { href: '/manufacturers', label: 'Industry' },
  { href: '/economics', label: 'Economics' },
  { href: '/map', label: 'Map' },
  { href: '/compare', label: 'Compare' },
  { href: '/sources', label: 'Sources' },
];

export function SiteHeader({ user }: { user: { name: string; role: string } | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href.split('/').slice(0, 2).join('/'));

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-void/85 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-[1560px] items-center gap-3 px-4 py-3 md:px-8">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="relative flex h-8 w-8 items-center justify-center rounded border border-accent/40 bg-accent/10">
            <ShieldHalf className="h-4 w-4 text-accent2" strokeWidth={1.6} />
            <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 animate-pulseSoft rounded-full bg-jade" />
          </span>
          <span className="leading-none">
            <span className="block font-mono text-[13px] font-semibold tracking-[0.22em] text-white">GDI</span>
            <span className="mt-1 block font-mono text-[8px] uppercase tracking-[0.28em] text-muted">
              Global Defence Intelligence
            </span>
          </span>
        </Link>

        <nav className="ml-6 hidden items-center gap-0.5 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'relative rounded px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-widest transition-colors',
                isActive(item.href) ? 'text-white' : 'text-muted hover:text-silver'
              )}
            >
              {item.label}
              {isActive(item.href) && <span className="absolute inset-x-2 -bottom-[13px] h-px bg-accent" />}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden md:block">
            <SearchCommand />
          </div>
          <Link href="/search" className="btn md:hidden" aria-label="Search">
            <Search className="h-3.5 w-3.5" />
          </Link>
          {user ? (
            <Link href="/admin" className="hidden items-center gap-2 rounded border border-line2 bg-graphite/60 px-2.5 py-1.5 md:flex">
              <UserCircle2 className="h-3.5 w-3.5 text-jade" />
              <span className="font-mono text-[10px] uppercase tracking-widest text-silver">{user.role}</span>
            </Link>
          ) : (
            <Link href="/login" className="hidden items-center gap-2 rounded border border-line2 bg-graphite/60 px-2.5 py-1.5 md:flex hover:border-accent/50">
              <Lock className="h-3 w-3 text-muted" />
              <span className="font-mono text-[10px] uppercase tracking-widest text-silver">Analyst login</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="btn lg:hidden"
            aria-label="Toggle navigation"
            aria-expanded={open}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-line bg-ink/95 px-4 py-3 lg:hidden">
          <div className="mb-3 md:hidden">
            <SearchCommand />
          </div>
          <div className="grid grid-cols-2 gap-1">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  'rounded px-2 py-2 font-mono text-[11px] uppercase tracking-widest',
                  isActive(item.href) ? 'bg-white/5 text-white' : 'text-muted'
                )}
              >
                {item.label}
              </Link>
            ))}
            <Link href={user ? '/admin' : '/login'} onClick={() => setOpen(false)} className="rounded px-2 py-2 font-mono text-[11px] uppercase tracking-widest text-accent2">
              {user ? 'Admin console' : 'Analyst login'}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
