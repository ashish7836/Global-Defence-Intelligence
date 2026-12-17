// Exports the reference dataset used by the full-stack application into a single
// JSON database file (data/gdi-db.json) for the static dashboard build.
// Run: npx esbuild scripts/export-static-data.ts --bundle --platform=node --format=esm --outfile=/tmp/export.mjs && node /tmp/export.mjs

import { writeFileSync, mkdirSync, statSync } from 'node:fs';
import { regions, countries } from '../prisma/data/countries';
import { countries2 } from '../prisma/data/countries-2';
import { categories } from '../prisma/data/categories';
import { manufacturers } from '../prisma/data/manufacturers';
import { programmesA } from '../prisma/data/programmes-a';
import { programmesB } from '../prisma/data/programmes-b';
import { programmesC } from '../prisma/data/programmes-c';
import { sources } from '../prisma/data/sources';
import { partnerships } from '../prisma/data/partnerships';
import { events } from '../prisma/data/events';
import { econBase, seriesFor } from '../prisma/data/economics';

const all = [...countries, ...countries2];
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
  brazil: ['brazil-defence-whitebook', 'embraer'],
  canada: ['canada-defence-policy', 'sipri-milex-2025'],
  'united-kingdom': ['uk-mod-sdsr', 'bae', 'sipri-milex-2024'],
  'saudi-arabia': ['saudi-gami', 'sipri-milex-2024'],
  uae: ['uae-edge', 'sipri-milex-2024'],
  egypt: ['egypt-mod', 'sipri-arms-transfers'],
};

const procurementSeeds = [
  { slug: 'india-mrfa', name: 'Multi-Role Fighter Aircraft (MRFA)', country: 'india', branch: 'AIR_FORCE', agency: 'Ministry of Defence', desc: 'Requirement for 114 multirole fighters under the strategic partnership model, covering Rafale, Typhoon, F-16, F-21, Gripen, MiG-35 and Su-35 offers.', value: 20, year: 2018, status: 'PLANNED' },
  { slug: 'india-p75i', name: 'Project 75I conventional submarines', country: 'india', branch: 'NAVY', agency: 'Indian Navy', desc: 'Programme for six air-independent propulsion submarines with strategic-partnership selection of a foreign design partner.', value: 8, year: 2019, status: 'PLANNED' },
  { slug: 'poland-k2', name: 'K2 tank acquisition and localisation', country: 'poland', branch: 'ARMY', agency: 'Armament Agency', desc: 'Framework for 1,000 K2 tanks with a first batch of Korean-built vehicles and later Polish production through PGZ.', value: 10, year: 2022, status: 'UNDER_CONTRACT' },
  { slug: 'germany-f35', name: 'F-35A nuclear mission replacement', country: 'germany', branch: 'AIR_FORCE', agency: 'BAAINBw', desc: '35 F-35A aircraft to replace the Tornado in the nuclear-sharing role, with basing at Büchel.', value: 8.4, year: 2022, status: 'UNDER_CONTRACT' },
  { slug: 'canada-csc', name: 'Canadian Surface Combatant', country: 'canada', branch: 'NAVY', agency: 'PSPC / DND', desc: 'Fifteen River-class destroyers to replace the Halifax-class frigates and Iroquois-class destroyers.', value: 45, year: 2019, status: 'UNDER_CONTRACT' },
  { slug: 'uk-dreadnought', name: 'Dreadnought submarine programme', country: 'united-kingdom', branch: 'NAVY', agency: 'Defence Nuclear Organisation', desc: 'Four ballistic-missile submarines replacing the Vanguard class to maintain continuous at-sea deterrence.', value: 41, year: 2016, status: 'UNDER_CONTRACT' },
  { slug: 'usa-columbia', name: 'Columbia-class submarine programme', country: 'usa', branch: 'NAVY', agency: 'Naval Sea Systems Command', desc: 'Twelve ballistic-missile submarines replacing the Ohio class as the sea-based leg of the US triad.', value: 132, year: 2020, status: 'UNDER_CONTRACT' },
  { slug: 'japan-counterstrike', name: 'Stand-off counter-strike capability', country: 'japan', branch: 'JOINT', agency: 'ATLA', desc: 'Acquisition of Tomahawk and improved Type 12 missiles under the 2022 defence build-up programme.', value: 5, year: 2023, status: 'UNDER_CONTRACT' },
  { slug: 'france-lpm-fleet', name: 'LPM 2024-2030 fleet renewal', country: 'france', branch: 'JOINT', agency: 'DGA', desc: 'Multi-year programme covering Rafale F4/F5 upgrades, FDI frigates, Suffren submarines and MGCS preparation.', value: 413, year: 2023, status: 'UNDER_CONTRACT' },
  { slug: 'korea-kf21-production', name: 'KF-21 production programme', country: 'south-korea', branch: 'AIR_FORCE', agency: 'DAPA', desc: 'Production of 120 KF-21 fighters in successive blocks, with first deliveries from 2026.', value: 7.9, year: 2024, status: 'UNDER_CONTRACT' },
  { slug: 'uae-rafale', name: 'Rafale F4 acquisition', country: 'uae', branch: 'AIR_FORCE', agency: 'UAE Ministry of Defence', desc: '80 Rafale F4 aircraft with weapons, training and sustainment package.', value: 16, year: 2021, status: 'UNDER_CONTRACT' },
  { slug: 'australia-ssn', name: 'SSN-AUKUS submarine programme', country: 'united-kingdom', branch: 'NAVY', agency: 'AUKUS partnership', desc: 'Joint UK-Australian nuclear attack submarine design and build programme with US technology cooperation.', value: 0, year: 2023, status: 'IN_DEVELOPMENT' },
];

const bySlug = new Map(all.map((c) => [c.slug, c]));
const mfrBySlug = new Map(manufacturers.map((m) => [m.slug, m]));
const srcBySlug = new Map(sources.map((s) => [s.slug, s]));

const countryRecords = all.map((c) => {
  const econ = econBase.find((e) => e.slug === c.slug);
  const finance = econ ? seriesFor(econ) : [];
  const split = (text: string) => {
    const i = text.indexOf('. ');
    return i === -1 ? { role: text, notes: '' } : { role: text.slice(0, i + 1), notes: text.slice(i + 2) };
  };
  const army = split(c.armyOverview);
  const navy = split(c.navyOverview);
  const air = split(c.airForceOverview);

  return {
    slug: c.slug,
    name: c.name,
    officialName: c.officialName,
    iso2: c.iso2,
    iso3: c.iso3,
    capital: c.capital,
    governmentType: c.governmentType,
    region: c.region,
    regionName: regions.find((r) => r.code === c.region)?.name ?? c.region,
    defenceBudgetUsd: c.defenceBudgetUsd ?? null,
    budgetFiscalYear: c.budgetFiscalYear ?? null,
    budgetCurrency: c.budgetCurrency ?? null,
    budgetLocalAmount: c.budgetLocalAmount ?? null,
    gdpSharePct: c.gdpSharePct ?? null,
    activePersonnel: c.activePersonnel ?? null,
    reservePersonnel: c.reservePersonnel ?? null,
    nuclearStatus: c.nuclearStatus ?? null,
    summary: c.summary,
    armyOverview: c.armyOverview,
    navyOverview: c.navyOverview,
    airForceOverview: c.airForceOverview,
    aerospaceIndustry: c.aerospaceIndustry,
    navalIndustry: c.navalIndustry,
    spaceProgramme: c.spaceProgramme ?? null,
    partnershipsNote: c.partnershipsNote ?? null,
    lat: c.lat,
    lon: c.lon,
    hqNote: c.hqNote ?? null,
    coverageScore: c.coverageScore,
    dataQuality: c.dataQuality,
    budgetNote: c.budgetNote ?? null,
    branches: [
      { kind: 'ARMY', name: `${c.name} Army`, role: army.role, notes: army.notes },
      { kind: 'NAVY', name: `${c.name} Navy`, role: navy.role, notes: navy.notes },
      { kind: 'AIR_FORCE', name: `${c.name} Air Force`, role: air.role, notes: air.notes },
    ],
    finance,
    programmes: allProgrammes.filter((p) => p.country === c.slug).map((p) => p.slug),
    manufacturers: manufacturers.filter((m) => m.country === c.slug).map((m) => m.slug),
    procurements: procurementSeeds.filter((p) => p.country === c.slug).map((p) => p.slug),
    events: events.filter((e) => e.country === c.slug).map((e) => ({ title: e.title, year: e.year, category: e.category, description: e.description })),
    partnerships: partnerships
      .filter((p) => p.members.some((m) => m.country === c.slug))
      .map((p) => ({ slug: p.slug, name: p.name, type: p.type, role: p.members.find((m) => m.country === c.slug)?.role ?? null })),
    sources: (countrySources[c.slug] ?? []).map((s) => srcBySlug.get(s)).filter(Boolean).map((s) => s!.slug),
  };
});

const programmeRecords = allProgrammes.map((p) => {
  const country = bySlug.get(p.country)!;
  const mfr = p.mfr ? mfrBySlug.get(p.mfr) : null;
  const cat = categories.find((c) => c.slug === p.cat);
  return {
    slug: p.slug,
    name: p.name,
    country: p.country,
    countryName: country.name,
    iso2: country.iso2,
    branch: p.branch,
    category: cat?.name ?? p.cat,
    categorySlug: p.cat,
    domain: cat?.domain ?? 'JOINT',
    manufacturer: mfr?.name ?? null,
    manufacturerSlug: mfr?.slug ?? null,
    developmentYear: p.dev ?? null,
    introductionYear: p.intro ?? null,
    status: p.status,
    description: p.desc,
    procurementHistory: p.proc ?? null,
    contractInfo: p.contract ?? null,
    historicalNotes: p.notes ?? null,
    unitsBuilt: p.units ?? null,
    dataQuality: p.quality ?? 'CONFIRMED',
    sources: (countrySources[p.country] ?? []).slice(0, 2),
  };
});

const manufacturerRecords = manufacturers.map((m) => ({
  ...m,
  countryName: bySlug.get(m.country)?.name ?? m.country,
  iso2: bySlug.get(m.country)?.iso2 ?? '',
  programmes: allProgrammes.filter((p) => p.mfr === m.slug).map((p) => p.slug),
}));

const payload = {
  meta: {
    title: 'Global Defence Intelligence',
    generatedAt: new Date().toISOString(),
    version: '1.0.0',
    note:
      'Single-file export of the GDI reference database. 2024 expenditure figures follow the SIPRI Military Expenditure Database (April 2025 release); earlier years in each series are modelled trend estimates.',
    counts: {
      countries: countryRecords.length,
      programmes: programmeRecords.length,
      manufacturers: manufacturerRecords.length,
      sources: sources.length,
      partnerships: partnerships.length,
      events: events.length,
    },
  },
  regions,
  countries: countryRecords,
  programmes: programmeRecords,
  manufacturers: manufacturerRecords,
  categories,
  procurement: procurementSeeds.map((p) => ({ ...p, countryName: bySlug.get(p.country)?.name ?? p.country, iso2: bySlug.get(p.country)?.iso2 ?? '' })),
  partnerships,
  events,
  sources,
};

mkdirSync('data', { recursive: true });
writeFileSync('data/gdi-db.json', JSON.stringify(payload));
const bytes = statSync('data/gdi-db.json').size;
console.log(`data/gdi-db.json written — ${(bytes / 1024).toFixed(0)} KB`);
console.log(JSON.stringify(payload.meta.counts));
