/* GDI static dashboard — core: formatting, SVG charts, world map, data indexes. */
(function (GDI) {
  'use strict';

  /* ------------------------------------------------------------------ format */
  const f = {
    usd(v, d) {
      if (v === null || v === undefined || Number.isNaN(v)) return 'Not publicly disclosed';
      if (v >= 1000) return '$' + (v / 1000).toFixed(2) + 'T';
      if (v >= 1) return '$' + v.toFixed(d === undefined ? 1 : d) + 'B';
      return '$' + Math.round(v * 1000) + 'M';
    },
    pct(v) { return v === null || v === undefined ? '—' : Number(v).toFixed(1) + '%'; },
    num(v) { return v === null || v === undefined ? '—' : new Intl.NumberFormat('en-IN').format(v); },
    compact(v) {
      if (v >= 1e9) return (v / 1e9).toFixed(1) + 'B';
      if (v >= 1e6) return (v / 1e6).toFixed(1) + 'M';
      if (v >= 1e3) return (v / 1e3).toFixed(0) + 'k';
      return String(v);
    },
    years(a, b) {
      if (!a && !b) return 'Not publicly disclosed';
      if (a && b) return a + ' – ' + b;
      return String(a || b);
    },
    esc(s) {
      return String(s === null || s === undefined ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    },
    title(s) { return String(s || '').replace(/_/g, ' ').toLowerCase(); },
    flag(iso2, name, size) {
      if (!iso2) return '';
      const cls = 'flag' + (size ? ' ' + size : '');
      return '<img class="' + cls + '" src="assets/flags/' + iso2.toLowerCase() + '.svg" alt="Flag of ' + f.esc(name || iso2) + '" loading="lazy">';
    },
    quality(q) {
      const label = { CONFIRMED: 'Confirmed', HISTORICAL: 'Historical', ESTIMATE: 'Estimate', ILLUSTRATIVE: 'Illustrative' }[q] || q;
      return '<span class="chip q-' + String(q || '').toLowerCase() + '">' + label + '</span>';
    },
    status(s) {
      const label = { IN_SERVICE: 'In service', IN_DEVELOPMENT: 'In development', UNDER_CONTRACT: 'Under contract', PLANNED: 'Planned', RETIRED: 'Retired', CANCELLED: 'Cancelled', UNKNOWN: 'Unknown' }[s] || s;
      return '<span class="chip s-' + String(s || '').toLowerCase() + '">' + label + '</span>';
    },
    branch(b) {
      return { ARMY: 'Army & Land', NAVY: 'Navy & Maritime', AIR_FORCE: 'Air & Aerospace', JOINT: 'Joint', SPACE: 'Space' }[b] || b;
    },
  };

  /* ------------------------------------------------------------------ charts */
  const PALETTE = ['#4c8dff', '#39c6d6', '#3fae8a', '#e0a458', '#d9695f', '#9b8cf0', '#6ea8fe', '#c8d3e1'];

  function niceMax(v) {
    if (v <= 0) return 1;
    const mag = Math.pow(10, Math.floor(Math.log10(v)));
    const n = v / mag;
    const steps = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
    const step = steps.find((x) => n <= x) || 10;
    return step * mag;
  }

  const charts = {
    /** Multi-series line chart. data: [{year, key:value,...}] */
    line(data, series, opts) {
      opts = opts || {};
      const W = opts.width || 720, H = opts.height || 260;
      const pad = { t: 12, r: 14, b: 26, l: 46 };
      const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
      const keys = series.map((s) => s.key);
      const vals = [];
      data.forEach((d) => keys.forEach((k) => { if (typeof d[k] === 'number') vals.push(d[k]); }));
      const max = niceMax(Math.max.apply(null, vals.concat([1])));
      const xs = data.map((d) => d.year);
      const xMin = Math.min.apply(null, xs), xMax = Math.max.apply(null, xs);
      const sx = (v) => pad.l + (xMax === xMin ? iw / 2 : ((v - xMin) / (xMax - xMin)) * iw);
      const sy = (v) => pad.t + ih - (v / max) * ih;

      let s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img">';
      // grid + y axis
      for (let i = 0; i <= 4; i++) {
        const v = (max / 4) * i, y = sy(v);
        s += '<line class="grid" x1="' + pad.l + '" x2="' + (W - pad.r) + '" y1="' + y + '" y2="' + y + '"/>';
        s += '<text x="' + (pad.l - 7) + '" y="' + (y + 3) + '" text-anchor="end">' + (opts.pct ? v.toFixed(1) + '%' : Math.round(v)) + '</text>';
      }
      // x labels
      const step = Math.ceil(xs.length / (opts.ticks || 8));
      xs.forEach((x, i) => {
        if (i % step !== 0 && i !== xs.length - 1) return;
        s += '<text x="' + sx(x) + '" y="' + (H - 8) + '" text-anchor="middle">' + x + '</text>';
      });
      // series
      series.forEach((ser, si) => {
        const pts = data.filter((d) => typeof d[ser.key] === 'number');
        const path = pts.map((d, i) => (i ? 'L' : 'M') + sx(d.year).toFixed(1) + ',' + sy(d[ser.key]).toFixed(1)).join(' ');
        const color = ser.color || PALETTE[si % PALETTE.length];
        if (opts.area && series.length === 1) {
          const id = 'g' + si;
          s += '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="' + color + '" stop-opacity="0.32"/>' +
            '<stop offset="100%" stop-color="' + color + '" stop-opacity="0.02"/></linearGradient></defs>';
          s += '<path d="' + path + ' L' + sx(pts[pts.length - 1].year) + ',' + (pad.t + ih) + ' L' + sx(pts[0].year) + ',' + (pad.t + ih) + ' Z" fill="url(#' + id + ')" stroke="none"/>';
        }
        s += '<path class="series" d="' + path + '" stroke="' + color + '"/>';
        pts.forEach((d) => {
          s += '<circle cx="' + sx(d.year).toFixed(1) + '" cy="' + sy(d[ser.key]).toFixed(1) + '" r="2" fill="' + color + '"><title>' +
            f.esc(ser.name) + ' · ' + d.year + ': ' + (opts.pct ? d[ser.key] + '%' : '$' + d[ser.key] + 'B') + '</title></circle>';
        });
      });
      s += '</svg>';
      return s;
    },

    /** Horizontal ranking bars. items: [{label,value}] */
    bars(items, opts) {
      opts = opts || {};
      const W = 620, rowH = opts.rowH || 26, padL = opts.padL || 128, padR = 56;
      const H = items.length * rowH + 10;
      const max = Math.max.apply(null, items.map((i) => i.value).concat([1]));
      let s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" role="img">';
      items.forEach((it, i) => {
        const y = i * rowH + 6;
        const w = Math.max(2, ((it.value / max) * (W - padL - padR)));
        const color = it.color || opts.color || '#4c8dff';
        s += '<text x="' + (padL - 8) + '" y="' + (y + 12) + '" text-anchor="end" fill="#c8d3e1">' + f.esc(it.label) + '</text>';
        s += '<rect class="bar" x="' + padL + '" y="' + y + '" width="' + w + '" height="14" rx="2" fill="' + color + '"><title>' +
          f.esc(it.label) + ': ' + (opts.pct ? it.value + '%' : '$' + it.value + 'B') + '</title></rect>';
        s += '<text x="' + (padL + w + 6) + '" y="' + (y + 12) + '">' + (opts.pct ? it.value.toFixed(1) + '%' : it.value) + '</text>';
      });
      s += '</svg>';
      return s;
    },

    /** Donut with legend. items: [{label,value}] */
    donut(items, opts) {
      opts = opts || {};
      const size = opts.size || 220, r = size / 2 - 6, inner = r * 0.62;
      const total = items.reduce((a, b) => a + b.value, 0) || 1;
      let angle = -Math.PI / 2, s = '<svg class="chart" viewBox="0 0 ' + size + ' ' + size + '" style="max-width:' + size + 'px;margin:0 auto" role="img">';
      items.forEach((it, i) => {
        const frac = it.value / total;
        const a2 = angle + frac * Math.PI * 2;
        const large = frac > 0.5 ? 1 : 0;
        const p = (rad, ang) => [size / 2 + rad * Math.cos(ang), size / 2 + rad * Math.sin(ang)];
        const [x1, y1] = p(r, angle), [x2, y2] = p(r, a2), [x3, y3] = p(inner, a2), [x4, y4] = p(inner, angle);
        const color = PALETTE[i % PALETTE.length];
        s += '<path d="M' + x1 + ',' + y1 + ' A' + r + ',' + r + ' 0 ' + large + ' 1 ' + x2 + ',' + y2 +
          ' L' + x3 + ',' + y3 + ' A' + inner + ',' + inner + ' 0 ' + large + ' 0 ' + x4 + ',' + y4 + ' Z" fill="' + color + '" opacity="0.92">' +
          '<title>' + f.esc(it.label) + ': ' + Math.round(frac * 100) + '%</title></path>';
        angle = a2;
      });
      s += '</svg>';
      return s;
    },

    legend(items) {
      return '<div class="legend">' + items.map((it, i) =>
        '<span class="item"><span class="sw" style="background:' + (it.color || PALETTE[i % PALETTE.length]) + '"></span>' + f.esc(it.label) + '</span>').join('') + '</div>';
    },
  };

  /* ------------------------------------------------------------------ map */
  const NE = { // Natural Earth projection
    project(lon, lat) {
      const rad = Math.PI / 180;
      const phi = lat * rad, lam = lon * rad;
      const phi2 = phi * phi, phi4 = phi2 * phi2;
      const x = lam * (0.8707 - 0.131979 * phi2 + phi4 * (-0.013791 + phi4 * (0.003971 * phi2 - 0.001529 * phi4)));
      const y = phi * (1.007226 + phi2 * (0.015085 + phi4 * (-0.044475 + 0.028874 * phi2 - 0.005916 * phi4)));
      return [x, y];
    },
  };

  function decodeTopo(topo, objectName) {
    const o = topo.objects[objectName];
    const tr = topo.transform;
    const arcs = topo.arcs.map((arc) => {
      let x = 0, y = 0;
      return arc.map((d) => {
        x += d[0]; y += d[1];
        return [x * tr.scale[0] + tr.translate[0], y * tr.scale[1] + tr.translate[1]];
      });
    });
    const arcPts = (i) => {
      const idx = i < 0 ? ~i : i;
      const pts = arcs[idx].slice();
      return i < 0 ? pts.reverse() : pts;
    };
    return o.geometries.map((g) => {
      const polys = g.type === 'Polygon' ? [g.arcs] : g.type === 'MultiPolygon' ? g.arcs : [];
      const rings = [];
      polys.forEach((poly) => poly.forEach((ring) => {
        let pts = [];
        ring.forEach((i) => {
          const p = arcPts(i);
          pts = pts.length ? pts.concat(p.slice(1)) : p;
        });
        rings.push(pts);
      }));
      return { id: String(g.id), rings };
    });
  }

  const map = {
    cache: null,
    /** Build a projection fitted to a viewport. */
    fit(W, H, pad) {
      pad = pad || 10;
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (let lon = -180; lon <= 180; lon += 5) {
        for (let lat = -85; lat <= 85; lat += 5) {
          const p = NE.project(lon, lat);
          minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]);
          minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]);
        }
      }
      const k = Math.min((W - pad * 2) / (maxX - minX), (H - pad * 2) / (maxY - minY));
      // screen y grows downward, projection y grows northward — flip it
      return (lon, lat) => {
        const p = NE.project(lon, lat);
        return [pad + (p[0] - minX) * k, pad + (maxY - p[1]) * k];
      };
    },

    async geometry() {
      if (map.cache) return map.cache;
      const res = await fetch('data/countries-110m.json');
      const topo = await res.json();
      map.cache = decodeTopo(topo, 'countries');
      return map.cache;
    },

    /** Render map SVG. opts: {region, selected, industry, width, height} */
    render(geo, countries, manufacturers, opts) {
      opts = opts || {};
      const W = 960, H = opts.height || 470;
      const proj = map.fit(W, H, 8);
      const byIso = {};
      countries.forEach((c) => { byIso[c.iso3] = c; });
      const isoNum = GDI.isoNum || {};
      const region = opts.region || 'ALL';
      const visible = countries.filter((c) => region === 'ALL' || c.region === region);

      let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="World map of covered countries">';
      s += '<defs><radialGradient id="mglow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#4c8dff" stop-opacity=".5"/><stop offset="100%" stop-color="#4c8dff" stop-opacity="0"/></radialGradient></defs>';
      s += '<rect width="' + W + '" height="' + H + '" fill="#050a12"/>';

      geo.forEach((feat) => {
        const c = byIso[isoNum[feat.id]];
        const covered = c && visible.some((v) => v.slug === c.slug);
        const isSel = c && c.slug === opts.selected;
        let d = '';
        feat.rings.forEach((ring) => {
          let prev = null;
          ring.forEach((pt, i) => {
            const [x, y] = proj(pt[0], pt[1]);
            // break the subpath at the antimeridian instead of drawing a line across the map
            const jump = prev && Math.abs(pt[0] - prev[0]) > 180;
            d += (i === 0 || jump ? 'M' : 'L') + x.toFixed(1) + ',' + y.toFixed(1);
            prev = pt;
          });
          d += 'Z';
        });
        s += '<path class="geo' + (c ? ' covered' : '') + '" d="' + d + '" fill="' + (isSel ? '#1d3a63' : covered ? '#132133' : '#0a1119') +
          '" stroke="' + (isSel ? '#4c8dff' : covered ? '#2b3f5a' : '#131d28') + '"' +
          (c ? ' data-country="' + c.slug + '"' : '') + '></path>';
      });

      // cooperation arcs
      if (opts.selected && opts.partners) {
        const origin = countries.find((c) => c.slug === opts.selected);
        if (origin) {
          const from = proj(origin.lon, origin.lat);
          opts.partners.forEach((slug) => {
            const t = countries.find((c) => c.slug === slug);
            if (!t) return;
            const to = proj(t.lon, t.lat);
            const mx = (from[0] + to[0]) / 2, my = (from[1] + to[1]) / 2 - Math.abs(from[0] - to[0]) * 0.18 - 8;
            s += '<path class="arc" d="M' + from[0] + ',' + from[1] + ' Q' + mx + ',' + my + ' ' + to[0] + ',' + to[1] + '"/>';
          });
        }
      }

      // industry markers
      if (opts.industry && manufacturers) {
        manufacturers.forEach((m) => {
          if (m.lat == null || m.lon == null) return;
          const [x, y] = proj(m.lon, m.lat);
          s += '<rect x="' + (x - 1.6) + '" y="' + (y - 1.6) + '" width="3.2" height="3.2" fill="#39c6d6" opacity=".9" transform="rotate(45 ' + x + ' ' + y + ')"><title>' + f.esc(m.name) + '</title></rect>';
        });
      }

      // markers
      const maxBudget = Math.max.apply(null, countries.map((c) => c.defenceBudgetUsd || 0).concat([1]));
      visible.forEach((c) => {
        const [x, y] = proj(c.lon, c.lat);
        const r = 3 + 10 * Math.sqrt((c.defenceBudgetUsd || 0) / maxBudget);
        const sel = c.slug === opts.selected;
        s += '<g class="marker" data-country="' + c.slug + '">' +
          '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 2.6) + '" fill="url(#mglow)" opacity="' + (sel ? .9 : .5) + '"/>' +
          '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (sel ? '#6ea8fe' : '#4c8dff') + '" fill-opacity=".9" stroke="#04060a"/>' +
          '<text x="' + x + '" y="' + (y + 1.5) + '" text-anchor="middle">' + f.esc(c.iso3.slice(0, 2)) + '</text>' +
          '<text class="iso" x="' + x + '" y="' + (y + r + 8) + '" text-anchor="middle">' + f.esc(c.iso3) + '</text>' +
          '<title>' + f.esc(c.name) + ' — ' + (c.defenceBudgetUsd ? f.usd(c.defenceBudgetUsd) : 'budget not disclosed') + '</title></g>';
      });
      s += '</svg>';
      return s;
    },
  };

  /* ------------------------------------------------------------------ indexes */
  function buildIndex(db) {
    const idx = {
      country: {}, programme: {}, manufacturer: {}, source: {}, partnership: {}, category: {},
      programmesByCountry: {}, programmesByManufacturer: {}, programmesByCategory: {},
    };
    db.countries.forEach((c) => { idx.country[c.slug] = c; });
    db.programmes.forEach((p) => { idx.programme[p.slug] = p; });
    db.manufacturers.forEach((m) => { idx.manufacturer[m.slug] = m; });
    db.sources.forEach((s) => { idx.source[s.slug] = s; });
    db.partnerships.forEach((p) => { idx.partnership[p.slug] = p; });
    db.categories.forEach((c) => { idx.category[c.slug] = c; });
    db.programmes.forEach((p) => {
      (idx.programmesByCountry[p.country] = idx.programmesByCountry[p.country] || []).push(p);
      if (p.manufacturerSlug) (idx.programmesByManufacturer[p.manufacturerSlug] = idx.programmesByManufacturer[p.manufacturerSlug] || []).push(p);
      (idx.programmesByCategory[p.categorySlug] = idx.programmesByCategory[p.categorySlug] || []).push(p);
    });
    idx.procurement = {};
    db.procurement.forEach((p) => { idx.procurement[p.slug] = p; });
    return idx;
  }

  GDI.f = f;
  GDI.charts = charts;
  GDI.map = map;
  GDI.buildIndex = buildIndex;
  GDI.PALETTE = PALETTE;
})(window.GDI = window.GDI || {});
