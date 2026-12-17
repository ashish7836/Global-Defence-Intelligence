import { NextResponse } from 'next/server';
import { z } from 'zod';
import { compareCountries } from '@/lib/queries';
import { rateLimit, clientKey } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

const schema = z.object({ c: z.string().min(2).max(200) });

export async function GET(request: Request) {
  if (!rateLimit(clientKey(request, 'compare'), 30, 60_000).ok) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
  }
  const url = new URL(request.url);
  const parsed = schema.safeParse({ c: url.searchParams.get('c') ?? '' });
  if (!parsed.success) return NextResponse.json({ error: 'Provide ?c=slug1,slug2' }, { status: 400 });

  const rows = await compareCountries(parsed.data.c.split(','));
  return NextResponse.json({
    data: rows.map((c) => ({
      slug: c!.slug, name: c!.name, region: c!.region.name,
      defenceBudgetUsd: c!.defenceBudgetUsd, gdpSharePct: c!.gdpSharePct,
      activePersonnel: c!.activePersonnel,
      programmes: c!._count.programmes, manufacturers: c!._count.manufacturers, procurements: c!._count.procurements,
      finance: c!.finance.map((f) => ({ year: f.year, value: f.value, dataQuality: f.dataQuality })),
      partnerships: c!.partnerships.map((p) => p.partnership.name),
    })),
  });
}
