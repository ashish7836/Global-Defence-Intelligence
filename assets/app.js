/* GDI static dashboard — boot, router and interaction. */
(function (GDI) {
  'use strict';

  const f = () => GDI.f;
  const main = () => document.getElementById('app');
  const S = () => GDI.state;

  const NAV = [
    ['#/', 'Dashboard', 'dashboard'],
    ['#/countries', 'Countries', 'countries'],
    ['#/branch/army', 'Branches', 'branch'],
    ['#/programmes', 'Programmes', 'programmes'],
    ['#/manufacturers', 'Industry', 'manufacturers'],
    ['#/economics', 'Economics', 'economics'],
    ['#/map', 'Map', 'map'],
    ['#/compare', 'Compare', 'compare'],
    ['#/sources', 'Sources', 'sources'],
  ];

  const ISO_NUM = {
    '356': 'IND', '840': 'USA', '156': 'CHN', '643': 'RUS', '392': 'JPN', '410': 'KOR', '250': 'FRA',
    '276': 'DEU', '616': 'POL', '246': 'FIN', '352': 'ISL', '578': 'NOR', '752': 'SWE', '076': 'BRA',
    '124': 'CAN', '826': 'GBR', '682': 'SAU', '784': 'ARE', '818': 'EGY',
  };
  GDI.isoNum = ISO_NUM;

  /* ------------------------------------------------------------------ header / footer */
  function header() {
    const active = GDI._section || 'dashboard';
    return '<header class="topbar"><div class="inner">' +
      '<a class="brand" href="#/"><span class="mark">' +
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6ea8fe" stroke-width="1.6"><path d="M12 3l7 2.6v6.1c0 4.4-3 7.6-7 8.8-4-1.2-7-4.4-7-8.8V5.6z"/><path d="M9.2 12.2l2 2 3.6-3.9"/></svg>' +
      '</span><span><b>GDI</b><span>Global Defence Intelligence</span></span></a>' +
      '<nav class="main" id="nav">' + NAV.map((n) =>
        '<a href="' + n[0] + '" class="' + (n[2] === active ? 'active' : '') + '">' + n[1] + '</a>').join('') + '</nav>' +
      '<div class="tools">' +
      '<div class="searchbox"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
      '<input id="global-q" placeholder="Search countries, programmes…" aria-label="Search the database"></div>' +
      '<button class="burger" id="burger" aria-label="Menu"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>' +
      '</div></div></header>';
  }

  function footer() {
    return '<footer class="site"><div class="inner">' +
      '<span>GDI · public-source research platform · static build</span>' +
      '<span class="row" style="gap:12px"><a href="#/sources">Methodology</a><a href="#/about">About</a>' +
      '<a href="https://github.com/ashish7836/Global-Defence-Intelligence" target="_blank" rel="noopener">GitHub</a>' +
      '<span>Non-operational · analyst use</span></span></div></footer>';
  }

  /* ------------------------------------------------------------------ branch view */
  function branchView(kind) {
    const meta = {
      army: { title: 'Army & land systems', branches: ['ARMY'], domains: ['LAND'],
        intro: 'Land-systems research covering main battle tanks, infantry fighting vehicles, artillery and rocket systems, ground-based air defence and armoured utility platforms.',
        note: 'Analysis is limited to publicly documented programme and industry information. No deployment, tactical or vulnerability data is included.' },
      navy: { title: 'Navy & maritime industry', branches: ['NAVY'], domains: ['NAVAL'],
        intro: 'Naval construction research across aircraft carriers, destroyers, frigates, corvettes, amphibious ships, submarines and mine countermeasures, with the shipbuilding companies behind them.',
        note: 'Shipbuilding capacity, programme status and contract history only — no operational characteristics or deployment information.' },
      air: { title: 'Air force & aerospace', branches: ['AIR_FORCE'], domains: ['AIR'],
        intro: 'Aerospace research covering fighter, transport, tanker, trainer and rotary-wing programmes, airborne early warning, unmanned systems and the manufacturers behind them.',
        note: 'Performance and capability descriptions are limited to what manufacturers and governments publish.' },
      technology: { title: 'Defence technology', branches: ['JOINT', 'SPACE'], domains: ['SPACE', 'CYBER', 'JOINT'],
        intro: 'Research records on radar and sensor systems, communications, satellite systems, cyber, artificial intelligence and autonomy, electronic warfare and unmanned systems.',
        note: 'Technology records describe publicly announced programmes and industrial capability, not implementation detail or vulnerabilities.' },
    }[kind];
    if (!meta) return GDI.views.notFound('Branch');

    const progs = GDI.db.programmes.filter((p) => meta.branches.indexOf(p.branch) >= 0 || meta.domains.indexOf(p.domain) >= 0);
    const byCat = {};
    progs.forEach((p) => { (byCat[p.category] = byCat[p.category] || []).push(p); });
    const byCountry = {};
    progs.forEach((p) => { byCountry[p.countryName] = (byCountry[p.countryName] || 0) + 1; });
    const dist = Object.keys(byCountry).map((k) => ({ label: k.length > 16 ? k.slice(0, 15) + '…' : k, value: byCountry[k] }))
      .sort((a, b) => b.value - a.value).slice(0, 10);

    return '<div class="fade">' + '<div class="breadcrumb"><a href="#/">Home</a><span class="sep">›</span><span>Branches</span><span class="sep">›</span><span>' +
      f().esc(meta.title) + '</span></div>' +
      '<div class="row wrap mb" style="gap:6px">' +
      ['army', 'navy', 'air', 'technology'].map((k) => '<a class="btn sm' + (k === kind ? ' on' : '') + '" href="#/branch/' + k + '">' +
        f().esc({ army: 'Army', navy: 'Navy', air: 'Air', technology: 'Technology' }[k]) + '</a>').join('') + '</div>' +
      '<div class="panel pad mb"><div class="eyebrow">Branch research</div><h1 style="font-size:26px;margin-top:6px">' + f().esc(meta.title) + '</h1>' +
      '<p class="small" style="color:rgba(200,211,225,.86);margin-top:8px;max-width:860px">' + f().esc(meta.intro) + '</p>' +
      '<div class="note mt-s">' + f().esc(meta.note) + '</div></div>' +
      '<div class="split mb">' +
      '<div class="panel pad"><div class="eyebrow">Coverage</div><h2 style="font-size:16px;margin-top:4px">' + progs.length + ' research records</h2>' +
      '<div class="row wrap mt-s" style="gap:6px">' + Object.keys(byCat).map((c) =>
        '<a class="chip" href="#/programmes">' + f().esc(c) + ' · ' + byCat[c].length + '</a>').join('') + '</div>' +
      '<div class="grid mt" style="grid-template-columns:repeat(auto-fit,minmax(110px,1fr))">' +
      [['Records', progs.length], ['Countries', Object.keys(byCountry).length],
       ['In service', progs.filter((p) => p.status === 'IN_SERVICE').length],
       ['In development', progs.filter((p) => p.status === 'IN_DEVELOPMENT' || p.status === 'UNDER_CONTRACT').length]]
        .map((s) => '<div><div class="label">' + s[0] + '</div><div class="value" style="font-size:16px;margin-top:3px">' + s[1] + '</div></div>').join('') +
      '</div></div>' +
      '<div class="panel pad"><div class="eyebrow">Distribution</div><h2 style="font-size:16px;margin-top:4px">Records by country</h2>' +
      GDI.charts.bars(dist, { padL: 120 }) + '</div></div>' +
      Object.keys(byCat).map((cat) => '<div class="panel table-wrap mb"><table><thead><tr><th colspan="4" style="background:none">' +
        f().esc(cat) + ' · ' + byCat[cat].length + ' records</th></tr>' +
        '<tr><th>Programme</th><th>Country</th><th>Manufacturer</th><th>Status</th></tr></thead><tbody>' +
        byCat[cat].map((p) => '<tr><td><a class="t-link" href="#/programme/' + p.slug + '">' + f().esc(p.name) + '</a>' +
          '<div class="tiny muted">' + f().esc(p.description.slice(0, 90)) + '…</div></td>' +
          '<td>' + f().flag(p.iso2, p.countryName) + ' ' + f().esc(p.countryName) + '</td>' +
          '<td class="muted">' + f().esc(p.manufacturer || '—') + '</td>' +
          '<td>' + f().status(p.status) + '</td></tr>').join('') + '</tbody></table></div>').join('') +
      '</div>';
  }

  /* ------------------------------------------------------------------ router */
  function parseHash() {
    const raw = location.hash.replace(/^#/, '') || '/';
    const [path, query] = raw.split('?');
    const parts = path.split('/').filter(Boolean);
    const params = {};
    (query || '').split('&').filter(Boolean).forEach((kv) => {
      const [k, v] = kv.split('=');
      params[decodeURIComponent(k)] = decodeURIComponent(v || '');
    });
    return { parts, params };
  }

  const TITLES = {
    dashboard: 'Global Defence Intelligence',
    countries: 'Country database',
    country: 'Country profile',
    programmes: 'Equipment & programme catalogue',
    programme: 'Programme record',
    manufacturers: 'Defence manufacturers',
    manufacturer: 'Manufacturer profile',
    economics: 'Defence economics',
    map: 'Interactive world map',
    compare: 'Country comparison',
    search: 'Search',
    sources: 'Sources & methodology',
    about: 'About',
    branch: 'Branch research',
  };

  async function render() {
    const { parts, params } = parseHash();
    const v = GDI.views;
    let html = '';
    let section = 'dashboard';
    let title = TITLES.dashboard;

    const route = parts[0] || '';
    try {
      if (route === '' || route === 'dashboard') { html = await v.dashboard(); section = 'dashboard'; title = TITLES.dashboard; }
      else if (route === 'countries') { html = v.countries(); section = 'countries'; title = TITLES.countries; }
      else if (route === 'country') { html = v.country(parts[1]); section = 'countries'; title = (GDI.idx.country[parts[1]] || {}).name || TITLES.country; }
      else if (route === 'branch') { html = branchView(parts[1]); section = 'branch'; title = TITLES.branch; }
      else if (route === 'programmes') { html = v.programmes(); section = 'programmes'; title = TITLES.programmes; }
      else if (route === 'programme') { html = v.programme(parts[1]); section = 'programmes'; title = (GDI.idx.programme[parts[1]] || {}).name || TITLES.programme; }
      else if (route === 'manufacturers') { html = v.manufacturers(); section = 'manufacturers'; title = TITLES.manufacturers; }
      else if (route === 'manufacturer') { html = v.manufacturer(parts[1]); section = 'manufacturers'; title = (GDI.idx.manufacturer[parts[1]] || {}).name || TITLES.manufacturer; }
      else if (route === 'economics') { html = v.economics(); section = 'economics'; title = TITLES.economics; }
      else if (route === 'map') { html = await v.mapView(); section = 'map'; title = TITLES.map; }
      else if (route === 'compare') { html = v.compare(); section = 'compare'; title = TITLES.compare; }
      else if (route === 'search') { html = v.search(params.q || ''); section = 'search'; title = TITLES.search; }
      else if (route === 'sources') { html = v.sources(); section = 'sources'; title = TITLES.sources; }
      else if (route === 'about') { html = v.about(); section = 'about'; title = TITLES.about; }
      else { html = v.notFound('Page'); }
    } catch (err) {
      console.error(err);
      html = '<div class="empty">This view could not be rendered. ' + f().esc(err.message) + '</div>';
    }

    GDI._section = section;
    main().innerHTML = html;
    document.title = title + ' · Global Defence Intelligence';
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });

    const headerEl = document.querySelector('.topbar');
    if (headerEl) headerEl.outerHTML = header();

    // restore focus for live-filtered inputs
    if (GDI._focus) {
      const el = document.getElementById(GDI._focus);
      if (el) { el.focus(); if (el.setSelectionRange && el.value) { const n = el.value.length; el.setSelectionRange(n, n); } }
      GDI._focus = null;
    }
  }

  /* ------------------------------------------------------------------ interactions */
  function wire() {
    document.addEventListener('click', function (e) {
      const t = e.target;

      const burger = t.closest('#burger');
      if (burger) { document.getElementById('nav').classList.toggle('open'); return; }

      const countryEl = t.closest('[data-country]');
      if (countryEl) {
        const slug = countryEl.getAttribute('data-country');
        if (GDI.state.mapRegion || document.getElementById('map-host')) {
          // marker click on a map: select it (draw arcs) rather than navigating
          if (countryEl.tagName === 'g' || countryEl.classList.contains('geo')) {
            e.preventDefault();
            GDI.state.mapSelected = GDI.state.mapSelected === slug ? null : slug;
            render();
            return;
          }
        }
        location.hash = '#/country/' + slug;
        return;
      }

      const region = t.closest('[data-region]');
      if (region) { GDI.state.mapRegion = region.getAttribute('data-region'); render(); return; }

      if (t.closest('#map-industry')) { GDI.state.mapIndustry = !GDI.state.mapIndustry; render(); return; }
      if (t.closest('#map-clear')) { GDI.state.mapSelected = null; render(); return; }

      const cmp = t.closest('[data-compare]');
      if (cmp) {
        const slug = cmp.getAttribute('data-compare');
        const arr = GDI.state.compare;
        const i = arr.indexOf(slug);
        if (i >= 0) arr.splice(i, 1);
        else if (arr.length < 4) arr.push(slug);
        render();
        return;
      }

      const page = t.closest('[data-page]');
      if (page) { GDI.state.progPage = Number(page.getAttribute('data-page')); render(); return; }

      if (t.closest('#p-reset')) {
        Object.assign(GDI.state, { progQuery: '', progCountry: '', progBranch: '', progCategory: '', progStatus: '', progPage: 1 });
        render();
        return;
      }

      if (t.closest('#s-go')) {
        const input = document.getElementById('s-q');
        location.hash = '#/search?q=' + encodeURIComponent((input && input.value) || '');
        return;
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target && e.target.id === 's-q') {
        location.hash = '#/search?q=' + encodeURIComponent(e.target.value || '');
      }
      if (e.key === 'Enter' && e.target && e.target.id === 'global-q') {
        location.hash = '#/search?q=' + encodeURIComponent(e.target.value || '');
      }
    });

    document.addEventListener('input', function (e) {
      const id = e.target.id;
      const val = e.target.value;
      const map = {
        'c-q': ['countryQuery', 'c-q'], 'p-q': ['progQuery', 'p-q'], 'm-q': ['mfrQuery', 'm-q'],
      };
      if (map[id]) {
        GDI.state[map[id][0]] = val;
        if (id === 'p-q') GDI.state.progPage = 1;
        GDI._focus = id;
        clearTimeout(GDI._debounce);
        GDI._debounce = setTimeout(render, 220);
      }
    });

    document.addEventListener('change', function (e) {
      const id = e.target.id;
      if (id === 'c-region') { GDI.state.countryRegion = e.target.value; render(); }
      else if (id === 'c-sort') { GDI.state.countrySort = e.target.value; render(); }
      else if (id === 'p-country') { GDI.state.progCountry = e.target.value; GDI.state.progPage = 1; render(); }
      else if (id === 'p-branch') { GDI.state.progBranch = e.target.value; GDI.state.progPage = 1; render(); }
      else if (id === 'p-category') { GDI.state.progCategory = e.target.value; GDI.state.progPage = 1; render(); }
      else if (id === 'p-status') { GDI.state.progStatus = e.target.value; GDI.state.progPage = 1; render(); }
      else if (id === 'm-country') { GDI.state.mfrCountry = e.target.value; render(); }
    });

    window.addEventListener('hashchange', render);
  }

  /* ------------------------------------------------------------------ boot */
  async function boot() {
    document.body.insertAdjacentHTML('afterbegin', header());
    document.body.insertAdjacentHTML('beforeend', footer());
    main().innerHTML = '<div class="loading"><div class="spinner"></div>Loading reference database…</div>';

    try {
      const res = await fetch('data/gdi-db.json');
      if (!res.ok) throw new Error('HTTP ' + res.status);
      GDI.db = await res.json();
      GDI.idx = GDI.buildIndex(GDI.db);
      wire();
      await render();
    } catch (err) {
      main().innerHTML = '<div class="empty">The reference database could not be loaded.<br><span class="tiny">' +
        (err && err.message ? err.message : 'unknown error') + '</span></div>';
      console.error(err);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window.GDI = window.GDI || {});
