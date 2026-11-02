/**
 * What a city's points say once they are counted, rather than listed.
 *
 * Everything here runs over every point the category query returned, the same
 * population tagStats counts, and is stored beside it in data/poi. Each
 * function returns undefined where the data has nothing true to say, and the
 * page then simply has no such section — which is the point of the whole file.
 * A page whose sections are decided by its own data reads differently from
 * the next city's by construction, where a page that fills the same five
 * slots with different numbers is the template Google stopped indexing. See
 * GOOGLE_CATEGORIES in src/seo/pageMeta.ts.
 *
 * The thresholds the page reads (how many points a sentence needs before it is
 * worth writing) live in src/seo/insights.ts; the ones here only decide what
 * is worth storing.
 */

/** Haversine, in metres. The same as fetch-poi-data.mjs, kept local so this file stands alone */
function distanceMeters(fromLat, fromLon, toLat, toLon) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(toLat - fromLat);
  const dLon = toRad(toLon - fromLon);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(fromLat)) * Math.cos(toRad(toLat)) * Math.sin(dLon / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const pointOf = (element) => {
  const lat = element.lat ?? element.center?.lat;
  const lon = element.lon ?? element.center?.lon;
  return typeof lat === "number" && typeof lon === "number" ? { lat, lon } : null;
};

/* ------------------------------------------------------------------------ *
 * Districts
 * ------------------------------------------------------------------------ */

/**
 * Fewer neighbourhoods than this is not a breakdown. The file already keeps
 * at most forty per city, best known first — see fetch-neighbourhoods.mjs.
 */
const MIN_DISTRICTS = 5;
/**
 * How far from a neighbourhood's middle a point may stand and still be
 * counted in it. Past this it is in a part of the city Wikidata has no
 * neighbourhood for, and is left out of every row rather than pinned on the
 * nearest one
 */
const REACH = 900;
/** A neighbourhood whose middle is this close to a point counts as covered */
export const COVERED_RADIUS = 500;
const TOP_DISTRICTS = 6;
const FARTHEST_DISTRICTS = 3;

/**
 * How the points fall across the city's districts, and which districts are
 * furthest from any of them.
 *
 * A point is counted in the neighbourhood whose middle it is nearest to,
 * within REACH. That is a Voronoi split, not the real boundaries, and the
 * page says so; the boundaries would be most of a country's admin relations
 * for a sentence that comes out the same in all but the edge cases.
 *
 * The distance from each district's middle to its nearest point is what makes
 * "the longest walk" honest: a district's middle is on land and named, where
 * the emptiest cell of a grid is as often a river or the sea.
 */
export function districtBreakdown(elements, places) {
  if (!places || places.length < MIN_DISTRICTS) return undefined;

  const points = elements.map(pointOf).filter(Boolean);
  if (points.length === 0) return undefined;

  const counts = new Map(places.map((p) => [p.id, 0]));
  for (const point of points) {
    let best = null;
    let bestDistance = Infinity;
    for (const place of places) {
      const distance = distanceMeters(point.lat, point.lon, place.lat, place.lon);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = place;
      }
    }
    if (best && bestDistance <= REACH) counts.set(best.id, counts.get(best.id) + 1);
  }

  const nearest = places.map((place) => {
    let distance = Infinity;
    for (const point of points) {
      distance = Math.min(distance, distanceMeters(place.lat, place.lon, point.lat, point.lon));
    }
    return { place: place.id, distance: Math.round(distance) };
  });

  const counted = [...counts.values()].reduce((sum, n) => sum + n, 0);
  const top = [...counts.entries()]
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, TOP_DISTRICTS)
    .map(([place, count]) => ({ place, count }));
  const farthest = nearest
    .filter((row) => row.distance > COVERED_RADIUS)
    .sort((a, b) => b.distance - a.distance)
    .slice(0, FARTHEST_DISTRICTS);

  return {
    districts: places.length,
    counted,
    covered: nearest.filter((row) => row.distance <= COVERED_RADIUS).length,
    top,
    ...(farthest.length > 0 ? { farthest } : {}),
  };
}

/* ------------------------------------------------------------------------ *
 * Opening hours
 * ------------------------------------------------------------------------ */

const DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const DAY_SPEC = "(?:Mo|Tu|We|Th|Fr|Sa|Su|PH)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))?";
const RULE = new RegExp(`^((?:${DAY_SPEC})(?:\\s*,\\s*${DAY_SPEC})*)?\\s*(.*)$`);
const SPAN = /^(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})\+?$/;

function expandDays(spec) {
  if (!spec) return [...DAYS];
  const days = [];
  for (const part of spec.split(",").map((s) => s.trim())) {
    if (part === "PH") continue;
    const [from, to] = part.split("-");
    const start = DAYS.indexOf(from);
    if (!to) {
      days.push(DAYS[start]);
      continue;
    }
    const end = DAYS.indexOf(to);
    for (let i = start; ; i = (i + 1) % 7) {
      days.push(DAYS[i]);
      if (i === end) break;
    }
  }
  return days;
}

/**
 * The subset of the opening_hours grammar most points are written in: day
 * ranges, time spans, `off`, `24/7`. Anything cleverer — sunrise, months,
 * week numbers, comments — returns null and the point is counted as having
 * hours without being read, rather than read wrong.
 *
 * Later rules override earlier ones for the days they name, which is what the
 * specification says and what "Mo-Su 08:00-20:00; Su off" relies on.
 */
export function parseOpeningHours(value) {
  const text = value.trim();
  if (text === "24/7") return { allDay: true, days: [...DAYS], close: null };
  const schedule = new Map();
  for (const raw of text.split(";").map((s) => s.trim()).filter(Boolean)) {
    const match = raw.match(RULE);
    if (!match) return null;
    const days = expandDays(match[1]);
    const rest = match[2].trim();
    if (rest === "off" || rest === "closed") {
      for (const day of days) schedule.delete(day);
      continue;
    }
    if (rest === "24/7" || rest === "") {
      for (const day of days) schedule.set(day, [[0, 1440]]);
      continue;
    }
    const spans = [];
    for (const piece of rest.split(",").map((s) => s.trim())) {
      const span = piece.match(SPAN);
      if (!span) return null;
      const start = Number(span[1]) * 60 + Number(span[2]);
      let end = Number(span[3]) * 60 + Number(span[4]);
      if (end <= start) end += 1440;
      spans.push([start, end]);
    }
    for (const day of days) schedule.set(day, spans);
  }
  if (schedule.size === 0) return null;
  const allDay =
    schedule.size === 7 &&
    [...schedule.values()].every((spans) => spans.some(([s, e]) => s === 0 && e >= 1440));
  const ends = [...schedule.values()].flat().map(([, end]) => end);
  return { allDay, days: [...schedule.keys()], close: allDay ? null : Math.max(...ends) };
}

/**
 * How many points say when they are open, how many never close, and when the
 * rest have shut. Undefined below a handful of tagged points: "2 of 194 have
 * hours" is a sentence about the mappers, not the city.
 */
export function hoursSummary(elements) {
  let tagged = 0;
  let parsed = 0;
  let allDay = 0;
  let sundayOpen = 0;
  const closes = [];
  for (const element of elements) {
    const value = element.tags?.opening_hours;
    if (!value) continue;
    tagged++;
    const hours = parseOpeningHours(value);
    if (!hours) continue;
    parsed++;
    if (hours.allDay) allDay++;
    if (hours.days.includes("Su")) sundayOpen++;
    if (hours.close !== null) closes.push(hours.close);
  }
  if (tagged < 3) return undefined;
  closes.sort((a, b) => a - b);
  return {
    tagged,
    parsed,
    allDay,
    sundayOpen,
    ...(closes.length >= 3 ? { medianClose: closes[Math.floor(closes.length / 2)] } : {}),
  };
}

/* ------------------------------------------------------------------------ *
 * Who runs them, what they cost, and the tags particular to a category
 * ------------------------------------------------------------------------ */

const CURRENCY = {
  "€": "EUR",
  EUR: "EUR",
  euro: "EUR",
  "£": "GBP",
  GBP: "GBP",
  CHF: "CHF",
  Fr: "CHF",
  "$": "USD",
  USD: "USD",
  CAD: "CAD",
  AUD: "AUD",
  CZK: "CZK",
  "Kč": "CZK",
  HUF: "HUF",
  Ft: "HUF",
  PLN: "PLN",
  "zł": "PLN",
  SEK: "SEK",
  NOK: "NOK",
  DKK: "DKK",
  kr: "KR",
  TRY: "TRY",
  JPY: "JPY",
  "¥": "JPY",
};

/** "0.50 EUR", "€1", "1,00 €", "EUR 0.5" -> { amount, currency }, or null */
export function parsePrice(value) {
  const match = value
    .trim()
    .match(/^([^\d\s.,]*)\s*(\d+(?:[.,]\d{1,2})?)\s*([^\d\s.,/]*)(?:\s*\/.*)?$/);
  if (!match) return null;
  const symbol = (match[1] || match[3]).replace(/\.$/, "");
  const currency = CURRENCY[symbol];
  if (!currency || currency === "KR") return null;
  const amount = Number(match[2].replace(",", "."));
  return amount > 0 && amount < 50 ? { amount, currency } : null;
}

const MIN_OPERATOR_POINTS = 3;
const TOP_OPERATORS = 3;

/**
 * The tags beyond fee and wheelchair that change what a visitor does: who
 * runs the things, what the paid ones cost, which have a changing table,
 * which are customers only, which fountains suit a bottle or are turned off
 * in winter, and which are marked as no longer working. Only non-zero counts
 * are stored, so a city whose mappers never use a tag carries no claim about it.
 */
export function tagDetails(elements) {
  const operators = new Map();
  const prices = new Map();
  const counts = {
    changingTable: 0,
    customersOnly: 0,
    bottle: 0,
    seasonal: 0,
    disused: 0,
  };
  for (const element of elements) {
    const tags = element.tags ?? {};
    const operator = (tags.operator ?? tags.brand)?.trim();
    if (operator) {
      // Folded for counting, so "Ajuntament de Barcelona" and its lower-case
      // twin are one operator; the first spelling seen is the one shown
      const key = operator.toLowerCase().replace(/\s+/g, " ");
      const entry = operators.get(key) ?? { name: operator, count: 0 };
      entry.count++;
      operators.set(key, entry);
    }
    const price = tags.charge ? parsePrice(tags.charge) : null;
    if (price) {
      const entry = prices.get(price.currency) ?? [];
      entry.push(price.amount);
      prices.set(price.currency, entry);
    }
    if (tags.changing_table === "yes") counts.changingTable++;
    if (tags.access === "customers") counts.customersOnly++;
    if (tags.bottle === "yes") counts.bottle++;
    if (tags.seasonal && tags.seasonal !== "no") counts.seasonal++;
    if (tags.disused === "yes" || tags["disused:amenity"] || tags.operational_status === "broken")
      counts.disused++;
  }

  const topOperators = [...operators.values()]
    .filter((entry) => entry.count >= MIN_OPERATOR_POINTS)
    .sort((a, b) => b.count - a.count)
    .slice(0, TOP_OPERATORS);
  // One currency, the one most prices are in: a range from 0.50 EUR to 2 CHF
  // is not a range
  const [currency, amounts] = [...prices.entries()].sort((a, b) => b[1].length - a[1].length)[0] ?? [];
  const nonZero = Object.fromEntries(Object.entries(counts).filter(([, n]) => n > 0));
  const details = {
    ...(topOperators.length > 0
      ? { operators: topOperators, operated: [...operators.values()].reduce((s, e) => s + e.count, 0) }
      : {}),
    ...(amounts?.length >= 2
      ? {
          price: {
            currency,
            count: amounts.length,
            min: Math.min(...amounts),
            max: Math.max(...amounts),
          },
        }
      : {}),
    ...nonZero,
  };
  return Object.keys(details).length > 0 ? details : undefined;
}

/* ------------------------------------------------------------------------ *
 * How current the data is
 * ------------------------------------------------------------------------ */

const CHECK_TAGS = ["check_date", "survey:date", "survey_date", "lastcheck", "last_checked"];
/** "Recent" is what a visitor would call recent for a fountain: the last two years */
const RECENT_DAYS = 730;

/**
 * When the points were last edited in OpenStreetMap, and how many carry a date
 * somebody stood in front of them and checked. Needs the query's `out meta`;
 * a response without timestamps (an old mirror, a stripped extract) has
 * nothing to say and returns undefined rather than a page full of "1970".
 */
export function freshness(elements, now = new Date()) {
  const years = [];
  let recent = 0;
  let checked = 0;
  const cutoff = now.getTime() - RECENT_DAYS * 86400000;
  for (const element of elements) {
    const tags = element.tags ?? {};
    const check = CHECK_TAGS.map((key) => tags[key]).find(Boolean);
    const checkTime = check ? Date.parse(check.length === 7 ? `${check}-01` : check) : NaN;
    if (!Number.isNaN(checkTime) && checkTime >= cutoff) checked++;
    if (!element.timestamp) continue;
    const time = Date.parse(element.timestamp);
    if (Number.isNaN(time)) continue;
    years.push(new Date(time).getUTCFullYear());
    if (time >= cutoff || (!Number.isNaN(checkTime) && checkTime >= cutoff)) recent++;
  }
  if (years.length < 5) return undefined;
  years.sort((a, b) => a - b);
  return {
    dated: years.length,
    recent,
    ...(checked > 0 ? { checked } : {}),
    medianYear: years[Math.floor(years.length / 2)],
    oldestYear: years[0],
  };
}
