import { prisma } from '@/lib/db';
import { usd } from '@/lib/format';
import { Panel, SectionHeading } from '@/components/ui';
import { ActionForm, FormRow } from '@/components/action-form';
import { createManufacturerAction } from '../actions';
import { Flag } from '@/components/flag';

export const dynamic = 'force-dynamic';

export default async function AdminManufacturers() {
  const [rows, countries] = await Promise.all([
    prisma.manufacturer.findMany({ orderBy: { name: 'asc' }, include: { country: true, _count: { select: { programmes: true } } } }),
    prisma.country.findMany({ orderBy: { name: 'asc' }, select: { slug: true, name: true } }),
  ]);

  return (
    <div className="space-y-4">
      <SectionHeading eyebrow="Industrial base" title="Manufacturers" description="Add a public company profile. Slugs are generated from the company name." />

      <Panel className="p-4">
        <p className="label">Add manufacturer</p>
        <div className="mt-3">
          <ActionForm action={createManufacturerAction} submitLabel="Add manufacturer">
            <div className="grid gap-3 md:grid-cols-2">
              <FormRow label="Company name"><input name="name" className="field" required /></FormRow>
              <FormRow label="Country">
                <select name="countrySlug" className="field" required>
                  {countries.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
              </FormRow>
              <FormRow label="Headquarters city"><input name="hqCity" className="field" /></FormRow>
              <FormRow label="Founded year"><input name="foundedYear" type="number" className="field" /></FormRow>
              <FormRow label="Industry category"><input name="industryCategory" className="field" required placeholder="Missiles, sensors, naval systems…" /></FormRow>
              <FormRow label="Official website"><input name="website" type="url" className="field" placeholder="https://" /></FormRow>
              <FormRow label="Ownership"><input name="ownership" className="field" placeholder="Public (NYSE: XYZ) / State-owned" /></FormRow>
              <FormRow label="Employees"><input name="employees" type="number" className="field" /></FormRow>
              <FormRow label="Revenue (USD bn)"><input name="revenueUsd" type="number" step="0.1" className="field" /></FormRow>
            </div>
            <FormRow label="Profile summary"><textarea name="summary" rows={3} className="field" required /></FormRow>
          </ActionForm>
        </div>
      </Panel>

      <Panel className="overflow-hidden">
        <table className="table-base">
          <thead><tr><th>Company</th><th>Country</th><th>Category</th><th>Revenue</th><th>Records</th></tr></thead>
          <tbody>
            {rows.map((m) => (
              <tr key={m.id}>
                <td className="text-xs">{m.name}</td>
                <td className="text-xs text-muted"><Flag iso2={m.country.iso2} name={m.country.name} /> {m.country.name}</td>
                <td className="text-xs text-muted">{m.industryCategory}</td>
                <td className="value text-xs">{usd(m.revenueUsd)}</td>
                <td className="font-mono text-[10px] text-muted">{m._count.programmes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
