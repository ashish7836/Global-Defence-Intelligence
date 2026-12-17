import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { Panel, SectionHeading, Breadcrumbs } from '@/components/ui';
import { ActionForm, FormRow } from '@/components/action-form';
import { saveCountryAction } from '../../actions';

export const dynamic = 'force-dynamic';

export default async function EditCountry({ params }: { params: { slug: string } }) {
  const c = await prisma.country.findUnique({ where: { slug: params.slug } });
  if (!c) notFound();

  return (
    <div className="space-y-4">
      <Breadcrumbs items={[{ label: 'Admin', href: '/admin' }, { label: 'Countries', href: '/admin/countries' }, { label: c.name }]} />
      <SectionHeading eyebrow="Country record" title={`Edit ${c.name}`} description="Blank numeric fields are stored as “not publicly disclosed”." />

      <Panel className="p-4">
        <ActionForm action={saveCountryAction} submitLabel="Save country">
          <input type="hidden" name="slug" value={c.slug} />
          <div className="grid gap-3 md:grid-cols-2">
            <FormRow label="Name"><input name="name" defaultValue={c.name} className="field" required /></FormRow>
            <FormRow label="Capital"><input name="capital" defaultValue={c.capital} className="field" required /></FormRow>
            <FormRow label="Government type"><input name="governmentType" defaultValue={c.governmentType ?? ''} className="field" /></FormRow>
            <FormRow label="Data confidence">
              <select name="dataQuality" defaultValue={c.dataQuality} className="field">
                {['CONFIRMED', 'HISTORICAL', 'ESTIMATE', 'ILLUSTRATIVE'].map((q) => <option key={q} value={q}>{q}</option>)}
              </select>
            </FormRow>
            <FormRow label="Defence budget (USD bn)" hint="Current prices"><input name="defenceBudgetUsd" type="number" step="0.01" defaultValue={c.defenceBudgetUsd ?? ''} className="field" /></FormRow>
            <FormRow label="Fiscal year"><input name="budgetFiscalYear" type="number" defaultValue={c.budgetFiscalYear ?? ''} className="field" /></FormRow>
            <FormRow label="Share of GDP (%)"><input name="gdpSharePct" type="number" step="0.1" defaultValue={c.gdpSharePct ?? ''} className="field" /></FormRow>
            <FormRow label="Active personnel"><input name="activePersonnel" type="number" defaultValue={c.activePersonnel ?? ''} className="field" /></FormRow>
            <FormRow label="Reserve personnel"><input name="reservePersonnel" type="number" defaultValue={c.reservePersonnel ?? ''} className="field" /></FormRow>
          </div>
          <FormRow label="Summary"><textarea name="summary" defaultValue={c.summary} rows={3} className="field" required /></FormRow>
          <FormRow label="Army overview"><textarea name="armyOverview" defaultValue={c.armyOverview} rows={3} className="field" required /></FormRow>
          <FormRow label="Navy overview"><textarea name="navyOverview" defaultValue={c.navyOverview} rows={3} className="field" required /></FormRow>
          <FormRow label="Air force overview"><textarea name="airForceOverview" defaultValue={c.airForceOverview} rows={3} className="field" required /></FormRow>
          <FormRow label="Aerospace industry"><textarea name="aerospaceIndustry" defaultValue={c.aerospaceIndustry} rows={3} className="field" required /></FormRow>
          <FormRow label="Naval industry"><textarea name="navalIndustry" defaultValue={c.navalIndustry} rows={3} className="field" required /></FormRow>
          <FormRow label="Space programme"><textarea name="spaceProgramme" defaultValue={c.spaceProgramme ?? ''} rows={2} className="field" /></FormRow>
        </ActionForm>
      </Panel>
    </div>
  );
}
