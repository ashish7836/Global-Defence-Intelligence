import type { Metadata } from 'next';
import Link from 'next/link';
import { compareCountries, getFilterOptions } from '@/lib/queries';
import { usd, pct, num } from '@/lib/format';
import { Panel, SectionHeading, Breadcrumbs, StatusBadge } from '@/components/ui';
import { CompareBars, LineTrend } from '@/components/charts';
import { CompareSelector } from '@/components/compare-selector';
import { Flag } from '@/components/flag';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Country comparison' };

export default async function ComparePage({ searchParams }: { searchParams: { c?: string } }) {
  const slugs = (searchParams.c ?? 'india,usa,china').split(',').filter(Boolean);
  const [rows, options] = await Promise.all([compareCountries(slugs), getFilterOptions()]);

  const chartData = rows.map((c) => ({
    name: c!.iso3,
    budget: c!.defenceBudgetUsd ?? 0,
    gdp: c!.gdpSharePct ?? 0,
    programmes: c!._count.programmes,
    manufacturers: c!._count.manufacturers,
  }));

  const years = new Set<number>();
  rows.forEach((c) => c?.finance.forEach((f) => years.add(f.year)));
  const trend = Array.from(years)
    .sort((a, b) => a - b)
    .map((year) => {
      const entry: Record<string, number> = { year };
      rows.forEach((c) => {
        const point = c?.finance.find((f) => f.year === year);
        if (point) entry[c!.slug] = point.value;
      });
      return entry;
    });

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Compare' }]} />
      <SectionHeading
        eyebrow="Comparison engine"
        title="Country comparison"
        description="Overlay budgets, national burden, programme counts, manufacturer bases and cooperation frameworks for up to four countries."
      />

      <CompareSelector
        options={options.countries.map((c) => ({ slug: c.slug, name: c.name, iso2: c.iso2 }))}
        selected={slugs}
      />

      {rows.length === 0 ? (
        <Panel className="p-6 text-sm text-muted">Select at least one country to build a comparison.</Panel>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel className="p-4">
              <SectionHeading eyebrow="Budgets" title="2024 military expenditure" description="Current US dollars, billions." />
              <div className="mt-3"><CompareBars data={chartData} series={[{ key: 'budget', name: 'Budget ($B)' }]} height={280} /></div>
            </Panel>
            <Panel className="p-4">
              <SectionHeading eyebrow="Burden" title="Share of GDP" description="Percent of GDP, SIPRI 2024 basis." />
              <div className="mt-3"><CompareBars data={chartData} series={[{ key: 'gdp', name: '% of GDP' }]} height={280} unit="" /></div>
            </Panel>
          </div>

          <Panel className="p-4">
            <SectionHeading eyebrow="Trend" title="Expenditure trajectories, 2015–2024" />
            <div className="mt-3">
              <LineTrend data={trend} series={rows.map((c) => ({ key: c!.slug, name: c!.name }))} height={300} />
            </div>
          </Panel>

          <Panel className="overflow-hidden">
            <div className="border-b border-line px-4 py-2.5"><p className="label">Side-by-side indicators</p></div>
            <div className="overflow-x-auto">
              <table className="table-base">
                <thead>
                  <tr>
                    <th>Indicator</th>
                    {rows.map((c) => (
                      <th key={c!.slug} className="whitespace-nowrap"><Flag iso2={c!.iso2} name={c!.name} /> {c!.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: 'Region', get: (c: NonNullable<(typeof rows)[number]>) => c.region.name },
                    { label: 'Defence budget 2024', get: (c: NonNullable<(typeof rows)[number]>) => usd(c.defenceBudgetUsd) },
                    { label: 'Share of GDP', get: (c: NonNullable<(typeof rows)[number]>) => pct(c.gdpSharePct) },
                    { label: 'Active personnel', get: (c: NonNullable<(typeof rows)[number]>) => (c.activePersonnel ? num(c.activePersonnel) : '—') },
                    { label: 'Programme records', get: (c: NonNullable<(typeof rows)[number]>) => String(c._count.programmes) },
                    { label: 'Manufacturers', get: (c: NonNullable<(typeof rows)[number]>) => String(c._count.manufacturers) },
                    { label: 'Procurement programmes', get: (c: NonNullable<(typeof rows)[number]>) => String(c._count.procurements) },
                    {
                      label: 'Largest contractor',
                      get: (c: NonNullable<(typeof rows)[number]>) =>
                        c.manufacturers.slice().sort((a, b) => (b.revenueUsd ?? 0) - (a.revenueUsd ?? 0))[0]?.name ?? '—',
                    },
                    {
                      label: 'Cooperation frameworks',
                      get: (c: NonNullable<(typeof rows)[number]>) => c.partnerships.map((p) => p.partnership.name).slice(0, 3).join(', ') || '—',
                    },
                  ].map((row) => (
                    <tr key={row.label}>
                      <td className="whitespace-nowrap text-xs text-muted">{row.label}</td>
                      {rows.map((c) => (
                        <td key={c!.slug + row.label} className="text-xs text-silver/90">{row.get(c!)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {rows.map((c) => (
              <Panel key={c!.slug} className="p-4">
                <div className="flex items-center gap-2">
                  <Flag iso2={c!.iso2} name={c!.name} size="md" />
                  <Link href={`/countries/${c!.slug}`} className="text-sm text-white hover:text-accent2">{c!.name}</Link>
                </div>
                <p className="mt-2 line-clamp-3 text-[11px] leading-relaxed text-muted">{c!.summary}</p>
                <div className="mt-3 space-y-1.5 border-t border-line pt-2">
                  {c!.procurements.slice(0, 3).map((p) => (
                    <div key={p.id} className="flex items-center justify-between gap-2">
                      <span className="truncate text-[11px] text-silver/85">{p.name}</span>
                      <StatusBadge status={p.status} />
                    </div>
                  ))}
                </div>
              </Panel>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
