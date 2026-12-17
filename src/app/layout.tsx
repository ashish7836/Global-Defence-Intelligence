import type { Metadata, Viewport } from 'next';
import './globals.css';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { getSessionUser } from '@/lib/auth';

export const metadata: Metadata = {
  title: {
    default: 'Global Defence Intelligence — public-source defence & aerospace research',
    template: '%s · Global Defence Intelligence',
  },
  description:
    'GDI is a public-source research database covering defence budgets, military branches, aerospace and naval programmes, manufacturers and defence economics across 19 countries.',
  keywords: ['defence intelligence', 'military expenditure', 'aerospace programmes', 'naval shipbuilding', 'SIPRI', 'defence economics'],
  openGraph: {
    title: 'Global Defence Intelligence',
    description: 'Structured public-source research on global defence, aerospace and military industry.',
    type: 'website',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#04060a',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <div className="relative flex min-h-screen flex-col">
          <SiteHeader user={user ? { name: user.name, role: user.role } : null} />
          <main className="mx-auto w-full max-w-[1560px] flex-1 px-4 pb-16 pt-6 md:px-8">{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
