import { NextResponse } from 'next/server';
import { getCountryProfile } from '@/lib/queries';
import { rateLimit, clientKey } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(request: Request, { params }: { params: { slug: string } }) {
  if (!rateLimit(clientKey(request, 'country'), 60, 60_000).ok) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
  }
  const c = await getCountryProfile(params.slug);
  if (!c) return NextResponse.json({ error: 'Country not found' }, { status: 404 });

  return NextResponse.json({
    slug: c.slug,
    name: c.name,
    officialName: c.officialName,
    iso3: c.iso3,
    region: c.region.name,
    capital: c.capital,
    governmentType: c.governmentType,
    defenceBudgetUsd: c.defenceBudgetUsd,
    budgetFiscalYear: c.budgetFiscalYear,
    gdpSharePct: c.gdpSharePct,
    activePersonnel: c.activePersonnel,
    reservePersonnel: c.reservePersonnel,
    nuclearStatus: c.nuclearStatus,
    dataQuality: c.dataQuality,
    lastVerifiedAt: c.lastVerifiedAt,
    branches: c.branches.map((b) => ({ kind: b.kind, name: b.name, role: b.role })),
    programmes: c.programmes.map((p) => ({
      slug: p.slug, name: p.name, branch: p.branch, category: p.category.name,
      manufacturer: p.manufacturer?.name ?? null, status: p.status,
      developmentYear: p.developmentYear, introductionYear: p.introductionYear, dataQuality: p.dataQuality,
    })),
    manufacturers: c.manufacturers.map((m) => ({ slug: m.slug, name: m.name, revenueUsd: m.revenueUsd })),
    finance: c.finance.map((f) => ({ metric: f.metric, year: f.year, value: f.value, unit: f.unit, dataQuality: f.dataQuality })),
    partnerships: c.partnerships.map((p) => ({ name: p.partnership.name, type: p.partnership.type, role: p.role })),
    sources: Array.from(new Set(c.programmes.flatMap((p) => p.programmeSources.map((ps) => ps.source)))).map((s) => ({
      title: s.title, publisher: s.publisher, url: s.url,
    })),
  });
}
