import Link from 'next/link';
import type { Metadata } from 'next';
import { Search, ArrowUpRight, Factory } from 'lucide-react';
import { listManufacturers, getFilterOptions } from '@/lib/queries';
import { usd, num } from '@/lib/format';
import { Panel, SectionHeading, Breadcrumbs, EmptyState } from '@/components/ui';
import { Flag } from '@/components/flag';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Defence manufacturers' };

export default async function ManufacturersPage({ searchParams }: { searchParams: { q?: string; country?: string } }) {
  const [rows, options] = await Promise.all([listManufacturers(searchParams), getFilterOptions()]);

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Industry' }]} />
      <SectionHeading
        eyebrow="Industrial base"
        title="Defence & aerospace manufacturers"
        description={`${rows.length} public company profiles with headquarters, category, revenue where published, programme portfolio and partnerships.`}
      />

      <Panel className="p-3">
        <form action="/manufacturers" className="flex flex-wrap items-center gap-2">
          <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded border border-line bg-ink px-2.5 py-1.5">
            <Search className="h-3.5 w-3.5 text-muted" />
            <input
              name="q"
              defaultValue={searchParams.q ?? ''}
              placeholder="Search manufacturers by name or capability…"
              className="w-full bg-transparent font-mono text-[11px] text-silver outline-none placeholder:text-muted/70"
            />
          </div>
          <select name="country" defaultValue={searchParams.country ?? ''} className="rounded border border-line bg-ink px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-silver outline-none">
            <option value="">All countries</option>
            {options.countries.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
          <button className="btn-primary" type="submit">Apply</button>
        </form>
      </Panel>

      {rows.length === 0 ? (
        <EmptyState title="No manufacturers match this search" hint="Try a broader term such as 'missiles' or 'shipbuilding'." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((m) => (
            <Link key={m.id} href={`/manufacturers/${m.slug}`} className="panel panel-hover group flex flex-col p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">{m.name}</p>
                  <p className="label mt-1"><Flag iso2={m.country.iso2} name={m.country.name} /> {m.country.name} · {m.hqCity ?? 'HQ not disclosed'}</p>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted transition-colors group-hover:text-accent2" />
              </div>
              <p className="mt-2 line-clamp-3 text-[11px] leading-relaxed text-muted">{m.summary}</p>
              <div className="mt-auto grid grid-cols-3 gap-2 border-t border-line pt-3">
                <div>
                  <p className="label">Revenue</p>
                  <p className="value text-xs">{usd(m.revenueUsd)}</p>
                </div>
                <div>
                  <p className="label">Staff</p>
                  <p className="value text-xs">{m.employees ? num(m.employees) : '—'}</p>
                </div>
                <div>
                  <p className="label">Records</p>
                  <p className="value text-xs">{m._count.programmes}</p>
                </div>
              </div>
              <p className="mt-2 flex items-center gap-1 font-mono text-[9px] uppercase tracking-widest text-muted">
                <Factory className="h-2.5 w-2.5" /> {m.industryCategory}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
