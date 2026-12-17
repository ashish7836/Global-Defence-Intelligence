import Link from 'next/link';
import { prisma } from '@/lib/db';
import { date } from '@/lib/format';
import { Panel, SectionHeading, StatusBadge, QualityBadge } from '@/components/ui';
import { verifyProgrammeAction } from '../actions';
import { Flag } from '@/components/flag';

export const dynamic = 'force-dynamic';

export default async function AdminProgrammes({ searchParams }: { searchParams: { status?: string } }) {
  const where = searchParams.status === 'PENDING' ? { verificationStatus: 'PENDING' as const } : {};
  const rows = await prisma.equipmentProgramme.findMany({
    where,
    orderBy: { updatedAt: 'desc' },
    take: 60,
    include: { country: true, category: true, manufacturer: true },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <SectionHeading eyebrow="Programme records" title="Manage programmes" description="Review, verify and edit equipment programme records." />
        <Link href="/admin/programmes/new" className="btn-primary">New programme</Link>
      </div>
      <Panel className="overflow-hidden">
        <table className="table-base">
          <thead>
            <tr><th>Programme</th><th className="hidden md:table-cell">Country</th><th>Status</th><th className="hidden lg:table-cell">Confidence</th><th>Verification</th><th className="hidden sm:table-cell">Updated</th><th /></tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <td className="max-w-[260px]">
                  <Link href={`/admin/programmes/${p.slug}`} className="link-quiet text-xs">{p.name}</Link>
                  <p className="text-[10px] text-muted">{p.category.name}</p>
                </td>
                <td className="hidden md:table-cell whitespace-nowrap text-xs text-muted"><Flag iso2={p.country.iso2} name={p.country.name} /> {p.country.name}</td>
                <td><StatusBadge status={p.status} /></td>
                <td className="hidden lg:table-cell"><QualityBadge quality={p.dataQuality} /></td>
                <td>
                  <span className={`chip ${p.verificationStatus === 'VERIFIED' ? 'border-jade/40 text-jade bg-jade/10' : 'border-amber/40 text-amber bg-amber/10'}`}>
                    {p.verificationStatus.toLowerCase()}
                  </span>
                </td>
                <td className="hidden sm:table-cell font-mono text-[10px] text-muted">{date(p.updatedAt)}</td>
                <td className="whitespace-nowrap">
                  <div className="flex gap-1.5">
                    <Link href={`/admin/programmes/${p.slug}`} className="btn">Edit</Link>
                    {p.verificationStatus !== 'VERIFIED' && (
                      <form action={verifyProgrammeAction}>
                        <input type="hidden" name="id" value={p.id} />
                        <button className="btn-primary">Verify</button>
                      </form>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
