import { NextResponse } from 'next/server';
import { z } from 'zod';
import { listProgrammes } from '@/lib/queries';
import { rateLimit, clientKey } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

const schema = z.object({
  q: z.string().max(80).optional(),
  country: z.string().max(60).optional(),
  branch: z.enum(['ARMY', 'NAVY', 'AIR_FORCE', 'JOINT', 'SPACE']).optional(),
  category: z.string().max(60).optional(),
  status: z.enum(['IN_SERVICE', 'IN_DEVELOPMENT', 'UNDER_CONTRACT', 'PLANNED', 'RETIRED', 'CANCELLED', 'UNKNOWN']).optional(),
  manufacturer: z.string().max(60).optional(),
  page: z.coerce.number().min(1).max(500).optional(),
});

export async function GET(request: Request) {
  if (!rateLimit(clientKey(request, 'programmes'), 60, 60_000).ok) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
  }
  const url = new URL(request.url);
  const parsed = schema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid parameters', issues: parsed.error.issues }, { status: 400 });

  const { rows, total, page, pageCount } = await listProgrammes(parsed.data);
  return NextResponse.json({
    total, page, pageCount,
    data: rows.map((p) => ({
      slug: p.slug, name: p.name, country: p.country.name, branch: p.branch,
      category: p.category.name, manufacturer: p.manufacturer?.name ?? null,
      status: p.status, developmentYear: p.developmentYear, introductionYear: p.introductionYear,
      dataQuality: p.dataQuality, lastVerifiedAt: p.lastVerifiedAt,
    })),
  });
}
