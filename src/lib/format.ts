export function usd(value?: number | null, digits = 1) {
  if (value == null) return 'Not publicly disclosed';
  if (value >= 1000) return `$${(value / 1000).toFixed(2)}T`;
  if (value >= 1) return `$${value.toFixed(digits)}B`;
  return `$${(value * 1000).toFixed(0)}M`;
}

export function pct(value?: number | null) {
  if (value == null) return '—';
  return `${value.toFixed(1)}%`;
}

export function num(value?: number | null) {
  if (value == null) return '—';
  return new Intl.NumberFormat('en-IN').format(value);
}

export function compact(value: number) {
  return new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}

export function date(value?: Date | string | null) {
  if (!value) return '—';
  const d = typeof value === 'string' ? new Date(value) : value;
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function yearRange(a?: number | null, b?: number | null) {
  if (!a && !b) return 'Not publicly disclosed';
  if (a && b) return `${a} – ${b}`;
  return `${a ?? b}`;
}

export function slugify(input: string) {
  return input.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
