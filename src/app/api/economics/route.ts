import { NextResponse } from 'next/server';
import { getEconomicsData } from '@/lib/queries';
import { rateLimit, clientKey } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  if (!rateLimit(clientKey(request, 'economics'), 30, 60_000).ok) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
  }
  const { series, countries } = await getEconomicsData();
  return NextResponse.json({
    unit: 'USD billions, current prices',
    source: 'SIPRI Military Expenditure Database (April 2025) for 2024; modelled estimates for earlier years',
    series,
    countries: countries.map((c) => ({
      slug: c.slug, name: c.name, defenceBudgetUsd: c.defenceBudgetUsd, gdpSharePct: c.gdpSharePct,
    })),
  });
}
