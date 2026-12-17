import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Shield, Ship, Plane, Cpu } from 'lucide-react';
import { getBranchResearch } from '@/lib/queries';
import { Panel, SectionHeading, Breadcrumbs, StatusBadge, EmptyState } from '@/components/ui';
import { BarRank } from '@/components/charts';
import { cn } from '@/lib/utils';
import { Flag } from '@/components/flag';

const DOMAINS = {
  army: {
    title: 'Army & land systems',
    icon: Shield,
    intro:
      'Land-systems research covering main battle tanks, infantry fighting vehicles, artillery and rocket systems, ground-based air defence and armoured utility platforms. Records document manufacturers, broad classifications, programme status and publicly reported acquisition history.',
    note: 'Analysis is limited to publicly documented programme and industry information. No deployment, tactical or vulnerability data is included.',
  },
  navy: {
    title: 'Navy & maritime industry',
    icon: Ship,
    intro:
      'Naval construction research across aircraft carriers, destroyers, frigates, corvettes, amphibious and landing ships, submarines and mine countermeasures, together with the shipbuilding companies and maritime technology behind them.',
    note: 'Shipbuilding capacity, programme status and contract history only — no operational characteristics or deployment information.',
  },
  air: {
    title: 'Air force & aerospace',
    icon: Plane,
    intro:
      'Aerospace research covering fighter, transport, tanker, trainer and rotary-wing programmes, airborne early warning, unmanned systems and the manufacturers behind them, with development and procurement history.',
    note: 'Performance and capability descriptions are limited to what manufacturers and governments publish.',
  },
  technology: {
    title: 'Defence technology',
    icon: Cpu,
    intro:
      'Research records on radar and sensor systems, communications, satellite systems, cyber and information security, artificial intelligence and autonomy, electronic warfare and unmanned systems research.',
    note: 'Technology records describe publicly announced programmes and industrial capability, not implementation detail or vulnerabilities.',
  },
} as const;

type Domain = keyof typeof DOMAINS;

export const dynamic = 'force-dynamic';

export function generateStaticParams() {
  return Object.keys(DOMAINS).map((domain) => ({ domain }));
}

export async function generateMetadata({ params }: { params: { domain: string } }): Promise<Metadata> {
  const cfg = DOMAINS[params.domain as Domain];
  if (!cfg) return { title: 'Branch not found' };
  return { title: cfg.title, description: cfg.intro.slice(0, 180) };
}

export default async function BranchPage({ params }: { params: { domain: string } }) {
  const domain = params.domain as Domain;
  const cfg = DOMAINS[domain];
  if (!cfg) notFound();

  const { programmes, categories } = await getBranchResearch(domain);
  const Icon = cfg.icon;

  const distribution = Object.entries(
    programmes.reduce<Record<string, { value: number; slug: string }>>((acc, p) => {
      const key = p.country.name;
      acc[key] = { value: (acc[key]?.value ?? 0) + 1, slug: p.country.slug };
      return acc;
    }, {})
  )
    .map(([name, v]) => ({ name: name.length > 14 ? name.slice(0, 13) + '…' : name, value: v.value, slug: v.slug }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);

  const grouped = new Map<string, typeof programmes>();
  programmes.forEach((p) => {
    const list = grouped.get(p.category.name) ?? [];
    list.push(p);
    grouped.set(p.category.name, list);
  });

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Branches' }, { label: cfg.title }]} />

      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(DOMAINS) as Domain[]).map((key) => (
          <Link
            key={key}
            href={`/branches/${key}`}
            className={cn(
              'chip',
              key === domain ? 'border-accent/60 bg-accent/15 text-accent2' : 'border-line2 text-muted hover:text-silver'
            )}
          >
            {DOMAINS[key].title}
          </Link>
        ))}
      </div>

      <header className="panel relative overflow-hidden p-5">
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-[0.12]" />
        <div className="relative flex items-start gap-4">
          <span className="rounded border border-accent/40 bg-accent/10 p-2.5">
            <Icon className="h-5 w-5 text-accent2" strokeWidth={1.6} />
          </span>
          <div>
            <p className="label">Branch research</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white md:text-3xl">{cfg.title}</h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-silver/85">{cfg.intro}</p>
            <p className="mt-2 max-w-3xl rounded border border-amber/25 bg-amber/5 px-3 py-2 text-[11px] leading-relaxed text-amber/90">
              {cfg.note}
            </p>
          </div>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="p-4 lg:col-span-2">
          <SectionHeading eyebrow="Coverage" title={`${programmes.length} research records`} description={`${categories.length} categories in this domain.`} />
          <div className="mt-3 flex flex-wrap gap-1.5">
            {categories.map((c) => (
              <Link key={c.id} href={`/programmes?category=${c.slug}`} className="chip border-line2 text-muted hover:text-silver">
                {c.name}
              </Link>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-3 sm:grid-cols-4">
            {[
              { label: 'Records', value: programmes.length },
              { label: 'Countries', value: new Set(programmes.map((p) => p.country.slug)).size },
              { label: 'In service', value: programmes.filter((p) => p.status === 'IN_SERVICE').length },
              { label: 'In development', value: programmes.filter((p) => p.status === 'IN_DEVELOPMENT' || p.status === 'UNDER_CONTRACT').length },
            ].map((s) => (
              <div key={s.label}>
                <p className="label">{s.label}</p>
                <p className="value mt-1 text-lg">{s.value}</p>
              </div>
            ))}
          </div>
        </Panel>
        <Panel className="p-4">
          <SectionHeading eyebrow="Distribution" title="Records by country" />
          <BarRank data={distribution} height={230} unit="" color="#39c6d6" />
        </Panel>
      </div>

      {programmes.length === 0 ? (
        <EmptyState title="No records in this branch yet" />
      ) : (
        <div className="space-y-4">
          {Array.from(grouped.entries()).map(([category, list]) => (
            <Panel key={category} className="overflow-hidden">
              <div className="border-b border-line px-4 py-2.5">
                <p className="label">{category} · {list.length} records</p>
              </div>
              <div className="overflow-x-auto">
                <table className="table-base">
                  <thead>
                    <tr>
                      <th>Programme</th>
                      <th className="hidden md:table-cell">Country</th>
                      <th className="hidden lg:table-cell">Manufacturer</th>
                      <th className="hidden sm:table-cell">Introduced</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.map((p) => (
                      <tr key={p.id}>
                        <td className="max-w-[320px]">
                          <Link href={`/programmes/${p.slug}`} className="link-quiet">{p.name}</Link>
                          <p className="mt-0.5 line-clamp-1 text-[11px] text-muted">{p.description}</p>
                        </td>
                        <td className="hidden md:table-cell whitespace-nowrap text-xs"><Flag iso2={p.country.iso2} name={p.country.name} /> {p.country.name}</td>
                        <td className="hidden lg:table-cell text-xs text-muted">{p.manufacturer?.name ?? '—'}</td>
                        <td className="hidden sm:table-cell font-mono text-[10px] text-muted">{p.introductionYear ?? '—'}</td>
                        <td><StatusBadge status={p.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
