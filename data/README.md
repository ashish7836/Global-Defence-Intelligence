# Data export

`gdi-db.json` is a single-file export of the GDI reference database, generated from the same seed
dataset that populates PostgreSQL in the full-stack application.

```
{
  "meta":         { counts, generatedAt, provenance note },
  "regions":      [ { code, name, description } ],
  "countries":    [ { slug, iso2, iso3, finance[], branches[], programmes[], manufacturers[],
                      procurements[], partnerships[], events[], sources[], … } ],
  "programmes":   [ { slug, name, country, branch, category, manufacturer, status, … } ],
  "manufacturers":[ { slug, name, country, hqCity, revenueUsd, programmes[], … } ],
  "categories":   [ { slug, name, domain, description } ],
  "procurement":  [ { slug, name, country, agency, value, year, status } ],
  "partnerships": [ { slug, name, type, members[] } ],
  "events":       [ { country?, title, year, category, description } ],
  "sources":      [ { slug, title, publisher, url, sourceType, reliability } ]
}
```

`countries-110m.json` is the Natural Earth 1:110m country geometry (TopoJSON, public domain) used by
the world map.

## Regenerating

```bash
npx esbuild scripts/export-static-data.ts --bundle --platform=node --format=esm --outfile=/tmp/export.mjs
node /tmp/export.mjs
```

## Provenance

2024 military-expenditure figures follow the SIPRI Military Expenditure Database (April 2025 release).
Earlier years in each ten-year series are modelled trend estimates and are labelled as such. Figures that
governments do not publish are recorded as *not publicly disclosed* rather than estimated silently.
