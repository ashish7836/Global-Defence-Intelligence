import Link from 'next/link';
import type { Metadata } from 'next';
import { Search } from 'lucide-react';
import { listProgrammes, getFilterOptions } from '@/lib/queries';
import { yearRange } from '@/lib/format';
import { Panel, SectionHeading, Breadcrumbs, StatusBadge, QualityBadge, EmptyState } from '@/components/ui';
import { FilterBar } from '@/components/filters';
import { Pagination } from '@/components/pagination';
import { BRANCH_LABELS, STATUS_LABELS } from '@/lib/constants';
import { Flag } from '@/components/flag';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Equipment & programme catalogue' };

export default async function ProgrammesPage({
  searchParams,
}: {
  searchParams: { q?: string; country?: string; branch?: string; category?: string; status?: string; manufacturer?: string; sort?: string; page?: string };
}) {
  const [{ rows, total, page, pageCount }, options] = await Promise.all([
    listProgrammes({ ...searchParams, page: Number(searchParams.page ?? 1) }),
    getFilterOptions(),
  ]);

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Programmes' }]} />
      <SectionHeading
        eyebrow="Central catalogue"
        title="Equipment & programme database"
        description={`${total} records spanning land systems, naval construction, aerospace, space, cyber and joint programmes. Every record carries a status, confidence marker and reference set.`}
      />

      <Panel className="space-y-3 p-3">
        <form action="/programmes" className="flex flex-wrap items-center gap-2">
          <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded border border-line bg-ink px-2.5 py-1.5">
            <Search className="h-3.5 w-3.5 text-muted" />
            <input
              name="q"
              defaultValue={searchParams.q ?? ''}
              placeholder="Search programme names, descriptions, procurement history…"
              className="w-full bg-transparent font-mono text-[11px] text-silver outline-none placeholder:text-muted/70"
            />
          </div>
          {Object.entries(searchParams)
            .filter(([k, v]) => v && k !== 'q' && k !== 'page')
            .map(([k, v]) => (
              <input key={k} type="hidden" name={k} value={v as string} />
            ))}
          <button className="btn-primary" type="submit">Search</button>
        </form>
        <FilterBar
          filters={[
            { key: 'country', label: 'Country', options: options.countries.map((c) => ({ value: c.slug, label: `$<Flag iso2={c.iso2} name={c.name} /> ${c.name}` })) },
            { key: 'branch', label: 'Branch', options: options.branches.map((b) => ({ value: b.branch, label: BRANCH_LABELS[b.branch] ?? b.branch })) },
            { key: 'category', label: 'Category', options: options.categories.map((c) => ({ value: c.slug, label: c.name })) },
            { key: 'status', label: 'Status', options: Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label })) },
            { key: 'manufacturer', label: 'Manufacturer', options: options.manufacturers.map((m) => ({ value: m.slug, label: m.name })) },
            { key: 'sort', label: 'Sort', options: [
              { value: 'name', label: 'Name (A–Z)' },
              { value: 'year', label: 'Introduction year' },
              { value: 'updated', label: 'Recently updated' },
            ] },
          ]}
        />
      </Panel>

      {rows.length === 0 ? (
        <EmptyState title="No programme records match these filters" hint="Try removing a filter or searching for a manufacturer or platform name." />
      ) : (
        <Panel className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Programme</th>
                  <th className="hidden md:table-cell">Country</th>
                  <th className="hidden lg:table-cell">Branch</th>
                  <th className="hidden xl:table-cell">Category</th>
                  <th className="hidden lg:table-cell">Manufacturer</th>
                  <th className="hidden sm:table-cell">Years</th>
                  <th>Status</th>
                  <th className="hidden xl:table-cell">Confidence</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id}>
                    <td className="max-w-[280px]">
                      <Link href={`/programmes/${p.slug}`} className="link-quiet">{p.name}</Link>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-muted">{p.description}</p>
                    </td>
                    <td className="hidden md:table-cell whitespace-nowrap text-xs"><Flag iso2={p.country.iso2} name={p.country.name} /> {p.country.name}</td>
                    <td className="hidden lg:table-cell text-xs text-muted">{BRANCH_LABELS[p.branch]?.split(' ')[0]}</td>
                    <td className="hidden xl:table-cell text-xs text-muted">{p.category.name}</td>
                    <td className="hidden lg:table-cell text-xs text-muted">{p.manufacturer?.name ?? '—'}</td>
                    <td className="hidden sm:table-cell font-mono text-[10px] text-muted">{yearRange(p.developmentYear, p.introductionYear)}</td>
                    <td><StatusBadge status={p.status} /></td>
                    <td className="hidden xl:table-cell"><QualityBadge quality={p.dataQuality} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-3">
            <Pagination page={page} pageCount={pageCount} params={searchParams as Record<string, string | undefined>} />
          </div>
        </Panel>
      )}
    </div>
  );
}
