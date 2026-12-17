import { NextResponse } from 'next/server';
import { z } from 'zod';
import { listCountries } from '@/lib/queries';
import { rateLimit, clientKey } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

const schema = z.object({
  region: z.string().max(40).optional(),
  q: z.string().max(80).optional(),
  sort: z.enum(['budget', 'name', 'personnel']).optional(),
});

export async function GET(request: Request) {
  if (!rateLimit(clientKey(request, 'countries'), 60, 60_000).ok) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
  }
  const url = new URL(request.url);
  const parsed = schema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 });

  const { rows, total } = await listCountries(parsed.data);
  return NextResponse.json({
    total,
    data: rows.map((c) => ({
      slug: c.slug,
      name: c.name,
      iso3: c.iso3,
      flag: c.flagEmoji,
      region: c.region.name,
      capital: c.capital,
      defenceBudgetUsd: c.defenceBudgetUsd,
      gdpSharePct: c.gdpSharePct,
      activePersonnel: c.activePersonnel,
      programmes: c._count.programmes,
      manufacturers: c._count.manufacturers,
      dataQuality: c.dataQuality,
      lastVerifiedAt: c.lastVerifiedAt,
    })),
  });
}
