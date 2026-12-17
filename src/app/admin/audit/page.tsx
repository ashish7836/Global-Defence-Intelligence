import { prisma } from '@/lib/db';
import { date } from '@/lib/format';
import { Panel, SectionHeading } from '@/components/ui';

export const dynamic = 'force-dynamic';

export default async function AdminAudit() {
  const rows = await prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 100, include: { user: true } });

  return (
    <div className="space-y-4">
      <SectionHeading eyebrow="Accountability" title="Audit trail" description="Every create, update, verify, import and login event is recorded with user, entity and IP." />
      <Panel className="overflow-hidden">
        <table className="table-base">
          <thead><tr><th>When</th><th>User</th><th>Action</th><th>Entity</th><th className="hidden md:table-cell">Detail</th><th className="hidden lg:table-cell">IP</th></tr></thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id}>
                <td className="whitespace-nowrap font-mono text-[10px] text-muted">{date(a.createdAt)}</td>
                <td className="text-xs">{a.user?.name ?? 'system'}</td>
                <td className="font-mono text-[10px] uppercase tracking-widest text-accent2">{a.action}</td>
                <td className="text-xs text-muted">{a.entityType}</td>
                <td className="hidden md:table-cell max-w-[360px] truncate text-[11px] text-muted">{JSON.stringify(a.diff)}</td>
                <td className="hidden lg:table-cell font-mono text-[10px] text-muted">{a.ip ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
