import { prisma } from '@/lib/db';
import { date } from '@/lib/format';
import { Panel, SectionHeading } from '@/components/ui';
import { ActionForm, FormRow } from '@/components/action-form';
import { importCsvAction } from '../actions';

export const dynamic = 'force-dynamic';

export default async function AdminImport() {
  const jobs = await prisma.importJob.findMany({ orderBy: { createdAt: 'desc' }, take: 12, include: { user: { select: { name: true } } } });

  return (
    <div className="space-y-4">
      <SectionHeading eyebrow="Bulk data" title="CSV import" description="Import programme records from a structured CSV. Imported rows are marked as estimates and enter the verification queue." />

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel className="p-4">
          <ActionForm action={importCsvAction} submitLabel="Import CSV">
            <FormRow label="CSV file" hint="Required columns: name, country, branch, category, status, description. Optional: development_year, introduction_year, slug_suffix.">
              <input name="file" type="file" accept=".csv,text/csv" className="field" required />
            </FormRow>
          </ActionForm>
          <div className="mt-3 rounded border border-line bg-ink/60 p-3">
            <p className="label">Example</p>
            <pre className="mt-1 overflow-x-auto font-mono text-[10px] leading-relaxed text-muted">{`name,country,branch,category,status,description,development_year
Example Frigate,india,NAVY,frigate,PLANNED,Illustrative import row for testing the pipeline,2025`}</pre>
          </div>
        </Panel>

        <Panel className="overflow-hidden">
          <div className="border-b border-line px-4 py-2.5"><p className="label">Import history</p></div>
          <table className="table-base">
            <thead><tr><th>File</th><th>User</th><th>Rows</th><th>Result</th><th className="hidden sm:table-cell">When</th></tr></thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j.id}>
                  <td className="max-w-[180px] truncate text-xs">{j.filename}</td>
                  <td className="text-xs text-muted">{j.user.name}</td>
                  <td className="font-mono text-[10px]">{j.rowCount}</td>
                  <td className="font-mono text-[10px]">
                    <span className={j.status === 'COMPLETED' ? 'text-jade' : j.status === 'FAILED' ? 'text-rose' : 'text-amber'}>{j.status}</span>
                    {' '}({j.inserted}/{j.failed})
                  </td>
                  <td className="hidden sm:table-cell font-mono text-[10px] text-muted">{date(j.createdAt)}</td>
                </tr>
              ))}
              {jobs.length === 0 && <tr><td colSpan={5} className="text-xs text-muted">No imports yet.</td></tr>}
            </tbody>
          </table>
        </Panel>
      </div>
    </div>
  );
}
