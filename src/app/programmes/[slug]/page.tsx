import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ExternalLink, ArrowLeft } from 'lucide-react';
import { getProgramme } from '@/lib/queries';
import { prisma } from '@/lib/db';
import { usd, date, yearRange } from '@/lib/format';
import { Panel, SectionHeading, Breadcrumbs, StatusBadge, QualityBadge, Field } from '@/components/ui';
import { BRANCH_LABELS } from '@/lib/constants';
import { Flag } from '@/components/flag';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const p = await getProgramme(params.slug);
  if (!p) return { title: 'Programme not found' };
  return { title: p.name, description: p.description.slice(0, 180) };
}

export default async function ProgrammePage({ params }: { params: { slug: string } }) {
  const p = await getProgramme(params.slug);
  if (!p) notFound();

  const related = await prisma.equipmentProgramme.findMany({
    where: { categoryId: p.categoryId, id: { not: p.id } },
    take: 6,
    include: { country: { select: { name: true, flagEmoji: true, iso2: true, slug: true } } },
    orderBy: { updatedAt: 'desc' },
  });

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Programmes', href: '/programmes' }, { label: p.name }]} />

      <header className="panel p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={p.status} />
              <QualityBadge quality={p.dataQuality} />
              <span className="chip border-line2 text-muted">{p.category.name}</span>
              <span className="chip border-line2 text-muted">{BRANCH_LABELS[p.branch]}</span>
            </div>
            <h1 className="mt-2.5 text-2xl font-semibold tracking-tight text-white md:text-3xl">{p.name}</h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-silver/85">{p.description}</p>
          </div>
          <Link href={`/countries/${p.country.slug}`} className="panel panel-hover flex items-center gap-3 px-3 py-2">
            <span className="text-2xl leading-none"><Flag iso2={p.country.iso2} name={p.country.name} /></span>
            <span>
              <span className="block text-xs text-white">{p.country.name}</span>
              <span className="block font-mono text-[9px] uppercase tracking-widest text-muted">{p.country.iso3} · country profile</span>
            </span>
          </Link>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Panel className="p-4">
            <SectionHeading eyebrow="Programme record" title="Acquisition and history" />
            <dl className="mt-2">
              <Field label="Procurement history">{p.procurementHistory ?? 'Not publicly disclosed'}</Field>
              <Field label="Public contract information">{p.contractInfo ?? 'Not publicly disclosed'}</Field>
              <Field label="Units built / ordered" mono>{p.unitsBuilt ?? 'Not publicly disclosed'}</Field>
              <Field label="Historical notes">{p.historicalNotes ?? 'None recorded'}</Field>
            </dl>
          </Panel>

          <Panel className="p-4">
            <SectionHeading eyebrow="Provenance" title="Official references" description="Sources attached to this record at the last verification." />
            <ul className="mt-3 space-y-2">
              {p.programmeSources.map((ps) => (
                <li key={ps.id}>
                  <a href={ps.source.url} target="_blank" rel="noreferrer noopener" className="group flex items-start justify-between gap-3 rounded border border-line px-3 py-2 hover:border-line2">
                    <span>
                      <span className="block text-xs text-silver group-hover:text-white">{ps.source.title}</span>
                      <span className="block font-mono text-[10px] uppercase tracking-widest text-muted">
                        {ps.source.publisher} · {ps.source.sourceType.toLowerCase()} · {ps.source.reliability}
                      </span>
                    </span>
                    <ExternalLink className="mt-0.5 h-3 w-3 shrink-0 text-muted group-hover:text-accent2" />
                  </a>
                </li>
              ))}
              {p.programmeSources.length === 0 && <li className="text-xs text-muted">No source attached yet — record is pending verification.</li>}
            </ul>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel className="p-4">
            <p className="label">Record facts</p>
            <dl className="mt-1">
              <Field label="Manufacturer">
                {p.manufacturer ? (
                  <Link href={`/manufacturers/${p.manufacturer.slug}`} className="link-quiet">{p.manufacturer.name}</Link>
                ) : (
                  'Not publicly disclosed'
                )}
              </Field>
              <Field label="Country of manufacture" mono>{p.manufacturerCountry ? p.manufacturerCountry.replace('-', ' ') : 'Not publicly disclosed'}</Field>
              <Field label="Development / introduction" mono>{yearRange(p.developmentYear, p.introductionYear)}</Field>
              <Field label="Programme status" mono>{p.status.replace('_', ' ').toLowerCase()}</Field>
              <Field label="Last verified" mono>{date(p.lastVerifiedAt)}</Field>
              <Field label="Record updated" mono>{date(p.updatedAt)}</Field>
            </dl>
          </Panel>

          <Panel className="p-4">
            <p className="label">Related records in this category</p>
            <ul className="mt-2 space-y-2">
              {related.map((r) => (
                <li key={r.id}>
                  <Link href={`/programmes/${r.slug}`} className="flex items-start justify-between gap-2 text-xs">
                    <span className="text-silver/90"><Flag iso2={r.country.iso2} name={r.country.name} /> {r.name}</span>
                    <StatusBadge status={r.status} />
                  </Link>
                </li>
              ))}
              {related.length === 0 && <li className="text-xs text-muted">No related records.</li>}
            </ul>
          </Panel>

          <Link href="/programmes" className="btn w-full justify-center"><ArrowLeft className="h-3 w-3" /> Back to catalogue</Link>
        </div>
      </div>
    </div>
  );
}
