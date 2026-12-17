export const BRANCH_LABELS: Record<string, string> = {
  ARMY: 'Army & Land Systems',
  NAVY: 'Navy & Maritime',
  AIR_FORCE: 'Air Force & Aerospace',
  JOINT: 'Joint Forces',
  SPACE: 'Space',
};

export const DOMAIN_LABELS: Record<string, string> = {
  LAND: 'Land Systems',
  NAVAL: 'Naval & Maritime',
  AIR: 'Air & Aerospace',
  SPACE: 'Space',
  CYBER: 'Cyber & Information',
  JOINT: 'Joint & Strategic',
};

export const STATUS_LABELS: Record<string, string> = {
  IN_SERVICE: 'In service',
  IN_DEVELOPMENT: 'In development',
  UNDER_CONTRACT: 'Under contract',
  PLANNED: 'Planned',
  RETIRED: 'Retired',
  CANCELLED: 'Cancelled',
  UNKNOWN: 'Unknown',
};

export const QUALITY_LABELS: Record<string, string> = {
  CONFIRMED: 'Confirmed',
  HISTORICAL: 'Historical',
  ESTIMATE: 'Estimate',
  ILLUSTRATIVE: 'Illustrative',
};

export const QUALITY_STYLES: Record<string, string> = {
  CONFIRMED: 'border-jade/40 text-jade bg-jade/10',
  HISTORICAL: 'border-cyan/40 text-cyan bg-cyan/10',
  ESTIMATE: 'border-amber/40 text-amber bg-amber/10',
  ILLUSTRATIVE: 'border-rose/40 text-rose bg-rose/10',
};

export const STATUS_STYLES: Record<string, string> = {
  IN_SERVICE: 'border-jade/40 text-jade bg-jade/10',
  IN_DEVELOPMENT: 'border-accent/40 text-accent2 bg-accent/10',
  UNDER_CONTRACT: 'border-cyan/40 text-cyan bg-cyan/10',
  PLANNED: 'border-muted/40 text-muted bg-white/5',
  RETIRED: 'border-line2 text-muted bg-white/5',
  CANCELLED: 'border-rose/40 text-rose bg-rose/10',
  UNKNOWN: 'border-line2 text-muted bg-white/5',
};

export const METRIC_LABELS: Record<string, string> = {
  MILITARY_EXPENDITURE: 'Military expenditure',
  PCT_GDP: 'Share of GDP',
  PCT_GOVERNMENT_SPENDING: 'Share of government spending',
  PROCUREMENT_SPEND: 'Procurement spending',
  RND_SPEND: 'R&D expenditure',
  AEROSPACE_INDUSTRY_VALUE: 'Aerospace industry value',
  NAVAL_SHIPBUILDING_VALUE: 'Naval shipbuilding value',
};

export const REGION_ORDER = [
  'NORTH_AMERICA',
  'SOUTH_AMERICA',
  'WESTERN_EUROPE',
  'NORTHERN_EUROPE',
  'CENTRAL_EUROPE',
  'EASTERN_EUROPE',
  'EAST_ASIA',
  'SOUTH_ASIA',
  'MIDDLE_EAST',
  'NORTH_AFRICA',
];
