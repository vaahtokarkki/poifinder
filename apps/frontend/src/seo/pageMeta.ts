import { findCity, nearbyCities } from "./cities";
import type { City } from "./cities";
import {
  CATEGORY_SEO,
  categoryHeading,
  categoryNoun,
  categoryPlural,
  categorySearchHeading,
  categorySingular,
  findCategorySeo,
  localize,
  vocabFor,
} from "./categories";
import type { CityNames, CategorySeo, Vocab } from "./categories";
import type { CategoryPageData, CountryPageData, PoiEntry } from "./pageData";
import type { LandmarkEntry } from "./landmarks";
import { formatCount } from "./format";
import { DEFAULT_LOCALE, LOCALES, getLocale, interpolate, resolve, selectPlural, ui } from "../copy";
import type { Locale } from "../copy";
import { CITIES_SLUG, COUNTRIES_SLUG } from "../utils";
import { countryIn, countryName, countrySlug } from "./countries";

export const SITE_URL = "https://wayside.cc";
export const SITE_NAME = "Wayside";

/**
 * The social card, shared by every page.
 *
 * One image for the whole site rather than one per route. A card is read at a
 * glance in a feed, where what it has to answer is "what is this thing", and
 * the answer is the same on all 1,705 pages: a map, dense with the small
 * points nothing else plots. A per-route card would be a different crop of the
 * same screenshot, which is a build step and a megabyte apiece to say the same
 * sentence.
 *
 * JPEG rather than PNG. It is a photographic raster — a map screenshot with
 * thousands of distinct colours — so the palette PNG is good at does not
 * exist here: the same crop is 1.25 MB as a PNG and 180 kB at quality 86,
 * with nothing visible between them at the size a card is ever rendered.
 *
 * 1200x630 is the size Twitter's summary_large_image and Facebook both want,
 * and the source screenshot was 2049x1084 — near enough the same 1.9 ratio
 * that fitting it cost five pixels of height off the middle.
 */
export const OG_IMAGE = {
  url: `${SITE_URL}/og.jpg`,
  type: "image/jpeg",
  width: 1200,
  height: 630,
  alt: `A ${SITE_NAME} map of central Berlin with every playground and public toilet marked`,
} as const;

/**
 * What a route needs before it is worth putting in the index.
 *
 * Two thresholds rather than one, because they measure different things. The
 * count is how much the map has to show; the named points are the only part of
 * the page that is not a template. Everything else — the intro, all seven FAQ
 * answers, the link groups — is generated from the city name and a number, so a
 * route with a large count and no named points renders three hundred words that
 * differ from another city's only in the proper nouns. One of those is a page.
 * Three thousand is a thin-content pattern, and the risk is not that they fail
 * to rank but that they set how the whole directory is classified.
 *
 * Helsinki post boxes is the case that prompted this: 224 mapped points, none
 * of them named, published on the strength of the count alone.
 *
 * "Named" is a shorthand the second threshold has outgrown. What it counts is
 * rows the list can tell apart, which since the enclosing place lookup means
 * points with a name of their own plus points a named building or park can
 * place — "Public toilet in Tennispalatsi" is as much this page's own content
 * as a name in OpenStreetMap would have been, and rather more use. The measure
 * is unchanged: how much of the page is not a template. See PoiEntry in
 * pageData.ts, and `enclosedBy` in categories.ts.
 *
 * Post boxes still fail it, and should: 12 of Helsinki's 224 stand inside
 * anything at all.
 *
 * A route that clears neither is still written as a real page — see the
 * prerender — it is simply marked noindex and kept out of the sitemap and the
 * internal links.
 */
export const MIN_POIS_FOR_PAGE = 8;

/** Distinguishable rows a route needs before the list is substantive enough to index */
export const MIN_NAMED_POIS_FOR_PAGE = 5;

/**
 * Categories written as real pages but deliberately kept out of the index.
 *
 * Not a quality judgement about the data — these pages are as accurate as any
 * other. It is a judgement about who answers the query. Search Console, over
 * the first week the prerendered pages were live (14–20 August 2026):
 *
 *   parking      148 pages    103 impressions   0 clicks
 *   libraries    147 pages    137 impressions   0 clicks
 *   playgrounds  141 pages     29 impressions   0 clicks
 *   ice-cream    139 pages    178 impressions   0 clicks
 *   viewpoints   108 pages     49 impressions   0 clicks
 *
 * 683 pages, 40% of everything indexable, 496 impressions and no clicks at all
 * between them. Every one of these is a category Google Maps and the chains
 * themselves already answer well, and a directory page is not going to take
 * that query off them. Meanwhile 280 URLs sat in "Crawled — currently not
 * indexed", which is the crawler saying it has read more of this site than it
 * wants to keep.
 *
 * So the point is not to punish the pages, it is to spend the crawl somewhere
 * it converts: drinking water at 2.7% CTR, recycling at 1.4%, shelters at
 * 5.9%, against gas stations at 0.01% on 9,556 impressions. The categories
 * that earn clicks are the ones nothing else bothers to map.
 *
 * This is an experiment with a date on it. Paused categories keep their URLs
 * and their content — a visitor who lands on one gets the whole page, and the
 * app still renders the sheet — they are simply noindex, absent from every
 * sitemap, and unlinked from the hubs and the neighbour blocks, which falls
 * out of routing them through isIndexable below. Emptying this set puts all
 * 683 back, and the only cost of having been wrong is the time they spend
 * being recrawled.
 *
 * Started 2026-08-22. Read the numbers again in October: what to look for is
 * whether the categories left in the index get crawled and indexed faster than
 * they were, not whether total impressions went up — they will fall, because
 * the paused categories were carrying impressions that never became visits.
 *
 * The second wave below landed a week into that, before the first had been
 * read, so October cannot separate them. That is a deliberate trade: both
 * waves push the same direction, the crawl budget they free is worth more
 * spent now than the clean attribution is worth in six weeks, and either is
 * undone by deleting a line. What October can still answer is the question
 * that matters — whether the categories left behind index faster.
 *
 * Second wave, 2026-08-29, on nine days of data from the 923 pages that were
 * indexed on the 18th: 49,003 impressions, 64 clicks, 0.13% CTR.
 *
 * gas-stations was the bet named above, and the fuller numbers settle it. 92
 * pages, 30,152 impressions — 61% of everything the site was shown for — and
 * six clicks, at an average position of 7.8. That is not a page that failed to
 * rank, it is a page that ranked and was never the answer: "gas station near
 * me" alone is 22,509 impressions at position 7.4 for three clicks, because
 * position 7 on a near-me query is below the map pack, below the ads and below
 * the fold. No amount of position fixes it. The same shape, weaker, is why
 * dog-parks and atms stay on the watch list rather than in this set — 0.09%
 * and 0.18%, but 4 and 5 clicks are not nothing on 42 and 52 pages.
 *
 * The other three are the opposite failure. charging-stations averages
 * position 65 over 78 pages, luggage-storage 62 over 12 — "luggage storage
 * barcelona" is position 81 — and picnic-spots draws 41 impressions a page for
 * zero clicks across 28 of them. They do not rank at all, and the queries they
 * are aimed at belong to booking sites and charger networks.
 *
 * What is left is the categories nothing else maps, and they are the ones that
 * convert: drinking water 2.08% CTR, recycling 1.22%, post boxes 1.04%,
 * toilets 0.43%, shelters 7.14% on a small base. Measured per page, which is
 * the only way to compare a category of 92 against one of 9, drinking water
 * earns six times what gas stations do while ranking ten positions worse.
 *
 * The dividing line is not how well a category is mapped, it is whether the
 * thing has a Google Maps profile. A petrol station, a dog park, an ATM and an
 * ice cream shop are destinations Google already answers with a map pack. A
 * drinking fountain, a recycling container, a bus shelter and a post box are
 * street furniture nobody has bothered to list, which is exactly where a page
 * built from OpenStreetMap is the best answer on the results page.
 *
 * This wave removes 318 of the 1,216 indexable routes, gas-stations 148 of
 * them. Expect total impressions to fall by roughly two thirds and clicks by
 * under a tenth.
 */
export const PAUSED_CATEGORIES: ReadonlySet<string> = new Set([
  "parking",
  "libraries",
  /*
   * playgrounds came back out on 2026-09-26, for every engine but Google.
   * The pause was about Google's crawl, and GOOGLE_CATEGORIES below now does
   * that job on its own: a category missing from it is `googlebot` noindex and
   * absent from sitemap.xml whatever this set says. Kept here, playgrounds
   * were `robots` noindex as well, which hid them from Bing and from Applebot
   * — and the iPhone visitors Applebot sends are the parents these pages are
   * for. Parent blogs are also where the outreach links are coming from, and
   * a link to a page no engine may index is worth less than it should be
   */
  "ice-cream",
  "viewpoints",
  // Second wave, 2026-08-29 — see above
  "gas-stations",
  "charging-stations",
  "luggage-storage",
  "picnic-spots",
]);

/**
 * Whether a route has enough behind it to be worth indexing.
 *
 * `namedCount` is the number of rows the list can show, which since the
 * enclosing place lookup means named points plus points a building or a park
 * can place — one row per distinct identity either way, so it still measures
 * what it always did: how much of this page is not a template.
 */
export function isIndexable(
  categorySlug: string,
  count: number,
  namedCount: number
): boolean {
  if (PAUSED_CATEGORIES.has(categorySlug)) return false;
  return count >= MIN_POIS_FOR_PAGE && namedCount >= MIN_NAMED_POIS_FOR_PAGE;
}

/** How many named points the list renders. Enough to be substantive, not a dump */
export const MAX_LISTED_POIS = 25;

/**
 * The pages Google is asked to index, which is now a much shorter list than
 * the pages that exist.
 *
 * On 1 September 2026 Google stopped showing the site: impressions went from
 * about 850 a day to single digits overnight, with no manual action and
 * nothing broken — the pages still returned 200, prerendered, self-canonical.
 * A domain a few weeks old had had a thousand city-by-category pages indexed
 * in three days, during Google's August spam update, and two city pages in
 * the same category shared up to 71% of their wording. That is the footprint
 * its scaled-content systems look for, and the answer is to stop showing it a
 * template.
 *
 * So Google gets the categories that earned the clicks — five of them made 60
 * of the 85 before the drop — and, since November, only the pages picked in
 * GOOGLE_PAGES below. Everything else
 * stays a real page for the people and the other engines that use it, behind
 * `googlebot` noindex rather than `robots` noindex: Applebot reads the site
 * hundreds of times a day and the iPhone visitors it sends land on exactly
 * the pages this would otherwise hide from them.
 */
export const GOOGLE_CATEGORIES: ReadonlySet<string> = new Set([
  "drinking-water",
  "toilets",
  "recycling",
  "outdoor-gyms",
  "atms",
]);

/**
 * The pages Google is asked to index: a short list, picked rather than
 * computed.
 *
 * GOOGLE_CATEGORIES with a full list left 401 category pages and 140 hubs in
 * the sitemap, and by November 2026 500 URLs sat in "Crawled — currently not
 * indexed" while Search Console showed 85 impressions in 28 days. A domain
 * with a handful of links has not earned five hundred pages of Google's
 * index, and asking for all of them is asking it to judge the site by the
 * weakest. So it gets the pages people actually arrive at, and the rest stay
 * real pages for visitors, Bing and Applebot behind `googlebot` noindex.
 *
 * Picked on 2026-11-02 from, in order of weight:
 *
 *   - Matomo landings since August, the last four weeks counted three times
 *     over: Barcelona toilets 127 (115 recent), Paris toilets 91, Prague
 *     drinking water 54, Valencia and Seville toilets 39 and 34
 *   - visits of a minute or more on the page
 *   - links from outside: Secrets of Paris to Paris toilets, romewise.com to
 *     Rome toilets, and every page pitched in the outreach (the Credibility
 *     Plan), so a link won later lands on a page Google may keep
 *   - the few Google and Bing referrals left after 1 September: Warsaw
 *     recycling, Bern toilets, Singapore toilets, Kraków
 *   - how much the city's data has to say: points, and whether the
 *     neighbourhood section exists (see src/seo/insights.ts)
 *
 * The top eighty of those plus the pitched pages, among the GOOGLE_CATEGORIES
 * pages with at least MIN_LISTED_FOR_FLAGSHIP rows. That floor is lower than
 * the old full list on purpose: Valencia, Seville, Venice and Milan toilets
 * were four of the ten most visited pages on the site and none had 25 named
 * rows, and since the insight sections a page is a lot more than its list.
 *
 * Grow it from Search Console, not from guesses: once most of these show as
 * indexed, add the next fifty by the same measure.
 */
export const GOOGLE_PAGES: ReadonlySet<string> = new Set([
  "amsterdam/drinking-water", "amsterdam/toilets",
  "auckland/toilets",
  "bangkok/toilets",
  "barcelona/drinking-water", "barcelona/toilets",
  "basel/drinking-water",
  "berlin/outdoor-gyms", "berlin/recycling", "berlin/toilets",
  "bern/drinking-water", "bern/toilets",
  "bilbao/drinking-water", "bilbao/toilets",
  "budapest/drinking-water", "budapest/toilets",
  "chicago/toilets",
  "christchurch/drinking-water",
  "copenhagen/drinking-water", "copenhagen/toilets",
  "dublin/drinking-water", "dublin/toilets",
  "dusseldorf/recycling",
  "edinburgh/toilets",
  "florence/drinking-water", "florence/toilets",
  "frankfurt/toilets",
  "geneva/toilets",
  "glasgow/recycling",
  "hamburg/toilets",
  "istanbul/drinking-water", "istanbul/toilets",
  "krakow/drinking-water", "krakow/toilets",
  "lisbon/drinking-water", "lisbon/toilets",
  "london/toilets",
  "los-angeles/toilets",
  "luxembourg/recycling",
  "lyon/toilets",
  "madrid/drinking-water", "madrid/toilets",
  "malaga/toilets",
  "milan/drinking-water", "milan/toilets",
  "montreal/drinking-water",
  "nantes/toilets",
  "naples/drinking-water", "naples/toilets",
  "new-york/drinking-water", "new-york/toilets",
  "nice/drinking-water",
  "oslo/toilets",
  "paris/drinking-water", "paris/toilets",
  "perth/drinking-water",
  "porto/drinking-water", "porto/toilets",
  "prague/drinking-water", "prague/toilets",
  "riga/toilets",
  "rome/drinking-water", "rome/toilets",
  "san-francisco/toilets",
  "seoul/outdoor-gyms",
  "seville/drinking-water", "seville/toilets",
  "singapore/outdoor-gyms", "singapore/toilets",
  "sofia/toilets",
  "stockholm/drinking-water", "stockholm/toilets",
  "stuttgart/recycling",
  "tokyo/toilets",
  "turin/drinking-water", "turin/toilets",
  "valencia/drinking-water", "valencia/toilets",
  "vancouver/toilets",
  "venice/drinking-water", "venice/toilets",
  "vienna/drinking-water", "vienna/toilets",
  "warsaw/drinking-water", "warsaw/recycling",
  "zagreb/atms",
  "zurich/drinking-water",
]);

/** Named rows a flagship page needs, against MAX_LISTED_POIS for the old full list */
export const MIN_LISTED_FOR_FLAGSHIP = 12;

/**
 * The locale trees Google is asked to index. Only English for now: the others
 * stay out while Google decides what it thinks of the English one. Read by
 * the prerender for every `googlebot` noindex and for hreflang, which may only
 * name pages that are themselves indexable — an English page pointing
 * hreflang at a German twin that says noindex is two signals contradicting
 * each other, and Google trusts neither.
 */
export const GOOGLE_LOCALES: ReadonlySet<string> = new Set(["en"]);

export function isIndexableForGoogle(
  citySlug: string,
  categorySlug: string,
  listable: number
): boolean {
  return (
    GOOGLE_CATEGORIES.has(categorySlug) &&
    GOOGLE_PAGES.has(`${citySlug}/${categorySlug}`) &&
    listable >= MIN_LISTED_FOR_FLAGSHIP
  );
}

/**
 * The day the kept pages last changed shape: 2026-09-11 when they lost the
 * template, 2026-11-02 when they gained the insight sections. Their content
 * changed on that date whatever the extract says, and a <lastmod> that says so is the one
 * honest reason for Google to read them again rather than trusting its copy
 */
export const GOOGLE_CONTENT_REVISION = "2026-11-02";

/** How many points must carry a tag before the summary says anything about it */
const SUMMARY_TAG_FLOOR = 5;

export type Route = {
  city: City;
  categorySeo: CategorySeo;
};

/**
 * Every URL this file builds ends in a slash, because that is the one Cloudflare
 * serves. A page written to `dist/helsinki/toilets/index.html` is served at
 * `/helsinki/toilets/`, and the un-slashed form is a 307 to it. Claiming the
 * un-slashed form as canonical therefore pointed every page's canonical, og:url,
 * breadcrumb and sitemap entry at a redirect: resolvable, but a wasted hop per
 * URL and a standing source of "Alternate page with proper canonical tag".
 *
 * The app is indifferent — `pathSegments` in utils.ts trims slashes off both
 * ends before reading the city and category out of the path.
 */
/**
 * The prefix a locale's tree lives under. English has none: it is the tree
 * every city has, and moving 1,216 indexed URLs under /en/ would cost the
 * whole index to gain a symmetry nobody searches for.
 */
export function localePrefix(locale: Locale = getLocale()): string {
  return locale === DEFAULT_LOCALE ? "" : `/${locale}`;
}

export function categoryPath(
  citySlug: string,
  categorySlug: string,
  locale: Locale = getLocale()
): string {
  return `${localePrefix(locale)}/${citySlug}/${categorySlug}/`;
}

export function cityPath(citySlug: string, locale: Locale = getLocale()): string {
  return `${localePrefix(locale)}/${citySlug}/`;
}

export function categoryUrl(
  citySlug: string,
  categorySlug: string,
  locale: Locale = getLocale()
): string {
  return `${SITE_URL}${categoryPath(citySlug, categorySlug, locale)}`;
}

export function cityUrl(citySlug: string, locale: Locale = getLocale()): string {
  return `${SITE_URL}${cityPath(citySlug, locale)}`;
}

/**
 * The city's name in the locale being written, falling back to the English
 * form. "Öffentliche Toiletten in München", never "in Munich".
 */
export function cityName(city: City, locale: Locale = getLocale()): string {
  const entry = city.names?.[locale];
  if (!entry) return city.name;
  return typeof entry === "string" ? entry : entry.name;
}

/**
 * The city in the form that means "in this city".
 *
 * Falls back to the plain name, which is right for every locale that does not
 * inflect place names: their templates spell the relation with a preposition
 * and never ask for this. A Finnish template asks for `{cityIn}` and gets
 * "Helsingissä"; an English one asks for `{city}` and gets "Helsinki".
 */
export function cityIn(city: City, locale: Locale = getLocale()): string {
  const entry = city.names?.[locale];
  if (!entry) return city.name;
  return typeof entry === "string" ? entry : entry.inCity;
}

/** Both forms of a city's name, for handing to a template */
export function cityNames(city: City, locale: Locale = getLocale()): CityNames {
  return { city: cityName(city, locale), cityIn: cityIn(city, locale) };
}

/**
 * The locales a city has a page in, English first.
 *
 * This is the hreflang cluster and it is deliberately tiny: a city's own
 * language and English, so two or three URLs rather than one per locale the
 * site supports. Alternates are the same content in another language, which
 * is why they never point across cities — /madrid/ and /mexico-city/ are both
 * Spanish-market pages and are not alternates of each other.
 */
export function localesForCity(city: City): Locale[] {
  return unique([DEFAULT_LOCALE, ...(city.langs ?? []), ...travellerLocalesForCity(city)]);
}

const unique = <T,>(values: T[]): T[] => [...new Set(values)];

/**
 * Where the tier-1 traveller cities are.
 *
 * A country list rather than a `continent` field on City, because this is the
 * only thing that asks the question and a field would have to be filled in for
 * all 148 cities to answer it once. Codes rather than names so a rename of the
 * display string cannot silently empty the set.
 */
const TRAVELLER_COUNTRIES: ReadonlySet<string> = new Set([
  "AT", "BE", "BG", "CH", "CZ", "DE", "DK", "EE", "ES", "FI", "FR", "GB", "GR",
  "HR", "HU", "IE", "IS", "IT", "LT", "LU", "LV", "NL", "NO", "PL", "PT", "RO",
  "SE", "SI", "SK",
]);

/**
 * The categories each language searches for in cities that are not its own.
 *
 * `langs` above says "this city speaks this language" and builds the tree a
 * local uses. This is the other half, and it is the one the query log actually
 * shows: ask Google for public toilets in French, Spanish or Italian and the
 * first city it offers is Berlin in all three. "fontanelle acqua potabile"
 * completes to Berlino, Monaco, Vienna and Parigi before it reaches an Italian
 * city. The traveller searches in their own language about somewhere else.
 *
 * Per locale rather than one shared list, because a category that converts in
 * one language has no demand at all in another. Shelters is the case that
 * proves it: Finnish `laavut` are wilderness lean-tos people plan trips
 * around, and it is the second-best converting category on the site — while
 * French `abribus` completes to advertising mockups, Spanish `marquesina` and
 * Italian `pensilina` to DIY carports. Same OpenStreetMap tag, no traveller
 * demand outside one language.
 *
 * Finnish has no entry on purpose. Its demand is domestic and goes *below*
 * city size — "vessat suomenlinna" — which the home tree serves and a
 * traveller tree would not.
 *
 * Every category here cleared `npm run copy:nouns` in that locale: a noun that
 * completes into place names, rather than into prices and product photographs.
 * Add to this list from that script's output, not from a translation.
 */
const TRAVELLER_CATEGORIES: Partial<Record<Locale, readonly string[]>> = {
  de: ["toilets", "drinking-water", "recycling"],
  fr: ["toilets", "drinking-water", "recycling"],
  it: ["toilets", "drinking-water", "recycling"],
  es: ["toilets", "drinking-water", "recycling"],
};

/**
 * Whether a city is one the traveller tree covers at all.
 *
 * Tier 1 and European, which is 21 of the 148. The bound is the point: it is a
 * rule rather than a per-city field so that the ceiling stays visible in one
 * place — 21 cities times at most four categories is 84 URLs per language,
 * whatever the catalogue grows to. A hand-maintained list drifts, and the
 * first time somebody adds Reykjavík to the Polish tree the crawl budget goes
 * to pages nobody asked for.
 */
export function isTravellerCity(city: City): boolean {
  return city.tier === 1 && TRAVELLER_COUNTRIES.has(city.countryCode);
}

/** The locales whose traveller tree covers this city at all */
function travellerLocalesForCity(city: City): Locale[] {
  if (!isTravellerCity(city)) return [];
  return Object.entries(TRAVELLER_CATEGORIES)
    .filter(([, categories]) => categories.length > 0)
    .map(([locale]) => locale as Locale);
}

/**
 * The locales one route exists in: the city's own trees, plus every language
 * whose traveller tree covers this city and wants this category.
 *
 * This is what hreflang and the prerender both read, so they cannot disagree
 * about which files exist. `localesForCity` above is the same question for a
 * hub, which has no category to narrow it.
 */
export function localesForRoute(city: City, categorySlug: string): Locale[] {
  const traveller = travellerLocalesForCity(city).filter((locale) =>
    TRAVELLER_CATEGORIES[locale]?.includes(categorySlug)
  );
  return unique([DEFAULT_LOCALE, ...(city.langs ?? []), ...traveller]);
}

/**
 * The locale a link to another city should use.
 *
 * A page in German links to Berlin in German and to Aarhus in English,
 * because Aarhus has no German tree and `/de/aarhus/toilets/` is a file that
 * was never written. Cross-city links are the one place the current locale is
 * the wrong default: what decides the URL is what the city on the other end
 * actually has.
 */
export function linkLocaleFor(target: City, preferred: Locale = getLocale()): Locale {
  return localesForCity(target).includes(preferred) ? preferred : DEFAULT_LOCALE;
}

/**
 * The same for a link to a category page, which is narrower.
 *
 * A German hub for Berlin links to German toilets and to *English* benches,
 * because the traveller tree carries three categories and not seventeen. The
 * hub is the page that gets this wrong if it uses the current locale: every
 * category link would point into a tree that only has three of them.
 */
export function linkLocaleForRoute(
  target: City,
  categorySlug: string,
  preferred: Locale = getLocale()
): Locale {
  return localesForRoute(target, categorySlug).includes(preferred) ? preferred : DEFAULT_LOCALE;
}

/** hreflang entries for one route, including the self reference and x-default */
export function alternatesForCategory(
  city: City,
  categorySlug: string
): { hreflang: string; href: string }[] {
  const locales = localesForRoute(city, categorySlug);
  if (locales.length < 2) return [];
  return [
    ...locales.map((locale) => ({
      hreflang: locale,
      href: categoryUrl(city.slug, categorySlug, locale),
    })),
    { hreflang: "x-default", href: categoryUrl(city.slug, categorySlug, DEFAULT_LOCALE) },
  ];
}

/** The same, for a city hub */
export function alternatesForCity(city: City): { hreflang: string; href: string }[] {
  const locales = localesForCity(city);
  if (locales.length < 2) return [];
  return [
    ...locales.map((locale) => ({ hreflang: locale, href: cityUrl(city.slug, locale) })),
    { hreflang: "x-default", href: cityUrl(city.slug, DEFAULT_LOCALE) },
  ];
}

/** The root, which is the one page whose slash is the whole path */
export const HOME_URL = `${SITE_URL}/`;

/**
 * The map root of one locale.
 *
 * English is the site root and every other language is a directory under it,
 * the same split `localePrefix` draws everywhere else. These exist because
 * /fi/ and /de/ used to be 404: the prerender wrote the root once, in English,
 * and a Finnish page's only inbound link was its own English twin. A tree
 * whose front door is missing is a tree a crawler reaches one leaf at a time.
 */
export function homePath(locale: Locale = getLocale()): string {
  return `${localePrefix(locale)}/`;
}

export function homeUrl(locale: Locale = getLocale()): string {
  return `${SITE_URL}${homePath(locale)}`;
}

/**
 * The city index.
 *
 * It is a page rather than a section of the root because the root is the map,
 * and a wall of city names is not what someone who opens a map wants to read.
 * The link graph still has to work: the root links here, here links to every
 * hub, and every hub links back. Cut this page out and the hubs are orphans
 * that only the sitemap knows about — discovered, but with nothing pointing at
 * them and no anchor text saying what they are.
 *
 * `CITIES_SLUG` lives in utils.ts, next to the parser that has to know this
 * segment is not a city.
 */
export const CITIES_PATH = `/${CITIES_SLUG}/`;
export const CITIES_URL = `${SITE_URL}${CITIES_PATH}`;

/** The city index of one locale. English keeps the unprefixed path it has */
export function citiesPath(locale: Locale = getLocale()): string {
  return `${localePrefix(locale)}${CITIES_PATH}`;
}

export function citiesUrl(locale: Locale = getLocale()): string {
  return `${SITE_URL}${citiesPath(locale)}`;
}

/** The <title> of the map root, in the language the page is written in */
export function homeTitle(): string {
  return ui().page.homeMetaTitle;
}

export function homeDescription(): string {
  return ui().page.homeMetaDescription;
}

export function citiesTitle(cityCount: number): string {
  return interpolate(ui().page.citiesMetaTitle, {
    count: formatCount(cityCount),
    site: SITE_NAME,
  });
}

export function citiesDescription(cityCount: number, countryCount: number): string {
  const deck = ui().page;
  return interpolate(deck.citiesMetaDescription, {
    count: formatCount(cityCount),
    countries: formatCount(countryCount),
    // The units are separate from the numbers so a language can inflect them.
    // Finnish counts "148 kaupunkia" in the partitive and English "148 cities"
    // in the plural, and neither is derivable from the other
    cityUnit: selectPlural(deck.cityUnit, cityCount, getLocale()),
    countryUnit: selectPlural(deck.countryUnit, countryCount, getLocale()),
    site: SITE_NAME,
  });
}

/**
 * hreflang for the two pages that belong to no city.
 *
 * Every other cluster on the site is bounded by what a city has — a German
 * page exists for Berlin and not for Aarhus. The root and the city index are
 * the exception: they are the same page in every language the app ships, so
 * their cluster is the full locale list and it is the same on both.
 */
function siteWideAlternates(url: (locale: Locale) => string) {
  return [
    ...LOCALES.map(({ code }) => ({ hreflang: code, href: url(code) })),
    { hreflang: "x-default", href: url(DEFAULT_LOCALE) },
  ];
}

export function alternatesForHome(): { hreflang: string; href: string }[] {
  return siteWideAlternates(homeUrl);
}

export function alternatesForCities(): { hreflang: string; href: string }[] {
  return siteWideAlternates(citiesUrl);
}

/**
 * How many cities a country needs before its hub is worth writing.
 *
 * The page's whole content is the list, so a hub with two cities on it is two
 * links and a sentence — a thin page by the same measure `isIndexable` applies
 * to a category page, and one that would compete with the city pages it exists
 * to send people to.
 *
 * Three also happens to be what keeps the non-English hubs honest. Under it,
 * every locale would get a hub for every tier-1 country its traveller tree
 * touches, on two cities apiece; at three, a locale gets hubs for its own
 * countries and nothing else, which is where the countrywide demand actually
 * is: "vessat kartalla" is a Finn asking about Finland.
 */
export const MIN_CITIES_FOR_COUNTRY_HUB = 3;

export function countryPath(
  country: string,
  categorySlug: string,
  locale: Locale = getLocale()
): string {
  return `${localePrefix(locale)}/${COUNTRIES_SLUG}/${countrySlug(country)}/${categorySlug}/`;
}

export function countryUrl(
  country: string,
  categorySlug: string,
  locale: Locale = getLocale()
): string {
  return `${SITE_URL}${countryPath(country, categorySlug, locale)}`;
}

/** Both forms of a country's name, for handing to a template */
export function countryNames(
  countryCode: string,
  english: string,
  locale: Locale = getLocale()
): { country: string; countryIn: string } {
  return {
    country: countryName(countryCode, english, locale),
    countryIn: countryIn(countryCode, english, locale),
  };
}

function countryVocab(data: CountryPageData): Vocab {
  return vocabFor(data.countryCode);
}

export function countryTitleFor(data: CountryPageData): string {
  const categorySeo = findCategorySeo(data.categorySlug);
  if (!categorySeo) return SITE_NAME;
  return interpolate(ui().page.countryTitle, {
    noun: capitalizeFirst(categoryPlural(categorySeo, countryVocab(data))),
    ...countryNames(data.countryCode, data.country),
    count: formatCount(data.total),
    cities: formatCount(data.entries.length),
    cityUnit: selectPlural(ui().page.cityUnit, data.entries.length, getLocale()),
    site: SITE_NAME,
  });
}

export function countryDescriptionFor(data: CountryPageData): string {
  const categorySeo = findCategorySeo(data.categorySlug);
  if (!categorySeo) return "";
  return capitalizeFirst(
    interpolate(ui().page.countryDescription, {
      noun: categoryNoun(categorySeo, data.total, countryVocab(data)),
      ...countryNames(data.countryCode, data.country),
      count: formatCount(data.total),
      cities: formatCount(data.entries.length),
      cityUnit: selectPlural(ui().page.cityUnit, data.entries.length, getLocale()),
    })
  );
}

export function countryHeadingFor(data: CountryPageData): string {
  const categorySeo = findCategorySeo(data.categorySlug);
  if (!categorySeo) return "";
  return interpolate(ui().page.countryHeading, {
    noun: categoryHeading(categorySeo, countryVocab(data)),
    ...countryNames(data.countryCode, data.country),
  });
}

/**
 * hreflang for a country hub.
 *
 * The cluster is whatever locales cleared the three-city threshold for this
 * country and category, worked out in the prerender and passed in — the same
 * discipline as `localesForRoute`, for the same reason: the tag has to name
 * files that exist.
 */
export function alternatesForCountry(
  country: string,
  categorySlug: string,
  locales: Locale[]
): { hreflang: string; href: string }[] {
  if (locales.length < 2) return [];
  return [
    ...locales.map((locale) => ({
      hreflang: locale,
      href: countryUrl(country, categorySlug, locale),
    })),
    { hreflang: "x-default", href: countryUrl(country, categorySlug, DEFAULT_LOCALE) },
  ];
}

/** Structured data of a country hub: the list of city pages it points at */
export function buildCountryJsonLd(data: CountryPageData): object[] {
  const categorySeo = findCategorySeo(data.categorySlug);
  if (!categorySeo) return [];
  return [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: countryHeadingFor(data),
      description: countryDescriptionFor(data),
      url: countryUrl(data.country, data.categorySlug),
      dateModified: data.updatedAt,
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: data.entries.length,
        itemListElement: data.entries.flatMap((entry, index) => {
          const city = findCity(entry.citySlug);
          if (!city) return [];
          const locale = linkLocaleForRoute(city, data.categorySlug);
          return [
            {
              "@type": "ListItem",
              position: index + 1,
              name: cityName(city, locale),
              item: categoryUrl(city.slug, data.categorySlug, locale),
            },
          ];
        }),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: homeUrl() },
        {
          "@type": "ListItem",
          position: 2,
          name: countryHeadingFor(data),
          item: countryUrl(data.country, data.categorySlug),
        },
      ],
    },
  ];
}

/** Structured data of the city index */
export function buildCitiesJsonLd(cities: City[], updatedAt: string): object[] {
  return [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: ui().page.citiesTitle,
      description: citiesDescription(
        cities.length,
        new Set(cities.map((city) => city.country)).size
      ),
      url: citiesUrl(),
      // The content of this page is the list, so it is exactly as current as
      // the newest hub in it
      dateModified: updatedAt,
      // The list itself, in the order the page renders it. This is the one
      // page whose whole content is a set of links, so saying so in the
      // markup is worth the bytes
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: cities.length,
        itemListElement: cities.map((city, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: cityName(city),
          item: cityUrl(city.slug),
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: homeUrl() },
        { "@type": "ListItem", position: 2, name: ui().page.citiesTitle, item: citiesUrl() },
      ],
    },
  ];
}

/**
 * The English a route is written in. Every piece of copy below goes through
 * this rather than reading `plural` and `heading` off the entry directly, so a
 * US city gets gas stations and restrooms in its title, its h1, its list
 * heading, its FAQ and its neighbour links alike — the alternative is a page
 * headed one way and worded the other.
 */
export function vocabForRoute(route: Route): Vocab {
  return vocabFor(route.city.countryCode);
}

export function titleFor(route: Route, count: number): string {
  const { city, categorySeo } = route;
  const vocab = vocabForRoute(route);
  const noun =
    categorySearchHeading(categorySeo, vocab) ?? capitalizeFirst(categoryPlural(categorySeo, vocab));
  return interpolate(ui().page.categoryTitle, {
    noun,
    ...cityNames(city),
    count: formatCount(count),
    site: SITE_NAME,
  });
}

export function descriptionFor(
  route: Route,
  count: number,
  landmarks: LandmarkEntry[] = []
): string {
  const { city, categorySeo } = route;
  // The noun has to agree with the count: 163 routes hold a single point, and
  // "1 public showers in Adelaide" was what every one of their descriptions said
  const noun = categoryNoun(categorySeo, count, vocabForRoute(route));
  // Sentence case on the finished string: English opens with the count and is
  // already fine, Finnish opens with the noun and the deck stores nouns in the
  // lower case form a sentence uses mid way through
  //
  // With sights, the description names them instead of the feature list: the
  // snippet is what a person standing at the Trevi Fountain reads before
  // choosing a result, and the name of where they are standing is the whole
  // of what they are matching it against
  return capitalizeFirst(
    interpolate(
      landmarks.length > 0 ? ui().page.categoryDescriptionNear : ui().page.categoryDescription,
      {
        noun,
        ...cityNames(city),
        count: formatCount(count),
        sights: sightList(landmarks),
      }
    )
  );
}

/**
 * The first few sights as a list in the page's language: "the Colosseum,
 * Pantheon and Trevi Fountain" in English, "…, Pantheon et Fontaine de Trevi"
 * in French. Three, because a heading or a snippet that names six places is
 * a list nobody finishes reading
 */
export function sightList(landmarks: LandmarkEntry[], limit = 3): string {
  const names = landmarks.slice(0, limit).map((landmark) => landmark.name);
  return new Intl.ListFormat(getLocale(), { type: "conjunction" }).format(names);
}

export function headingFor(route: Route): string {
  const vocab = vocabForRoute(route);
  return interpolate(ui().page.categoryHeading, {
    noun:
      categorySearchHeading(route.categorySeo, vocab) ??
      categoryHeading(route.categorySeo, vocab),
    ...cityNames(route.city),
  });
}

/** The plural noun of a route, for the places that need only the noun */
export function pluralFor(route: Route): string {
  return categoryPlural(route.categorySeo, vocabForRoute(route));
}

/**
 * How one row in the list is titled.
 *
 * A point with a name is called by it, which is the only honest option: the
 * building around the Oodi library is not what anybody calls the library. A
 * point without one is called by where it stands — "Public toilet in
 * Tennispalatsi" — which is what a person would say out loud and, not
 * incidentally, a string somebody might type.
 *
 * The two are kept in separate fields all the way to here on purpose. Writing
 * the building's name into the point's `name` would put a name into the data
 * that no mapper wrote, and would leave every consumer of the payload unable
 * to tell the two apart. See PoiEntry
 */
export function poiTitle(route: Route, poi: PoiEntry): string {
  if (poi.name) return poi.name;
  const singular = categorySingular(route.categorySeo, vocabForRoute(route));
  // The list only ever holds rows with one or the other, so the last branch is
  // for a hand edited payload rather than anything the fetch can produce
  if (poi.context) {
    return capitalizeFirst(interpolate(ui().poi.inPlace, { noun: singular, place: poi.context }));
  }
  // "on" rather than "in", because a street runs past a post box rather than
  // containing it, and the weaker preposition is the honest one
  if (poi.street) {
    return capitalizeFirst(interpolate(ui().poi.onStreet, { noun: singular, street: poi.street }));
  }
  return capitalizeFirst(singular);
}

/** Whether any row on this page is titled by its surroundings rather than named */
export function hasPlacedPois(pois: PoiEntry[]): boolean {
  return pois.some((poi) => !poi.name && (poi.context || poi.street));
}

/**
 * The paragraph above the list, built from this city's data.
 *
 * What it replaced — a per-category paragraph and six FAQ answers — read the
 * same on every city's page with the name and one number swapped. Every sentence here
 * carries something only this city has: its count, what its points are tagged
 * with, and the proper nouns of the rows below. A tag too sparse to say
 * anything true about (under SUMMARY_TAG_FLOOR points) is left out rather than
 * written about the handful who happened to be surveyed.
 */
export function summaryFor(route: Route, data: CategoryPageData): string {
  const { city, categorySeo } = route;
  const deck = ui().page;
  const names = cityNames(city);
  const sentences = [
    resolve(
      deck.summaryMapped,
      getLocale(),
      {
        ...names,
        count: formatCount(data.count),
        noun: categoryNoun(categorySeo, data.count, vocabForRoute(route)),
      },
      data.count
    ),
  ];

  const stats = data.stats;
  if (stats && stats.free + stats.paid >= SUMMARY_TAG_FLOOR) {
    sentences.push(
      resolve(
        stats.paid > 0 ? deck.summaryFeeBoth : deck.summaryFeeFree,
        getLocale(),
        { free: formatCount(stats.free), paid: formatCount(stats.paid) },
        stats.free
      )
    );
  }
  if (stats && stats.stepFree >= SUMMARY_TAG_FLOOR) {
    sentences.push(
      resolve(
        deck.summaryStepFree,
        getLocale(),
        { stepFree: formatCount(stats.stepFree) },
        stats.stepFree
      )
    );
  }

  const listed = data.pois.slice(0, MAX_LISTED_POIS);
  const examples = listed
    .map((poi) => poi.name ?? poi.context ?? poi.street)
    .filter((noun): noun is string => Boolean(noun))
    .slice(0, 3);
  if (examples.length > 0) {
    sentences.push(
      resolve(
        deck.summaryListed,
        getLocale(),
        { listed: formatCount(listed.length), examples: examples.join(", ") },
        listed.length
      )
    );
  }
  return capitalizeFirst(sentences.join(" "));
}

/**
 * Naming the categories a city actually has, rather than a fixed list. A hub
 * that promises luggage lockers it has no page for is a bounced visitor
 */
export function cityTitleFor(city: City, categories: CategorySeo[]): string {
  // A hub with nothing to list is written anyway, as a noindex page, so that
  // the URL resolves for anyone who lands on it. It still needs a title that
  // reads like one
  if (categories.length === 0) {
    return interpolate(ui().page.cityFallbackTitle, { ...cityNames(city), site: SITE_NAME });
  }
  const vocab = vocabFor(city.countryCode);
  const named = categories.slice(0, 3).map((entry) => categoryPlural(entry, vocab));
  const more = categories.length > named.length ? " and more" : "";
  return `${cityName(city)}: ${named.join(", ")}${more} | ${SITE_NAME}`;
}

export function cityDescriptionFor(
  city: City,
  categories: CategorySeo[],
  totalPoints: number
): string {
  const vocab = vocabFor(city.countryCode);
  if (categories.length === 0) {
    return localize(
      `The map of ${cityName(city)}: public toilets, drinking water, playgrounds and more, ` +
        `from OpenStreetMap. Not enough is mapped here yet for a page of its own.`,
      vocab
    );
  }
  const named = categories.slice(0, 4).map((entry) => categoryPlural(entry, vocab));
  const rest = categories.length - named.length;
  return (
    interpolate(ui().page.cityDescription, {
      ...cityNames(city),
      count: formatCount(totalPoints),
      named: named.join(", "),
      more: rest > 0 ? interpolate(ui().page.cityDescriptionMore, { rest }) : "",
    })
  );
}


export type LinkGroup = {
  heading: string;
  links: { href: string; label: string }[];
};

/**
 * The internal links of a category page. Without these the page set is a few
 * thousand orphans; with them it is a graph a crawler can walk, which is the
 * whole reason the long tail cities ever get discovered.
 *
 * Both slug lists come from the build, which is the only place that knows
 * which routes cleared the threshold. Linking to a route that was skipped
 * would trade the orphan problem for a field of 404s.
 */
export function internalLinksFor(route: Route, data: CategoryPageData): LinkGroup[] {
  const { city, categorySeo } = route;
  const vocab = vocabForRoute(route);

  const otherCategories = data.siblingCategories.flatMap((slug) => {
    const other = findCategorySeo(slug);
    if (!other || other.slug === categorySeo.slug) return [];
    // The sibling's own locale, not this page's. A German page for Copenhagen
    // exists because Copenhagen is in the traveller tree, which carries three
    // categories — so /de/copenhagen/shelters/ is a file that was never
    // written, and linking to it from the German drinking water page was
    // exactly the dangling link this call now avoids
    const locale = linkLocaleForRoute(city, other.slug);
    return [
      {
        href: categoryPath(city.slug, other.slug, locale),
        label: interpolate(ui(locale).page.categoryHeading, {
          noun: categoryHeading(other, vocab),
          ...cityNames(city, locale),
        }),
      },
    ];
  });

  const sameCategoryElsewhere = data.nearbyCities.flatMap((slug) => {
    const other = findCity(slug);
    if (!other) return [];
    return [
      {
        // The label describes the page it points at, so it is written in that
        // city's English: a Dallas page links to "Petrol stations in London"
        // and to "Gas stations in Vancouver", and both anchors match the title
        // of the page on the other end
        // Same rule across cities: Düsseldorf has a German outdoor gyms page
        // and Amsterdam does not, because Amsterdam is only in the traveller
        // tree. What decides the URL is what the route on the other end has
        href: categoryPath(other.slug, categorySeo.slug, linkLocaleForRoute(other, categorySeo.slug)),
        label: interpolate(ui(linkLocaleForRoute(other, categorySeo.slug)).page.categoryHeading, {
          noun: categoryHeading(categorySeo, vocabFor(other.countryCode)),
          ...cityNames(other, linkLocaleForRoute(other, categorySeo.slug)),
        }),
      },
    ];
  });

  const groups: LinkGroup[] = [];
  if (otherCategories.length > 0) {
    groups.push({
      heading: interpolate(ui().page.moreInCity, cityNames(city)),
      links: otherCategories,
    });
  }
  if (sameCategoryElsewhere.length > 0) {
    groups.push({
      heading: interpolate(ui().page.nearbyHeading, {
        noun: capitalizeFirst(categoryPlural(categorySeo, vocab)),
      }),
      links: sameCategoryElsewhere,
    });
  }
  return groups;
}

/**
 * The neighbouring routes a page should link to, worked out at build time.
 * `hasPage` answers whether a given city and category pair got a page.
 */
export function neighbourLinksFor(
  city: City,
  categorySlug: string,
  hasPage: (citySlug: string, categorySlug: string) => boolean
): { siblingCategories: string[]; nearbyCities: string[] } {
  return {
    siblingCategories: CATEGORY_SEO.filter(
      (other) => other.slug !== categorySlug && hasPage(city.slug, other.slug)
    ).map((other) => other.slug),
    nearbyCities: nearbyCities(city, 12)
      .filter((other) => hasPage(other.slug, categorySlug))
      .slice(0, 6)
      .map((other) => other.slug),
  };
}

/** Nearby cities that have a hub page of their own */
export function neighbourCitiesFor(
  city: City,
  hasCityPage: (citySlug: string) => boolean
): string[] {
  return nearbyCities(city, 12)
    .filter((other) => hasCityPage(other.slug))
    .slice(0, 6)
    .map((other) => other.slug);
}

/** schema.org address of a point, which is only ever as good as the OSM tags */
function postalAddress(city: City, poi: { address?: string; street?: string }) {
  // The address tag when OpenStreetMap has one, and the street the point was
  // placed on when it does not. Both are a streetAddress; the second is simply
  // missing its housenumber, which is what the property allows
  const streetAddress = poi.address ?? poi.street;
  return {
    "@type": "PostalAddress",
    ...(streetAddress ? { streetAddress } : {}),
    addressLocality: cityName(city),
    addressCountry: city.countryCode,
  };
}

/**
 * The structured data of a category page: what the list is, where it sits in
 * the site, and the questions it answers. Emitted statically, so it does not
 * depend on the renderer getting as far as running our JavaScript.
 */
export function buildJsonLd(route: Route, data: CategoryPageData): object[] {
  const { city, categorySeo } = route;
  const url = categoryUrl(city.slug, categorySeo.slug);
  const heading = headingFor(route);

  /**
   * The page itself, which is the only node here that can carry a date.
   *
   * `dateModified` is a property of CreativeWork, and the ItemList below is an
   * Intangible — putting the date there validates against nothing and says
   * nothing. So the page gets a node of its own, the list keeps an `@id` for
   * it to point at, and the extract date lands on the thing it is actually
   * true of: this page was rebuilt when OpenStreetMap was last read.
   *
   * The same date is already in <lastmod> and in the visible footer. This is
   * the third place it appears and the least load bearing of them — Google
   * documents dateModified for Article types, not for a directory page — but
   * it is free, it is honest, and it closes the gap where a crawler reading
   * only the structured data had no idea how current any of this was.
   */
  const page = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": url,
    url,
    name: heading,
    description: descriptionFor(route, data.count, data.landmarks),
    dateModified: data.updatedAt,
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: homeUrl() },
    mainEntity: { "@id": `${url}#list` },
  };

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${url}#list`,
    name: heading,
    description: descriptionFor(route, data.count, data.landmarks),
    url,
    numberOfItems: data.count,
    itemListOrder: "https://schema.org/ItemListUnordered",
    // Only the points the page actually shows: structured data that describes
    // more than the visible content is a markup violation, not a bonus
    itemListElement: data.pois.slice(0, MAX_LISTED_POIS).map((poi, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": categorySeo.schemaType,
        name: poiTitle(route, poi),
        // Where the row's title came from its surroundings, say so in the one
        // property schema.org has for exactly this. It keeps `name` matching
        // the visible row while the markup still admits that the proper noun
        // in it belongs to the building rather than to the toilet
        ...(poi.context ? { containedInPlace: { "@type": "Place", name: poi.context } } : {}),
        address: postalAddress(city, poi),
        geo: {
          "@type": "GeoCoordinates",
          latitude: poi.lat,
          longitude: poi.lon,
        },
        ...(poi.openingHours ? { openingHours: poi.openingHours } : {}),
        ...(poi.wheelchair
          ? {
              additionalProperty: {
                "@type": "PropertyValue",
                name: "wheelchair",
                value: poi.wheelchair,
              },
            }
          : {}),
      },
    })),
  };

  // Site → Cities → City → Category, which is both the click path and the
  // link path a crawler walks. It named the city as a child of the root while
  // the index lived on the root; the index is /cities now and the trail says so
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE_NAME, item: homeUrl() },
      { "@type": "ListItem", position: 2, name: ui().page.citiesTitle, item: citiesUrl() },
      { "@type": "ListItem", position: 3, name: cityName(city), item: cityUrl(city.slug) },
      {
        "@type": "ListItem",
        position: 4,
        name: categoryHeading(categorySeo, vocabForRoute(route)),
        item: url,
      },
    ],
  };

  // No FAQPage. The same six questions on twelve hundred pages, answered in
  // the same words with the city swapped, was the loudest part of the
  // template Google stopped ranking — see GOOGLE_CATEGORIES
  return [page, itemList, breadcrumbs];
}

/** Structured data of a city hub page */
export function buildCityJsonLd(
  city: City,
  categories: CategorySeo[],
  totalPoints: number,
  /** ISO date of the newest extract behind any category on the hub */
  updatedAt: string
): object[] {
  return [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: interpolate(ui().page.cityTitle, cityNames(city)),
      description: cityDescriptionFor(city, categories, totalPoints),
      url: cityUrl(city.slug),
      // A CollectionPage is a CreativeWork, so unlike the category page's
      // ItemList this one can carry the date itself
      dateModified: updatedAt,
      about: {
        "@type": "City",
        name: cityName(city),
        address: {
          "@type": "PostalAddress",
          addressLocality: cityName(city),
          addressCountry: city.countryCode,
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: city.lat,
          longitude: city.lon,
        },
      },
      hasPart: categories.map((entry) => ({
        "@type": "WebPage",
        name: interpolate(ui().page.categoryHeading, {
          noun: categoryHeading(entry, vocabFor(city.countryCode)),
          ...cityNames(city),
        }),
        url: categoryUrl(city.slug, entry.slug),
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: homeUrl() },
        { "@type": "ListItem", position: 2, name: ui().page.citiesTitle, item: citiesUrl() },
        { "@type": "ListItem", position: 3, name: cityName(city), item: cityUrl(city.slug) },
      ],
    },
  ];
}

/** Structured data of the map root */
export function buildHomeJsonLd(): object[] {
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: homeUrl(),
      description: homeDescription(),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: SITE_NAME,
      url: homeUrl(),
      applicationCategory: "TravelApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
  ];
}

export function capitalizeFirst(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
