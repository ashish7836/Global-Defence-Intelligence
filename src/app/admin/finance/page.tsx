import { prisma } from '@/lib/db';
import { usd } from '@/lib/format';
import { Panel, SectionHeading, QualityBadge } from '@/components/ui';
import { ActionForm, FormRow } from '@/components/action-form';
import { saveFinanceAction } from '../actions';
import { Flag } from '@/components/flag';

export const dynamic = 'force-dynamic';

export default async function AdminFinance() {
  const [countries, sources, recent] = await Promise.all([
    prisma.country.findMany({ orderBy: { name: 'asc' }, select: { slug: true, name: true } }),
    prisma.dataSource.findMany({ orderBy: { publisher: 'asc' }, select: { slug: true, title: true } }),
    prisma.financialStatistic.findMany({
      orderBy: [{ year: 'desc' }, { value: 'desc' }],
      take: 24,
      include: { country: true, source: true },
    }),
  ]);

  return (
    <div className="space-y-4">
      <SectionHeading eyebrow="Financial data" title="Defence economics records" description="Create or update a country-year observation. Every statistic requires a unit, currency, source and methodology note." />

      <Panel className="p-4">
        <p className="label">Add or update statistic</p>
        <div className="mt-3">
          <ActionForm action={saveFinanceAction} submitLabel="Save statistic">
            <div className="grid gap-3 md:grid-cols-3">
              <FormRow label="Country">
                <select name="countrySlug" className="field" required>
                  {countries.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
              </FormRow>
              <FormRow label="Metric">
                <select name="metric" className="field" required>
                  {['MILITARY_EXPENDITURE', 'PCT_GDP', 'PCT_GOVERNMENT_SPENDING', 'PROCUREMENT_SPEND', 'RND_SPEND', 'AEROSPACE_INDUSTRY_VALUE', 'NAVAL_SHIPBUILDING_VALUE'].map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </FormRow>
              <FormRow label="Year"><input name="year" type="number" defaultValue={2024} className="field" required /></FormRow>
              <FormRow label="Value"><input name="value" type="number" step="0.001" className="field" required /></FormRow>
              <FormRow label="Unit">
                <select name="unit" className="field">
                  <option value="USD_BN">USD billions</option>
                  <option value="PERCENT">Percent</option>
                  <option value="LOCAL_BN">Local currency billions</option>
                </select>
              </FormRow>
              <FormRow label="Currency"><input name="currency" defaultValue="USD" className="field" required /></FormRow>
              <FormRow label="Source">
                <select name="sourceSlug" className="field">
                  <option value="">No source attached</option>
                  {sources.map((s) => <option key={s.slug} value={s.slug}>{s.title}</option>)}
                </select>
              </FormRow>
              <FormRow label="Data confidence">
                <select name="dataQuality" className="field">
                  {['CONFIRMED', 'HISTORICAL', 'ESTIMATE', 'ILLUSTRATIVE'].map((q) => <option key={q} value={q}>{q}</option>)}
                </select>
              </FormRow>
            </div>
            <FormRow label="Methodology"><textarea name="methodology" rows={2} className="field" placeholder="Definition, price basis, source series…" /></FormRow>
          </ActionForm>
        </div>
      </Panel>

      <Panel className="overflow-hidden">
        <table className="table-base">
          <thead><tr><th>Country</th><th>Metric</th><th>Year</th><th>Value</th><th>Confidence</th><th className="hidden lg:table-cell">Source</th></tr></thead>
          <tbody>
            {recent.map((r) => (
              <tr key={r.id}>
                <td className="text-xs"><Flag iso2={r.country.iso2} name={r.country.name} /> {r.country.name}</td>
                <td className="text-xs text-muted">{r.metric}</td>
                <td className="font-mono text-[10px]">{r.year}</td>
                <td className="value text-xs">{r.unit === 'PERCENT' ? `${r.value}%` : usd(r.value)}</td>
                <td><QualityBadge quality={r.dataQuality} /></td>
                <td className="hidden lg:table-cell text-[11px] text-muted">{r.source?.publisher ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
