import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import {
  LayoutDashboard, Globe2, Boxes, Factory, Wallet, Library, Upload, Users, ScrollText, LogOut,
} from 'lucide-react';
import { getSessionUser, hasRole } from '@/lib/auth';
import { signOutAction } from './actions';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Admin console', robots: { index: false, follow: false } };

const NAV = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/countries', label: 'Countries', icon: Globe2 },
  { href: '/admin/programmes', label: 'Programmes', icon: Boxes },
  { href: '/admin/manufacturers', label: 'Manufacturers', icon: Factory },
  { href: '/admin/finance', label: 'Financial data', icon: Wallet },
  { href: '/admin/sources', label: 'Sources', icon: Library },
  { href: '/admin/import', label: 'CSV import', icon: Upload, adminOnly: true },
  { href: '/admin/users', label: 'Users & roles', icon: Users, adminOnly: true },
  { href: '/admin/audit', label: 'Audit trail', icon: ScrollText },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user || !hasRole(user, 'ANALYST')) redirect('/login');

  return (
    <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
      <aside className="space-y-3">
        <div className="panel p-3">
          <p className="label">Signed in</p>
          <p className="mt-1 truncate text-sm text-white">{user.name}</p>
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted">{user.role} · {user.email}</p>
          <form action={signOutAction} className="mt-2">
            <button className="btn w-full justify-center"><LogOut className="h-3 w-3" /> Sign out</button>
          </form>
        </div>
        <nav className="panel p-1.5">
          {NAV.filter((n) => !n.adminOnly || user.role === 'ADMIN').map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="flex items-center gap-2 rounded px-2.5 py-2 font-mono text-[10px] uppercase tracking-widest text-muted transition-colors hover:bg-white/5 hover:text-silver"
            >
              <n.icon className="h-3.5 w-3.5" /> {n.label}
            </Link>
          ))}
        </nav>
        <div className="panel p-3">
          <p className="label">Role permissions</p>
          <ul className="mt-1.5 space-y-1 text-[10px] leading-relaxed text-muted">
            <li><span className="text-silver">VIEWER</span> — read-only research access</li>
            <li><span className="text-silver">ANALYST</span> — edit records, verify sources</li>
            <li><span className="text-silver">ADMIN</span> — users, imports, permissions</li>
          </ul>
        </div>
      </aside>
      <section className="min-w-0 space-y-5">{children}</section>
    </div>
  );
}
