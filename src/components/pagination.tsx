import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Pagination({
  page, pageCount, params,
}: { page: number; pageCount: number; params: Record<string, string | undefined> }) {
  if (pageCount <= 1) return null;

  const build = (p: number) => {
    const next = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v && k !== 'page') next.set(k, v);
    });
    next.set('page', String(p));
    return `?${next.toString()}`;
  };

  const pages = Array.from({ length: pageCount }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === pageCount || Math.abs(p - page) <= 1
  );

  return (
    <nav className="flex items-center justify-between gap-3 border-t border-line px-1 py-3" aria-label="Pagination">
      <p className="font-mono text-[10px] uppercase tracking-widest text-muted">
        Page {page} of {pageCount}
      </p>
      <div className="flex items-center gap-1">
        <Link
          href={build(Math.max(1, page - 1))}
          aria-disabled={page === 1}
          className={cn('btn', page === 1 && 'pointer-events-none opacity-40')}
        >
          <ChevronLeft className="h-3 w-3" /> Prev
        </Link>
        {pages.map((p, i) => (
          <span key={p} className="flex items-center">
            {i > 0 && pages[i - 1] !== p - 1 && <span className="px-1 text-muted">…</span>}
            <Link
              href={build(p)}
              className={cn(
                'rounded border px-2 py-1 font-mono text-[10px] tabular-nums',
                p === page ? 'border-accent/60 bg-accent/15 text-accent2' : 'border-line2 text-muted hover:text-silver'
              )}
            >
              {p}
            </Link>
          </span>
        ))}
        <Link
          href={build(Math.min(pageCount, page + 1))}
          aria-disabled={page === pageCount}
          className={cn('btn', page === pageCount && 'pointer-events-none opacity-40')}
        >
          Next <ChevronRight className="h-3 w-3" />
        </Link>
      </div>
    </nav>
  );
}
