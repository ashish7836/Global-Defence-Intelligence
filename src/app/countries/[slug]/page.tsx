import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowUpRight, Globe2, Landmark, Plane, Ship, Shield, Rocket, Users, Factory, CalendarClock } from 'lucide-react';
import { getCountryProfile } from '@/lib/queries';
import { usd, pct, num, date, yearRange } from '@/lib/format';
import { Panel, SectionHeading, Breadcrumbs, QualityBadge, StatusBadge, Field, StatStrip } from '@/components/ui';
import { LineTrend, ShareDonut } from '@/components/charts';
import { BRANCH_LABELS, METRIC_LABELS } from '@/lib/constants';
import { Flag } from '@/components/flag';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const c = await getCountryProfile(params.slug);
  if (!c) return { title: 'Country not found' };
  return {
    title: `${c.name} — defence profile`,
    description: c.summary.slice(0, 180),
  };
}

export default async function CountryPage({ params }: { params: { slug: string } }) {
  const c = await getCountryProfile(params.slug);
  if (!c) notFound();

  const spendSeries = c.finance.filter((f) => f.metric === 'MILITARY_EXPENDITURE');
  const trend = spendSeries.map((f) => ({ year: f.year, spend: f.value }));
  const latestSpend = spendSeries[spendSeries.length - 1];
  const splits = c.finance.filter((f) => f.year === 2024 && ['RND_SPEND', 'PROCUREMENT_SPEND'].includes(f.metric));
  const otherSpend = latestSpend ? Math.max(0, latestSpend.value - splits.reduce((a, s) => a + s.value, 0)) : 0;

  const byBranch = new Map<string, typeof c.programmes>();
  c.programmes.forEach((p) => {
    const list = byBranch.get(p.branch) ?? [];
    list.push(p);
    byBranch.set(p.branch, list);
  });

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Countries', href: '/countries' }, { label: c.name }]} />

      {/* ------------------------------------------------------------ header */}
      <header className="panel relative overflow-hidden p-5">
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-[0.12]" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-4xl leading-none"><Flag iso2={c.iso2} name={c.name} /></span>
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-white md:text-3xl">{c.name}</h1>
                <p className="label mt-1">{c.officialName} · {c.iso3} · {c.region.name}</p>
              </div>
            </div>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-silver/85">{c.summary}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <QualityBadge quality={c.dataQuality} />
              <span className="chip border-line2 text-muted">Verified {date(c.lastVerifiedAt)}</span>
              <span className="chip border-line2 text-muted">Coverage {c.coverageScore}%</span>
              {c.nuclearStatus && <span className="chip border-amber/40 bg-amber/10 text-amber">{c.nuclearStatus}</span>}
            </div>
          </div>
          <div className="grid w-full max-w-xs grid-cols-2 gap-3 sm:w-auto">
            <div className="rounded border border-line bg-ink/70 px-3 py-2">
              <p className="label">Defence budget</p>
              <p className="value mt-1 text-lg">{usd(c.defenceBudgetUsd)}</p>
              <p className="font-mono text-[9px] uppercase tracking-widest text-muted">FY{c.budgetFiscalYear ?? '—'}</p>
            </div>
            <div className="rounded border border-line bg-ink/70 px-3 py-2">
              <p className="label">Share of GDP</p>
              <p className="value mt-1 text-lg">{pct(c.gdpSharePct)}</p>
              <p className="font-mono text-[9px] uppercase tracking-widest text-muted">SIPRI basis</p>
            </div>
          </div>
        </div>
      </header>

      <StatStrip
        items={[
          { label: 'Capital', value: c.capital },
          { label: 'Government', value: <span className="text-xs">{c.governmentType ?? '—'}</span> },
          { label: 'Active personnel', value: c.activePersonnel ? num(c.activePersonnel) : '—' },
          { label: 'Reserve personnel', value: c.reservePersonnel ? num(c.reservePersonnel) : '—' },
        ]}
      />

      {/* ------------------------------------------------------------ force structure */}
      <section>
        <SectionHeading eyebrow="Force structure" title="Military branches" description="Publicly documented roles, equipment families and organisational focus." />
        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          {c.branches.map((b) => (
            <Panel key={b.id} className="p-4">
              <div className="flex items-center gap-2">
                {b.kind === 'ARMY' ? <Shield className="h-4 w-4 text-jade" /> : b.kind === 'NAVY' ? <Ship className="h-4 w-4 text-cyan" /> : <Plane className="h-4 w-4 text-accent2" />}
                <p className="label">{BRANCH_LABELS[b.kind]}</p>
              </div>
              <h3 className="mt-2 text-sm font-medium text-white">{b.name}</h3>
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted">{b.role}</p>
              <p className="mt-2 text-xs leading-relaxed text-silver/80">{b.notes}</p>
              <Link
                href={`/branches/${b.kind === 'ARMY' ? 'army' : b.kind === 'NAVY' ? 'navy' : 'air'}`}
                className="mt-3 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-widest text-accent2 hover:text-white"
              >
                Branch research <ArrowUpRight className="h-3 w-3" />
              </Link>
            </Panel>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------ industry */}
      <section className="grid gap-4 lg:grid-cols-2">
        <Panel className="p-4">
          <div className="flex items-center gap-2">
            <Plane className="h-4 w-4 text-accent2" />
            <p className="label">Aerospace industry</p>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-silver/85">{c.aerospaceIndustry}</p>
          {c.spaceProgramme && (
            <>
              <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
                <Rocket className="h-3.5 w-3.5 text-cyan" />
                <p className="label">Space & satellite programmes</p>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">{c.spaceProgramme}</p>
            </>
          )}
        </Panel>
        <Panel className="p-4">
          <div className="flex items-center gap-2">
            <Ship className="h-4 w-4 text-cyan" />
            <p className="label">Naval manufacturing</p>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-silver/85">{c.navalIndustry}</p>
          {c.partnershipsNote && (
            <>
              <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
                <Globe2 className="h-3.5 w-3.5 text-jade" />
                <p className="label">International partnerships</p>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">{c.partnershipsNote}</p>
            </>
          )}
        </Panel>
      </section>

      {/* ------------------------------------------------------------ programmes */}
      <section>
        <SectionHeading
          eyebrow="Equipment & programmes"
          title={`Programme records (${c.programmes.length})`}
          description="Publicly documented platforms and development programmes, grouped by branch. Each record links to its reference set."
        />
        <div className="mt-4 space-y-4">
          {Array.from(byBranch.entries()).map(([branch, list]) => (
            <Panel key={branch} className="overflow-hidden">
              <div className="border-b border-line px-4 py-2.5">
                <p className="label">{BRANCH_LABELS[branch] ?? branch} · {list.length} records</p>
              </div>
              <div className="overflow-x-auto">
                <table className="table-base">
                  <thead>
                    <tr>
                      <th>Programme</th>
                      <th className="hidden md:table-cell">Category</th>
                      <th className="hidden lg:table-cell">Manufacturer</th>
                      <th className="hidden sm:table-cell">Years</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <Link href={`/programmes/${p.slug}`} className="link-quiet">{p.name}</Link>
                          <p className="mt-0.5 line-clamp-1 text-[11px] text-muted">{p.description}</p>
                        </td>
                        <td className="hidden md:table-cell text-xs text-muted">{p.category.name}</td>
                        <td className="hidden lg:table-cell text-xs text-muted">{p.manufacturer?.name ?? '—'}</td>
                        <td className="hidden sm:table-cell font-mono text-[10px] text-muted">
                          {yearRange(p.developmentYear, p.introductionYear)}
                        </td>
                        <td><StatusBadge status={p.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------ finance */}
      <section className="grid gap-4 lg:grid-cols-3">
        <Panel className="lg:col-span-2 p-4">
          <SectionHeading
            eyebrow="Defence economics"
            title="Military expenditure history"
            description="Current US dollars. The final observation is the SIPRI-reported figure; earlier points are modelled estimates."
          />
          <div className="mt-3">
            <LineTrend data={trend} series={[{ key: 'spend', name: `${c.name} ($B)` }]} height={260} />
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr><th>Year</th><th>Expenditure</th><th>Confidence</th><th className="hidden sm:table-cell">Methodology</th></tr>
              </thead>
              <tbody>
                {[...spendSeries].reverse().slice(0, 4).map((f) => (
                  <tr key={f.id}>
                    <td className="font-mono text-xs">{f.year}</td>
                    <td className="value text-xs">{usd(f.value)}</td>
                    <td><QualityBadge quality={f.dataQuality} /></td>
                    <td className="hidden sm:table-cell text-[11px] text-muted">{f.methodology}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel className="p-4">
            <p className="label">2024 expenditure composition</p>
            <ShareDonut
              data={[
                { name: 'Procurement (illustrative)', value: Math.round(splits.find((s) => s.metric === 'PROCUREMENT_SPEND')?.value ?? 0) },
                { name: 'R&D (illustrative)', value: Math.round(splits.find((s) => s.metric === 'RND_SPEND')?.value ?? 0) },
                { name: 'Personnel & O&M', value: Math.round(otherSpend) },
              ]}
              height={210}
            />
            <p className="mt-1 text-[10px] leading-relaxed text-muted">
              Procurement and R&amp;D shares are labelled illustrative demonstration splits; replace with national budget
              documentation before analytical use.
            </p>
          </Panel>
          <Panel className="p-4">
            <p className="label">Budget in local currency</p>
            <dl className="mt-2">
              <Field label="Reported budget" mono>
                {c.budgetLocalAmount != null && c.budgetCurrency
                  ? `${c.budgetLocalAmount.toLocaleString('en-IN')} bn ${c.budgetCurrency}`
                  : 'Not publicly disclosed'}
              </Field>
              <Field label="Fiscal year" mono>FY{c.budgetFiscalYear ?? '—'}</Field>
              <Field label="USD equivalent" mono>{usd(c.defenceBudgetUsd)}</Field>
            </dl>
          </Panel>
        </div>
      </section>

      {/* ------------------------------------------------------------ procurement + industry + partners */}
      <section className="grid gap-4 lg:grid-cols-3">
        <Panel className="p-4">
          <div className="flex items-center gap-2">
            <Landmark className="h-4 w-4 text-amber" />
            <p className="label">Public procurement programmes</p>
          </div>
          <ul className="mt-2 space-y-2.5">
            {c.procurements.length === 0 && <li className="text-xs text-muted">No major acquisition programme is publicly documented for this country.</li>}
            {c.procurements.map((p) => (
              <li key={p.id} className="border-b border-line/60 pb-2 last:border-0 last:pb-0">
                <p className="text-xs text-silver">{p.name}</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{p.description}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <StatusBadge status={p.status} />
                  <span className="font-mono text-[10px] text-muted">{p.contractValueUsd ? usd(p.contractValueUsd) : 'Value not disclosed'} · {p.contractYear ?? '—'}</span>
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel className="p-4">
          <div className="flex items-center gap-2">
            <Factory className="h-4 w-4 text-jade" />
            <p className="label">Defence contractors</p>
          </div>
          <ul className="mt-2 space-y-2">
            {c.manufacturers.map((m) => (
              <li key={m.id}>
                <Link href={`/manufacturers/${m.slug}`} className="flex items-start justify-between gap-2 text-xs">
                  <span>
                    <span className="block text-silver">{m.name}</span>
                    <span className="block text-[10px] text-muted">{m.industryCategory}</span>
                  </span>
                  <span className="value shrink-0 text-[10px] text-muted">{usd(m.revenueUsd)}</span>
                </Link>
              </li>
            ))}
            {c.manufacturers.length === 0 && <li className="text-xs text-muted">No major domestic defence manufacturer is publicly documented.</li>}
          </ul>
        </Panel>

        <Panel className="p-4">
          <div className="flex items-center gap-2">
            <Globe2 className="h-4 w-4 text-accent2" />
            <p className="label">Cooperation frameworks</p>
          </div>
          <ul className="mt-2 space-y-2">
            {c.partnerships.map((cp) => (
              <li key={cp.id} className="border-b border-line/60 pb-2 last:border-0 last:pb-0">
                <p className="text-xs text-silver">{cp.partnership.name}</p>
                <p className="text-[10px] text-muted">
                  {cp.partnership.type.replace('_', ' ').toLowerCase()}
                  {cp.role ? ` · ${cp.role}` : ''}
                  {cp.since ? ` · since ${cp.since}` : ''}
                </p>
              </li>
            ))}
            {c.partnerships.length === 0 && <li className="text-xs text-muted">No framework membership recorded.</li>}
          </ul>
        </Panel>
      </section>

      {/* ------------------------------------------------------------ events */}
      <section>
        <SectionHeading eyebrow="Historical record" title="Programme and policy timeline" />
        <div className="mt-4 grid gap-2 md:grid-cols-2">
          {c.events.map((e) => (
            <Panel key={e.id} className="flex gap-3 p-3">
              <div className="flex w-12 shrink-0 flex-col items-center border-r border-line pr-2">
                <CalendarClock className="h-3.5 w-3.5 text-muted" />
                <span className="mt-1 font-mono text-[11px] tabular-nums text-silver">{e.year}</span>
              </div>
              <div>
                <p className="text-xs text-white">{e.title}</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{e.description}</p>
                <p className="mt-1 font-mono text-[9px] uppercase tracking-widest text-muted">{e.category}</p>
              </div>
            </Panel>
          ))}
          {c.events.length === 0 && <p className="text-xs text-muted">No events recorded for this country yet.</p>}
        </div>
      </section>

      {/* ------------------------------------------------------------ sources */}
      <section>
        <SectionHeading
          eyebrow="Provenance"
          title="References & verification"
          description="Sources attached to records in this profile. See the methodology page for the confidence model."
          action={<Link href="/sources" className="btn">All sources <ArrowUpRight className="h-3 w-3" /></Link>}
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {Array.from(new Set(c.programmes.flatMap((p) => p.programmeSources.map((ps) => ps.source))))
            .slice(0, 12)
            .map((s) => (
              <a key={s.id} href={s.url} target="_blank" rel="noreferrer noopener" className="chip border-line2 text-muted hover:text-silver">
                {s.publisher}
              </a>
            ))}
        </div>
      </section>
    </div>
  );
}
