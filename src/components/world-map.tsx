'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { FeatureCollection, Geometry } from 'geojson';
import worldTopo from 'world-atlas/countries-110m.json';
import { cn } from '@/lib/utils';
import { Flag } from './flag';

const ISO_NUM_TO_SLUG: Record<string, string> = {
  '356': 'india', '840': 'usa', '156': 'china', '643': 'russia', '392': 'japan', '410': 'south-korea',
  '250': 'france', '276': 'germany', '616': 'poland', '246': 'finland', '352': 'iceland', '578': 'norway',
  '752': 'sweden', '076': 'brazil', '124': 'canada', '826': 'united-kingdom', '682': 'saudi-arabia',
  '784': 'uae', '818': 'egypt',
};

type MapCountry = {
  slug: string; name: string; iso3: string; iso2: string; flagEmoji: string; lat: number; lon: number;
  defenceBudgetUsd: number | null; coverageScore: number;
  region: { code: string; name: string };
  _count: { programmes: number; manufacturers: number };
};

type MapMfr = {
  slug: string; name: string; lat: number | null; lon: number | null; industryCategory: string;
  country: { name: string; iso2: string; flagEmoji: string };
};

type Partnership = {
  slug: string; name: string; type: string;
  members: { country: { slug: string; name: string; lat: number; lon: number; iso2: string; flagEmoji: string; iso3: string } }[];
};

const WIDTH = 960;
const HEIGHT = 470;

export function WorldMap({
  countries, manufacturers, partnerships,
}: { countries: MapCountry[]; manufacturers: MapMfr[]; partnerships: Partnership[] }) {
  const router = useRouter();
  const [region, setRegion] = useState<string>('ALL');
  const [showMfr, setShowMfr] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [hover, setHover] = useState<{ x: number; y: number; label: string; sub: string } | null>(null);

  const projection = useMemo(() => geoNaturalEarth1().fitSize([WIDTH, HEIGHT], { type: 'Sphere' } as never), []);
  const pathGen = useMemo(() => geoPath(projection), [projection]);

  const geo = useMemo(() => {
    const topo = worldTopo as unknown as { objects: { countries: unknown } };
    return feature(topo as never, topo.objects.countries as never) as unknown as FeatureCollection<Geometry, { name: string }>;
  }, []);

  const visible = useMemo(
    () => countries.filter((c) => region === 'ALL' || c.region.code === region),
    [countries, region]
  );

  const regions = useMemo(() => {
    const map = new Map<string, string>();
    countries.forEach((c) => map.set(c.region.code, c.region.name));
    return Array.from(map.entries());
  }, [countries]);

  const maxBudget = Math.max(...countries.map((c) => c.defenceBudgetUsd ?? 0), 1);
  const radius = (budget: number | null) => {
    if (!budget) return 3;
    return 3 + 10 * Math.sqrt(budget / maxBudget);
  };

  const arcs = useMemo(() => {
    if (!selected) return [];
    const origin = countries.find((c) => c.slug === selected);
    if (!origin) return [];
    const from = projection([origin.lon, origin.lat]);
    if (!from) return [];
    const targets = new Set<string>();
    partnerships.forEach((p) => {
      if (p.members.some((m) => m.country.slug === selected)) {
        p.members.forEach((m) => {
          if (m.country.slug !== selected) targets.add(m.country.slug);
        });
      }
    });
    return Array.from(targets)
      .map((slug) => {
        const target = countries.find((c) => c.slug === slug);
        if (!target) return null;
        const to = projection([target.lon, target.lat]);
        if (!to) return null;
        const mx = (from[0] + to[0]) / 2;
        const my = (from[1] + to[1]) / 2 - Math.abs(from[0] - to[0]) * 0.18 - 8;
        return { slug, d: `M${from[0]},${from[1]} Q${mx},${my} ${to[0]},${to[1]}` };
      })
      .filter(Boolean) as { slug: string; d: string }[];
  }, [selected, countries, partnerships, projection]);

  const selectedCountry = countries.find((c) => c.slug === selected) ?? null;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button
          onClick={() => setRegion('ALL')}
          className={cn('chip', region === 'ALL' ? 'border-accent/60 bg-accent/15 text-accent2' : 'border-line2 text-muted hover:text-silver')}
        >
          All regions
        </button>
        {regions.map(([code, name]) => (
          <button
            key={code}
            onClick={() => setRegion(code)}
            className={cn('chip', region === code ? 'border-accent/60 bg-accent/15 text-accent2' : 'border-line2 text-muted hover:text-silver')}
          >
            {name}
          </button>
        ))}
        <button
          onClick={() => setShowMfr((v) => !v)}
          className={cn('chip ml-auto', showMfr ? 'border-cyan/60 bg-cyan/15 text-cyan' : 'border-line2 text-muted hover:text-silver')}
        >
          Industry sites
        </button>
      </div>

      <div className="relative overflow-hidden rounded-lg border border-line bg-[#050a12]">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-auto w-full" role="img" aria-label="World map of covered countries">
          <defs>
            <radialGradient id="markerGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#4c8dff" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#4c8dff" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="arcGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#39c6d6" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#4c8dff" stopOpacity="0.85" />
            </linearGradient>
          </defs>

          <rect width={WIDTH} height={HEIGHT} fill="#050a12" />

          {geo.features.map((f, i) => {
            const slug = ISO_NUM_TO_SLUG[String(f.id)];
            const covered = slug && visible.some((c) => c.slug === slug);
            const isSelected = slug && slug === selected;
            return (
              <path
                key={`${f.id ?? i}`}
                d={pathGen(f) ?? undefined}
                fill={isSelected ? '#1d3a63' : covered ? '#132133' : '#0a1119'}
                stroke={isSelected ? '#4c8dff' : covered ? '#2b3f5a' : '#131d28'}
                strokeWidth={covered ? 0.7 : 0.35}
                className={slug ? 'cursor-pointer transition-colors duration-200 hover:fill-[#1b2f4a]' : ''}
                onClick={() => slug && router.push(`/countries/${slug}`)}
                onMouseEnter={(e) => {
                  if (!slug) return;
                  const c = countries.find((x) => x.slug === slug);
                  if (!c) return;
                  setHover({
                    x: e.nativeEvent.offsetX,
                    y: e.nativeEvent.offsetY,
                    label: c.name,
                    sub: `${c._count.programmes} programmes · coverage ${c.coverageScore}%`,
                  });
                }}
                onMouseLeave={() => setHover(null)}
              />
            );
          })}

          {arcs.map((a) => (
            <path key={a.slug} d={a.d} fill="none" stroke="url(#arcGrad)" strokeWidth={1.1} strokeDasharray="3 3" opacity={0.85} />
          ))}

          {showMfr &&
            manufacturers
              .filter((m) => m.lat != null && m.lon != null)
              .map((m) => {
                const pt = projection([m.lon as number, m.lat as number]);
                if (!pt) return null;
                return (
                  <g key={m.slug}>
                    <rect x={pt[0] - 1.6} y={pt[1] - 1.6} width={3.2} height={3.2} fill="#39c6d6" opacity={0.9} transform={`rotate(45 ${pt[0]} ${pt[1]})`} />
                  </g>
                );
              })}

          {visible.map((c) => {
            const pt = projection([c.lon, c.lat]);
            if (!pt) return null;
            const r = radius(c.defenceBudgetUsd);
            return (
              <g key={c.slug} className="cursor-pointer" onClick={() => setSelected(selected === c.slug ? null : c.slug)}>
                <circle cx={pt[0]} cy={pt[1]} r={r * 2.6} fill="url(#markerGlow)" opacity={selected === c.slug ? 0.9 : 0.5} />
                <circle
                  cx={pt[0]}
                  cy={pt[1]}
                  r={r}
                  fill={selected === c.slug ? '#6ea8fe' : '#4c8dff'}
                  fillOpacity={0.85}
                  stroke="#04060a"
                  strokeWidth={1}
                />
                <text x={pt[0]} y={pt[1] + 1} textAnchor="middle" dominantBaseline="middle" fontSize={5.5} fill="#04060a" fontFamily="monospace" fontWeight="700">
                  {c.iso3.slice(0, 2)}
                </text>
                <text x={pt[0]} y={pt[1] + r + 8} textAnchor="middle" fontSize={6.5} fill="#7d8b9e" fontFamily="monospace">
                  {c.iso3}
                </text>
              </g>
            );
          })}
        </svg>

        {hover && (
          <div
            className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full rounded border border-line2 bg-panel px-2.5 py-1.5 shadow-xl"
            style={{ left: hover.x, top: hover.y - 8 }}
          >
            <p className="text-xs text-white">{hover.label}</p>
            <p className="font-mono text-[10px] text-muted">{hover.sub}</p>
          </div>
        )}

        <div className="pointer-events-none absolute bottom-3 left-3 flex flex-col gap-1 font-mono text-[9px] uppercase tracking-widest text-muted">
          <span>Marker area ∝ reported defence expenditure</span>
          <span>Click a marker to inspect cooperation links</span>
        </div>
      </div>

      {selectedCountry && (
        <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg border border-line bg-panel px-3 py-2.5">
          <Flag iso2={selectedCountry.iso2} name={selectedCountry.name} size="lg" />
          <div className="min-w-0">
            <p className="text-sm text-white">{selectedCountry.name}</p>
            <p className="font-mono text-[10px] uppercase tracking-widest text-muted">
              {selectedCountry.region.name} · {selectedCountry._count.programmes} programmes · {arcs.length} cooperation links
            </p>
          </div>
          <button onClick={() => router.push(`/countries/${selectedCountry.slug}`)} className="btn-primary ml-auto">
            Open profile
          </button>
          <button onClick={() => setSelected(null)} className="btn">Clear</button>
        </div>
      )}
    </div>
  );
}
