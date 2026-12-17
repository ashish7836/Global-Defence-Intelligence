import { prisma } from '@/lib/db';
import { date } from '@/lib/format';
import { Panel, SectionHeading } from '@/components/ui';
import { ActionForm, FormRow } from '@/components/action-form';
import { createSourceAction } from '../actions';

export const dynamic = 'force-dynamic';

export default async function AdminSources() {
  const rows = await prisma.dataSource.findMany({
    orderBy: { publisher: 'asc' },
    include: { _count: { select: { finance: true, programmeSources: true } } },
  });

  return (
    <div className="space-y-4">
      <SectionHeading eyebrow="Provenance" title="Source references" description="Add an official or analytical source. Records link to sources at the programme and financial level." />

      <Panel className="p-4">
        <p className="label">Add source</p>
        <div className="mt-3">
          <ActionForm action={createSourceAction} submitLabel="Add source">
            <div className="grid gap-3 md:grid-cols-2">
              <FormRow label="Title"><input name="title" className="field" required /></FormRow>
              <FormRow label="Publisher"><input name="publisher" className="field" required /></FormRow>
              <FormRow label="URL"><input name="url" type="url" className="field" placeholder="https://" required /></FormRow>
              <FormRow label="Source type">
                <select name="sourceType" className="field">
                  {['GOVERNMENT', 'IGO', 'THINK_TANK', 'COMPANY', 'ACADEMIC', 'MEDIA', 'DATABASE'].map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </FormRow>
              <FormRow label="Reliability">
                <select name="reliability" className="field">
                  <option value="primary">primary</option>
                  <option value="secondary">secondary</option>
                  <option value="analytical">analytical</option>
                </select>
              </FormRow>
              <FormRow label="Publication date"><input name="publishedAt" type="date" className="field" /></FormRow>
            </div>
            <FormRow label="Notes"><textarea name="notes" rows={2} className="field" /></FormRow>
          </ActionForm>
        </div>
      </Panel>

      <Panel className="overflow-hidden">
        <table className="table-base">
          <thead><tr><th>Source</th><th>Publisher</th><th>Type</th><th className="hidden md:table-cell">Published</th><th>Links</th></tr></thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id}>
                <td className="max-w-[300px] text-xs">{s.title}</td>
                <td className="text-xs text-muted">{s.publisher}</td>
                <td className="font-mono text-[10px] text-muted">{s.sourceType}</td>
                <td className="hidden md:table-cell font-mono text-[10px] text-muted">{date(s.publishedAt)}</td>
                <td className="font-mono text-[10px] text-muted">{s._count.finance + s._count.programmeSources}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
