import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-void/80">
      <div className="mx-auto grid w-full max-w-[1560px] gap-6 px-4 py-8 md:grid-cols-4 md:px-8">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-silver">Global Defence Intelligence</p>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            A public-source research database on defence expenditure, force structure, aerospace and naval programmes,
            industry and procurement. Built for analytical reading, not for operational use.
          </p>
        </div>
        <div>
          <p className="label">Research</p>
          <ul className="mt-2 space-y-1.5 text-xs">
            <li><Link className="link-quiet" href="/countries">Country profiles</Link></li>
            <li><Link className="link-quiet" href="/programmes">Programme catalogue</Link></li>
            <li><Link className="link-quiet" href="/manufacturers">Manufacturers</Link></li>
            <li><Link className="link-quiet" href="/economics">Defence economics</Link></li>
          </ul>
        </div>
        <div>
          <p className="label">Analysis</p>
          <ul className="mt-2 space-y-1.5 text-xs">
            <li><Link className="link-quiet" href="/map">World map</Link></li>
            <li><Link className="link-quiet" href="/compare">Comparison engine</Link></li>
            <li><Link className="link-quiet" href="/search">Search</Link></li>
            <li><Link className="link-quiet" href="/sources">Sources &amp; methodology</Link></li>
          </ul>
        </div>
        <div>
          <p className="label">Data statement</p>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Figures are drawn from official publications, SIPRI, NATO and company reporting. Modelled and illustrative
            values are labelled as such in every record. Nothing here describes tactical deployment or operational use.
          </p>
        </div>
      </div>
      <div className="border-t border-line px-4 py-4 md:px-8">
        <div className="mx-auto flex w-full max-w-[1560px] flex-col gap-1 text-[10px] uppercase tracking-widest text-muted md:flex-row md:items-center md:justify-between">
          <span>GDI · Public-source research platform · Demonstration build</span>
          <span>Open data · Non-operational · Analyst use</span>
        </div>
      </div>
    </footer>
  );
}
