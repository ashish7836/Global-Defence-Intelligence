import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { date } from '@/lib/format';
import { Panel, SectionHeading } from '@/components/ui';
import { updateUserRoleAction } from '../actions';

export const dynamic = 'force-dynamic';

export default async function AdminUsers() {
  const me = await getSessionUser();
  if (me?.role !== 'ADMIN') redirect('/admin');

  const users = await prisma.user.findMany({ orderBy: { createdAt: 'asc' }, include: { _count: { select: { sessions: true, auditLogs: true } } } });

  return (
    <div className="space-y-4">
      <SectionHeading eyebrow="Access control" title="Users & roles" description="Roles gate the whole admin console: viewers read, analysts edit, administrators manage users and imports." />
      <Panel className="overflow-hidden">
        <table className="table-base">
          <thead><tr><th>User</th><th>Email</th><th>Role</th><th className="hidden md:table-cell">Last login</th><th className="hidden lg:table-cell">Activity</th><th /></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td className="text-xs">{u.name}</td>
                <td className="text-xs text-muted">{u.email}</td>
                <td className="font-mono text-[10px] uppercase tracking-widest text-accent2">{u.role}</td>
                <td className="hidden md:table-cell font-mono text-[10px] text-muted">{date(u.lastLoginAt)}</td>
                <td className="hidden lg:table-cell font-mono text-[10px] text-muted">{u._count.auditLogs} changes</td>
                <td>
                  <form action={updateUserRoleAction} className="flex items-center gap-1.5">
                    <input type="hidden" name="id" value={u.id} />
                    <select name="role" defaultValue={u.role} className="rounded border border-line bg-ink px-2 py-1 font-mono text-[10px] uppercase text-silver">
                      {['VIEWER', 'ANALYST', 'ADMIN'].map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                    <button className="btn" disabled={u.id === me?.id}>Set</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
