import Link from 'next/link';
import type { Metadata } from 'next';
import { getEconomicsData } from '@/lib/queries';
import { usd, pct, num } from '@/lib/format';
import { Panel, SectionHeading, Breadcrumbs, QualityBadge, QualityLegend } from '@/components/ui';
import { TrendChart, LineTrend, BarRank } from '@/components/charts';
import { Flag } from '@/components/flag';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Defence economics' };

export default async function EconomicsPage() {
  const { series, countries, shares, quality, expenditure } = await getEconomicsData();

  const top = countries.filter((c) => c.defenceBudgetUsd != null).slice(0, 10);
  const rankData = top.map((c) => ({ name: c.name.length > 16 ? c.name.slice(0, 15) + '…' : c.name, value: c.defenceBudgetUsd as number }));
  const burden = countries
    .filter((c) => c.gdpSharePct != null)
    .sort((a, b) => (b.gdpSharePct as number) - (a.gdpSharePct as number))
    .slice(0, 10)
    .map((c) => ({ name: c.name.length > 16 ? c.name.slice(0, 15) + '…' : c.name, value: c.gdpSharePct as number }));

  const total2024 = series.length ? (series[series.length - 1] as Record<string, number>) : {};
  const trackedTotal = Object.entries(total2024)
    .filter(([k]) => k !== 'year')
    .reduce((a, [, v]) => a + Number(v), 0);

  const seriesDefs = top.slice(0, 5).map((c) => ({ key: c.slug, name: c.name }));

  const rnd = shares.filter((s) => s.metric === 'RND_SPEND').sort((a, b) => b.value - a.value).slice(0, 8);
  const proc = shares.filter((s) => s.metric === 'PROCUREMENT_SPEND').sort((a, b) => b.value - a.value).slice(0, 8);

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Defence economics' }]} />
      <SectionHeading
        eyebrow="Financial analytics"
        title="Defence economics dashboard"
        description="Expenditure, national burden, procurement and research investment across the tracked countries. Every series carries its currency, reporting year, source and methodology."
        action={<QualityLegend />}
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Tracked expenditure 2024', value: usd(trackedTotal, 0), hint: 'Sum of the tracked countries with a published 2024 figure' },
          { label: 'Highest national burden', value: pct(Math.max(...countries.map((c) => c.gdpSharePct ?? 0))), hint: 'Military expenditure as a share of GDP' },
          { label: 'Countries tracked', value: countries.length, hint: 'Each with a ten-year expenditure series' },
          { label: 'Observations', value: num(expenditure.length), hint: 'Country-year financial records in the database' },
        ].map((k) => (
          <Panel key={k.label} className="p-4">
            <p className="label">{k.label}</p>
            <p className="kpi mt-2">{k.value}</p>
            <p className="mt-1 text-[11px] leading-snug text-muted">{k.hint}</p>
          </Panel>
        ))}
      </div>

      <Panel className="p-4">
        <SectionHeading
          eyebrow="Aggregate"
          title="Military expenditure by country, 2015–2024"
          description="Current US dollars, billions. 2024 observations are SIPRI-reported where published; earlier points are modelled trend estimates."
        />
        <div className="mt-4">
          <LineTrend data={series} series={seriesDefs} height={340} />
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-3 border-t border-line pt-2">
          <span className="label">Confidence distribution</span>
          {Object.entries(quality).map(([q, count]) => (
            <span key={q} className="flex items-center gap-1.5">
              <QualityBadge quality={q} />
              <span className="font-mono text-[10px] text-muted">{count}</span>
            </span>
          ))}
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel className="p-4">
          <SectionHeading eyebrow="Ranking" title="Largest 2024 budgets" description="Current US dollars, billions." />
          <div className="mt-3"><BarRank data={rankData} height={320} /></div>
        </Panel>
        <Panel className="p-4">
          <SectionHeading eyebrow="Burden" title="Expenditure as a share of GDP" description="SIPRI 2024 basis; higher values indicate a heavier relative burden." />
          <div className="mt-3"><BarRank data={burden} height={320} unit="" color="#e0a458" /></div>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel className="p-4">
          <SectionHeading eyebrow="Investment" title="Illustrative R&D spending" description="Demonstration splits applying an assumed 11% share of total expenditure — not official R&D figures." />
          <table className="table-base mt-3">
            <thead><tr><th>Country</th><th>Value</th><th>Year</th><th>Confidence</th></tr></thead>
            <tbody>
              {rnd.map((r) => (
                <tr key={r.id}>
                  <td className="text-xs"><Flag iso2={r.country.iso2} name={r.country.name} /> {r.country.name}</td>
                  <td className="value text-xs">{usd(r.value)}</td>
                  <td className="font-mono text-[10px] text-muted">{r.year}</td>
                  <td><QualityBadge quality={r.dataQuality} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
        <Panel className="p-4">
          <SectionHeading eyebrow="Procurement" title="Illustrative procurement spending" description="Demonstration splits applying an assumed 27% share of total expenditure — replace with national budget documentation." />
          <table className="table-base mt-3">
            <thead><tr><th>Country</th><th>Value</th><th>Year</th><th>Confidence</th></tr></thead>
            <tbody>
              {proc.map((r) => (
                <tr key={r.id}>
                  <td className="text-xs"><Flag iso2={r.country.iso2} name={r.country.name} /> {r.country.name}</td>
                  <td className="value text-xs">{usd(r.value)}</td>
                  <td className="font-mono text-[10px] text-muted">{r.year}</td>
                  <td><QualityBadge quality={r.dataQuality} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </div>

      <Panel className="overflow-hidden">
        <div className="border-b border-line px-4 py-2.5">
          <p className="label">Country financial summary · methodology and source</p>
        </div>
        <div className="overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Country</th><th>Region</th><th>2024 expenditure</th><th>% of GDP</th><th>Source</th><th>Methodology</th>
              </tr>
            </thead>
            <tbody>
              {countries.map((c) => (
                <tr key={c.slug}>
                  <td className="whitespace-nowrap text-xs">
                    <Link href={`/countries/${c.slug}`} className="link-quiet"><Flag iso2={c.iso2} name={c.name} /> {c.name}</Link>
                  </td>
                  <td className="text-xs text-muted">{c.region.name}</td>
                  <td className="value text-xs">{usd(c.defenceBudgetUsd)}</td>
                  <td className="value text-xs">{pct(c.gdpSharePct)}</td>
                  <td className="text-[11px] text-muted">SIPRI Milex (Apr 2025)</td>
                  <td className="text-[11px] text-muted">Current prices and exchange rates; IMF GDP basis for the share</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
