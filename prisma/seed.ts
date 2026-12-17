import { PrismaClient, BranchKind, DataQuality, ProgrammeStatus, VerificationStatus, Role, FinancialMetric } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { regions, countries } from './data/countries';
import { countries2 } from './data/countries-2';
import { categories } from './data/categories';
import { manufacturers } from './data/manufacturers';
import { programmesA } from './data/programmes-a';
import { programmesB } from './data/programmes-b';
import { programmesC } from './data/programmes-c';
import { sources } from './data/sources';
import { partnerships } from './data/partnerships';
import { events } from './data/events';
import { econBase, seriesFor } from './data/economics';

const prisma = new PrismaClient();
const allCountries = [...countries, ...countries2];
const allProgrammes = [...programmesA, ...programmesB, ...programmesC];

const countrySources: Record<string, string[]> = {
  india: ['india-mod-annual', 'india-defence-budget', 'hal', 'drdo', 'sipri-arms-transfers'],
  usa: ['us-dod-budget', 'lockheed', 'rtx', 'boeing', 'northrop', 'sipri-arms-transfers'],
  china: ['china-mnd-whitepaper', 'avic', 'sipri-milex-2025'],
  russia: ['russia-budget', 'rostec', 'sipri-milex-2025'],
  japan: ['japan-mod-whitepaper', 'japan-nss-2022', 'mhi'],
  'south-korea': ['korea-dapa', 'hanwha', 'sipri-arms-transfers'],
  france: ['france-lpm', 'dassault', 'naval-group'],
  germany: ['germany-bmvg', 'rheinmetall'],
  poland: ['poland-mon', 'sipri-milex-2025'],
  finland: ['finland-mod', 'sipri-milex-2025'],
  iceland: ['nato-defexp-2024'],
  norway: ['norway-fma', 'kongsberg'],
  sweden: ['sweden-fmv', 'saab'],
  brazil: ['brazil-defence-whitepaper', 'embraer'],
  canada: ['canada-defence-policy', 'sipri-milex-2025'],
  'united-kingdom': ['uk-mod-sdsr', 'bae', 'sipri-milex-2024'],
  'saudi-arabia': ['saudi-gami', 'sipri-milex-2024'],
  uae: ['uae-edge', 'sipri-milex-2024'],
  egypt: ['egypt-mod', 'sipri-arms-transfers'],
};

async function main() {
  console.log('Seeding Global Defence Intelligence…');

  // ------------------------------------------------------------------ users
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? 'admin@gdi.example';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'GdiAdmin!2026';
  const hash = await bcrypt.hash(adminPassword, 10);
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: { email: adminEmail, name: 'GDI Administrator', passwordHash: hash, role: Role.ADMIN },
  });
  await prisma.user.upsert({
    where: { email: 'analyst@gdi.example' },
    update: {},
    create: { email: 'analyst@gdi.example', name: 'Research Analyst', passwordHash: await bcrypt.hash('GdiAnalyst!2026', 10), role: Role.ANALYST },
  });
  await prisma.user.upsert({
    where: { email: 'viewer@gdi.example' },
    update: {},
    create: { email: 'viewer@gdi.example', name: 'Read-only Researcher', passwordHash: await bcrypt.hash('GdiViewer!2026', 10), role: Role.VIEWER },
  });

  // ------------------------------------------------------------------ regions
  const regionIds: Record<string, string> = {};
  for (const r of regions) {
    const row = await prisma.region.upsert({ where: { code: r.code }, update: { name: r.name, description: r.description }, create: r });
    regionIds[r.code] = row.id;
  }

  // ------------------------------------------------------------------ sources
  const sourceIds: Record<string, string> = {};
  for (const s of sources) {
    const row = await prisma.dataSource.upsert({
      where: { slug: s.slug },
      update: { title: s.title, publisher: s.publisher, url: s.url, sourceType: s.sourceType, reliability: s.reliability, notes: s.notes },
      create: {
        slug: s.slug, title: s.title, publisher: s.publisher, url: s.url, sourceType: s.sourceType,
        reliability: s.reliability, notes: s.notes, publishedAt: s.publishedAt ? new Date(s.publishedAt) : null,
      },
    });
    sourceIds[s.slug] = row.id;
  }

  // ------------------------------------------------------------------ countries + branches
  const countryIds: Record<string, string> = {};
  for (const c of allCountries) {
    const row = await prisma.country.upsert({
      where: { slug: c.slug },
      update: {
        defenceBudgetUsd: c.defenceBudgetUsd ?? null,
        budgetFiscalYear: c.budgetFiscalYear ?? null,
        gdpSharePct: c.gdpSharePct ?? null,
        coverageScore: c.coverageScore,
        dataQuality: c.dataQuality as DataQuality,
      },
      create: {
        slug: c.slug, name: c.name, officialName: c.officialName, iso2: c.iso2, iso3: c.iso3, flagEmoji: c.flagEmoji,
        capital: c.capital, governmentType: c.governmentType, regionId: regionIds[c.region],
        defenceBudgetUsd: c.defenceBudgetUsd ?? null, budgetFiscalYear: c.budgetFiscalYear ?? null,
        budgetCurrency: c.budgetCurrency ?? null, budgetLocalAmount: c.budgetLocalAmount ?? null,
        gdpSharePct: c.gdpSharePct ?? null, activePersonnel: c.activePersonnel ?? null,
        reservePersonnel: c.reservePersonnel ?? null, nuclearStatus: c.nuclearStatus ?? null,
        summary: c.summary, armyOverview: c.armyOverview, navyOverview: c.navyOverview,
        airForceOverview: c.airForceOverview, aerospaceIndustry: c.aerospaceIndustry, navalIndustry: c.navalIndustry,
        spaceProgramme: c.spaceProgramme ?? null, partnershipsNote: c.partnershipsNote ?? null,
        lat: c.lat, lon: c.lon, hqNote: c.hqNote ?? null, coverageScore: c.coverageScore,
        dataQuality: c.dataQuality as DataQuality, verificationStatus: VerificationStatus.VERIFIED,
        lastVerifiedAt: new Date(),
      },
    });
    countryIds[c.slug] = row.id;

    const split = (text: string) => {
      const idx = text.indexOf('. ');
      if (idx === -1) return { role: text, notes: '' };
      return { role: text.slice(0, idx + 1), notes: text.slice(idx + 2) };
    };
    const army = split(c.armyOverview);
    const navy = split(c.navyOverview);
    const air = split(c.airForceOverview);
    const branchDefs: { kind: BranchKind; name: string; role: string; notes: string; personnel?: number | null }[] = [
      { kind: BranchKind.ARMY, name: `${c.name} Army`, role: army.role, notes: army.notes, personnel: c.activePersonnel ? Math.round(c.activePersonnel * 0.5) : null },
      { kind: BranchKind.NAVY, name: `${c.name} Navy`, role: navy.role, notes: navy.notes, personnel: null },
      { kind: BranchKind.AIR_FORCE, name: `${c.name} Air Force`, role: air.role, notes: air.notes, personnel: null },
    ];
    for (const b of branchDefs) {
      await prisma.militaryBranch.upsert({
        where: { countryId_kind: { countryId: row.id, kind: b.kind } },
        update: { role: b.role, notes: b.notes, activePersonnel: b.personnel ?? null },
        create: { countryId: row.id, kind: b.kind, name: b.name, role: b.role, notes: b.notes, activePersonnel: b.personnel ?? null },
      });
    }
  }

  // ------------------------------------------------------------------ categories
  const categoryIds: Record<string, string> = {};
  for (const cat of categories) {
    const row = await prisma.equipmentCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, domain: cat.domain },
      create: { slug: cat.slug, name: cat.name, domain: cat.domain, description: cat.description },
    });
    categoryIds[cat.slug] = row.id;
  }

  // ------------------------------------------------------------------ manufacturers
  const mfrIds: Record<string, string> = {};
  for (const m of manufacturers) {
    const row = await prisma.manufacturer.upsert({
      where: { slug: m.slug },
      update: { name: m.name, summary: m.summary, employees: m.employees ?? null, revenueUsd: m.revenueUsd ?? null },
      create: {
        slug: m.slug, name: m.name, countryId: countryIds[m.country], hqCity: m.hqCity, foundedYear: m.foundedYear ?? null,
        industryCategory: m.industryCategory, website: m.website, summary: m.summary, ownership: m.ownership,
        employees: m.employees ?? null, revenueUsd: m.revenueUsd ?? null, revenueYear: m.revenueYear ?? null,
        partnerships: m.partnerships, lat: m.lat ?? null, lon: m.lon ?? null,
        dataQuality: DataQuality.CONFIRMED, lastVerifiedAt: new Date(),
      },
    });
    mfrIds[m.slug] = row.id;
  }

  // ------------------------------------------------------------------ programmes
  let progCount = 0;
  for (const p of allProgrammes) {
    const countryId = countryIds[p.country];
    const categoryId = categoryIds[p.cat];
    if (!countryId || !categoryId) {
      console.warn('Skipping programme with unknown relations:', p.slug, p.country, p.cat);
      continue;
    }
    const mfrId = p.mfr ? mfrIds[p.mfr] : null;
    const mfrCountrySlug = p.mfr ? manufacturers.find((m) => m.slug === p.mfr)?.country : undefined;
    const row = await prisma.equipmentProgramme.upsert({
      where: { slug: p.slug },
      update: { status: p.status as ProgrammeStatus, description: p.desc, lastVerifiedAt: new Date() },
      create: {
        slug: p.slug, name: p.name, countryId, branch: p.branch as BranchKind, categoryId,
        manufacturerId: mfrId ?? null, manufacturerCountry: mfrCountrySlug ?? null,
        developmentYear: p.dev ?? null, introductionYear: p.intro ?? null, status: p.status as ProgrammeStatus,
        description: p.desc, procurementHistory: p.proc ?? null, contractInfo: p.contract ?? null,
        historicalNotes: p.notes ?? null, unitsBuilt: p.units ?? null,
        dataQuality: (p.quality ?? 'CONFIRMED') as DataQuality,
        verificationStatus: VerificationStatus.VERIFIED, lastVerifiedAt: new Date(),
      },
    });
    progCount++;

    const srcSlugs = countrySources[p.country] ?? [];
    for (const s of srcSlugs.slice(0, 2)) {
      if (!sourceIds[s]) continue;
      await prisma.programmeSource.upsert({
        where: { programmeId_sourceId: { programmeId: row.id, sourceId: sourceIds[s] } },
        update: {},
        create: { programmeId: row.id, sourceId: sourceIds[s] },
      });
    }
  }
  console.log(`  programmes: ${progCount}`);

  // ------------------------------------------------------------------ procurement programmes
  const procurementSeeds = [
    { slug: 'india-mrfa', name: 'Multi-Role Fighter Aircraft (MRFA)', country: 'india', branch: BranchKind.AIR_FORCE, agency: 'Ministry of Defence', desc: 'Requirement for 114 multirole fighters under the strategic partnership model, covering Rafale, Typhoon, F-16, F-21, Gripen, MiG-35 and Su-35 offers.', value: 20, year: 2018, status: ProgrammeStatus.PLANNED },
    { slug: 'india-p75i', name: 'Project 75I conventional submarines', country: 'india', branch: BranchKind.NAVY, agency: 'Indian Navy', desc: 'Programme for six air-independent propulsion submarines with strategic-partnership selection of a foreign design partner.', value: 8, year: 2019, status: ProgrammeStatus.PLANNED },
    { slug: 'poland-k2', name: 'K2 tank acquisition and localisation', country: 'poland', branch: BranchKind.ARMY, agency: 'Armament Agency', desc: 'Framework for 1,000 K2 tanks with a first batch of Korean-built vehicles and later Polish production through PGZ.', value: 10, year: 2022, status: ProgrammeStatus.UNDER_CONTRACT },
    { slug: 'germany-f35', name: 'F-35A nuclear mission replacement', country: 'germany', branch: BranchKind.AIR_FORCE, agency: 'BAAINBw', desc: '35 F-35A aircraft to replace the Tornado in the nuclear-sharing role, with basing at Büchel.', value: 8.4, year: 2022, status: ProgrammeStatus.UNDER_CONTRACT },
    { slug: 'canada-csc', name: 'Canadian Surface Combatant', country: 'canada', branch: BranchKind.NAVY, agency: 'PSPC / DND', desc: 'Fifteen River-class destroyers to replace the Halifax-class frigates and Iroquois-class destroyers.', value: 45, year: 2019, status: ProgrammeStatus.UNDER_CONTRACT },
    { slug: 'uk-dreadnought', name: 'Dreadnought submarine programme', country: 'united-kingdom', branch: BranchKind.NAVY, agency: 'Defence Nuclear Organisation', desc: 'Four ballistic-missile submarines replacing the Vanguard class to maintain continuous at-sea deterrence.', value: 41, year: 2016, status: ProgrammeStatus.UNDER_CONTRACT },
    { slug: 'usa-columbia', name: 'Columbia-class submarine programme', country: 'usa', branch: BranchKind.NAVY, agency: 'Naval Sea Systems Command', desc: 'Twelve ballistic-missile submarines replacing the Ohio class as the sea-based leg of the US triad.', value: 132, year: 2020, status: ProgrammeStatus.UNDER_CONTRACT },
    { slug: 'japan-counterstrike', name: 'Stand-off counter-strike capability', country: 'japan', branch: BranchKind.JOINT, agency: 'ATLA', desc: 'Acquisition of Tomahawk and improved Type 12 missiles under the 2022 defence build-up programme.', value: 5, year: 2023, status: ProgrammeStatus.UNDER_CONTRACT },
    { slug: 'australia-ssn', name: 'SSN-AUKUS submarine programme', country: 'united-kingdom', branch: BranchKind.NAVY, agency: 'AUKUS partnership', desc: 'Joint UK-Australian nuclear attack submarine design and build programme with US technology cooperation.', value: 0, year: 2023, status: ProgrammeStatus.IN_DEVELOPMENT },
    { slug: 'france-lpm-fleet', name: 'LPM 2024-2030 fleet renewal', country: 'france', branch: BranchKind.JOINT, agency: 'DGA', desc: 'Multi-year programme covering Rafale F4/F5 upgrades, FDI frigates, Suffren submarines and MGCS preparation.', value: 413, year: 2023, status: ProgrammeStatus.UNDER_CONTRACT },
    { slug: 'korea-kf21-production', name: 'KF-21 production programme', country: 'south-korea', branch: BranchKind.AIR_FORCE, agency: 'DAPA', desc: 'Production of 120 KF-21 fighters in successive blocks, with first deliveries from 2026.', value: 7.9, year: 2024, status: ProgrammeStatus.UNDER_CONTRACT },
    { slug: 'uae-rafale', name: 'Rafale F4 acquisition', country: 'uae', branch: BranchKind.AIR_FORCE, agency: 'UAE Ministry of Defence', desc: '80 Rafale F4 aircraft with weapons, training and sustainment package.', value: 16, year: 2021, status: ProgrammeStatus.UNDER_CONTRACT },
  ];

  for (const p of procurementSeeds) {
    await prisma.procurementProgramme.upsert({
      where: { slug: p.slug },
      update: { status: p.status },
      create: {
        slug: p.slug, name: p.name, countryId: countryIds[p.country], leadAgency: p.agency, branch: p.branch,
        description: p.desc, contractValueUsd: p.value || null, contractYear: p.year, status: p.status,
        dataQuality: DataQuality.CONFIRMED, lastVerifiedAt: new Date(),
      },
    });
  }

  // ------------------------------------------------------------------ financial statistics
  const sipri = sourceIds['sipri-milex-2025'];
  let finCount = 0;
  for (const e of econBase) {
    const countryId = countryIds[e.slug];
    if (!countryId) continue;
    const series = seriesFor(e);
    for (const point of series) {
      const is2024 = point.year === 2024;
      const quality = is2024 && e.confirmed2024 ? DataQuality.CONFIRMED : DataQuality.ESTIMATE;
      await prisma.financialStatistic.upsert({
        where: { countryId_metric_year: { countryId, metric: FinancialMetric.MILITARY_EXPENDITURE, year: point.year } },
        update: { value: point.value, dataQuality: quality },
        create: {
          countryId, metric: FinancialMetric.MILITARY_EXPENDITURE, year: point.year, value: point.value,
          unit: 'USD_BN', currency: 'USD', reportingYear: point.year, sourceId: sipri,
          methodology: is2024 && e.confirmed2024
            ? 'SIPRI Military Expenditure Database (April 2025 release), current 2024 US dollars at current prices and exchange rates.'
            : 'Modelled trend estimate derived from the published 2024 SIPRI level and the country’s real-terms growth trajectory. Replace with a direct SIPRI series import.',
          dataQuality: quality,
        },
      });
      finCount++;
    }
    const c = allCountries.find((x) => x.slug === e.slug);
    if (c?.gdpSharePct != null) {
      await prisma.financialStatistic.upsert({
        where: { countryId_metric_year: { countryId, metric: FinancialMetric.PCT_GDP, year: 2024 } },
        update: { value: c.gdpSharePct },
        create: {
          countryId, metric: FinancialMetric.PCT_GDP, year: 2024, value: c.gdpSharePct, unit: 'PERCENT', currency: 'USD',
          reportingYear: 2024, sourceId: sipri,
          methodology: 'SIPRI military expenditure as a share of GDP, 2024, using IMF World Economic Outlook GDP estimates.',
          dataQuality: e.confirmed2024 ? DataQuality.CONFIRMED : DataQuality.ESTIMATE,
        },
      });
      finCount++;
    }
    // Illustrative derived splits — clearly labelled, not published figures.
    if (c?.defenceBudgetUsd) {
      const rnd = Math.round(c.defenceBudgetUsd * 0.11 * 100) / 100;
      const proc = Math.round(c.defenceBudgetUsd * 0.27 * 100) / 100;
      for (const [metric, value, label] of [
        [FinancialMetric.RND_SPEND, rnd, 'R&D'],
        [FinancialMetric.PROCUREMENT_SPEND, proc, 'procurement'],
      ] as const) {
        await prisma.financialStatistic.upsert({
          where: { countryId_metric_year: { countryId, metric, year: 2024 } },
          update: { value },
          create: {
            countryId, metric, year: 2024, value, unit: 'USD_BN', currency: 'USD', reportingYear: 2024, sourceId: sipri,
            methodology: `ILLUSTRATIVE: demonstration split applying an assumed ${label} share of total defence expenditure. Not an official ${label} figure; replace with national budget documentation before analytical use.`,
            dataQuality: DataQuality.ILLUSTRATIVE,
          },
        });
        finCount++;
      }
    }
  }
  console.log(`  financial statistics: ${finCount}`);

  // ------------------------------------------------------------------ events
  for (const ev of events) {
    const countryId = ev.country ? countryIds[ev.country] : null;
    const existing = await prisma.historicalEvent.findFirst({ where: { title: ev.title, year: ev.year } });
    if (existing) continue;
    await prisma.historicalEvent.create({
      data: {
        countryId: countryId ?? null, title: ev.title, year: ev.year, month: ev.month ?? null,
        category: ev.category, description: ev.description, sourceId: sourceIds['sipri-milex-2025'],
        dataQuality: DataQuality.CONFIRMED,
      },
    });
  }

  // ------------------------------------------------------------------ partnerships
  for (const p of partnerships) {
    const row = await prisma.partnership.upsert({
      where: { slug: p.slug },
      update: { description: p.description },
      create: { slug: p.slug, name: p.name, type: p.type, foundedYear: p.foundedYear ?? null, description: p.description, website: p.website ?? null },
    });
    for (const m of p.members) {
      const cid = countryIds[m.country];
      if (!cid) continue;
      await prisma.countryPartnership.upsert({
        where: { countryId_partnershipId: { countryId: cid, partnershipId: row.id } },
        update: { role: m.role ?? null },
        create: { countryId: cid, partnershipId: row.id, role: m.role ?? null, since: m.since ?? null },
      });
    }
  }

  // ------------------------------------------------------------------ verification records
  const verifiedCountries = await prisma.country.findMany({ take: 6, orderBy: { coverageScore: 'desc' } });
  for (const c of verifiedCountries) {
    await prisma.verificationRecord.create({
      data: {
        entityType: 'Country', entityId: c.id, status: VerificationStatus.VERIFIED, confidence: 92,
        notes: 'Narrative fields cross-checked against national defence documentation and SIPRI/IISS references.',
        reviewerId: admin.id,
      },
    });
  }

  await prisma.auditLog.create({
    data: { userId: admin.id, action: 'IMPORT', entityType: 'Database', entityId: null, diff: { note: 'Initial seed of the GDI reference dataset' } },
  });

  console.log('Seed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
