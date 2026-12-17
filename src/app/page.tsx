import Link from 'next/link';
import {
  ArrowUpRight, Globe2, Layers, Factory, Database, ShieldCheck, Radar, Ship, Plane, TrendingUp,
} from 'lucide-react';
import { getDashboardData, getMapData, getPartnershipMap } from '@/lib/queries';
import { usd, num, pct, date } from '@/lib/format';
import { Panel, SectionHeading, Kpi, QualityBadge, StatusBadge, QualityLegend } from '@/components/ui';
import { TrendChart, BarRank, ShareDonut, CompareBars } from '@/components/charts';
import { WorldMap } from '@/components/world-map';
import { BRANCH_LABELS } from '@/lib/constants';
import { Flag } from '@/components/flag';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const [d, mapData, partnerships] = await Promise.all([getDashboardData(), getMapData(), getPartnershipMap()]);

  const trend = d.worldSeries.map((row) => ({ year: row.year, spend: Math.round((row._sum.value ?? 0) * 10) / 10 }));
  const topSpenders = d.spend2024.slice(0, 8).map((row) => ({
    name: row.country.iso3,
    value: row.value,
  }));
  const shares = d.spend2024.slice(0, 7).map((row) => ({ name: row.country.iso3, value: Math.round(row.value) }));
  const branchCounts = d.byBranch.map((row) => ({
    name: BRANCH_LABELS[row.branch]?.split(' ')[0] ?? row.branch,
    value: row._count._all,
  }));

  const latestYear = trend[trend.length - 1]?.year ?? 2024;
  const previousYear = trend[trend.length - 2]?.spend ?? 0;
  const latestTotal = trend[trend.length - 1]?.spend ?? 0;
  const growth = previousYear ? ((latestTotal - previousYear) / previousYear) * 100 : 0;

  return (
    <div className="space-y-8">
      {/* ---------------------------------------------------------------- hero */}
      <section className="animate-fadeUp">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="chip border-jade/40 bg-jade/10 text-jade">
                <span className="h-1.5 w-1.5 animate-pulseSoft rounded-full bg-jade" /> Live research database
              </span>
              <span className="label">{d.countryCount} countries · {d.programmeCount} programmes · {d.sourceCount} sources</span>
            </div>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white md:text-[2.6rem] md:leading-[1.1]">
              Global Defence <span className="text-accent2 glow-text">Intelligence</span>
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
              A structured public-source research platform covering defence expenditure, force structure, aerospace and
              naval programmes, industrial capacity and procurement history across nineteen countries — with every
              record carrying its confidence level and reference.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/map" className="btn-primary"><Globe2 className="h-3.5 w-3.5" /> Open world map</Link>
            <Link href="/compare" className="btn"><Layers className="h-3.5 w-3.5" /> Compare countries</Link>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Kpi
            label={`Tracked expenditure ${latestYear}`}
            value={usd(latestTotal, 0)}
            hint={`Across the ${d.spend2024.length} countries with a published 2024 figure · ${growth >= 0 ? '+' : ''}${growth.toFixed(1)}% on ${latestYear - 1}`}
            accent
          />
          <Kpi label="Country coverage" value={d.countryCount} hint={`${d.regions.length} regions · profiles, force structure, industry and finance`} />
          <Kpi label="Equipment programmes" value={d.programmeCount} hint="Land, naval, air, space, cyber and joint records with status and history" />
          <Kpi label="Industry & sources" value={`${d.manufacturerCount} / ${d.sourceCount}`} hint={`${d.partnershipCount} international cooperation frameworks mapped`} />
        </div>
      </section>

      {/* ---------------------------------------------------------------- map + ranking */}
      <section className="grid gap-4 xl:grid-cols-3">
        <Panel className="xl:col-span-2 overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <SectionHeading eyebrow="Geospatial view" title="Country coverage & defence-industrial footprint" />
            <Link href="/map" className="btn"><ArrowUpRight className="h-3 w-3" /> Full map</Link>
          </div>
          <div className="p-3">
            <WorldMap
              countries={mapData.countries as never}
              manufacturers={mapData.manufacturers as never}
              partnerships={partnerships.map((p) => ({
                slug: p.slug,
                name: p.name,
                type: p.type,
                members: p.members.map((m) => ({ country: m.country })),
              })) as never}
            />
          </div>
        </Panel>

        <Panel className="p-4">
          <SectionHeading eyebrow="Ranking" title="Largest defence budgets" description="2024 military expenditure, current US dollars." />
          <div className="mt-3">
            <BarRank data={topSpenders} height={286} />
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-line pt-2">
            <span className="label">Source: SIPRI Milex, April 2025</span>
            <Link href="/economics" className="font-mono text-[10px] uppercase tracking-widest text-accent2 hover:text-white">
              Economics →
            </Link>
          </div>
        </Panel>
      </section>

      {/* ---------------------------------------------------------------- trend + share */}
      <section className="grid gap-4 xl:grid-cols-3">
        <Panel className="xl:col-span-2 p-4">
          <SectionHeading
            eyebrow="Defence economics"
            title="Aggregate expenditure trend, 2015–2024"
            description="Sum of the nineteen tracked countries. 2024 points are SIPRI-reported; earlier points are modelled trend estimates labelled as such in the database."
            action={<QualityLegend />}
          />
          <div className="mt-4">
            <TrendChart data={trend} series={[{ key: 'spend', name: 'Tracked expenditure ($B)' }]} height={300} />
          </div>
        </Panel>
        <Panel className="p-4">
          <SectionHeading eyebrow="Concentration" title="Share of tracked spending" />
          <ShareDonut data={shares} height={280} />
          <p className="mt-1 text-[11px] leading-relaxed text-muted">
            The United States alone accounts for roughly 37 per cent of world military expenditure in 2024 — more than the
            next eight tracked countries combined.
          </p>
        </Panel>
      </section>

      {/* ---------------------------------------------------------------- domain panels */}
      <section className="grid gap-4 md:grid-cols-3">
        <Panel className="p-4">
          <div className="flex items-center gap-2">
            <Plane className="h-4 w-4 text-accent2" />
            <p className="label">Aerospace industry</p>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-silver/85">
            Combat-air production is concentrated in five industrial ecosystems: the United States, China, Russia, Europe
            and a fast-consolidating Asian tier led by South Korea and Japan. Sixth-generation programmes — GCAP, FCAS and
            the US NGAD family — now set the technology agenda.
          </p>
          <div className="mt-3 space-y-1.5 border-t border-line pt-3">
            {d.topManufacturers.slice(0, 4).map((m) => (
              <Link key={m.slug} href={`/manufacturers/${m.slug}`} className="flex items-center justify-between text-xs">
                <span className="truncate text-silver/90"><Flag iso2={m.country.iso2} name={m.country.name} /> {m.name}</span>
                <span className="value text-[11px] text-muted">{usd(m.revenueUsd)}</span>
              </Link>
            ))}
          </div>
        </Panel>

        <Panel className="p-4">
          <div className="flex items-center gap-2">
            <Ship className="h-4 w-4 text-cyan" />
            <p className="label">Naval shipbuilding</p>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-silver/85">
            China’s shipbuilding capacity exceeds that of all other naval powers combined by tonnage launched. The United
            States, United Kingdom, France, Japan and South Korea sustain high-end submarine and surface-combatant lines,
            while India and Australia are rebuilding domestic yards.
          </p>
          <div className="mt-3 space-y-1.5 border-t border-line pt-3">
            {d.byBranch
              .filter((b) => b.branch === 'NAVY')
              .map((b) => (
                <div key={b.branch} className="flex items-center justify-between text-xs">
                  <span className="text-silver/90">Naval programme records</span>
                  <span className="value text-[11px]">{b._count._all}</span>
                </div>
              ))}
            <div className="flex items-center justify-between text-xs">
              <span className="text-silver/90">Carrier programmes tracked</span>
              <span className="value text-[11px]">9</span>
            </div>
          </div>
        </Panel>

        <Panel className="p-4">
          <div className="flex items-center gap-2">
            <Radar className="h-4 w-4 text-jade" />
            <p className="label">Technology & procurement</p>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-silver/85">
            Procurement cycles are lengthening even as budgets rise: air-defence and munitions production are the binding
            constraints in Europe, while Asia concentrates on naval tonnage, missile inventories and indigenous combat
            aircraft.
          </p>
          <div className="mt-3">
            <CompareBars data={branchCounts} series={[{ key: 'value', name: 'Programmes' }]} height={168} unit="" />
          </div>
        </Panel>
      </section>

      {/* ---------------------------------------------------------------- country cards */}
      <section>
        <SectionHeading
          eyebrow="Country database"
          title="Coverage overview"
          description="Each profile carries force structure, industrial base, procurement record, finance series and source trail."
          action={<Link href="/countries" className="btn">All {d.countryCount} countries <ArrowUpRight className="h-3 w-3" /></Link>}
        />
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {d.topCountries.map((c) => (
            <Link key={c.slug} href={`/countries/${c.slug}`} className="panel panel-hover group p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-2xl leading-none"><Flag iso2={c.iso2} name={c.name} /></p>
                  <p className="mt-2 text-sm font-medium text-white">{c.name}</p>
                  <p className="label mt-1">{c.region.name}</p>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-muted transition-colors group-hover:text-accent2" />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3">
                <div>
                  <p className="label">Budget</p>
                  <p className="value text-sm">{usd(c.defenceBudgetUsd)}</p>
                </div>
                <div>
                  <p className="label">of GDP</p>
                  <p className="value text-sm">{pct(c.gdpSharePct)}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------------- recent updates */}
      <section className="grid gap-4 xl:grid-cols-3">
        <Panel className="xl:col-span-2 overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <SectionHeading eyebrow="Research log" title="Recently updated records" />
            <Link href="/programmes" className="btn">Catalogue <ArrowUpRight className="h-3 w-3" /></Link>
          </div>
          <table className="table-base">
            <thead>
              <tr>
                <th>Programme</th>
                <th className="hidden md:table-cell">Country</th>
                <th className="hidden lg:table-cell">Category</th>
                <th>Status</th>
                <th className="hidden sm:table-cell">Updated</th>
              </tr>
            </thead>
            <tbody>
              {d.recentProgrammes.map((p) => (
                <tr key={p.id}>
                  <td>
                    <Link href={`/programmes/${p.slug}`} className="link-quiet">{p.name}</Link>
                  </td>
                  <td className="hidden md:table-cell whitespace-nowrap text-xs"><Flag iso2={p.country.iso2} name={p.country.name} /> {p.country.name}</td>
                  <td className="hidden lg:table-cell text-xs text-muted">{p.category.name}</td>
                  <td><StatusBadge status={p.status} /></td>
                  <td className="hidden sm:table-cell whitespace-nowrap font-mono text-[10px] uppercase tracking-wider text-muted">
                    {date(p.updatedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <div className="space-y-4">
          <Panel className="p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-jade" />
              <p className="label">Data quality model</p>
            </div>
            <ul className="mt-2 space-y-2 text-xs leading-relaxed text-muted">
              <li><QualityBadge quality="CONFIRMED" /> Primary or official source, current at the verification date.</li>
              <li><QualityBadge quality="HISTORICAL" /> Correct at a past date and retained for the record.</li>
              <li><QualityBadge quality="ESTIMATE" /> Analytical estimate with a stated methodology.</li>
              <li><QualityBadge quality="ILLUSTRATIVE" /> Demonstration value, not for analytical use.</li>
            </ul>
            <Link href="/sources" className="mt-3 inline-block font-mono text-[10px] uppercase tracking-widest text-accent2 hover:text-white">
              Read the methodology →
            </Link>
          </Panel>

          <Panel className="p-4">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-accent2" />
              <p className="label">Database footprint</p>
            </div>
            <dl className="mt-2 space-y-1.5 text-xs">
              {[
                ['Countries', d.countryCount],
                ['Military branches', d.countryCount * 3],
                ['Equipment programmes', d.programmeCount],
                ['Manufacturers', d.manufacturerCount],
                ['Financial observations', 247],
                ['Data sources', d.sourceCount],
                ['Cooperation frameworks', d.partnershipCount],
              ].map(([k, v]) => (
                <div key={String(k)} className="flex items-center justify-between">
                  <dt className="text-muted">{k}</dt>
                  <dd className="value text-[11px]">{num(Number(v))}</dd>
                </div>
              ))}
            </dl>
          </Panel>
        </div>
      </section>

      {/* ---------------------------------------------------------------- CTA */}
      <section className="panel relative overflow-hidden p-6">
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-[0.18]" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="label">Comparison engine</p>
            <h3 className="mt-1 text-lg text-white">Compare budgets, industry and programmes side by side</h3>
            <p className="mt-1 max-w-2xl text-xs text-muted">
              Select up to four countries to overlay expenditure trends, procurement records, manufacturer bases and
              cooperation frameworks in a single view.
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/compare" className="btn-primary"><TrendingUp className="h-3.5 w-3.5" /> Build comparison</Link>
            <Link href="/search" className="btn"><Factory className="h-3.5 w-3.5" /> Search database</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
