// Defence-economics seed series.
// 2024 values are SIPRI Military Expenditure Database figures where published (fact sheet, April 2025).
// Earlier years are modelled trend estimates derived from the published 2024 level and each country's
// real-terms growth trajectory; they are labelled ESTIMATE and are intended to be replaced by a direct
// SIPRI database import. Derived splits (R&D, procurement, industry value) are ILLUSTRATIVE.

export type Econ = { slug: string; v2024: number; cagr: number; confirmed2024: boolean };

export const econBase: Econ[] = [
  { slug: 'usa', v2024: 997, cagr: 0.032, confirmed2024: true },
  { slug: 'china', v2024: 314, cagr: 0.062, confirmed2024: true },
  { slug: 'russia', v2024: 149, cagr: 0.083, confirmed2024: true },
  { slug: 'germany', v2024: 88.5, cagr: 0.052, confirmed2024: true },
  { slug: 'india', v2024: 86.1, cagr: 0.041, confirmed2024: true },
  { slug: 'united-kingdom', v2024: 81.8, cagr: 0.023, confirmed2024: true },
  { slug: 'saudi-arabia', v2024: 80.3, cagr: -0.024, confirmed2024: true },
  { slug: 'france', v2024: 64.7, cagr: 0.021, confirmed2024: true },
  { slug: 'japan', v2024: 55.3, cagr: 0.035, confirmed2024: true },
  { slug: 'south-korea', v2024: 47.6, cagr: 0.028, confirmed2024: true },
  { slug: 'poland', v2024: 38.0, cagr: 0.098, confirmed2024: false },
  { slug: 'canada', v2024: 29.3, cagr: 0.036, confirmed2024: false },
  { slug: 'uae', v2024: 23.9, cagr: 0.014, confirmed2024: false },
  { slug: 'brazil', v2024: 20.9, cagr: 0.012, confirmed2024: false },
  { slug: 'norway', v2024: 9.4, cagr: 0.045, confirmed2024: false },
  { slug: 'sweden', v2024: 8.8, cagr: 0.058, confirmed2024: false },
  { slug: 'finland', v2024: 6.9, cagr: 0.061, confirmed2024: false },
  { slug: 'egypt', v2024: 3.0, cagr: 0.021, confirmed2024: false },
  { slug: 'iceland', v2024: 0.06, cagr: 0.031, confirmed2024: false },
];

export const YEARS = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024];

export function seriesFor(e: Econ) {
  return YEARS.map((year) => {
    const raw = e.v2024 / Math.pow(1 + e.cagr, 2024 - year);
    const value = raw >= 10 ? Math.round(raw * 10) / 10 : Math.round(raw * 1000) / 1000;
    return { year, value };
  });
}
