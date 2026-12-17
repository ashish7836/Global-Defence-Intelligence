import Link from 'next/link';
import { cn } from '@/lib/utils';
import { QUALITY_LABELS, QUALITY_STYLES, STATUS_LABELS, STATUS_STYLES } from '@/lib/constants';
import { ChevronRight } from 'lucide-react';

export function Panel({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('panel', className)}>{children}</div>;
}

export function SectionHeading({
  eyebrow, title, description, action, className,
}: { eyebrow?: string; title: string; description?: string; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-3', className)}>
      <div>
        {eyebrow && <p className="label mb-1.5">{eyebrow}</p>}
        <h2 className="text-lg font-medium tracking-tight text-white md:text-xl">{title}</h2>
        {description && <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Kpi({ label, value, hint, accent }: { label: string; value: React.ReactNode; hint?: string; accent?: boolean }) {
  return (
    <div className="panel panel-hover p-4">
      <p className="label">{label}</p>
      <p className={cn('kpi mt-2', accent && 'text-accent2')}>{value}</p>
      {hint && <p className="mt-1.5 text-[11px] leading-snug text-muted">{hint}</p>}
    </div>
  );
}

export function QualityBadge({ quality }: { quality: string }) {
  return (
    <span className={cn('chip', QUALITY_STYLES[quality] ?? 'border-line2 text-muted bg-white/5')}>
      {QUALITY_LABELS[quality] ?? quality}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn('chip', STATUS_STYLES[status] ?? 'border-line2 text-muted bg-white/5')}>
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}

export function Field({ label, children, mono }: { label: string; children: React.ReactNode; mono?: boolean }) {
  return (
    <div className="border-b border-line/60 py-2.5 last:border-0">
      <dt className="label">{label}</dt>
      <dd className={cn('mt-1 text-sm text-silver/90', mono && 'font-mono tabular-nums text-xs')}>{children}</dd>
    </div>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1 font-mono text-[10px] uppercase tracking-widest text-muted">
      {items.map((item, i) => (
        <span key={`${item.label}-${i}`} className="flex items-center gap-1">
          {item.href ? (
            <Link href={item.href} className="transition-colors hover:text-silver">
              {item.label}
            </Link>
          ) : (
            <span className="text-silver/80">{item.label}</span>
          )}
          {i < items.length - 1 && <ChevronRight className="h-3 w-3 opacity-50" />}
        </span>
      ))}
    </nav>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-line2 px-6 py-14 text-center">
      <p className="text-sm text-silver">{title}</p>
      {hint && <p className="max-w-md text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function QualityLegend() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="label">Data confidence</span>
      {(['CONFIRMED', 'HISTORICAL', 'ESTIMATE', 'ILLUSTRATIVE'] as const).map((q) => (
        <QualityBadge key={q} quality={q} />
      ))}
    </div>
  );
}

export function StatStrip({ items }: { items: { label: string; value: React.ReactNode }[] }) {
  return (
    <div className="grid grid-cols-2 divide-line border-y border-line md:grid-cols-4 md:divide-x">
      {items.map((item) => (
        <div key={item.label} className="px-4 py-3">
          <p className="label">{item.label}</p>
          <p className="value mt-1 text-base">{item.value}</p>
        </div>
      ))}
    </div>
  );
}
