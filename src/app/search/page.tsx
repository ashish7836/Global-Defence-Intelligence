import Link from 'next/link';
import type { Metadata } from 'next';
import { Search as SearchIcon } from 'lucide-react';
import { globalSearch } from '@/lib/queries';
import { prisma } from '@/lib/db';
import { Panel, SectionHeading, Breadcrumbs, EmptyState, StatusBadge } from '@/components/ui';
import { Flag } from '@/components/flag';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Search' };

export default async function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const q = (searchParams.q ?? '').trim();
  const results = q ? await globalSearch(q) : { countries: [], programmes: [], manufacturers: [], sources: [] };
  const total =
    results.countries.length + results.programmes.length + results.manufacturers.length + results.sources.length;

  const history = await prisma.searchQuery.findMany({ orderBy: { createdAt: 'desc' }, take: 8, distinct: ['query'] });

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Search' }]} />
      <SectionHeading
        eyebrow="Global search"
        title="Search the database"
        description="Countries, equipment programmes, manufacturers, aircraft and naval programmes, defence technology and reference sources."
      />

      <Panel className="p-3">
        <form action="/search" className="flex items-center gap-2">
          <div className="flex flex-1 items-center gap-2 rounded border border-line bg-ink px-3 py-2">
            <SearchIcon className="h-4 w-4 text-muted" />
            <input
              name="q"
              defaultValue={q}
              autoFocus
              placeholder="e.g. frigate, Rafale, Rheinmetall, ballistic missile, Japan…"
              className="w-full bg-transparent text-sm text-silver outline-none placeholder:text-muted/70"
            />
          </div>
          <button className="btn-primary" type="submit">Search</button>
        </form>
        {history.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="label">Recent</span>
            {history.map((h) => (
              <Link key={h.id} href={`/search?q=${encodeURIComponent(h.query)}`} className="chip border-line2 text-muted hover:text-silver">
                {h.query}
              </Link>
            ))}
          </div>
        )}
      </Panel>

      {!q && (
        <Panel className="p-6">
          <p className="label">Try a query</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {['frigate', 'Rafale', 'Rheinmetall', 'ballistic missile', 'Japan', 'submarine', 'air defence', 'SIPRI'].map((s) => (
              <Link key={s} href={`/search?q=${encodeURIComponent(s)}`} className="chip border-line2 text-muted hover:text-silver">
                {s}
              </Link>
            ))}
          </div>
        </Panel>
      )}

      {q && total === 0 && (
        <EmptyState title={`No results for “${q}”`} hint="Try a shorter term, a manufacturer name, or a platform family." />
      )}

      {q && total > 0 && (
        <div className="space-y-4">
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted">{total} results for “{q}”</p>

          {results.countries.length > 0 && (
            <Panel className="overflow-hidden">
              <div className="border-b border-line px-4 py-2"><p className="label">Countries · {results.countries.length}</p></div>
              <ul className="divide-y divide-line/60">
                {results.countries.map((c) => (
                  <li key={c.slug} className="px-4 py-3">
                    <Link href={`/countries/${c.slug}`} className="text-sm text-white hover:text-accent2"><Flag iso2={c.iso2} name={c.name} /> {c.name}</Link>
                    <p className="mt-0.5 line-clamp-2 text-[11px] text-muted">{c.summary}</p>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          {results.programmes.length > 0 && (
            <Panel className="overflow-hidden">
              <div className="border-b border-line px-4 py-2"><p className="label">Programmes · {results.programmes.length}</p></div>
              <ul className="divide-y divide-line/60">
                {results.programmes.map((p) => (
                  <li key={p.id} className="flex items-start justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                      <Link href={`/programmes/${p.slug}`} className="text-sm text-white hover:text-accent2">{p.name}</Link>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-muted">{p.description}</p>
                      <p className="mt-1 font-mono text-[9px] uppercase tracking-widest text-muted">
                        <Flag iso2={p.country.iso2} name={p.country.name} /> {p.country.name} · {p.category.name}
                      </p>
                    </div>
                    <StatusBadge status={p.status} />
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          {results.manufacturers.length > 0 && (
            <Panel className="overflow-hidden">
              <div className="border-b border-line px-4 py-2"><p className="label">Manufacturers · {results.manufacturers.length}</p></div>
              <ul className="divide-y divide-line/60">
                {results.manufacturers.map((m) => (
                  <li key={m.id} className="px-4 py-3">
                    <Link href={`/manufacturers/${m.slug}`} className="text-sm text-white hover:text-accent2">{m.name}</Link>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-muted"><Flag iso2={m.country.iso2} name={m.country.name} /> {m.country.name} · {m.summary}</p>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          {results.sources.length > 0 && (
            <Panel className="overflow-hidden">
              <div className="border-b border-line px-4 py-2"><p className="label">Sources · {results.sources.length}</p></div>
              <ul className="divide-y divide-line/60">
                {results.sources.map((s) => (
                  <li key={s.id} className="px-4 py-3">
                    <a href={s.url} target="_blank" rel="noreferrer noopener" className="text-sm text-white hover:text-accent2">{s.title}</a>
                    <p className="mt-0.5 font-mono text-[9px] uppercase tracking-widest text-muted">{s.publisher} · {s.sourceType.toLowerCase()}</p>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      )}
    </div>
  );
}
