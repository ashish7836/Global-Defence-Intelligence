import { NextResponse } from 'next/server';
import { z } from 'zod';
import { globalSearch } from '@/lib/queries';
import { prisma } from '@/lib/db';
import { rateLimit, clientKey } from '@/lib/rate-limit';
import { getSessionUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const querySchema = z.object({
  q: z.string().min(2).max(80),
  limit: z.coerce.number().min(1).max(20).optional(),
});

export async function GET(request: Request) {
  const limit = rateLimit(clientKey(request, 'search'), 40, 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429, headers: { 'Retry-After': '60' } });
  }

  const url = new URL(request.url);
  const parsed = querySchema.safeParse({ q: url.searchParams.get('q') ?? '', limit: url.searchParams.get('limit') ?? undefined });
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid query', issues: parsed.error.issues }, { status: 400 });
  }

  const { q, limit: take = 7 } = parsed.data;
  const results = await globalSearch(q);

  const suggestions = [
    ...results.countries.map((c) => ({ type: 'country', label: c.name, sub: 'Country profile', href: `/countries/${c.slug}` })),
    ...results.programmes.map((p) => ({
      type: 'programme',
      label: p.name,
      sub: `${p.country.name} · ${p.category.name}`,
      href: `/programmes/${p.slug}`,
    })),
    ...results.manufacturers.map((m) => ({ type: 'industry', label: m.name, sub: m.country.name, href: `/manufacturers/${m.slug}` })),
  ].slice(0, take);

  const user = await getSessionUser();
  await prisma.searchQuery.create({
    data: {
      query: q,
      userId: user?.id ?? null,
      resultCount: results.countries.length + results.programmes.length + results.manufacturers.length + results.sources.length,
      filters: { source: 'suggest' },
    },
  });

  return NextResponse.json(
    { query: q, suggestions, counts: {
      countries: results.countries.length,
      programmes: results.programmes.length,
      manufacturers: results.manufacturers.length,
      sources: results.sources.length,
    } },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
