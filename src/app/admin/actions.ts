'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { requireRole, logAudit, getSessionUser } from '@/lib/auth';
import { slugify } from '@/lib/format';
import { DataQuality, FinancialMetric, ProgrammeStatus, Role, SourceType, VerificationStatus, BranchKind } from '@prisma/client';

export type ActionState = { ok?: boolean; error?: string; message?: string } | undefined;

function fail(error: unknown): ActionState {
  if (error instanceof Error && error.message === 'UNAUTHORIZED') {
    return { error: 'You do not have permission for this action.' };
  }
  if (error instanceof z.ZodError) {
    return { error: error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') };
  }
  console.error('[admin action]', error);
  return { error: 'The change could not be saved. Check the values and try again.' };
}

/* ------------------------------------------------------------------ country */

const countrySchema = z.object({
  slug: z.string().min(2),
  name: z.string().min(2).max(80),
  capital: z.string().min(2).max(80),
  governmentType: z.string().max(120).optional(),
  defenceBudgetUsd: z.coerce.number().min(0).max(5000).optional(),
  budgetFiscalYear: z.coerce.number().int().min(1945).max(2100).optional(),
  gdpSharePct: z.coerce.number().min(0).max(60).optional(),
  activePersonnel: z.coerce.number().int().min(0).max(5_000_000).optional(),
  reservePersonnel: z.coerce.number().int().min(0).max(10_000_000).optional(),
  summary: z.string().min(20).max(3000),
  armyOverview: z.string().min(20).max(3000),
  navyOverview: z.string().min(20).max(3000),
  airForceOverview: z.string().min(20).max(3000),
  aerospaceIndustry: z.string().min(20).max(3000),
  navalIndustry: z.string().min(20).max(3000),
  spaceProgramme: z.string().max(2000).optional(),
  dataQuality: z.nativeEnum(DataQuality),
});

export async function saveCountryAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const user = await requireRole(Role.ANALYST);
    const raw = Object.fromEntries(formData) as Record<string, string>;
    const data = countrySchema.parse({
      ...raw,
      defenceBudgetUsd: raw.defenceBudgetUsd || undefined,
      budgetFiscalYear: raw.budgetFiscalYear || undefined,
      gdpSharePct: raw.gdpSharePct || undefined,
      activePersonnel: raw.activePersonnel || undefined,
      reservePersonnel: raw.reservePersonnel || undefined,
    });

    const existing = await prisma.country.findUnique({ where: { slug: data.slug } });
    if (!existing) return { error: 'Country not found.' };

    await prisma.country.update({
      where: { slug: data.slug },
      data: {
        name: data.name,
        capital: data.capital,
        governmentType: data.governmentType || null,
        defenceBudgetUsd: data.defenceBudgetUsd ?? null,
        budgetFiscalYear: data.budgetFiscalYear ?? null,
        gdpSharePct: data.gdpSharePct ?? null,
        activePersonnel: data.activePersonnel ?? null,
        reservePersonnel: data.reservePersonnel ?? null,
        summary: data.summary,
        armyOverview: data.armyOverview,
        navyOverview: data.navyOverview,
        airForceOverview: data.airForceOverview,
        aerospaceIndustry: data.aerospaceIndustry,
        navalIndustry: data.navalIndustry,
        spaceProgramme: data.spaceProgramme || null,
        dataQuality: data.dataQuality,
        lastVerifiedAt: new Date(),
      },
    });

    await logAudit({
      userId: user.id,
      action: 'UPDATE',
      entityType: 'Country',
      entityId: existing.id,
      diff: { slug: data.slug, fields: Object.keys(data) },
    });

    revalidatePath(`/countries/${data.slug}`);
    revalidatePath('/admin/countries');
    return { ok: true, message: `${data.name} updated.` };
  } catch (error) {
    return fail(error);
  }
}

/* ------------------------------------------------------------------ programme */

const programmeSchema = z.object({
  id: z.string().optional(),
  slug: z.string().max(120).optional(),
  name: z.string().min(2).max(140),
  countrySlug: z.string().min(2),
  branch: z.nativeEnum(BranchKind),
  categorySlug: z.string().min(2),
  manufacturerSlug: z.string().optional(),
  developmentYear: z.coerce.number().int().min(1900).max(2100).optional(),
  introductionYear: z.coerce.number().int().min(1900).max(2100).optional(),
  status: z.nativeEnum(ProgrammeStatus),
  description: z.string().min(20).max(4000),
  procurementHistory: z.string().max(3000).optional(),
  contractInfo: z.string().max(2000).optional(),
  historicalNotes: z.string().max(2000).optional(),
  dataQuality: z.nativeEnum(DataQuality),
});

export async function saveProgrammeAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const user = await requireRole(Role.ANALYST);
    const raw = Object.fromEntries(formData) as Record<string, string>;
    const data = programmeSchema.parse({
      ...raw,
      developmentYear: raw.developmentYear || undefined,
      introductionYear: raw.introductionYear || undefined,
      manufacturerSlug: raw.manufacturerSlug || undefined,
    });

    const country = await prisma.country.findUnique({ where: { slug: data.countrySlug } });
    const category = await prisma.equipmentCategory.findUnique({ where: { slug: data.categorySlug } });
    if (!country || !category) return { error: 'Country or category not found.' };

    const manufacturer = data.manufacturerSlug
      ? await prisma.manufacturer.findUnique({ where: { slug: data.manufacturerSlug } })
      : null;

    const slug = data.slug?.trim() || slugify(data.name);
    const payload = {
      name: data.name,
      countryId: country.id,
      branch: data.branch,
      categoryId: category.id,
      manufacturerId: manufacturer?.id ?? null,
      manufacturerCountry: manufacturer?.countryId ? data.countrySlug : null,
      developmentYear: data.developmentYear ?? null,
      introductionYear: data.introductionYear ?? null,
      status: data.status,
      description: data.description,
      procurementHistory: data.procurementHistory || null,
      contractInfo: data.contractInfo || null,
      historicalNotes: data.historicalNotes || null,
      dataQuality: data.dataQuality,
      lastVerifiedAt: new Date(),
    };

    const row = await prisma.equipmentProgramme.upsert({
      where: { slug },
      update: payload,
      create: { ...payload, slug, verificationStatus: VerificationStatus.PENDING },
    });

    await logAudit({
      userId: user.id,
      action: data.id ? 'UPDATE' : 'CREATE',
      entityType: 'EquipmentProgramme',
      entityId: row.id,
      diff: { slug, name: data.name },
    });

    revalidatePath('/programmes');
    revalidatePath('/admin/programmes');
    return { ok: true, message: `${data.name} saved.` };
  } catch (error) {
    return fail(error);
  }
}

export async function verifyProgrammeAction(formData: FormData) {
  const user = await requireRole(Role.ANALYST);
  const id = String(formData.get('id') ?? '');
  if (!id) return;
  const programme = await prisma.equipmentProgramme.update({
    where: { id },
    data: { verificationStatus: VerificationStatus.VERIFIED, lastVerifiedAt: new Date() },
  });
  await prisma.verificationRecord.create({
    data: {
      entityType: 'EquipmentProgramme',
      entityId: id,
      status: VerificationStatus.VERIFIED,
      confidence: 90,
      notes: 'Marked verified from the admin console after source review.',
      reviewerId: user.id,
    },
  });
  await logAudit({ userId: user.id, action: 'VERIFY', entityType: 'EquipmentProgramme', entityId: id });
  revalidatePath('/admin/programmes');
  revalidatePath(`/programmes/${programme.slug}`);
}

/* ------------------------------------------------------------------ manufacturer */

const manufacturerSchema = z.object({
  name: z.string().min(2).max(120),
  countrySlug: z.string().min(2),
  hqCity: z.string().max(120).optional(),
  foundedYear: z.coerce.number().int().min(1700).max(2100).optional(),
  industryCategory: z.string().min(3).max(120),
  website: z.string().url().optional(),
  summary: z.string().min(20).max(3000),
  ownership: z.string().max(160).optional(),
  employees: z.coerce.number().int().min(0).max(2_000_000).optional(),
  revenueUsd: z.coerce.number().min(0).max(2000).optional(),
});

export async function createManufacturerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const user = await requireRole(Role.ANALYST);
    const raw = Object.fromEntries(formData) as Record<string, string>;
    const data = manufacturerSchema.parse({
      ...raw,
      hqCity: raw.hqCity || undefined,
      foundedYear: raw.foundedYear || undefined,
      website: raw.website || undefined,
      ownership: raw.ownership || undefined,
      employees: raw.employees || undefined,
      revenueUsd: raw.revenueUsd || undefined,
    });

    const country = await prisma.country.findUnique({ where: { slug: data.countrySlug } });
    if (!country) return { error: 'Country not found.' };

    const row = await prisma.manufacturer.create({
      data: {
        slug: slugify(data.name),
        name: data.name,
        countryId: country.id,
        hqCity: data.hqCity ?? null,
        foundedYear: data.foundedYear ?? null,
        industryCategory: data.industryCategory,
        website: data.website ?? null,
        summary: data.summary,
        ownership: data.ownership ?? null,
        employees: data.employees ?? null,
        revenueUsd: data.revenueUsd ?? null,
        dataQuality: DataQuality.CONFIRMED,
        lastVerifiedAt: new Date(),
      },
    });

    await logAudit({ userId: user.id, action: 'CREATE', entityType: 'Manufacturer', entityId: row.id, diff: { name: data.name } });
    revalidatePath('/manufacturers');
    revalidatePath('/admin/manufacturers');
    return { ok: true, message: `${data.name} added.` };
  } catch (error) {
    return fail(error);
  }
}

/* ------------------------------------------------------------------ finance */

const financeSchema = z.object({
  countrySlug: z.string().min(2),
  metric: z.nativeEnum(FinancialMetric),
  year: z.coerce.number().int().min(1949).max(2100),
  value: z.coerce.number().min(0).max(100000),
  unit: z.enum(['USD_BN', 'PERCENT', 'LOCAL_BN']),
  currency: z.string().min(2).max(5),
  sourceSlug: z.string().optional(),
  methodology: z.string().max(600).optional(),
  dataQuality: z.nativeEnum(DataQuality),
});

export async function saveFinanceAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const user = await requireRole(Role.ANALYST);
    const raw = Object.fromEntries(formData) as Record<string, string>;
    const data = financeSchema.parse({
      ...raw,
      sourceSlug: raw.sourceSlug || undefined,
      methodology: raw.methodology || undefined,
    });

    const country = await prisma.country.findUnique({ where: { slug: data.countrySlug } });
    if (!country) return { error: 'Country not found.' };
    const source = data.sourceSlug ? await prisma.dataSource.findUnique({ where: { slug: data.sourceSlug } }) : null;

    const row = await prisma.financialStatistic.upsert({
      where: { countryId_metric_year: { countryId: country.id, metric: data.metric, year: data.year } },
      update: {
        value: data.value,
        unit: data.unit,
        currency: data.currency,
        methodology: data.methodology ?? null,
        sourceId: source?.id ?? null,
        dataQuality: data.dataQuality,
      },
      create: {
        countryId: country.id,
        metric: data.metric,
        year: data.year,
        value: data.value,
        unit: data.unit,
        currency: data.currency,
        reportingYear: data.year,
        methodology: data.methodology ?? null,
        sourceId: source?.id ?? null,
        dataQuality: data.dataQuality,
      },
    });

    await logAudit({ userId: user.id, action: 'UPDATE', entityType: 'FinancialStatistic', entityId: row.id, diff: { ...data } });
    revalidatePath('/economics');
    revalidatePath('/admin/finance');
    return { ok: true, message: `Statistic saved for ${country.name} (${data.year}).` };
  } catch (error) {
    return fail(error);
  }
}

/* ------------------------------------------------------------------ source */

const sourceSchema = z.object({
  title: z.string().min(4).max(200),
  publisher: z.string().min(2).max(160),
  url: z.string().url(),
  sourceType: z.nativeEnum(SourceType),
  reliability: z.enum(['primary', 'secondary', 'analytical']),
  publishedAt: z.string().optional(),
  notes: z.string().max(600).optional(),
});

export async function createSourceAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const user = await requireRole(Role.ANALYST);
    const raw = Object.fromEntries(formData) as Record<string, string>;
    const data = sourceSchema.parse({
      ...raw,
      publishedAt: raw.publishedAt || undefined,
      notes: raw.notes || undefined,
    });

    const row = await prisma.dataSource.create({
      data: {
        slug: slugify(`${data.publisher}-${data.title}`).slice(0, 90),
        title: data.title,
        publisher: data.publisher,
        url: data.url,
        sourceType: data.sourceType,
        reliability: data.reliability,
        publishedAt: data.publishedAt ? new Date(data.publishedAt) : null,
        notes: data.notes ?? null,
      },
    });

    await logAudit({ userId: user.id, action: 'CREATE', entityType: 'DataSource', entityId: row.id, diff: { title: data.title } });
    revalidatePath('/sources');
    revalidatePath('/admin/sources');
    return { ok: true, message: 'Source added.' };
  } catch (error) {
    return fail(error);
  }
}

/* ------------------------------------------------------------------ users */

export async function updateUserRoleAction(formData: FormData) {
  const user = await requireRole(Role.ADMIN);
  const id = String(formData.get('id') ?? '');
  const role = String(formData.get('role') ?? '') as Role;
  if (!id || !['ADMIN', 'ANALYST', 'VIEWER'].includes(role)) return;
  if (id === user.id) return; // never allow self-demotion
  await prisma.user.update({ where: { id }, data: { role } });
  await logAudit({ userId: user.id, action: 'UPDATE', entityType: 'User', entityId: id, diff: { role } });
  revalidatePath('/admin/users');
}

/* ------------------------------------------------------------------ CSV import */

export async function importCsvAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const user = await requireRole(Role.ADMIN);
    const file = formData.get('file');
    if (!(file instanceof File)) return { error: 'Select a CSV file to import.' };
    if (file.size > 2_000_000) return { error: 'File exceeds the 2 MB limit.' };

    const text = await file.text();
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) return { error: 'The file has no data rows.' };

    const header = lines[0].split(',').map((h) => h.trim().toLowerCase());
    const required = ['name', 'country', 'branch', 'category', 'status', 'description'];
    const missing = required.filter((r) => !header.includes(r));
    if (missing.length) return { error: `Missing required columns: ${missing.join(', ')}` };

    const job = await prisma.importJob.create({
      data: { userId: user.id, filename: file.name, rowCount: lines.length - 1, status: 'RUNNING' },
    });

    let inserted = 0;
    let failed = 0;
    const errors: string[] = [];

    for (const [index, line] of lines.slice(1).entries()) {
      // simple CSV split with quoted-field support
      const cells: string[] = [];
      let current = '';
      let quoted = false;
      for (const char of line) {
        if (char === '"') quoted = !quoted;
        else if (char === ',' && !quoted) {
          cells.push(current);
          current = '';
        } else current += char;
      }
      cells.push(current);

      const record: Record<string, string> = {};
      header.forEach((key, i) => (record[key] = (cells[i] ?? '').trim()));

      try {
        const country = await prisma.country.findUnique({ where: { slug: slugify(record.country) } });
        const category = await prisma.equipmentCategory.findUnique({ where: { slug: slugify(record.category) } });
        if (!country) throw new Error(`unknown country "${record.country}"`);
        if (!category) throw new Error(`unknown category "${record.category}"`);
        const branch = record.branch.toUpperCase().replace('-', '_');
        if (!['ARMY', 'NAVY', 'AIR_FORCE', 'JOINT', 'SPACE'].includes(branch)) throw new Error(`invalid branch "${record.branch}"`);
        const status = (record.status || 'UNKNOWN').toUpperCase().replace(/ /g, '_');
        if (!Object.keys(ProgrammeStatus).includes(status)) throw new Error(`invalid status "${record.status}"`);

        await prisma.equipmentProgramme.create({
          data: {
            slug: slugify(record.name) + (record.slug_suffix ? `-${slugify(record.slug_suffix)}` : ''),
            name: record.name,
            countryId: country.id,
            branch: branch as BranchKind,
            categoryId: category.id,
            status: status as ProgrammeStatus,
            description: record.description,
            developmentYear: record.development_year ? Number(record.development_year) : null,
            introductionYear: record.introduction_year ? Number(record.introduction_year) : null,
            dataQuality: DataQuality.ESTIMATE,
            verificationStatus: VerificationStatus.PENDING,
          },
        });
        inserted++;
      } catch (error) {
        failed++;
        if (errors.length < 12) errors.push(`Row ${index + 2}: ${(error as Error).message}`);
      }
    }

    await prisma.importJob.update({
      where: { id: job.id },
      data: {
        inserted,
        failed,
        status: failed === 0 ? 'COMPLETED' : inserted === 0 ? 'FAILED' : 'PARTIAL',
        errorLog: errors.join('\n') || null,
        finishedAt: new Date(),
      },
    });

    await logAudit({
      userId: user.id,
      action: 'IMPORT',
      entityType: 'EquipmentProgramme',
      entityId: job.id,
      diff: { filename: file.name, inserted, failed },
    });

    revalidatePath('/admin/import');
    revalidatePath('/programmes');
    return { ok: true, message: `Imported ${inserted} records${failed ? `, ${failed} rejected` : ''}.` };
  } catch (error) {
    return fail(error);
  }
}

/* ------------------------------------------------------------------ saved research */

export async function saveResearchAction(formData: FormData) {
  const user = await getSessionUser();
  if (!user) return;
  const entityType = String(formData.get('entityType') ?? '');
  const entityId = String(formData.get('entityId') ?? '');
  const label = String(formData.get('label') ?? '');
  if (!entityType || !entityId || !label) return;

  await prisma.savedResearch.upsert({
    where: { userId_entityType_entityId: { userId: user.id, entityType, entityId } },
    update: { label },
    create: { userId: user.id, entityType, entityId, label },
  });
  await logAudit({ userId: user.id, action: 'CREATE', entityType: 'SavedResearch', entityId });
  revalidatePath('/admin');
}

export async function signOutAction() {
  const { destroySession } = await import('@/lib/auth');
  await destroySession();
  redirect('/');
}
