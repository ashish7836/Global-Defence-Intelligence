import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ExternalLink, Globe2 } from 'lucide-react';
import { getManufacturer } from '@/lib/queries';
import { usd, num, date } from '@/lib/format';
import { Panel, SectionHeading, Breadcrumbs, StatusBadge, Field } from '@/components/ui';
import { Flag } from '@/components/flag';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const m = await getManufacturer(params.slug);
  if (!m) return { title: 'Manufacturer not found' };
  return { title: m.name, description: m.summary.slice(0, 180) };
}

export default async function ManufacturerPage({ params }: { params: { slug: string } }) {
  const m = await getManufacturer(params.slug);
  if (!m) notFound();

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Industry', href: '/manufacturers' }, { label: m.name }]} />

      <header className="panel p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="label">{m.industryCategory}</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white md:text-3xl">{m.name}</h1>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-muted">
              <Flag iso2={m.country.iso2} name={m.country.name} /> {m.country.name} · {m.hqCity ?? 'HQ not disclosed'} · founded {m.foundedYear ?? 'n/a'}
            </p>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-silver/85">{m.summary}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded border border-line bg-ink/70 px-3 py-2">
              <p className="label">Revenue</p>
              <p className="value mt-1 text-base">{usd(m.revenueUsd)}</p>
              <p className="font-mono text-[9px] uppercase tracking-widest text-muted">{m.revenueYear ?? '—'}</p>
            </div>
            <div className="rounded border border-line bg-ink/70 px-3 py-2">
              <p className="label">Employees</p>
              <p className="value mt-1 text-base">{m.employees ? num(m.employees) : '—'}</p>
              <p className="font-mono text-[9px] uppercase tracking-widest text-muted">latest reported</p>
            </div>
          </div>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Panel className="overflow-hidden">
            <div className="border-b border-line px-4 py-2.5">
              <p className="label">Programme portfolio · {m.programmes.length} records</p>
            </div>
            <table className="table-base">
              <thead>
                <tr><th>Programme</th><th className="hidden md:table-cell">Country</th><th className="hidden sm:table-cell">Category</th><th>Status</th></tr>
              </thead>
              <tbody>
                {m.programmes.map((p) => (
                  <tr key={p.id}>
                    <td><Link href={`/programmes/${p.slug}`} className="link-quiet">{p.name}</Link></td>
                    <td className="hidden md:table-cell whitespace-nowrap text-xs"><Flag iso2={p.country.iso2} name={p.country.name} /> {p.country.name}</td>
                    <td className="hidden sm:table-cell text-xs text-muted">{p.category.name}</td>
                    <td><StatusBadge status={p.status} /></td>
                  </tr>
                ))}
                {m.programmes.length === 0 && (
                  <tr><td colSpan={4} className="text-xs text-muted">No programme records attached yet.</td></tr>
                )}
              </tbody>
            </table>
          </Panel>

          <Panel className="p-4">
            <SectionHeading eyebrow="Partnerships" title="Industrial and programme relationships" />
            <div className="mt-3 flex flex-wrap gap-2">
              {m.partnerships.map((p) => (
                <span key={p} className="chip border-line2 text-silver/80">{p}</span>
              ))}
              {m.partnerships.length === 0 && <span className="text-xs text-muted">None recorded.</span>}
            </div>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel className="p-4">
            <p className="label">Company facts</p>
            <dl className="mt-1">
              <Field label="Ownership">{m.ownership ?? 'Not publicly disclosed'}</Field>
              <Field label="Headquarters">{m.hqCity ?? 'Not publicly disclosed'}</Field>
              <Field label="Country">{m.country.name}</Field>
              <Field label="Founded" mono>{m.foundedYear ?? 'Not publicly disclosed'}</Field>
              <Field label="Official website">
                {m.website ? (
                  <a href={m.website} target="_blank" rel="noreferrer noopener" className="link-quiet inline-flex items-center gap-1">
                    {new URL(m.website).hostname} <ExternalLink className="h-3 w-3" />
                  </a>
                ) : 'Not publicly disclosed'}
              </Field>
              <Field label="Last verified" mono>{date(m.lastVerifiedAt)}</Field>
            </dl>
          </Panel>

          <Link href={`/countries/${m.country.slug}`} className="panel panel-hover flex items-center gap-3 p-4">
            <span className="text-2xl"><Flag iso2={m.country.iso2} name={m.country.name} /></span>
            <span>
              <span className="block text-xs text-white">{m.country.name}</span>
              <span className="block font-mono text-[9px] uppercase tracking-widest text-muted">View country profile</span>
            </span>
            <Globe2 className="ml-auto h-4 w-4 text-muted" />
          </Link>
        </div>
      </div>
    </div>
  );
}
