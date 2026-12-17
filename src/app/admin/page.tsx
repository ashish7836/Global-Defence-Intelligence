import Link from 'next/link';
import { getAdminStats } from '@/lib/queries';
import { date } from '@/lib/format';
import { Panel, SectionHeading, QualityBadge } from '@/components/ui';

export const dynamic = 'force-dynamic';

export default async function AdminOverview() {
  const s = await getAdminStats();

  return (
    <div className="space-y-5">
      <SectionHeading eyebrow="Admin console" title="Data operations overview" description="Record counts, verification queue and the change history for the reference database." />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Countries', value: s.countries, href: '/admin/countries' },
          { label: 'Programmes', value: s.programmes, href: '/admin/programmes' },
          { label: 'Manufacturers', value: s.manufacturers, href: '/admin/manufacturers' },
          { label: 'Sources', value: s.sources, href: '/admin/sources' },
        ].map((k) => (
          <Link key={k.label} href={k.href} className="panel panel-hover p-4">
            <p className="label">{k.label}</p>
            <p className="kpi mt-2">{k.value}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="p-4">
          <p className="label">Verification queue</p>
          <p className="kpi mt-2">{s.pending}</p>
          <p className="mt-1 text-[11px] text-muted">Programme records awaiting review.</p>
          <Link href="/admin/programmes?status=PENDING" className="btn mt-3">Open queue</Link>
        </Panel>
        <Panel className="p-4">
          <p className="label">Quality distribution</p>
          <ul className="mt-2 space-y-1.5">
            {s.quality.map((q) => (
              <li key={q.dataQuality} className="flex items-center justify-between">
                <QualityBadge quality={q.dataQuality} />
                <span className="value text-xs">{q._count._all}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel className="p-4">
          <p className="label">Recent imports</p>
          <ul className="mt-2 space-y-2">
            {s.imports.map((i) => (
              <li key={i.id} className="border-b border-line/60 pb-1.5 last:border-0">
                <p className="truncate text-xs text-silver">{i.filename}</p>
                <p className="font-mono text-[10px] text-muted">
                  {i.inserted} inserted · {i.failed} rejected · {i.status.toLowerCase()}
                </p>
              </li>
            ))}
            {s.imports.length === 0 && <li className="text-xs text-muted">No CSV imports yet.</li>}
          </ul>
          <Link href="/admin/import" className="btn mt-3">Import CSV</Link>
        </Panel>
      </div>

      <Panel className="overflow-hidden">
        <div className="border-b border-line px-4 py-2.5"><p className="label">Recent changes</p></div>
        <table className="table-base">
          <thead><tr><th>When</th><th>User</th><th>Action</th><th>Entity</th><th className="hidden md:table-cell">Detail</th></tr></thead>
          <tbody>
            {s.audit.map((a) => (
              <tr key={a.id}>
                <td className="whitespace-nowrap font-mono text-[10px] text-muted">{date(a.createdAt)}</td>
                <td className="text-xs">{a.user?.name ?? 'system'} <span className="text-[10px] text-muted">{a.user?.role}</span></td>
                <td className="font-mono text-[10px] uppercase tracking-widest text-accent2">{a.action}</td>
                <td className="text-xs text-muted">{a.entityType}</td>
                <td className="hidden md:table-cell max-w-[380px] truncate text-[11px] text-muted">{JSON.stringify(a.diff)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
