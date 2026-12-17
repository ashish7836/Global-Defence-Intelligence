import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { Panel, SectionHeading, Breadcrumbs } from '@/components/ui';
import { ActionForm, FormRow } from '@/components/action-form';
import { saveProgrammeAction } from '../../actions';

export const dynamic = 'force-dynamic';

export default async function EditProgramme({ params }: { params: { slug: string } }) {
  const isNew = params.slug === 'new';
  const [p, countries, categories, manufacturers] = await Promise.all([
    isNew ? null : prisma.equipmentProgramme.findUnique({ where: { slug: params.slug } }),
    prisma.country.findMany({ orderBy: { name: 'asc' }, select: { slug: true, name: true } }),
    prisma.equipmentCategory.findMany({ orderBy: { name: 'asc' }, select: { slug: true, name: true } }),
    prisma.manufacturer.findMany({ orderBy: { name: 'asc' }, select: { slug: true, name: true } }),
  ]);
  if (!isNew && !p) notFound();

  return (
    <div className="space-y-4">
      <Breadcrumbs items={[{ label: 'Admin', href: '/admin' }, { label: 'Programmes', href: '/admin/programmes' }, { label: isNew ? 'New' : p!.name }]} />
      <SectionHeading eyebrow="Programme record" title={isNew ? 'Create programme' : `Edit ${p!.name}`} description="Records created here start as pending verification and carry an estimate confidence marker." />

      <Panel className="p-4">
        <ActionForm action={saveProgrammeAction} submitLabel={isNew ? 'Create record' : 'Save record'}>
          {p && <input type="hidden" name="id" value={p.id} />}
          {p && <input type="hidden" name="slug" value={p.slug} />}
          <div className="grid gap-3 md:grid-cols-2">
            <FormRow label="Programme name"><input name="name" defaultValue={p?.name ?? ''} className="field" required /></FormRow>
            <FormRow label="Country">
              <select name="countrySlug" defaultValue={p?.countryId ? countries.find((c) => c.slug === params.slug)?.slug : ''} className="field" required>
                {countries.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
            </FormRow>
            <FormRow label="Branch">
              <select name="branch" defaultValue={p?.branch ?? 'ARMY'} className="field">
                {['ARMY', 'NAVY', 'AIR_FORCE', 'JOINT', 'SPACE'].map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </FormRow>
            <FormRow label="Category">
              <select name="categorySlug" defaultValue="" className="field" required>
                <option value="">Select category…</option>
                {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
            </FormRow>
            <FormRow label="Manufacturer (optional)">
              <select name="manufacturerSlug" defaultValue="" className="field">
                <option value="">Not publicly disclosed</option>
                {manufacturers.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}
              </select>
            </FormRow>
            <FormRow label="Status">
              <select name="status" defaultValue={p?.status ?? 'PLANNED'} className="field">
                {['IN_SERVICE', 'IN_DEVELOPMENT', 'UNDER_CONTRACT', 'PLANNED', 'RETIRED', 'CANCELLED', 'UNKNOWN'].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </FormRow>
            <FormRow label="Development year"><input name="developmentYear" type="number" defaultValue={p?.developmentYear ?? ''} className="field" /></FormRow>
            <FormRow label="Introduction year"><input name="introductionYear" type="number" defaultValue={p?.introductionYear ?? ''} className="field" /></FormRow>
            <FormRow label="Data confidence">
              <select name="dataQuality" defaultValue={p?.dataQuality ?? 'ESTIMATE'} className="field">
                {['CONFIRMED', 'HISTORICAL', 'ESTIMATE', 'ILLUSTRATIVE'].map((q) => <option key={q} value={q}>{q}</option>)}
              </select>
            </FormRow>
          </div>
          <FormRow label="Description"><textarea name="description" defaultValue={p?.description ?? ''} rows={3} className="field" required /></FormRow>
          <FormRow label="Procurement history"><textarea name="procurementHistory" defaultValue={p?.procurementHistory ?? ''} rows={2} className="field" /></FormRow>
          <FormRow label="Public contract information"><textarea name="contractInfo" defaultValue={p?.contractInfo ?? ''} rows={2} className="field" /></FormRow>
          <FormRow label="Historical notes"><textarea name="historicalNotes" defaultValue={p?.historicalNotes ?? ''} rows={2} className="field" /></FormRow>
        </ActionForm>
      </Panel>
    </div>
  );
}
