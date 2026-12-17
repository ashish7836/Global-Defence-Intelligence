'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Loader2 } from 'lucide-react';

type Suggestion = { type: string; label: string; sub: string; href: string };

export function SearchCommand({ autoFocus = false, placeholder = 'Search countries, programmes, manufacturers…' }) {
  const [q, setQ] = useState('');
  const [items, setItems] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (q.trim().length < 2) {
      setItems([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}&limit=7`, { signal: controller.signal });
        if (res.ok) {
          const data = await res.json();
          setItems(data.suggestions ?? []);
          setOpen(true);
        }
      } catch {
        /* aborted */
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [q]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!q.trim()) return;
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  }

  return (
    <div ref={boxRef} className="relative w-full md:w-72">
      <form onSubmit={submit}>
        <div className="flex items-center gap-2 rounded border border-line bg-ink px-2.5 py-1.5 transition-colors focus-within:border-accent/60">
          <Search className="h-3.5 w-3.5 shrink-0 text-muted" />
          <input
            value={q}
            autoFocus={autoFocus}
            onChange={(e) => setQ(e.target.value)}
            onFocus={() => items.length && setOpen(true)}
            placeholder={placeholder}
            aria-label="Search the database"
            className="w-full bg-transparent font-mono text-[11px] text-silver outline-none placeholder:text-muted/70"
          />
          {loading && <Loader2 className="h-3 w-3 animate-spin text-muted" />}
          <kbd className="hidden rounded border border-line px-1 font-mono text-[9px] text-muted md:block">↵</kbd>
        </div>
      </form>
      {open && items.length > 0 && (
        <div className="absolute right-0 top-full z-50 mt-2 w-[22rem] overflow-hidden rounded-lg border border-line2 bg-panel shadow-2xl">
          {items.map((s) => (
            <button
              key={s.href}
              onClick={() => {
                setOpen(false);
                router.push(s.href);
              }}
              className="flex w-full items-start gap-3 border-b border-line/60 px-3 py-2.5 text-left last:border-0 hover:bg-white/5"
            >
              <span className="mt-0.5 shrink-0 rounded border border-line2 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-muted">
                {s.type}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs text-silver">{s.label}</span>
                <span className="block truncate text-[10px] text-muted">{s.sub}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
