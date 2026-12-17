import Link from 'next/link';
import type { Metadata } from 'next';
import { Search, ArrowUpRight } from 'lucide-react';
import { listCountries, getRegions } from '@/lib/queries';
import { usd, pct, num } from '@/lib/format';
import { Panel, SectionHeading, Breadcrumbs, QualityBadge, EmptyState } from '@/components/ui';
import { Flag } from '@/components/flag';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Country database' };

export default async function CountriesPage({
  searchParams,
}: {
  searchParams: { region?: string; q?: string; sort?: string };
}) {
  const [{ rows, total }, regions] = await Promise.all([listCountries(searchParams), getRegions()]);
  const activeRegion = regions.find((r) => r.code === searchParams.region);

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Countries' }]} />
      <SectionHeading
        eyebrow="Country database"
        title={activeRegion ? `${activeRegion.name}` : 'All covered countries'}
        description={`${total} country profiles. Each record links force structure, aerospace and naval industry, procurement history, finance and sources.`}
      />

      <Panel className="p-3">
        <form className="flex flex-wrap items-center gap-2" action="/countries">
          <div className="flex flex-1 items-center gap-2 rounded border border-line bg-ink px-2.5 py-1.5">
            <Search className="h-3.5 w-3.5 text-muted" />
            <input
              name="q"
              defaultValue={searchParams.q ?? ''}
              placeholder="Search by country, capital or ISO code…"
              className="w-full bg-transparent font-mono text-[11px] text-silver outline-none placeholder:text-muted/70"
            />
          </div>
          <select name="region" defaultValue={searchParams.region ?? ''} className="rounded border border-line bg-ink px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-silver outline-none">
            <option value="">All regions</option>
            {regions.map((r) => (
              <option key={r.code} value={r.code}>{r.name} ({r._count.countries})</option>
            ))}
          </select>
          <select name="sort" defaultValue={searchParams.sort ?? 'budget'} className="rounded border border-line bg-ink px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-silver outline-none">
            <option value="budget">Sort: budget</option>
            <option value="name">Sort: name</option>
            <option value="personnel">Sort: personnel</option>
          </select>
          <button className="btn-primary" type="submit">Apply</button>
        </form>
      </Panel>

      {rows.length === 0 ? (
        <EmptyState title="No countries match this filter" hint="Try a different region or clear the search term." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((c) => (
            <Link key={c.id} href={`/countries/${c.slug}`} className="panel panel-hover group p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xl leading-none"><Flag iso2={c.iso2} name={c.name} /></span>
                    <p className="truncate text-sm font-medium text-white">{c.name}</p>
                    <span className="font-mono text-[9px] uppercase tracking-widest text-muted">{c.iso3}</span>
                  </div>
                  <p className="label mt-1.5">{c.region.name} · {c.capital}</p>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted transition-colors group-hover:text-accent2" />
              </div>

              <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-muted">{c.summary}</p>

              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-line pt-3">
                <div>
                  <p className="label">Budget</p>
                  <p className="value text-xs">{usd(c.defenceBudgetUsd)}</p>
                </div>
                <div>
                  <p className="label">GDP</p>
                  <p className="value text-xs">{pct(c.gdpSharePct)}</p>
                </div>
                <div>
                  <p className="label">Active</p>
                  <p className="value text-xs">{c.activePersonnel ? num(c.activePersonnel) : '—'}</p>
                </div>
              </div>

              <div className="mt-2 flex items-center justify-between">
                <p className="font-mono text-[9px] uppercase tracking-widest text-muted">
                  {c._count.programmes} programmes · {c._count.manufacturers} manufacturers
                </p>
                <QualityBadge quality={c.dataQuality} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
