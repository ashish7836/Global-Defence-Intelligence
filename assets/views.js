/* GDI static dashboard — views. Each view returns an HTML string. */
(function (GDI) {
  'use strict';

  const f = GDI.f, charts = GDI.charts;

  const S = GDI.state = {
    countryQuery: '', countryRegion: '', countrySort: 'budget',
    progQuery: '', progCountry: '', progBranch: '', progCategory: '', progStatus: '', progPage: 1,
    mfrQuery: '', mfrCountry: '',
    mapRegion: 'ALL', mapIndustry: false, mapSelected: null,
    compare: ['india', 'usa', 'china'],
    econSelected: null,
  };

  /* ------------------------------------------------------------------ helpers */
  const D = () => GDI.db;
  const I = () => GDI.idx;

  function spendOf(c) {
    const last = c.finance && c.finance.length ? c.finance[c.finance.length - 1] : null;
    return last ? last.value : null;
  }
  function topSpend(n) {
    return D().countries
      .map((c) => ({ c, v: spendOf(c) }))
      .filter((x) => x.v != null)
      .sort((a, b) => b.v - a.v)
      .slice(0, n);
  }
  function aggregate() {
    const years = {};
    D().countries.forEach((c) => (c.finance || []).forEach((p) => { years[p.year] = (years[p.year] || 0) + p.value; }));
    return Object.keys(years).map((y) => ({ year: Number(y), spend: Math.round(years[y] * 10) / 10 })).sort((a, b) => a.year - b.year);
  }
  function crumb(items) {
    return '<div class="breadcrumb">' + items.map((it, i) =>
      (it[1] ? '<a href="' + it[1] + '">' + f.esc(it[0]) + '</a>' : '<span>' + f.esc(it[0]) + '</span>') +
      (i < items.length - 1 ? '<span class="sep">›</span>' : '')).join('') + '</div>';
  }
  function secHead(eyebrow, title, sub, right) {
    return '<div class="sec-head"><div><div class="eyebrow">' + f.esc(eyebrow) + '</div><h2>' + f.esc(title) + '</h2>' +
      (sub ? '<div class="sub">' + sub + '</div>' : '') + '</div>' + (right || '') + '</div>';
  }
  function countryCard(c) {
    return '<a class="country-card hoverable" href="#/country/' + c.slug + '">' +
      '<div class="head">' + f.flag(c.iso2, c.name) +
      '<div><div class="name">' + f.esc(c.name) + ' <span class="iso">' + c.iso3 + '</span></div>' +
      '<div class="label" style="margin-top:3px">' + f.esc(c.regionName) + ' · ' + f.esc(c.capital) + '</div></div>' +
      '<span class="right tiny muted">↗</span></div>' +
      '<div class="desc">' + f.esc(c.summary) + '</div>' +
      '<div class="stats">' +
      '<div><div class="label">Budget</div><div class="v">' + f.usd(c.defenceBudgetUsd) + '</div></div>' +
      '<div><div class="label">of GDP</div><div class="v">' + f.pct(c.gdpSharePct) + '</div></div>' +
      '<div><div class="label">Active</div><div class="v">' + (c.activePersonnel ? f.compact(c.activePersonnel) : '—') + '</div></div>' +
      '</div>' +
      '<div class="row" style="justify-content:space-between;margin-top:9px">' +
      '<span class="tiny muted">' + c.programmes.length + ' programmes · ' + c.manufacturers.length + ' manufacturers</span>' +
      f.quality(c.dataQuality) + '</div></a>';
  }

  /* ------------------------------------------------------------------ dashboard */
  async function dashboard() {
    const db = D(), idx = I();
    const geo = await GDI.map.geometry();
    const top = topSpend(10);
    const agg = aggregate();
    const shares = topSpend(7).map((x) => ({ label: x.c.iso3, value: Math.round(x.v) }));
    const latest = agg[agg.length - 1] || { year: 2024, spend: 0 };
    const prev = agg[agg.length - 2] || { spend: 0 };
    const growth = prev.spend ? ((latest.spend - prev.spend) / prev.spend) * 100 : 0;
    const recent = db.programmes.slice().sort((a, b) => a.name.localeCompare(b.name)).slice(0, 8);
    const branchCounts = {};
    db.programmes.forEach((p) => { branchCounts[p.branch] = (branchCounts[p.branch] || 0) + 1; });

    return '<div class="fade">' +
      '<section class="hero">' +
      '<div class="row wrap" style="gap:8px"><span class="live"><i></i>Static research build</span>' +
      '<span class="label">' + db.countries.length + ' countries · ' + db.programmes.length + ' programmes · ' + db.sources.length + ' sources</span></div>' +
      '<h1 style="margin-top:10px">Global Defence <em>Intelligence</em></h1>' +
      '<p class="lede">A public-source research platform covering defence expenditure, force structure, aerospace and naval ' +
      'programmes, industrial capacity and procurement history across nineteen countries — every record carrying its confidence level and reference.</p>' +
      '<div class="row wrap mt"><a class="btn primary" href="#/map">Open world map</a><a class="btn" href="#/compare">Compare countries</a>' +
      '<a class="btn" href="#/programmes">Browse catalogue</a></div>' +
      '</section>' +

      '<div class="grid g4 mt">' +
      kpi('Tracked expenditure ' + latest.year, f.usd(latest.spend, 0), 'Across the ' + top.length + '+ countries with a published figure · ' + (growth >= 0 ? '+' : '') + growth.toFixed(1) + '% on ' + (latest.year - 1)) +
      kpi('Country coverage', String(db.countries.length), db.regions.length + ' regions · force structure, industry and finance') +
      kpi('Equipment programmes', String(db.programmes.length), 'Land, naval, air, space, cyber and joint records with status') +
      kpi('Industry & sources', db.manufacturers.length + ' / ' + db.sources.length, db.partnerships.length + ' cooperation frameworks mapped') +
      '</div>' +

      '<div class="split mt">' +
      '<div class="panel pad">' + secHead('Geospatial view', 'Country coverage & defence-industrial footprint', null,
        '<a class="btn sm" href="#/map">Full map ↗</a>') +
      '<div class="map-wrap" id="map-host">' + GDI.map.render(geo, db.countries, db.manufacturers, { selected: S.mapSelected, partners: partnersOf(S.mapSelected) }) + '</div>' +
      '<div class="map-legend" style="position:static;margin-top:8px">Marker area ∝ reported defence expenditure · click a marker to open a profile</div>' +
      '</div>' +
      '<div class="panel pad">' + secHead('Ranking', 'Largest defence budgets', '2024 military expenditure, current US dollars.') +
      charts.bars(top.map((x) => ({ label: x.c.iso3, value: Math.round(x.v) }))) +
      '<div class="row tiny muted" style="border-top:1px solid var(--line);padding-top:8px;margin-top:6px">Source: SIPRI Milex, April 2025' +
      '<a class="right" href="#/economics">Economics →</a></div></div>' +
      '</div>' +

      '<div class="split mt">' +
      '<div class="panel pad">' + secHead('Defence economics', 'Aggregate expenditure trend, 2015–2024',
        'Sum of the nineteen tracked countries. 2024 points are SIPRI-reported; earlier points are modelled trend estimates.') +
      charts.line(agg, [{ key: 'spend', name: 'Tracked expenditure' }], { area: true, height: 250 }) + '</div>' +
      '<div class="panel pad">' + secHead('Concentration', 'Share of tracked spending') +
      charts.donut(shares) + charts.legend(shares) +
      '<p class="tiny muted mt-s">The United States alone accounts for roughly 37 per cent of world military expenditure in 2024.</p></div>' +
      '</div>' +

      '<div class="grid g3 mt">' +
      panel3('Aerospace industry', 'Combat-air production is concentrated in five industrial ecosystems: the United States, China, Russia, Europe and a consolidating Asian tier led by South Korea and Japan. Sixth-generation programmes — GCAP, FCAS and the US NGAD family — set the technology agenda.',
        db.manufacturers.slice().sort((a, b) => (b.revenueUsd || 0) - (a.revenueUsd || 0)).slice(0, 4).map((m) => [m.name, f.usd(m.revenueUsd), '#/manufacturer/' + m.slug])) +
      panel3('Naval shipbuilding', 'China’s shipbuilding capacity exceeds that of all other naval powers combined by tonnage launched. The United States, United Kingdom, France, Japan and South Korea sustain high-end submarine and surface-combatant lines, while India and Australia rebuild domestic yards.',
        Object.keys(branchCounts).map((b) => [f.branch(b), String(branchCounts[b]), '#/programmes'])) +
      panel3('Technology & procurement', 'Procurement cycles are lengthening even as budgets rise: air defence and munitions production are the binding constraints in Europe, while Asia concentrates on naval tonnage, missile inventories and indigenous combat aircraft.',
        [['Records in catalogue', String(db.programmes.length), '#/programmes'], ['Cooperation frameworks', String(db.partnerships.length), '#/map'], ['Source register', String(db.sources.length), '#/sources']]) +
      '</div>' +

      '<section class="mt">' + secHead('Country database', 'Coverage overview',
        'Each profile carries force structure, industrial base, procurement record, finance series and source trail.',
        '<a class="btn sm" href="#/countries">All ' + db.countries.length + ' countries ↗</a>') +
      '<div class="grid g3">' + top.slice(0, 9).map((x) => countryCard(x.c)).join('') + '</div></section>' +

      '<section class="mt">' + secHead('Catalogue', 'Programme records',
        'A sample of the central equipment catalogue — filter the full set on the programmes page.',
        '<a class="btn sm" href="#/programmes">Open catalogue ↗</a>') +
      '<div class="panel table-wrap"><table><thead><tr><th>Programme</th><th>Country</th><th>Branch</th><th>Category</th><th>Status</th></tr></thead><tbody>' +
      recent.map((p) => '<tr><td><a class="t-link" href="#/programme/' + p.slug + '">' + f.esc(p.name) + '</a>' +
        '<div class="tiny muted">' + f.esc(p.description.slice(0, 110)) + '…</div></td>' +
        '<td>' + f.flag(p.iso2, p.countryName) + ' ' + f.esc(p.countryName) + '</td>' +
        '<td class="muted">' + f.esc(f.branch(p.branch)) + '</td>' +
        '<td class="muted">' + f.esc(p.category) + '</td>' +
        '<td>' + f.status(p.status) + '</td></tr>').join('') +
      '</tbody></table></div></section>' +

      '<section class="panel pad mt" style="display:flex;flex-wrap:wrap;gap:14px;align-items:center">' +
      '<div><div class="eyebrow">Data quality</div><h2 style="font-size:16px">Confirmed · Historical · Estimate · Illustrative</h2>' +
      '<p class="small muted" style="max-width:760px;margin-top:4px">2024 expenditure figures follow SIPRI. Earlier years are modelled estimates and say so. Figures governments do not publish are recorded as not publicly disclosed rather than estimated silently.</p></div>' +
      '<a class="btn right" href="#/sources">Methodology →</a></section>' +
      '</div>';
  }

  function kpi(label, value, hint) {
    return '<div class="kpi-card"><div class="label">' + f.esc(label) + '</div><div class="kpi" style="margin-top:6px">' + value + '</div>' +
      (hint ? '<div class="hint">' + f.esc(hint) + '</div>' : '') + '</div>';
  }
  function panel3(title, text, rows) {
    return '<div class="panel pad"><div class="eyebrow">' + f.esc(title) + '</div>' +
      '<p class="small" style="color:rgba(200,211,225,.86);margin-top:6px">' + f.esc(text) + '</p>' +
      '<div class="mt-s" style="border-top:1px solid var(--line);padding-top:9px">' +
      rows.map((r) => '<div class="row" style="justify-content:space-between;padding:3px 0"><a class="small" href="' + r[2] + '">' + f.esc(r[0]) + '</a>' +
        '<span class="num tiny muted">' + f.esc(r[1]) + '</span></div>').join('') + '</div></div>';
  }
  function partnersOf(slug) {
    if (!slug) return [];
    const c = I().country[slug];
    if (!c) return [];
    const out = new Set();
    (c.partnerships || []).forEach((p) => {
      const full = I().partnership[p.slug];
      if (full) full.members.forEach((m) => { if (m.country !== slug) out.add(m.country); });
    });
    return Array.from(out);
  }

  /* ------------------------------------------------------------------ countries */
  function countries() {
    let list = D().countries.slice();
    if (S.countryRegion) list = list.filter((c) => c.region === S.countryRegion);
    if (S.countryQuery) {
      const q = S.countryQuery.toLowerCase();
      list = list.filter((c) => (c.name + ' ' + c.officialName + ' ' + c.capital + ' ' + c.iso3).toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      if (S.countrySort === 'name') return a.name.localeCompare(b.name);
      if (S.countrySort === 'personnel') return (b.activePersonnel || 0) - (a.activePersonnel || 0);
      return (b.defenceBudgetUsd || 0) - (a.defenceBudgetUsd || 0);
    });

    return '<div class="fade">' + crumb([['Home', '#/'], ['Countries']]) +
      secHead('Country database', 'All covered countries',
        list.length + ' country profiles. Each record links force structure, aerospace and naval industry, procurement history, finance and sources.') +
      '<div class="panel pad mb"><div class="row wrap">' +
      '<input class="field" style="max-width:320px" id="c-q" placeholder="Search by country, capital or ISO code…" value="' + f.esc(S.countryQuery) + '">' +
      '<select class="field" style="max-width:200px" id="c-region"><option value="">All regions</option>' +
      D().regions.map((r) => '<option value="' + r.code + '"' + (S.countryRegion === r.code ? ' selected' : '') + '>' + f.esc(r.name) + '</option>').join('') + '</select>' +
      '<select class="field" style="max-width:190px" id="c-sort">' +
      [['budget', 'Sort: budget'], ['name', 'Sort: name'], ['personnel', 'Sort: personnel']].map((o) =>
        '<option value="' + o[0] + '"' + (S.countrySort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select>' +
      '</div></div>' +
      (list.length ? '<div class="grid g3">' + list.map(countryCard).join('') + '</div>' : '<div class="empty">No countries match this filter.</div>') +
      '</div>';
  }

  /* ------------------------------------------------------------------ country */
  function country(slug) {
    const c = I().country[slug];
    if (!c) return notFound('Country');
    const progs = c.programmes.map((s) => I().programme[s]).filter(Boolean);
    const byBranch = {};
    progs.forEach((p) => { (byBranch[p.branch] = byBranch[p.branch] || []).push(p); });
    const mfrs = c.manufacturers.map((s) => I().manufacturer[s]).filter(Boolean);
    const procs = c.procurements.map((s) => I().procurement[s]).filter(Boolean);
    const srcs = (c.sources || []).map((s) => I().source[s]).filter(Boolean);
    const finance = c.finance || [];

    return '<div class="fade">' + crumb([['Home', '#/'], ['Countries', '#/countries'], [c.name]]) +

      '<div class="panel pad"><div class="row wrap" style="align-items:flex-start;gap:16px">' +
      '<div style="flex:1;min-width:280px"><div class="row">' + f.flag(c.iso2, c.name, 'lg') +
      '<div><h1 style="font-size:26px">' + f.esc(c.name) + '</h1>' +
      '<div class="label" style="margin-top:4px">' + f.esc(c.officialName) + ' · ' + c.iso3 + ' · ' + f.esc(c.regionName) + '</div></div></div>' +
      '<p class="small" style="color:rgba(200,211,225,.88);margin-top:10px;max-width:820px">' + f.esc(c.summary) + '</p>' +
      '<div class="row wrap" style="margin-top:10px;gap:6px">' + f.quality(c.dataQuality) +
      '<span class="chip">Coverage ' + c.coverageScore + '%</span>' +
      (c.nuclearStatus ? '<span class="chip q-estimate">' + f.esc(c.nuclearStatus) + '</span>' : '') + '</div></div>' +
      '<div class="grid" style="grid-template-columns:1fr 1fr;gap:10px;min-width:230px">' +
      '<div class="panel pad" style="box-shadow:none"><div class="label">Defence budget</div><div class="value" style="font-size:17px;margin-top:4px">' + f.usd(c.defenceBudgetUsd) + '</div>' +
      '<div class="tiny muted">FY' + (c.budgetFiscalYear || '—') + '</div></div>' +
      '<div class="panel pad" style="box-shadow:none"><div class="label">Share of GDP</div><div class="value" style="font-size:17px;margin-top:4px">' + f.pct(c.gdpSharePct) + '</div>' +
      '<div class="tiny muted">SIPRI basis</div></div>' +
      '</div></div>' +
      (c.budgetNote ? '<div class="note mt-s">' + f.esc(c.budgetNote) + '</div>' : '') +
      '</div>' +

      '<div class="panel mt" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));border-radius:8px">' +
      strip('Capital', f.esc(c.capital)) + strip('Government', f.esc(c.governmentType || '—')) +
      strip('Active personnel', c.activePersonnel ? f.num(c.activePersonnel) : '—') +
      strip('Reserve personnel', c.reservePersonnel ? f.num(c.reservePersonnel) : '—') + '</div>' +

      '<section class="mt">' + secHead('Force structure', 'Military branches', 'Publicly documented roles, equipment families and organisational focus.') +
      '<div class="grid g3">' + c.branches.map((b) =>
        '<div class="panel pad"><div class="eyebrow">' + f.esc(f.branch(b.kind)) + '</div>' +
        '<h3 style="font-size:14px;margin-top:6px">' + f.esc(b.name) + '</h3>' +
        '<p class="small" style="color:rgba(200,211,225,.85);margin-top:6px">' + f.esc(b.role) + '</p>' +
        '<p class="tiny muted" style="margin-top:6px">' + f.esc(b.notes) + '</p>' +
        '<a class="tiny" style="display:inline-block;margin-top:9px;font-family:var(--mono);letter-spacing:.14em;text-transform:uppercase" href="#/branch/' +
        (b.kind === 'ARMY' ? 'army' : b.kind === 'NAVY' ? 'navy' : 'air') + '">Branch research ↗</a></div>').join('') + '</div></section>' +

      '<section class="grid g2 mt">' +
      '<div class="panel pad"><div class="eyebrow">Aerospace industry</div><p class="small" style="color:rgba(200,211,225,.86);margin-top:6px">' + f.esc(c.aerospaceIndustry) + '</p>' +
      (c.spaceProgramme ? '<div class="eyebrow" style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px">Space & satellite programmes</div><p class="tiny muted" style="margin-top:4px">' + f.esc(c.spaceProgramme) + '</p>' : '') + '</div>' +
      '<div class="panel pad"><div class="eyebrow">Naval manufacturing</div><p class="small" style="color:rgba(200,211,225,.86);margin-top:6px">' + f.esc(c.navalIndustry) + '</p>' +
      (c.partnershipsNote ? '<div class="eyebrow" style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px">International partnerships</div><p class="tiny muted" style="margin-top:4px">' + f.esc(c.partnershipsNote) + '</p>' : '') + '</div>' +
      '</section>' +

      '<section class="mt">' + secHead('Equipment & programmes', 'Programme records (' + progs.length + ')',
        'Publicly documented platforms and development programmes, grouped by branch.') +
      Object.keys(byBranch).map((b) => '<div class="panel table-wrap mb"><table class="keep"><thead><tr>' +
        '<th colspan="5" style="background:none;color:var(--muted)">' + f.esc(f.branch(b)) + ' · ' + byBranch[b].length + ' records</th></tr>' +
        '<tr><th>Programme</th><th>Category</th><th>Manufacturer</th><th>Years</th><th>Status</th></tr></thead><tbody>' +
        byBranch[b].map((p) => '<tr><td><a class="t-link" href="#/programme/' + p.slug + '">' + f.esc(p.name) + '</a>' +
          '<div class="tiny muted">' + f.esc(p.description.slice(0, 100)) + '…</div></td>' +
          '<td class="muted">' + f.esc(p.category) + '</td>' +
          '<td class="muted">' + f.esc(p.manufacturer || '—') + '</td>' +
          '<td class="num tiny muted">' + f.years(p.developmentYear, p.introductionYear) + '</td>' +
          '<td>' + f.status(p.status) + '</td></tr>').join('') + '</tbody></table></div>').join('') +
      '</section>' +

      '<section class="split mt">' +
      '<div class="panel pad">' + secHead('Defence economics', 'Military expenditure history', 'Current US dollars, billions.') +
      charts.line(finance.map((p) => ({ year: p.year, spend: p.value })), [{ key: 'spend', name: c.name }], { area: true, height: 230 }) +
      '<div class="table-wrap mt-s"><table><thead><tr><th>Year</th><th>Expenditure</th></tr></thead><tbody>' +
      finance.slice().reverse().slice(0, 4).map((p) => '<tr><td class="num">' + p.year + '</td><td class="num">' + f.usd(p.value) + '</td></tr>').join('') +
      '</tbody></table></div></div>' +
      '<div class="panel pad"><div class="eyebrow">Budget in local currency</div>' +
      '<div class="mt-s">' + strip2('Reported budget', c.budgetLocalAmount != null && c.budgetCurrency
        ? c.budgetLocalAmount.toLocaleString('en-IN') + ' bn ' + c.budgetCurrency : 'Not publicly disclosed') +
      strip2('Fiscal year', 'FY' + (c.budgetFiscalYear || '—')) +
      strip2('USD equivalent', f.usd(c.defenceBudgetUsd)) +
      strip2('Data confidence', f.quality(c.dataQuality)) + '</div></div>' +
      '</section>' +

      '<section class="grid g3 mt">' +
      '<div class="panel pad"><div class="eyebrow">Public procurement</div><div class="mt-s">' +
      (procs.length ? procs.map((p) => '<div style="border-bottom:1px solid var(--line);padding:7px 0">' +
        '<div class="small" style="color:#fff">' + f.esc(p.name) + '</div>' +
        '<div class="tiny muted" style="margin-top:2px">' + f.esc(p.desc) + '</div>' +
        '<div class="row" style="gap:6px;margin-top:4px">' + f.status(p.status) +
        '<span class="num tiny muted">' + (p.value ? f.usd(p.value) : 'value not disclosed') + ' · ' + (p.year || '—') + '</span></div></div>').join('')
        : '<p class="tiny muted">No major acquisition programme is publicly documented.</p>') + '</div></div>' +
      '<div class="panel pad"><div class="eyebrow">Defence contractors</div><div class="mt-s">' +
      (mfrs.length ? mfrs.map((m) => '<div class="row" style="justify-content:space-between;padding:5px 0;border-bottom:1px solid var(--line)">' +
        '<a class="small" href="#/manufacturer/' + m.slug + '">' + f.esc(m.name) + '</a>' +
        '<span class="num tiny muted">' + f.usd(m.revenueUsd) + '</span></div>').join('')
        : '<p class="tiny muted">No major domestic manufacturer is publicly documented.</p>') + '</div></div>' +
      '<div class="panel pad"><div class="eyebrow">Cooperation frameworks</div><div class="mt-s">' +
      (c.partnerships.length ? c.partnerships.map((p) => '<div style="padding:5px 0;border-bottom:1px solid var(--line)">' +
        '<div class="small" style="color:var(--silver)">' + f.esc(p.name) + '</div>' +
        '<div class="tiny muted">' + f.esc(f.title(p.type)) + (p.role ? ' · ' + f.esc(p.role) : '') + '</div></div>').join('')
        : '<p class="tiny muted">No framework membership recorded.</p>') + '</div></div>' +
      '</section>' +

      (c.events.length ? '<section class="mt">' + secHead('Historical record', 'Programme and policy timeline') +
        '<div class="panel pad"><div class="timeline">' + c.events.slice().sort((a, b) => b.year - a.year).map((e) =>
          '<div class="tl-item"><div class="y">' + e.year + ' · ' + f.esc(e.category) + '</div>' +
          '<div class="t">' + f.esc(e.title) + '</div><div class="d">' + f.esc(e.description) + '</div></div>').join('') +
        '</div></div></section>' : '') +

      '<section class="mt">' + secHead('Provenance', 'References',
        'Sources attached to this country record. See the methodology page for the confidence model.',
        '<a class="btn sm" href="#/sources">All sources ↗</a>') +
      '<div class="pill-row">' + srcs.map((s) => '<a class="chip" href="' + f.esc(s.url) + '" target="_blank" rel="noopener">' + f.esc(s.publisher) + '</a>').join('') + '</div></section>' +
      '</div>';
  }
  function strip(label, value) {
    return '<div style="padding:12px 14px;border-right:1px solid var(--line)"><div class="label">' + f.esc(label) + '</div>' +
      '<div class="value" style="margin-top:3px;font-size:12.5px">' + value + '</div></div>';
  }
  function strip2(label, value) {
    return '<div style="padding:7px 0;border-bottom:1px solid var(--line)"><div class="label">' + f.esc(label) + '</div>' +
      '<div class="small" style="margin-top:2px">' + value + '</div></div>';
  }

  /* ------------------------------------------------------------------ programmes */
  function programmes() {
    let list = D().programmes.slice();
    if (S.progCountry) list = list.filter((p) => p.country === S.progCountry);
    if (S.progBranch) list = list.filter((p) => p.branch === S.progBranch);
    if (S.progCategory) list = list.filter((p) => p.categorySlug === S.progCategory);
    if (S.progStatus) list = list.filter((p) => p.status === S.progStatus);
    if (S.progQuery) {
      const q = S.progQuery.toLowerCase();
      list = list.filter((p) => (p.name + ' ' + p.description + ' ' + p.countryName + ' ' + (p.manufacturer || '')).toLowerCase().includes(q));
    }
    list.sort((a, b) => a.name.localeCompare(b.name));

    const perPage = 15;
    const pages = Math.max(1, Math.ceil(list.length / perPage));
    const page = Math.min(S.progPage, pages);
    const slice = list.slice((page - 1) * perPage, page * perPage);
    const opts = (arr, sel, all) => '<option value="">' + all + '</option>' + arr.map((o) =>
      '<option value="' + o[0] + '"' + (sel === o[0] ? ' selected' : '') + '>' + f.esc(o[1]) + '</option>').join('');

    return '<div class="fade">' + crumb([['Home', '#/'], ['Programmes']]) +
      secHead('Central catalogue', 'Equipment & programme database',
        list.length + ' records spanning land systems, naval construction, aerospace, space, cyber and joint programmes. Every record carries a status, confidence marker and reference set.') +
      '<div class="panel pad mb"><div class="row wrap" style="gap:8px">' +
      '<input class="field" style="flex:1;min-width:240px" id="p-q" placeholder="Search programme names, descriptions, manufacturers…" value="' + f.esc(S.progQuery) + '">' +
      '<select class="field" style="max-width:170px" id="p-country">' + opts(D().countries.map((c) => [c.slug, c.name]), S.progCountry, 'Country: all') + '</select>' +
      '<select class="field" style="max-width:170px" id="p-branch">' + opts([['ARMY', 'Army'], ['NAVY', 'Navy'], ['AIR_FORCE', 'Air Force'], ['JOINT', 'Joint'], ['SPACE', 'Space']], S.progBranch, 'Branch: all') + '</select>' +
      '<select class="field" style="max-width:190px" id="p-category">' + opts(D().categories.map((c) => [c.slug, c.name]), S.progCategory, 'Category: all') + '</select>' +
      '<select class="field" style="max-width:170px" id="p-status">' + opts([['IN_SERVICE', 'In service'], ['IN_DEVELOPMENT', 'In development'], ['UNDER_CONTRACT', 'Under contract'], ['PLANNED', 'Planned'], ['RETIRED', 'Retired']], S.progStatus, 'Status: all') + '</select>' +
      '<button class="btn" id="p-reset">Clear</button></div></div>' +
      (slice.length ? '<div class="panel table-wrap"><table><thead><tr><th>Programme</th><th>Country</th><th>Branch</th><th>Category</th><th>Manufacturer</th><th>Years</th><th>Status</th><th>Confidence</th></tr></thead><tbody>' +
        slice.map((p) => '<tr><td><a class="t-link" href="#/programme/' + p.slug + '">' + f.esc(p.name) + '</a>' +
          '<div class="tiny muted">' + f.esc(p.description.slice(0, 90)) + '…</div></td>' +
          '<td style="white-space:nowrap">' + f.flag(p.iso2, p.countryName) + ' ' + f.esc(p.countryName) + '</td>' +
          '<td class="muted">' + f.esc(f.branch(p.branch).split(' ')[0]) + '</td>' +
          '<td class="muted">' + f.esc(p.category) + '</td>' +
          '<td class="muted">' + f.esc(p.manufacturer || '—') + '</td>' +
          '<td class="num tiny muted">' + f.years(p.developmentYear, p.introductionYear) + '</td>' +
          '<td>' + f.status(p.status) + '</td>' +
          '<td>' + f.quality(p.dataQuality) + '</td></tr>').join('') +
        '</tbody></table>' +
        '<div class="row" style="justify-content:space-between;padding:10px 12px;border-top:1px solid var(--line)">' +
        '<span class="label">Page ' + page + ' of ' + pages + ' · ' + list.length + ' records</span>' +
        '<span class="row" style="gap:6px">' +
        '<button class="btn sm" data-page="' + (page - 1) + '"' + (page === 1 ? ' disabled style="opacity:.4"' : '') + '>Prev</button>' +
        '<button class="btn sm" data-page="' + (page + 1) + '"' + (page === pages ? ' disabled style="opacity:.4"' : '') + '>Next</button>' +
        '</span></div></div>' : '<div class="empty">No programme records match these filters.</div>') +
      '</div>';
  }

  /* ------------------------------------------------------------------ programme detail */
  function programme(slug) {
    const p = I().programme[slug];
    if (!p) return notFound('Programme');
    const related = (I().programmesByCategory[p.categorySlug] || []).filter((x) => x.slug !== p.slug).slice(0, 6);
    const srcs = (p.sources || []).map((s) => I().source[s]).filter(Boolean);
    const mfr = p.manufacturerSlug ? I().manufacturer[p.manufacturerSlug] : null;

    return '<div class="fade">' + crumb([['Home', '#/'], ['Programmes', '#/programmes'], [p.name]]) +
      '<div class="panel pad"><div class="row wrap" style="gap:6px">' + f.status(p.status) + f.quality(p.dataQuality) +
      '<span class="chip">' + f.esc(p.category) + '</span><span class="chip">' + f.esc(f.branch(p.branch)) + '</span></div>' +
      '<h1 style="font-size:26px;margin-top:10px">' + f.esc(p.name) + '</h1>' +
      '<p class="small" style="color:rgba(200,211,225,.88);margin-top:8px;max-width:860px">' + f.esc(p.description) + '</p>' +
      '<div class="row wrap mt" style="gap:8px">' + f.flag(p.iso2, p.countryName) +
      '<a class="btn sm" href="#/country/' + p.country + '">' + f.esc(p.countryName) + ' profile ↗</a>' +
      (mfr ? '<a class="btn sm" href="#/manufacturer/' + mfr.slug + '">' + f.esc(mfr.name) + ' ↗</a>' : '') + '</div></div>' +

      '<div class="split mt">' +
      '<div class="panel pad">' + secHead('Programme record', 'Acquisition and history') +
      record('Procurement history', p.procurementHistory) +
      record('Public contract information', p.contractInfo) +
      record('Units built / ordered', p.unitsBuilt) +
      record('Historical notes', p.historicalNotes) + '</div>' +
      '<div class="panel pad"><div class="eyebrow">Record facts</div><div class="mt-s">' +
      strip2('Manufacturer', mfr ? '<a href="#/manufacturer/' + mfr.slug + '">' + f.esc(mfr.name) + '</a>' : 'Not publicly disclosed') +
      strip2('Country of manufacture', mfr ? f.esc(mfr.countryName) : f.esc(p.countryName)) +
      strip2('Development / introduction', f.years(p.developmentYear, p.introductionYear)) +
      strip2('Programme status', f.esc(f.title(p.status))) +
      strip2('Data confidence', f.quality(p.dataQuality)) +
      '</div></div></div>' +

      '<div class="grid g2 mt">' +
      '<div class="panel pad"><div class="eyebrow">Official references</div><div class="mt-s">' +
      (srcs.length ? srcs.map((s) => '<a class="row" style="justify-content:space-between;border:1px solid var(--line);border-radius:5px;padding:8px 10px;margin-bottom:6px" href="' + f.esc(s.url) + '" target="_blank" rel="noopener">' +
        '<span><span class="small" style="color:var(--silver)">' + f.esc(s.title) + '</span>' +
        '<span class="tiny muted" style="display:block">' + f.esc(s.publisher) + ' · ' + f.esc(f.title(s.sourceType)) + '</span></span>' +
        '<span class="tiny muted">↗</span></a>').join('')
        : '<p class="tiny muted">No source attached yet — record is pending verification.</p>') + '</div></div>' +
      '<div class="panel pad"><div class="eyebrow">Related records in this category</div><div class="mt-s">' +
      related.map((r) => '<div class="row" style="justify-content:space-between;padding:5px 0;border-bottom:1px solid var(--line)">' +
        '<a class="small" href="#/programme/' + r.slug + '">' + f.flag(r.iso2, r.countryName) + ' ' + f.esc(r.name) + '</a>' +
        f.status(r.status) + '</div>').join('') + '</div></div>' +
      '</div></div>';
  }
  function record(label, value) {
    return '<div style="border-bottom:1px solid var(--line);padding:9px 0"><div class="label">' + f.esc(label) + '</div>' +
      '<div class="small" style="margin-top:3px;color:rgba(200,211,225,.9)">' + f.esc(value || 'Not publicly disclosed') + '</div></div>';
  }

  /* ------------------------------------------------------------------ manufacturers */
  function manufacturers() {
    let list = D().manufacturers.slice();
    if (S.mfrCountry) list = list.filter((m) => m.country === S.mfrCountry);
    if (S.mfrQuery) {
      const q = S.mfrQuery.toLowerCase();
      list = list.filter((m) => (m.name + ' ' + m.summary + ' ' + m.industryCategory).toLowerCase().includes(q));
    }
    list.sort((a, b) => (b.revenueUsd || 0) - (a.revenueUsd || 0) || a.name.localeCompare(b.name));

    return '<div class="fade">' + crumb([['Home', '#/'], ['Industry']]) +
      secHead('Industrial base', 'Defence & aerospace manufacturers',
        list.length + ' company profiles with headquarters, category, revenue where published, programme portfolio and partnerships.') +
      '<div class="panel pad mb"><div class="row wrap" style="gap:8px">' +
      '<input class="field" style="flex:1;min-width:240px" id="m-q" placeholder="Search manufacturers by name or capability…" value="' + f.esc(S.mfrQuery) + '">' +
      '<select class="field" style="max-width:220px" id="m-country"><option value="">All countries</option>' +
      D().countries.map((c) => '<option value="' + c.slug + '"' + (S.mfrCountry === c.slug ? ' selected' : '') + '>' + f.esc(c.name) + '</option>').join('') +
      '</select></div></div>' +
      (list.length ? '<div class="grid g3">' + list.map((m) => '<a class="country-card hoverable" href="#/manufacturer/' + m.slug + '">' +
        '<div class="head"><div><div class="name">' + f.esc(m.name) + '</div>' +
        '<div class="label" style="margin-top:3px">' + f.flag(m.iso2, m.countryName) + ' ' + f.esc(m.countryName) + ' · ' + f.esc(m.hqCity || 'HQ not disclosed') + '</div></div>' +
        '<span class="right tiny muted">↗</span></div>' +
        '<div class="desc">' + f.esc(m.summary) + '</div>' +
        '<div class="stats"><div><div class="label">Revenue</div><div class="v">' + f.usd(m.revenueUsd) + '</div></div>' +
        '<div><div class="label">Staff</div><div class="v">' + (m.employees ? f.compact(m.employees) : '—') + '</div></div>' +
        '<div><div class="label">Records</div><div class="v">' + m.programmes.length + '</div></div></div>' +
        '<div class="tiny muted" style="margin-top:8px">' + f.esc(m.industryCategory) + '</div></a>').join('') + '</div>'
        : '<div class="empty">No manufacturers match this search.</div>') +
      '</div>';
  }

  function manufacturer(slug) {
    const m = I().manufacturer[slug];
    if (!m) return notFound('Manufacturer');
    const progs = m.programmes.map((s) => I().programme[s]).filter(Boolean);
    return '<div class="fade">' + crumb([['Home', '#/'], ['Industry', '#/manufacturers'], [m.name]]) +
      '<div class="panel pad"><div class="row wrap" style="gap:16px;align-items:flex-start">' +
      '<div style="flex:1;min-width:280px"><div class="eyebrow">' + f.esc(m.industryCategory) + '</div>' +
      '<h1 style="font-size:26px;margin-top:6px">' + f.esc(m.name) + '</h1>' +
      '<div class="label" style="margin-top:5px">' + f.flag(m.iso2, m.countryName) + ' ' + f.esc(m.countryName) + ' · ' +
      f.esc(m.hqCity || 'HQ not disclosed') + ' · founded ' + (m.foundedYear || 'n/a') + '</div>' +
      '<p class="small" style="color:rgba(200,211,225,.88);margin-top:10px;max-width:820px">' + f.esc(m.summary) + '</p></div>' +
      '<div class="grid" style="grid-template-columns:1fr 1fr;gap:10px;min-width:230px">' +
      '<div class="panel pad" style="box-shadow:none"><div class="label">Revenue</div><div class="value" style="font-size:16px;margin-top:3px">' + f.usd(m.revenueUsd) + '</div>' +
      '<div class="tiny muted">' + (m.revenueYear || '—') + '</div></div>' +
      '<div class="panel pad" style="box-shadow:none"><div class="label">Employees</div><div class="value" style="font-size:16px;margin-top:3px">' + (m.employees ? f.num(m.employees) : '—') + '</div>' +
      '<div class="tiny muted">latest reported</div></div></div></div></div>' +

      '<div class="split mt">' +
      '<div class="panel table-wrap"><table><thead><tr><th>Programme</th><th>Country</th><th>Category</th><th>Status</th></tr></thead><tbody>' +
      (progs.length ? progs.map((p) => '<tr><td><a class="t-link" href="#/programme/' + p.slug + '">' + f.esc(p.name) + '</a></td>' +
        '<td>' + f.flag(p.iso2, p.countryName) + ' ' + f.esc(p.countryName) + '</td>' +
        '<td class="muted">' + f.esc(p.category) + '</td><td>' + f.status(p.status) + '</td></tr>').join('')
        : '<tr><td colspan="4" class="muted">No programme records attached.</td></tr>') +
      '</tbody></table></div>' +
      '<div class="panel pad"><div class="eyebrow">Company facts</div><div class="mt-s">' +
      strip2('Ownership', f.esc(m.ownership || 'Not publicly disclosed')) +
      strip2('Headquarters', f.esc(m.hqCity || 'Not publicly disclosed')) +
      strip2('Official website', m.website ? '<a href="' + f.esc(m.website) + '" target="_blank" rel="noopener">' + f.esc(m.website.replace(/^https?:\/\//, '')) + ' ↗</a>' : '—') +
      strip2('Industrial partnerships', (m.partnerships || []).length ? (m.partnerships || []).map((x) => '<span class="chip" style="margin:2px 3px 0 0">' + f.esc(x) + '</span>').join('') : 'None recorded') +
      '</div></div></div></div>';
  }

  /* ------------------------------------------------------------------ economics */
  function economics() {
    const db = D();
    const top = topSpend(10);
    const agg = aggregate();
    const seriesCountries = top.slice(0, 5).map((x) => x.c);
    const years = agg.map((a) => a.year);
    const data = years.map((y) => {
      const row = { year: y };
      seriesCountries.forEach((c) => {
        const p = (c.finance || []).find((x) => x.year === y);
        if (p) row[c.slug] = p.value;
      });
      return row;
    });
    const burden = db.countries.filter((c) => c.gdpSharePct != null)
      .sort((a, b) => b.gdpSharePct - a.gdpSharePct).slice(0, 10)
      .map((c) => ({ label: c.iso3, value: c.gdpSharePct }));

    const total2024 = agg[agg.length - 1] ? agg[agg.length - 1].spend : 0;

    return '<div class="fade">' + crumb([['Home', '#/'], ['Defence economics']]) +
      secHead('Financial analytics', 'Defence economics dashboard',
        'Expenditure, national burden, procurement and research investment across the tracked countries. Every series carries its currency, reporting year, source and methodology.') +
      '<div class="grid g4 mb">' +
      kpi('Tracked expenditure 2024', f.usd(total2024, 0), 'Sum of the tracked countries with a published 2024 figure') +
      kpi('Highest national burden', f.pct(Math.max.apply(null, db.countries.map((c) => c.gdpSharePct || 0))), 'Military expenditure as a share of GDP') +
      kpi('Countries tracked', String(db.countries.length), 'Each with a ten-year expenditure series') +
      kpi('Observations', String(db.countries.reduce((a, c) => a + (c.finance || []).length, 0)), 'Country-year financial records in the database') +
      '</div>' +

      '<div class="panel pad mb">' + secHead('Aggregate', 'Military expenditure by country, 2015–2024',
        'Current US dollars, billions. 2024 observations are SIPRI-reported where published; earlier points are modelled trend estimates.') +
      charts.line(data, seriesCountries.map((c) => ({ key: c.slug, name: c.name })), { height: 320 }) +
      charts.legend(seriesCountries.map((c) => ({ label: c.name }))) +
      '<div class="row wrap mt-s" style="border-top:1px solid var(--line);padding-top:8px;gap:8px"><span class="label">Confidence</span>' +
      f.quality('CONFIRMED') + f.quality('ESTIMATE') +
      '<span class="tiny muted">2024 values confirmed for the twelve largest spenders; all earlier points are modelled.</span></div></div>' +

      '<div class="grid g2 mb">' +
      '<div class="panel pad">' + secHead('Ranking', 'Largest 2024 budgets', 'Current US dollars, billions.') +
      charts.bars(top.map((x) => ({ label: x.c.name, value: Math.round(x.v) })), { padL: 150 }) + '</div>' +
      '<div class="panel pad">' + secHead('Burden', 'Expenditure as a share of GDP', 'SIPRI 2024 basis; higher values indicate a heavier relative burden.') +
      charts.bars(burden, { pct: true, color: '#e0a458', padL: 150 }) + '</div>' +
      '</div>' +

      '<div class="panel table-wrap mb"><table class="keep"><thead><tr><th>Country</th><th>Region</th><th>2024 expenditure</th><th>% of GDP</th><th>Source</th><th>Methodology</th></tr></thead><tbody>' +
      db.countries.map((c) => '<tr><td style="white-space:nowrap"><a class="t-link" href="#/country/' + c.slug + '">' + f.flag(c.iso2, c.name) + ' ' + f.esc(c.name) + '</a></td>' +
        '<td class="muted">' + f.esc(c.regionName) + '</td>' +
        '<td class="num">' + f.usd(c.defenceBudgetUsd) + '</td>' +
        '<td class="num">' + f.pct(c.gdpSharePct) + '</td>' +
        '<td class="tiny muted">SIPRI Milex (Apr 2025)</td>' +
        '<td class="tiny muted">Current prices and exchange rates; IMF GDP basis for the share</td></tr>').join('') +
      '</tbody></table></div>' +

      '<div class="panel pad"><div class="eyebrow">Illustrative splits</div>' +
      '<p class="small muted" style="margin-top:6px">The full-stack build stores procurement and R&amp;D shares as <em>illustrative</em> demonstration values (11% R&amp;D, 27% procurement of total expenditure). They are shown here as indicative only and must be replaced with national budget documentation before analytical use.</p>' +
      '<div class="table-wrap mt-s"><table><thead><tr><th>Country</th><th>Indicative R&amp;D (11%)</th><th>Indicative procurement (27%)</th></tr></thead><tbody>' +
      top.slice(0, 6).map((x) => '<tr><td>' + f.esc(x.c.name) + '</td><td class="num">' + f.usd(x.v * 0.11) + '</td><td class="num">' + f.usd(x.v * 0.27) + '</td></tr>').join('') +
      '</tbody></table></div></div>' +
      '</div>';
  }

  /* ------------------------------------------------------------------ map page */
  async function mapView() {
    const db = D();
    const geo = await GDI.map.geometry();
    const regions = db.regions;
    const selected = S.mapSelected ? I().country[S.mapSelected] : null;
    const partners = partnersOf(S.mapSelected);

    return '<div class="fade">' + crumb([['Home', '#/'], ['World map']]) +
      secHead('Geospatial', 'Interactive coverage map',
        'Country markers scale with reported defence expenditure. Select a marker to draw its cooperation frameworks; enable industry sites to overlay manufacturer headquarters at an institutional level.') +
      '<div class="panel pad mb"><div class="row wrap" style="gap:6px">' +
      '<button class="btn sm' + (S.mapRegion === 'ALL' ? ' on' : '') + '" data-region="ALL">All regions</button>' +
      regions.map((r) => '<button class="btn sm' + (S.mapRegion === r.code ? ' on' : '') + '" data-region="' + r.code + '">' + f.esc(r.name) + '</button>').join('') +
      '<button class="btn sm right' + (S.mapIndustry ? ' on' : '') + '" id="map-industry">Industry sites</button></div>' +
      '<div class="map-wrap mt-s" id="map-host">' + GDI.map.render(geo, db.countries, db.manufacturers, {
        region: S.mapRegion, selected: S.mapSelected, partners: partners, industry: S.mapIndustry,
      }) + '</div>' +
      '<div class="tiny muted" style="margin-top:8px;font-family:var(--mono);letter-spacing:.1em;text-transform:uppercase">Marker area ∝ reported defence expenditure · nothing here represents operational deployment or force posture</div>' +
      (selected ? '<div class="row wrap mt-s" style="border-top:1px solid var(--line);padding-top:10px;gap:10px">' +
        f.flag(selected.iso2, selected.name, 'md') +
        '<div><div class="small" style="color:#fff">' + f.esc(selected.name) + '</div>' +
        '<div class="tiny muted">' + f.esc(selected.regionName) + ' · ' + selected.programmes.length + ' programmes · ' + partners.length + ' cooperation links</div></div>' +
        '<a class="btn sm right" href="#/country/' + selected.slug + '">Open profile</a>' +
        '<button class="btn sm" id="map-clear">Clear</button></div>' : '') +
      '</div>' +

      '<div class="split">' +
      '<div class="panel pad">' + secHead('Coverage', 'Country markers', 'Click through to a full profile.') +
      '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr))">' +
      db.countries.map((c) => '<a class="row" style="justify-content:space-between;border:1px solid var(--line);border-radius:5px;padding:6px 9px" href="#/country/' + c.slug + '">' +
        '<span class="small" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + f.flag(c.iso2, c.name) + ' ' + f.esc(c.name) + '</span>' +
        '<span class="num tiny muted">' + f.usd(c.defenceBudgetUsd, 0) + '</span></a>').join('') + '</div></div>' +
      '<div class="panel pad">' + secHead('Cooperation', 'Frameworks mapped') +
      db.partnerships.slice(0, 12).map((p) => '<div style="border-bottom:1px solid var(--line);padding:6px 0">' +
        '<div class="small" style="color:var(--silver)">' + f.esc(p.name) + '</div>' +
        '<div class="tiny muted">' + f.esc(f.title(p.type)) + ' · ' + p.members.length + ' tracked members</div></div>').join('') + '</div>' +
      '</div></div>';
  }

  /* ------------------------------------------------------------------ compare */
  function compare() {
    const db = D();
    const picked = S.compare.filter((s) => I().country[s]);
    const rows = picked.map((s) => I().country[s]);
    const years = [];
    rows.forEach((c) => (c.finance || []).forEach((p) => { if (years.indexOf(p.year) === -1) years.push(p.year); }));
    years.sort();
    const trend = years.map((y) => {
      const row = { year: y };
      rows.forEach((c) => {
        const p = (c.finance || []).find((x) => x.year === y);
        if (p) row[c.slug] = p.value;
      });
      return row;
    });

    return '<div class="fade">' + crumb([['Home', '#/'], ['Compare']]) +
      secHead('Comparison engine', 'Country comparison',
        'Overlay budgets, national burden, programme counts, manufacturer bases and cooperation frameworks for up to four countries.') +
      '<div class="panel pad mb"><div class="row wrap" style="gap:6px">' +
      '<span class="label" style="margin-right:6px">Select up to four</span>' +
      db.countries.map((c) => '<button class="btn sm' + (S.compare.indexOf(c.slug) >= 0 ? ' on' : '') + '" data-compare="' + c.slug + '">' +
        f.flag(c.iso2, c.name) + ' ' + f.esc(c.name) + '</button>').join('') + '</div></div>' +

      (rows.length ? '<div class="grid g2 mb">' +
        '<div class="panel pad">' + secHead('Budgets', '2024 military expenditure', 'Current US dollars, billions.') +
        charts.bars(rows.map((c) => ({ label: c.iso3, value: Math.round(c.defenceBudgetUsd || 0) })), { padL: 60 }) + '</div>' +
        '<div class="panel pad">' + secHead('Burden', 'Share of GDP', 'Percent of GDP, SIPRI 2024 basis.') +
        charts.bars(rows.map((c) => ({ label: c.iso3, value: c.gdpSharePct || 0 })), { pct: true, color: '#e0a458', padL: 60 }) + '</div>' +
        '</div>' +
        '<div class="panel pad mb">' + secHead('Trend', 'Expenditure trajectories, 2015–2024') +
        charts.line(trend, rows.map((c) => ({ key: c.slug, name: c.name })), { height: 280 }) +
        charts.legend(rows.map((c) => ({ label: c.name }))) + '</div>' +
        '<div class="panel table-wrap mb"><table class="keep"><thead><tr><th>Indicator</th>' +
        rows.map((c) => '<th>' + f.flag(c.iso2, c.name) + ' ' + f.esc(c.name) + '</th>').join('') + '</tr></thead><tbody>' +
        [
          ['Region', (c) => f.esc(c.regionName)],
          ['Defence budget 2024', (c) => f.usd(c.defenceBudgetUsd)],
          ['Share of GDP', (c) => f.pct(c.gdpSharePct)],
          ['Active personnel', (c) => (c.activePersonnel ? f.num(c.activePersonnel) : '—')],
          ['Programme records', (c) => String(c.programmes.length)],
          ['Manufacturers', (c) => String(c.manufacturers.length)],
          ['Procurement programmes', (c) => String(c.procurements.length)],
          ['Largest contractor', (c) => {
            const list = c.manufacturers.map((s) => I().manufacturer[s]).filter(Boolean).sort((a, b) => (b.revenueUsd || 0) - (a.revenueUsd || 0));
            return list.length ? f.esc(list[0].name) : '—';
          }],
          ['Cooperation frameworks', (c) => c.partnerships.slice(0, 3).map((p) => f.esc(p.name)).join(', ') || '—'],
        ].map((r) => '<tr><td class="muted">' + r[0] + '</td>' + rows.map((c) => '<td>' + r[1](c) + '</td>').join('') + '</tr>').join('') +
        '</tbody></table></div>' : '<div class="empty">Select at least one country to build a comparison.</div>') +
      '</div>';
  }

  /* ------------------------------------------------------------------ search */
  function search(q) {
    q = (q || '').trim();
    if (!q) {
      return '<div class="fade">' + crumb([['Home', '#/'], ['Search']]) +
        secHead('Global search', 'Search the database', 'Countries, equipment programmes, manufacturers, aircraft and naval programmes, defence technology and reference sources.') +
        '<div class="panel pad"><div class="row"><input class="field" id="s-q" placeholder="e.g. frigate, Rafale, Rheinmetall, ballistic missile, Japan…" autofocus>' +
        '<button class="btn primary" id="s-go">Search</button></div>' +
        '<div class="pill-row mt"><span class="label">Try</span>' +
        ['frigate', 'Rafale', 'Rheinmetall', 'ballistic missile', 'Japan', 'submarine', 'air defence', 'SIPRI'].map((s) =>
          '<a class="chip" href="#/search?q=' + encodeURIComponent(s) + '">' + s + '</a>').join('') + '</div></div></div>';
    }
    const term = q.toLowerCase();
    const countries = D().countries.filter((c) => (c.name + ' ' + c.capital + ' ' + c.iso3 + ' ' + c.summary).toLowerCase().includes(term));
    const progs = D().programmes.filter((p) => (p.name + ' ' + p.description + ' ' + p.countryName + ' ' + (p.manufacturer || '')).toLowerCase().includes(term));
    const mfrs = D().manufacturers.filter((m) => (m.name + ' ' + m.summary).toLowerCase().includes(term));
    const srcs = D().sources.filter((s) => (s.title + ' ' + s.publisher).toLowerCase().includes(term));
    const total = countries.length + progs.length + mfrs.length + srcs.length;

    const group = (title, items, render) => items.length
      ? '<div class="panel mb"><div class="pad" style="padding-bottom:0"><div class="label">' + title + ' · ' + items.length + '</div></div>' +
        '<div class="table-wrap"><table><tbody>' + items.map(render).join('') + '</tbody></table></div></div>' : '';

    return '<div class="fade">' + crumb([['Home', '#/'], ['Search']]) +
      secHead('Global search', 'Search the database', total + ' results for “' + f.esc(q) + '”') +
      '<div class="panel pad mb"><div class="row"><input class="field" id="s-q" value="' + f.esc(q) + '">' +
      '<button class="btn primary" id="s-go">Search</button></div></div>' +
      (total === 0 ? '<div class="empty">No results. Try a shorter term, a manufacturer name, or a platform family.</div>' : '') +
      group('Countries', countries, (c) => '<tr><td><a class="t-link" href="#/country/' + c.slug + '">' + f.flag(c.iso2, c.name) + ' ' + f.esc(c.name) + '</a>' +
        '<div class="tiny muted">' + f.esc(c.summary.slice(0, 130)) + '…</div></td></tr>') +
      group('Programmes', progs.slice(0, 12), (p) => '<tr><td><a class="t-link" href="#/programme/' + p.slug + '">' + f.esc(p.name) + '</a>' +
        '<div class="tiny muted">' + f.flag(p.iso2, p.countryName) + ' ' + f.esc(p.countryName) + ' · ' + f.esc(p.category) + '</div></td><td>' + f.status(p.status) + '</td></tr>') +
      group('Manufacturers', mfrs, (m) => '<tr><td><a class="t-link" href="#/manufacturer/' + m.slug + '">' + f.esc(m.name) + '</a>' +
        '<div class="tiny muted">' + f.flag(m.iso2, m.countryName) + ' ' + f.esc(m.countryName) + ' · ' + f.esc(m.industryCategory) + '</div></td></tr>') +
      group('Sources', srcs, (s) => '<tr><td><a class="t-link" href="' + f.esc(s.url) + '" target="_blank" rel="noopener">' + f.esc(s.title) + '</a>' +
        '<div class="tiny muted">' + f.esc(s.publisher) + '</div></td></tr>') +
      '</div>';
  }

  /* ------------------------------------------------------------------ sources */
  function sources() {
    const db = D();
    const groups = {};
    db.sources.forEach((s) => { (groups[s.sourceType] = groups[s.sourceType] || []).push(s); });
    return '<div class="fade">' + crumb([['Home', '#/'], ['Sources']]) +
      secHead('Data quality', 'Sources & methodology', 'How records are sourced, how confidence is assigned, and what the platform deliberately excludes.') +
      '<div class="split mb">' +
      '<div class="panel pad"><div class="eyebrow">Method</div>' +
      '<p class="small" style="color:rgba(200,211,225,.86);margin-top:8px">Every factual record is compiled from open sources: government budget documents, defence white papers, parliamentary reports, official manufacturer publications and annual reports, and the analytical series published by SIPRI, NATO, the World Bank and the IISS.</p>' +
      '<p class="small" style="color:rgba(200,211,225,.86);margin-top:8px">Financial series follow the SIPRI definition of military expenditure where published. Where a figure is not published — the UAE consolidated defence budget, procurement splits for most countries — the record states that it is not publicly disclosed rather than presenting an invented number.</p>' +
      '<p class="small" style="color:rgba(200,211,225,.86);margin-top:8px">Modelled trend estimates fill historical years between published anchors and are labelled ESTIMATE with a methodology note. No record in this database is derived from classified material.</p></div>' +
      '<div class="panel pad"><div class="eyebrow">Confidence taxonomy</div><div class="mt-s">' +
      [['CONFIRMED', 'Primary or official source, current at the verification date.'],
       ['HISTORICAL', 'Accurate at a past date and retained unchanged for the record.'],
       ['ESTIMATE', 'Analytical estimate or modelled interpolation with a stated methodology.'],
       ['ILLUSTRATIVE', 'Demonstration value for interface purposes — never for analysis.']].map((r) =>
        '<div style="padding:7px 0;border-bottom:1px solid var(--line)">' + f.quality(r[0]) +
        '<div class="tiny muted" style="margin-top:4px">' + r[1] + '</div></div>').join('') +
      '</div></div></div>' +
      '<div class="panel pad mb"><div class="eyebrow">Editorial boundaries</div><div class="grid g3 mt-s">' +
      '<p class="tiny muted"><span style="color:var(--silver)">Included:</span> programme names, manufacturers, broad classifications, public contract values, programme status, historical acquisition records, industry structure and defence economics.</p>' +
      '<p class="tiny muted"><span style="color:var(--silver)">Excluded:</span> tactical deployments, basing and force posture, targeting information, vulnerabilities, weapon-use instruction and any non-public technical specification.</p>' +
      '<p class="tiny muted"><span style="color:var(--silver)">Corrections:</span> the full-stack build lets analysts flag a record for review; every change is written to an audit log with the reviewing user and timestamp.</p>' +
      '</div></div>' +
      Object.keys(groups).map((type) => '<div class="panel table-wrap mb"><table><thead><tr><th colspan="4" style="background:none">' +
        f.esc(f.title(type)) + ' · ' + groups[type].length + ' sources</th></tr>' +
        '<tr><th>Source</th><th>Publisher</th><th>Reliability</th><th>Published</th></tr></thead><tbody>' +
        groups[type].map((s) => '<tr><td><a class="t-link" href="' + f.esc(s.url) + '" target="_blank" rel="noopener">' + f.esc(s.title) + '</a>' +
          (s.notes ? '<div class="tiny muted">' + f.esc(s.notes) + '</div>' : '') + '</td>' +
          '<td class="muted tiny">' + f.esc(s.publisher) + '</td>' +
          '<td class="tiny muted">' + f.esc(s.reliability || '—') + '</td>' +
          '<td class="num tiny muted">' + f.esc(s.publishedAt || '—') + '</td></tr>').join('') +
        '</tbody></table></div>').join('') +
      '</div>';
  }

  /* ------------------------------------------------------------------ about */
  function about() {
    return '<div class="fade">' + crumb([['Home', '#/'], ['About']]) +
      secHead('About', 'About this build', 'A static export of the GDI reference database, with no server and no database at runtime.') +
      '<div class="panel pad mb"><p class="small" style="color:rgba(200,211,225,.88)">' +
      'This site is the client-side companion to the full-stack GDI application. Every page here is rendered in the browser from a single ' +
      'JSON export of the reference database (<code>data/gdi-db.json</code>), so it can be hosted on any static host with no server, no database ' +
      'and no build step.</p>' +
      '<p class="small" style="color:rgba(200,211,225,.88);margin-top:8px">The full application adds server-side rendering, PostgreSQL with Prisma, ' +
      'a role-gated admin console with an audit trail, CSV import, verification workflow and REST API. Source code and setup instructions are in the repository.</p>' +
      '<div class="row wrap mt"><a class="btn primary" href="https://github.com/ashish7836/Global-Defence-Intelligence" target="_blank" rel="noopener">Repository ↗</a>' +
      '<a class="btn" href="https://github.com/ashish7836/Global-Defence-Intelligence#readme" target="_blank" rel="noopener">README ↗</a>' +
      '<a class="btn" href="data/gdi-db.json" download>Download data (JSON)</a></div></div>' +
      '<div class="grid g3">' +
      kpi('Countries', String(D().countries.length), 'Profiles with force structure, industry and finance') +
      kpi('Programmes', String(D().programmes.length), 'Equipment and development records') +
      kpi('Manufacturers', String(D().manufacturers.length), 'Company profiles with portfolios') +
      '</div></div>';
  }

  function notFound(what) {
    return '<div class="fade" style="padding:60px 0;text-align:center"><div class="label">Error 404</div>' +
      '<h1 style="font-size:24px;margin-top:8px">' + f.esc(what) + ' not found</h1>' +
      '<p class="small muted" style="margin-top:6px">That record is not in the database.</p>' +
      '<div class="row" style="justify-content:center;margin-top:14px"><a class="btn primary" href="#/">Dashboard</a>' +
      '<a class="btn" href="#/search">Search</a></div></div>';
  }

  GDI.views = { dashboard, countries, country, programmes, programme, manufacturers, manufacturer, economics, mapView, compare, search, sources, about, notFound };
})(window.GDI = window.GDI || {});
