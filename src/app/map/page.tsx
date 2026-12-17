import type { Metadata } from 'next';
import Link from 'next/link';
import { getMapData, getPartnershipMap } from '@/lib/queries';
import { usd, pct } from '@/lib/format';
import { Panel, SectionHeading, Breadcrumbs } from '@/components/ui';
import { WorldMap } from '@/components/world-map';
import { Flag } from '@/components/flag';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Interactive world map' };

export default async function MapPage() {
  const [{ countries, manufacturers }, partnerships] = await Promise.all([getMapData(), getPartnershipMap()]);

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'World map' }]} />
      <SectionHeading
        eyebrow="Geospatial"
        title="Interactive coverage map"
        description="Country markers scale with reported defence expenditure. Select a marker to draw its cooperation frameworks; enable industry sites to overlay manufacturer headquarters at an institutional level."
      />

      <Panel className="p-3">
        <WorldMap
          countries={countries as never}
          manufacturers={manufacturers as never}
          partnerships={partnerships.map((p) => ({
            slug: p.slug,
            name: p.name,
            type: p.type,
            members: p.members.map((m) => ({ country: m.country })),
          })) as never}
        />
      </Panel>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="p-4 lg:col-span-2">
          <SectionHeading eyebrow="Coverage" title="Country markers" description="Click through to a full profile. Nothing on this map represents operational deployment, basing or force posture." />
          <div className="mt-3 grid gap-1.5 sm:grid-cols-2 xl:grid-cols-3">
            {countries.map((c) => (
              <Link key={c.slug} href={`/countries/${c.slug}`} className="flex items-center justify-between rounded border border-line px-2.5 py-1.5 hover:border-accent/40">
                <span className="truncate text-xs text-silver"><Flag iso2={c.iso2} name={c.name} /> {c.name}</span>
                <span className="value shrink-0 text-[10px] text-muted">{usd(c.defenceBudgetUsd, 0)}</span>
              </Link>
            ))}
          </div>
        </Panel>
        <Panel className="p-4">
          <SectionHeading eyebrow="Cooperation" title="Frameworks mapped" />
          <ul className="mt-3 space-y-2">
            {partnerships.slice(0, 12).map((p) => (
              <li key={p.id} className="border-b border-line/60 pb-1.5 last:border-0">
                <p className="text-xs text-silver">{p.name}</p>
                <p className="font-mono text-[9px] uppercase tracking-widest text-muted">
                  {p.type.replace('_', ' ').toLowerCase()} · {p.members.length} tracked members
                </p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel className="p-4">
        <SectionHeading eyebrow="Regional breakdown" title="Tracked countries by region" />
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {Object.entries(
            countries.reduce<Record<string, { count: number; budget: number }>>((acc, c) => {
              const key = c.region.name;
              acc[key] = { count: (acc[key]?.count ?? 0) + 1, budget: (acc[key]?.budget ?? 0) + (c.defenceBudgetUsd ?? 0) };
              return acc;
            }, {})
          ).map(([region, v]) => (
            <div key={region} className="rounded border border-line bg-ink/60 p-3">
              <p className="label">{region}</p>
              <p className="value mt-1 text-sm">{v.count} countries</p>
              <p className="font-mono text-[10px] text-muted">{usd(v.budget, 0)} tracked</p>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
