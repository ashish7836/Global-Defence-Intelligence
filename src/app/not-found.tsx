import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center py-24 text-center">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted">Error 404</p>
      <h1 className="mt-3 text-2xl font-semibold text-white">Record not found</h1>
      <p className="mt-2 text-sm text-muted">
        The country, programme or manufacturer you requested is not in the database. It may have been renamed or the
        reference may be incomplete.
      </p>
      <div className="mt-5 flex gap-2">
        <Link href="/" className="btn-primary">Dashboard</Link>
        <Link href="/search" className="btn">Search database</Link>
      </div>
    </div>
  );
}
