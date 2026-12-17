'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Plus, X, GitCompareArrows } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Flag } from '@/components/flag';

type Option = { slug: string; name: string; iso2: string };

export function CompareSelector({ options, selected }: { options: Option[]; selected: string[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const [picked, setPicked] = useState<string[]>(selected);

  function toggle(slug: string) {
    setPicked((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 4) return prev;
      return [...prev, slug];
    });
  }

  function apply() {
    const next = new URLSearchParams(params.toString());
    if (picked.length) next.set('c', picked.join(','));
    else next.delete('c');
    router.push(`/compare?${next.toString()}`);
  }

  return (
    <div className="panel p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="label">Select up to four countries</p>
        <button onClick={apply} className="btn-primary">
          <GitCompareArrows className="h-3.5 w-3.5" /> Compare {picked.length || ''}
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {options.map((o) => {
          const active = picked.includes(o.slug);
          return (
            <button
              key={o.slug}
              onClick={() => toggle(o.slug)}
              className={cn(
                'chip transition-colors',
                active ? 'border-accent/60 bg-accent/15 text-accent2' : 'border-line2 text-muted hover:border-line2 hover:text-silver'
              )}
            >
              <span aria-hidden><Flag iso2={o.iso2} name={o.name} /></span>
              {o.name}
              {active ? <X className="h-2.5 w-2.5" /> : <Plus className="h-2.5 w-2.5" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
