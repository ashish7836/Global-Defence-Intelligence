import type { Metadata } from 'next';
import { getSources } from '@/lib/queries';
import { date } from '@/lib/format';
import { Panel, SectionHeading, Breadcrumbs, QualityBadge } from '@/components/ui';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Sources & methodology' };

export default async function SourcesPage() {
  const sources = await getSources();
  const grouped = sources.reduce<Record<string, typeof sources>>((acc, s) => {
    acc[s.sourceType] = [...(acc[s.sourceType] ?? []), s];
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Sources' }]} />
      <SectionHeading
        eyebrow="Data quality"
        title="Sources & methodology"
        description="How records are sourced, how confidence is assigned, and what the platform deliberately excludes."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="p-4 lg:col-span-2">
          <SectionHeading eyebrow="Method" title="How records are built" />
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-silver/85">
            <p>
              Every factual record is compiled from open sources: government budget documents, defence white papers,
              parliamentary reports, official manufacturer publications and annual reports, and the analytical series
              published by SIPRI, NATO, the World Bank and the IISS. Each record carries a source reference set and a last
              verified date.
            </p>
            <p>
              Financial series follow the SIPRI definition of military expenditure where published. Where a figure is not
              published — for example the UAE consolidated defence budget, or procurement splits for most countries — the
              record states that it is not publicly disclosed rather than presenting an invented number.
            </p>
            <p>
              Modelled trend estimates fill historical years between published anchors and are labelled ESTIMATE with a
              methodology note. Demonstration splits of expenditure into R&amp;D and procurement are labelled ILLUSTRATIVE
              and must not be used analytically. No record in this database is derived from classified material.
            </p>
          </div>
        </Panel>

        <Panel className="p-4">
          <SectionHeading eyebrow="Confidence" title="Quality taxonomy" />
          <ul className="mt-3 space-y-3 text-xs leading-relaxed text-muted">
            <li>
              <QualityBadge quality="CONFIRMED" />
              <p className="mt-1">Primary or official source, current at the verification date.</p>
            </li>
            <li>
              <QualityBadge quality="HISTORICAL" />
              <p className="mt-1">Accurate at a past date and retained unchanged for the record.</p>
            </li>
            <li>
              <QualityBadge quality="ESTIMATE" />
              <p className="mt-1">Analytical estimate or modelled interpolation with a stated methodology.</p>
            </li>
            <li>
              <QualityBadge quality="ILLUSTRATIVE" />
              <p className="mt-1">Demonstration value for interface purposes — never for analysis.</p>
            </li>
          </ul>
        </Panel>
      </div>

      <Panel className="p-4">
        <SectionHeading eyebrow="Scope" title="Editorial boundaries" />
        <div className="mt-2 grid gap-3 text-xs leading-relaxed text-muted md:grid-cols-3">
          <p>
            <span className="text-silver">Included:</span> programme names, manufacturers, broad classifications, public
            contract values, programme status, historical acquisition records, industry structure and defence economics.
          </p>
          <p>
            <span className="text-silver">Excluded:</span> tactical deployments, basing and force posture, targeting
            information, vulnerabilities, weapon-use instruction and any non-public technical specification.
          </p>
          <p>
            <span className="text-silver">Corrections:</span> analysts with an account can flag a record for review; every
            change is written to the audit log with the reviewing user and timestamp.
          </p>
        </div>
      </Panel>

      {Object.entries(grouped).map(([type, list]) => (
        <Panel key={type} className="overflow-hidden">
          <div className="border-b border-line px-4 py-2.5">
            <p className="label">{type.toLowerCase()} · {list.length} sources</p>
          </div>
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr><th>Source</th><th>Publisher</th><th className="hidden md:table-cell">Reliability</th><th className="hidden lg:table-cell">Published</th><th>Links</th></tr>
              </thead>
              <tbody>
                {list.map((s) => (
                  <tr key={s.id}>
                    <td className="max-w-[320px]">
                      <a href={s.url} target="_blank" rel="noreferrer noopener" className="link-quiet">{s.title}</a>
                      {s.notes && <p className="mt-0.5 text-[11px] text-muted">{s.notes}</p>}
                    </td>
                    <td className="text-xs text-muted">{s.publisher}</td>
                    <td className="hidden md:table-cell text-xs text-muted">{s.reliability ?? '—'}</td>
                    <td className="hidden lg:table-cell font-mono text-[10px] text-muted">{date(s.publishedAt)}</td>
                    <td className="font-mono text-[10px] text-muted">
                      {s._count.finance + s._count.programmeSources} records
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      ))}
    </div>
  );
}
