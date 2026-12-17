import 'server-only';
import { prisma } from './db';
import { Prisma, FinancialMetric, type BranchKind, type Domain } from '@prisma/client';

export const PAGE_SIZE = 12;

export type ProgrammeFilters = {
  q?: string;
  country?: string;
  branch?: string;
  category?: string;
  status?: string;
  manufacturer?: string;
  page?: number;
  sort?: string;
};

export async function getRegions() {
  return prisma.region.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { countries: true } } } });
}

export async function getDashboardData() {
  const [countryCount, programmeCount, manufacturerCount, sourceCount, partnershipCount, regions] = await Promise.all([
    prisma.country.count(),
    prisma.equipmentProgramme.count(),
    prisma.manufacturer.count(),
    prisma.dataSource.count(),
    prisma.partnership.count(),
    getRegions(),
  ]);

  const spend2024 = await prisma.financialStatistic.findMany({
    where: { metric: FinancialMetric.MILITARY_EXPENDITURE, year: 2024 },
    include: { country: { select: { slug: true, name: true, flagEmoji: true, iso2: true, iso3: true } } },
    orderBy: { value: 'desc' },
  });

  const worldSeries = await prisma.financialStatistic.groupBy({
    by: ['year'],
    where: { metric: FinancialMetric.MILITARY_EXPENDITURE },
    _sum: { value: true },
    orderBy: { year: 'asc' },
  });

  const statusBreakdown = await prisma.equipmentProgramme.groupBy({
    by: ['status'],
    _count: { _all: true },
  });

  const byBranch = await prisma.equipmentProgramme.groupBy({
    by: ['branch'],
    _count: { _all: true },
  });

  const recentProgrammes = await prisma.equipmentProgramme.findMany({
    orderBy: { updatedAt: 'desc' },
    take: 6,
    include: {
      country: { select: { name: true, flagEmoji: true, iso2: true, slug: true } },
      category: { select: { name: true } },
    },
  });

  const topCountries = await prisma.country.findMany({
    where: { defenceBudgetUsd: { not: null } },
    orderBy: { defenceBudgetUsd: 'desc' },
    take: 8,
    select: {
      slug: true, name: true, flagEmoji: true, iso2: true, iso3: true, defenceBudgetUsd: true, gdpSharePct: true,
      activePersonnel: true, region: { select: { name: true } },
    },
  });

  const topManufacturers = await prisma.manufacturer.findMany({
    where: { revenueUsd: { not: null } },
    orderBy: { revenueUsd: 'desc' },
    take: 6,
    include: { country: { select: { flagEmoji: true, iso2: true, name: true } }, _count: { select: { programmes: true } } },
  });

  const totalSpend = spend2024.reduce((acc, row) => acc + row.value, 0);

  return {
    countryCount, programmeCount, manufacturerCount, sourceCount, partnershipCount, regions,
    spend2024, worldSeries, statusBreakdown, byBranch, recentProgrammes, topCountries, topManufacturers, totalSpend,
  };
}

export async function listCountries(params: { region?: string; q?: string; sort?: string; page?: number }) {
  const { region, q, sort, page = 1 } = params;
  const where: Prisma.CountryWhereInput = {
    ...(region ? { region: { code: region } } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { officialName: { contains: q, mode: 'insensitive' } },
            { iso3: { contains: q, mode: 'insensitive' } },
            { capital: { contains: q, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const orderBy: Prisma.CountryOrderByWithRelationInput =
    sort === 'name' ? { name: 'asc' } : sort === 'personnel' ? { activePersonnel: 'desc' } : { defenceBudgetUsd: 'desc' };

  const [rows, total] = await Promise.all([
    prisma.country.findMany({
      where,
      orderBy,
      include: {
        region: true,
        _count: { select: { programmes: true, manufacturers: true, procurements: true } },
      },
    }),
    prisma.country.count({ where }),
  ]);

  return { rows, total };
}

export async function getCountryProfile(slug: string) {
  const country = await prisma.country.findUnique({
    where: { slug },
    include: {
      region: true,
      branches: { orderBy: { kind: 'asc' } },
      programmes: {
        orderBy: [{ branch: 'asc' }, { name: 'asc' }],
        include: { category: true, manufacturer: true, programmeSources: { include: { source: true } } },
      },
      manufacturers: { orderBy: { name: 'asc' } },
      procurements: { orderBy: { contractYear: 'desc' } },
      finance: { orderBy: [{ metric: 'asc' }, { year: 'asc' }] },
      events: { orderBy: { year: 'desc' } },
      partnerships: { include: { partnership: true } },
    },
  });
  return country;
}

export async function listProgrammes(filters: ProgrammeFilters) {
  const { q, country, branch, category, status, manufacturer, sort } = filters;
  const page = Math.max(1, filters.page ?? 1);

  const where: Prisma.EquipmentProgrammeWhereInput = {
    ...(country ? { country: { slug: country } } : {}),
    ...(branch ? { branch: branch as never } : {}),
    ...(category ? { category: { slug: category } } : {}),
    ...(status ? { status: status as never } : {}),
    ...(manufacturer ? { manufacturer: { slug: manufacturer } } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { description: { contains: q, mode: 'insensitive' } },
            { procurementHistory: { contains: q, mode: 'insensitive' } },
            { country: { name: { contains: q, mode: 'insensitive' } } },
          ],
        }
      : {}),
  };

  const orderBy: Prisma.EquipmentProgrammeOrderByWithRelationInput =
    sort === 'year'
      ? { introductionYear: 'desc' }
      : sort === 'updated'
        ? { updatedAt: 'desc' }
        : { name: 'asc' };

  const [rows, total] = await Promise.all([
    prisma.equipmentProgramme.findMany({
      where,
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        country: { select: { name: true, slug: true, flagEmoji: true, iso2: true } },
        category: { select: { name: true, slug: true, domain: true } },
        manufacturer: { select: { name: true, slug: true } },
      },
    }),
    prisma.equipmentProgramme.count({ where }),
  ]);

  return { rows, total, page, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function getProgramme(slug: string) {
  return prisma.equipmentProgramme.findUnique({
    where: { slug },
    include: {
      country: true,
      category: true,
      manufacturer: { include: { country: true } },
      programmeSources: { include: { source: true } },
    },
  });
}

export async function getFilterOptions() {
  const [countries, categories, manufacturers, branches] = await Promise.all([
    prisma.country.findMany({ select: { slug: true, name: true, flagEmoji: true, iso2: true }, orderBy: { name: 'asc' } }),
    prisma.equipmentCategory.findMany({ orderBy: { name: 'asc' } }),
    prisma.manufacturer.findMany({ select: { slug: true, name: true }, orderBy: { name: 'asc' } }),
    prisma.equipmentProgramme.groupBy({ by: ['branch'], _count: { _all: true } }),
  ]);
  return { countries, categories, manufacturers, branches };
}

export async function listManufacturers(params: { q?: string; country?: string }) {
  const { q, country } = params;
  const where: Prisma.ManufacturerWhereInput = {
    ...(country ? { country: { slug: country } } : {}),
    ...(q ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { summary: { contains: q, mode: 'insensitive' } }] } : {}),
  };
  return prisma.manufacturer.findMany({
    where,
    orderBy: [{ revenueUsd: 'desc' }, { name: 'asc' }],
    include: {
      country: { select: { name: true, flagEmoji: true, iso2: true, slug: true } },
      _count: { select: { programmes: true } },
    },
  });
}

export async function getManufacturer(slug: string) {
  return prisma.manufacturer.findUnique({
    where: { slug },
    include: {
      country: true,
      programmes: {
        orderBy: { name: 'asc' },
        include: { category: true, country: { select: { name: true, flagEmoji: true, iso2: true, slug: true } } },
      },
    },
  });
}

export async function getEconomicsData() {
  const [expenditure, shares, countries] = await Promise.all([
    prisma.financialStatistic.findMany({
      where: { metric: FinancialMetric.MILITARY_EXPENDITURE },
      include: { country: { select: { slug: true, name: true, flagEmoji: true, iso2: true } } },
      orderBy: [{ year: 'asc' }],
    }),
    prisma.financialStatistic.findMany({
      where: { metric: { in: [FinancialMetric.PCT_GDP, FinancialMetric.RND_SPEND, FinancialMetric.PROCUREMENT_SPEND] } },
      include: { country: { select: { slug: true, name: true, flagEmoji: true, iso2: true } } },
    }),
    prisma.country.findMany({
      select: { slug: true, name: true, flagEmoji: true, iso2: true, defenceBudgetUsd: true, gdpSharePct: true, region: { select: { name: true } } },
      orderBy: { defenceBudgetUsd: 'desc' },
    }),
  ]);

  const byYear = new Map<number, Record<string, number>>();
  for (const row of expenditure) {
    const entry = byYear.get(row.year) ?? { year: row.year } as Record<string, number>;
    entry[row.country.slug] = row.value;
    byYear.set(row.year, entry);
  }

  return {
    series: Array.from(byYear.values()).sort((a, b) => (a.year as number) - (b.year as number)),
    expenditure,
    shares,
    countries,
    quality: expenditure.reduce<Record<string, number>>((acc, row) => {
      acc[row.dataQuality] = (acc[row.dataQuality] ?? 0) + 1;
      return acc;
    }, {}),
  };
}

export async function compareCountries(slugs: string[]) {
  const unique = Array.from(new Set(slugs.filter(Boolean))).slice(0, 4);
  if (!unique.length) return [];
  const countries = await prisma.country.findMany({
    where: { slug: { in: unique } },
    include: {
      region: true,
      finance: { where: { metric: FinancialMetric.MILITARY_EXPENDITURE }, orderBy: { year: 'asc' } },
      programmes: { select: { id: true, branch: true, status: true, category: { select: { name: true } } } },
      manufacturers: { select: { name: true, revenueUsd: true } },
      partnerships: { include: { partnership: { select: { name: true, type: true } } } },
      procurements: { select: { id: true, name: true, contractValueUsd: true, status: true } },
      _count: { select: { programmes: true, manufacturers: true, procurements: true } },
    },
  });
  return unique.map((s) => countries.find((c) => c.slug === s)).filter(Boolean);
}

export async function globalSearch(q: string) {
  if (!q || q.trim().length < 2) return { countries: [], programmes: [], manufacturers: [], sources: [] };
  const term = q.trim();
  const [countries, programmes, manufacturers, sources] = await Promise.all([
    prisma.country.findMany({
      where: { OR: [{ name: { contains: term, mode: 'insensitive' } }, { capital: { contains: term, mode: 'insensitive' } }, { iso3: { contains: term, mode: 'insensitive' } }] },
      take: 6,
      select: { slug: true, name: true, flagEmoji: true, iso2: true, summary: true },
    }),
    prisma.equipmentProgramme.findMany({
      where: { OR: [{ name: { contains: term, mode: 'insensitive' } }, { description: { contains: term, mode: 'insensitive' } }] },
      take: 10,
      include: { country: { select: { name: true, flagEmoji: true, iso2: true, slug: true } }, category: { select: { name: true } } },
    }),
    prisma.manufacturer.findMany({
      where: { OR: [{ name: { contains: term, mode: 'insensitive' } }, { summary: { contains: term, mode: 'insensitive' } }] },
      take: 6,
      include: { country: { select: { name: true, flagEmoji: true, iso2: true } } },
    }),
    prisma.dataSource.findMany({
      where: { OR: [{ title: { contains: term, mode: 'insensitive' } }, { publisher: { contains: term, mode: 'insensitive' } }] },
      take: 5,
    }),
  ]);
  return { countries, programmes, manufacturers, sources };
}

export async function getBranchResearch(domain: 'army' | 'navy' | 'air' | 'technology') {
  const map: Record<'army' | 'navy' | 'air' | 'technology', { branches: BranchKind[]; domains: Domain[] }> = {
    army: { branches: ['ARMY'], domains: ['LAND'] },
    navy: { branches: ['NAVY'], domains: ['NAVAL'] },
    air: { branches: ['AIR_FORCE'], domains: ['AIR'] },
    technology: { branches: ['JOINT', 'SPACE'], domains: ['SPACE', 'CYBER', 'JOINT'] },
  };
  const cfg = map[domain];

  const [programmes, categories, countries, byCountry] = await Promise.all([
    prisma.equipmentProgramme.findMany({
      where: { OR: [{ branch: { in: cfg.branches } }, { category: { domain: { in: cfg.domains } } }] },
      orderBy: [{ status: 'asc' }, { name: 'asc' }],
      include: {
        country: { select: { name: true, slug: true, flagEmoji: true, iso2: true } },
        category: { select: { name: true, domain: true, slug: true } },
        manufacturer: { select: { name: true, slug: true } },
      },
    }),
    prisma.equipmentCategory.findMany({ where: { domain: { in: cfg.domains } }, orderBy: { name: 'asc' } }),
    prisma.country.findMany({ select: { slug: true, name: true, flagEmoji: true, iso2: true }, orderBy: { name: 'asc' } }),
    prisma.equipmentProgramme.groupBy({
      by: ['countryId'],
      where: { OR: [{ branch: { in: cfg.branches } }, { category: { domain: { in: cfg.domains } } }] },
      _count: { _all: true },
    }),
  ]);

  return { programmes, categories, countries, byCountry };
}

export async function getSources() {
  return prisma.dataSource.findMany({
    orderBy: [{ sourceType: 'asc' }, { publisher: 'asc' }],
    include: { _count: { select: { finance: true, programmeSources: true } } },
  });
}

export async function getPartnershipMap() {
  return prisma.partnership.findMany({
    include: {
      members: {
        include: { country: { select: { name: true, slug: true, lat: true, lon: true, flagEmoji: true, iso2: true, iso3: true } } },
      },
    },
    orderBy: { name: 'asc' },
  });
}

export async function getMapData() {
  const [countries, manufacturers] = await Promise.all([
    prisma.country.findMany({
      select: {
        slug: true, name: true, iso3: true, flagEmoji: true, iso2: true, lat: true, lon: true,
        defenceBudgetUsd: true, coverageScore: true, region: { select: { code: true, name: true } },
        _count: { select: { programmes: true, manufacturers: true } },
      },
      orderBy: { defenceBudgetUsd: 'desc' },
    }),
    prisma.manufacturer.findMany({
      where: { lat: { not: null }, lon: { not: null } },
      select: { slug: true, name: true, lat: true, lon: true, industryCategory: true, country: { select: { name: true, flagEmoji: true, iso2: true } } },
      take: 60,
    }),
  ]);
  return { countries, manufacturers };
}

export async function getAdminStats() {
  const [countries, programmes, manufacturers, sources, users, pending, imports] = await Promise.all([
    prisma.country.count(),
    prisma.equipmentProgramme.count(),
    prisma.manufacturer.count(),
    prisma.dataSource.count(),
    prisma.user.count(),
    prisma.equipmentProgramme.count({ where: { verificationStatus: 'PENDING' } }),
    prisma.importJob.findMany({ orderBy: { createdAt: 'desc' }, take: 5, include: { user: { select: { name: true } } } }),
  ]);
  const audit = await prisma.auditLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 8,
    include: { user: { select: { name: true, role: true } } },
  });
  const quality = await prisma.equipmentProgramme.groupBy({ by: ['dataQuality'], _count: { _all: true } });
  return { countries, programmes, manufacturers, sources, users, pending, imports, audit, quality };
}
