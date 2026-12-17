import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ShieldHalf } from 'lucide-react';
import { getSessionUser } from '@/lib/auth';
import { LoginForm } from './login-form';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Analyst sign in', robots: { index: false } };

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) redirect('/admin');

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center py-12">
      <div className="panel p-6">
        <div className="flex items-center gap-2.5">
          <span className="rounded border border-accent/40 bg-accent/10 p-2">
            <ShieldHalf className="h-4 w-4 text-accent2" />
          </span>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-white">GDI analyst console</p>
            <p className="label mt-1">Restricted · role-based access</p>
          </div>
        </div>
        <LoginForm />
        <div className="mt-4 border-t border-line pt-3 text-[11px] leading-relaxed text-muted">
          <p>Demo accounts created by the seed script:</p>
          <ul className="mt-1 space-y-0.5 font-mono">
            <li>admin@gdi.example · GdiAdmin!2026 (ADMIN)</li>
            <li>analyst@gdi.example · GdiAnalyst!2026 (ANALYST)</li>
            <li>viewer@gdi.example · GdiViewer!2026 (VIEWER)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
