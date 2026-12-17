import { cn } from '@/lib/utils';

/**
 * National flag rendered from a bundled SVG set (flag-icons, MIT licence).
 * Rendering a file rather than a regional-indicator emoji keeps flags legible
 * on every platform, including systems with no colour-emoji font installed.
 */
export function Flag({
  iso2, name, className, size = 'sm',
}: { iso2: string; name?: string; className?: string; size?: 'xs' | 'sm' | 'md' | 'lg' }) {
  const dims = {
    xs: 'h-2.5 w-[15px]',
    sm: 'h-3 w-[18px]',
    md: 'h-4 w-6',
    lg: 'h-6 w-9',
  }[size];

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/flags/${iso2.toLowerCase()}.svg`}
      alt={name ? `Flag of ${name}` : ''}
      width={36}
      height={24}
      loading="lazy"
      className={cn('inline-block shrink-0 rounded-[2px] object-cover ring-1 ring-white/15', dims, className)}
    />
  );
}
