'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useCallback } from 'react';
import { X } from 'lucide-react';

export type FilterDef = {
  key: string;
  label: string;
  options: { value: string; label: string }[];
};

export function FilterBar({ filters }: { filters: FilterDef[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const update = useCallback(
    (key: string, value: string) => {
      const next = new URLSearchParams(params.toString());
      if (value) next.set(key, value);
      else next.delete(key);
      next.delete('page');
      router.push(`${pathname}?${next.toString()}`);
    },
    [params, pathname, router]
  );

  const active = filters.filter((f) => params.get(f.key));

  return (
    <div className="flex flex-wrap items-center gap-2">
      {filters.map((f) => (
        <label key={f.key} className="relative">
          <span className="sr-only">{f.label}</span>
          <select
            value={params.get(f.key) ?? ''}
            onChange={(e) => update(f.key, e.target.value)}
            className="appearance-none rounded border border-line bg-ink px-2.5 py-1.5 pr-7 font-mono text-[10px] uppercase tracking-widest text-silver outline-none transition-colors hover:border-line2 focus:border-accent/60"
          >
            <option value="">{f.label}: all</option>
            {f.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[8px] text-muted">▾</span>
        </label>
      ))}
      {active.length > 0 && (
        <button onClick={() => router.push(pathname)} className="chip border-line2 text-muted hover:text-silver">
          <X className="h-3 w-3" /> Clear filters
        </button>
      )}
    </div>
  );
}
