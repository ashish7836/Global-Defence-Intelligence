import Link from 'next/link';
import { prisma } from '@/lib/db';
import { usd, pct, date } from '@/lib/format';
import { Panel, SectionHeading, QualityBadge } from '@/components/ui';
import { Flag } from '@/components/flag';

export const dynamic = 'force-dynamic';

export default async function AdminCountries() {
  const rows = await prisma.country.findMany({
    orderBy: { name: 'asc' },
    include: { region: true, _count: { select: { programmes: true, manufacturers: true } } },
  });

  return (
    <div className="space-y-4">
      <SectionHeading eyebrow="Country profiles" title="Manage countries" description="Edit narrative fields, budget figures and confidence levels. Every save is written to the audit trail." />
      <Panel className="overflow-hidden">
        <table className="table-base">
          <thead>
            <tr><th>Country</th><th className="hidden md:table-cell">Region</th><th>Budget</th><th>% GDP</th><th className="hidden lg:table-cell">Records</th><th>Confidence</th><th className="hidden sm:table-cell">Verified</th><th /></tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id}>
                <td className="whitespace-nowrap text-xs"><Flag iso2={c.iso2} name={c.name} /> {c.name}</td>
                <td className="hidden md:table-cell text-xs text-muted">{c.region.name}</td>
                <td className="value text-xs">{usd(c.defenceBudgetUsd)}</td>
                <td className="value text-xs">{pct(c.gdpSharePct)}</td>
                <td className="hidden lg:table-cell font-mono text-[10px] text-muted">{c._count.programmes}p / {c._count.manufacturers}m</td>
                <td><QualityBadge quality={c.dataQuality} /></td>
                <td className="hidden sm:table-cell font-mono text-[10px] text-muted">{date(c.lastVerifiedAt)}</td>
                <td><Link href={`/admin/countries/${c.slug}`} className="btn">Edit</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
