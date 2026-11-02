import type { Locale } from "../copy";

/**
 * What a city's points say once they are counted rather than listed: how they
 * fall across its districts, when they are open, who runs them, what they
 * cost and how recently anybody touched them in OpenStreetMap.
 *
 * Why it exists. On 1 September 2026 Google stopped indexing the city pages,
 * and by November 500 of them sat in "Crawled — currently not indexed". Each
 * was a sentence of counts and a list: the same page in every city with the
 * numbers swapped. What a template cannot do is have a section only because
 * this city's data supports it, and that is all this is. Every block below is
 * computed in scripts/poi-insights.mjs over every mapped point, stored in
 * data/poi beside the counts, and left off the page where it would say nothing
 * — so Porto's fountains get a district table and a list of who runs them,
 * and a city whose mappers never tag opening hours gets no hours paragraph at
 * all rather than one about zero.
 */

/** A neighbourhood as data/neighbourhoods.json stores it, from scripts/fetch-neighbourhoods.mjs */
export type District = {
  /** Wikidata id, which is what the stored rows point at */
  id: string;
  lat: number;
  lon: number;
  /** Wikipedia languages with an article on it, which ranks the forty a city keeps */
  sitelinks: number;
  names: Partial<Record<Locale, string>> & { default: string };
};

export function districtName(district: District, locale: Locale): string {
  return district.names[locale] ?? district.names.default;
}

/** How a category's points fall across a city's districts, as data/poi stores it */
export type DistrictBreakdown = {
  /** Neighbourhoods the city has in the file */
  districts: number;
  /** Points close enough to a district's middle to be counted in one */
  counted: number;
  /** Districts with a point within COVERED_RADIUS of their middle */
  covered: number;
  /** The districts holding the most points, most first */
  top: { place: string; count: number }[];
  /** The districts whose middle is furthest from any point, furthest first */
  farthest?: { place: string; distance: number }[];
};

/** The same with each district named in the page's language, as a page carries it */
export type DistrictEntry = Omit<DistrictBreakdown, "top" | "farthest"> & {
  top: { name: string; count: number }[];
  farthest?: { name: string; distance: number }[];
};

export type HoursSummary = {
  /** Points with an opening_hours tag at all */
  tagged: number;
  /** Of those, the ones simple enough to read */
  parsed: number;
  allDay: number;
  sundayOpen: number;
  /** Minutes after midnight by which half the read, not-24/7 points have shut */
  medianClose?: number;
};

export type TagDetails = {
  operators?: { name: string; count: number }[];
  /** Points carrying any operator, so the top three can be put in proportion */
  operated?: number;
  price?: { currency: string; count: number; min: number; max: number };
  changingTable?: number;
  customersOnly?: number;
  bottle?: number;
  seasonal?: number;
  disused?: number;
};

export type Freshness = {
  /** Points with an edit timestamp, which is all of them on a healthy mirror */
  dated: number;
  /** Edited, or checked on the ground, in the last two years */
  recent: number;
  /** Carrying a check_date or survey date in the last two years */
  checked?: number;
  medianYear: number;
  oldestYear: number;
};

/** Mirrors COVERED_RADIUS in scripts/poi-insights.mjs */
export const COVERED_RADIUS = 500;

/** Mirrors RECENT_DAYS in scripts/poi-insights.mjs: what Freshness.recent counts back from */
export const RECENT_DAYS = 730;

/**
 * The floors under each section. A district table needs enough points counted
 * in neighbourhoods to be more than ones and twos, an hours section enough
 * tagged points to be about the city rather than about one diligent mapper.
 */
export const MIN_POINTS_FOR_DISTRICTS = 15;
export const MIN_TAGGED_FOR_HOURS = 5;
export const MIN_DATED_FOR_FRESHNESS = 10;

/** "21:30" from minutes after midnight, wrapping past midnight */
export function clockTime(minutes: number): string {
  const wrapped = ((minutes % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** A distance as a walker reads it: metres under a kilometre, tenths of one above */
export function walkDistance(meters: number, locale: Locale): string {
  if (meters < 1000) return `${Math.max(10, Math.round(meters / 10) * 10)} m`;
  return `${(Math.round(meters / 100) / 10).toLocaleString(locale)} km`;
}

/** "€0.50", "CHF 2", in the reader's number format */
export function formatPrice(amount: number, currency: string, locale: Locale): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/** A whole-number share, never "0%" for something that exists or "100%" for something that does not */
export function percent(part: number, whole: number): number {
  if (whole <= 0) return 0;
  const value = Math.round((100 * part) / whole);
  if (part > 0 && value === 0) return 1;
  if (part < whole && value === 100) return 99;
  return value;
}
