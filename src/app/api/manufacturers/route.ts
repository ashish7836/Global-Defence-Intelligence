import { NextResponse } from 'next/server';
import { z } from 'zod';
import { listManufacturers } from '@/lib/queries';
import { rateLimit, clientKey } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

const schema = z.object({ q: z.string().max(80).optional(), country: z.string().max(60).optional() });

export async function GET(request: Request) {
  if (!rateLimit(clientKey(request, 'manufacturers'), 60, 60_000).ok) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
  }
  const url = new URL(request.url);
  const parsed = schema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 });

  const rows = await listManufacturers(parsed.data);
  return NextResponse.json({
    total: rows.length,
    data: rows.map((m) => ({
      slug: m.slug, name: m.name, country: m.country.name, hqCity: m.hqCity,
      industryCategory: m.industryCategory, website: m.website, revenueUsd: m.revenueUsd,
      employees: m.employees, programmes: m._count.programmes,
    })),
  });
}
