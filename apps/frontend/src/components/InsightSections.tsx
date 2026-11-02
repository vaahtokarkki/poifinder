import React from "react";
import type { CategoryPageData } from "../seo/pageData";
import type { Route } from "../seo/pageMeta";
import { cityNames } from "../seo/pageMeta";
import { categoryHeading, categorySearchHeading, vocabFor } from "../seo/categories";
import { formatCount } from "../seo/format";
import {
  COVERED_RADIUS,
  MIN_DATED_FOR_FRESHNESS,
  MIN_POINTS_FOR_DISTRICTS,
  MIN_TAGGED_FOR_HOURS,
  RECENT_DAYS,
  clockTime,
  formatPrice,
  percent,
  walkDistance,
} from "../seo/insights";
import { getLocale, interpolate, resolve, ui } from "../copy";

/**
 * The sections computed from every mapped point: neighbourhoods, opening
 * hours, the tags particular to the category, how current the data is.
 *
 * Rendered by the prerender inside PoiPageSection, so like it this has to stay
 * free of hooks and browser APIs. Every section and every row in it is
 * conditional on its own number — see src/seo/insights.ts — and each row is a
 * label and a value rather than a sentence, for the reason given on the
 * `insights` deck in src/copy/types.ts.
 */
type Props = { route: Route; data: CategoryPageData };

/** One row: what is counted, and this city's count */
type Row = { label: string; value: string };

const joinList = (items: string[]) =>
  new Intl.ListFormat(getLocale(), { type: "conjunction" }).format(items);

const ofTotal = (part: number, whole: number) =>
  interpolate(ui().page.insights.ofTotal, {
    part: formatCount(part),
    whole: formatCount(whole),
  });

function headingNoun(route: Route): string {
  const vocab = vocabFor(route.city.countryCode);
  return (
    categorySearchHeading(route.categorySeo, vocab) ?? categoryHeading(route.categorySeo, vocab)
  );
}

const Rows: React.FC<{ rows: Row[] }> = ({ rows }) => (
  <ul className="poi-list">
    {rows.map((row) => (
      <li key={row.label}>
        <span className="poi-name">{row.label}</span>
        <span className="poi-meta">{row.value}</span>
      </li>
    ))}
  </ul>
);

function districtSection(route: Route, data: CategoryPageData) {
  const districts = data.districts;
  // Counted, not mapped: a city whose points mostly stand outside every
  // neighbourhood's reach gets a table of ones and twos otherwise
  if (!districts || districts.counted < MIN_POINTS_FOR_DISTRICTS || districts.top.length < 3) {
    return null;
  }
  const deck = ui().page.insights;
  const locale = getLocale();
  // A neighbourhood in the table is not also "furthest from one": the split
  // counts points by nearest middle, so a big one can hold many while its own
  // middle stands in a park
  const listed = new Set(districts.top.map((row) => row.name));
  const farthest = (districts.farthest ?? []).filter((row) => !listed.has(row.name));
  const rows: Row[] = [
    {
      label: interpolate(deck.districtsCovered, { radius: COVERED_RADIUS }),
      value: ofTotal(districts.covered, districts.districts),
    },
  ];
  if (farthest.length > 0) {
    rows.push({
      label: deck.districtsFarthest,
      value: joinList(
        farthest.map((row) => `${row.name} ${walkDistance(row.distance, locale)}`)
      ),
    });
  }
  return (
    <section className="info-sheet-section">
      <h2 className="info-sheet-heading">
        {interpolate(deck.districtsHeading, { noun: headingNoun(route), ...cityNames(route.city) })}
      </h2>
      <ol className="poi-list">
        {districts.top.map((row) => (
          <li key={row.name}>
            <span className="poi-name">{row.name}</span>
            <span className="poi-meta">
              {resolve(deck.districtCount, locale, { count: formatCount(row.count) }, row.count)}
            </span>
          </li>
        ))}
      </ol>
      <Rows rows={rows} />
      <p className="info-sheet-note">{deck.districtsNote}</p>
    </section>
  );
}

function hoursSection(route: Route, data: CategoryPageData) {
  const hours = data.hours;
  if (!hours || hours.tagged < MIN_TAGGED_FOR_HOURS) return null;
  const deck = ui().page.insights;
  const rows: Row[] = [{ label: deck.hoursTagged, value: ofTotal(hours.tagged, data.count) }];
  if (hours.allDay > 0) rows.push({ label: deck.hoursAllDay, value: formatCount(hours.allDay) });
  if (hours.medianClose !== undefined && hours.parsed - hours.allDay >= 3) {
    rows.push({ label: deck.hoursMedianClose, value: clockTime(hours.medianClose) });
  }
  if (hours.parsed >= MIN_TAGGED_FOR_HOURS && hours.sundayOpen < hours.parsed) {
    rows.push({ label: deck.hoursSunday, value: ofTotal(hours.sundayOpen, hours.parsed) });
  }
  return (
    <section className="info-sheet-section">
      <h2 className="info-sheet-heading">
        {interpolate(deck.hoursHeading, cityNames(route.city))}
      </h2>
      <Rows rows={rows} />
    </section>
  );
}

function detailsSection(route: Route, data: CategoryPageData) {
  const details = data.details;
  if (!details) return null;
  const deck = ui().page.insights;
  const locale = getLocale();
  const rows: Row[] = [];
  if (details.operators?.length) {
    rows.push({
      label: deck.detailsOperators,
      value: joinList(
        details.operators.map((operator) => `${operator.name} ${formatCount(operator.count)}`)
      ),
    });
  }
  if (details.price) {
    const { currency, count, min, max } = details.price;
    const range =
      min === max
        ? formatPrice(min, currency, locale)
        : `${formatPrice(min, currency, locale)}–${formatPrice(max, currency, locale)}`;
    rows.push({ label: deck.detailsPrice, value: `${range} (${formatCount(count)})` });
  }
  const counted = [
    [details.changingTable, deck.detailsChangingTable],
    [details.customersOnly, deck.detailsCustomersOnly],
    [details.bottle, deck.detailsBottle],
    [details.seasonal, deck.detailsSeasonal],
    [details.disused, deck.detailsDisused],
  ] as const;
  for (const [n, label] of counted) {
    if (n) rows.push({ label, value: formatCount(n) });
  }
  if (rows.length === 0) return null;
  return (
    <section className="info-sheet-section">
      <h2 className="info-sheet-heading">
        {interpolate(deck.detailsHeading, { noun: headingNoun(route), ...cityNames(route.city) })}
      </h2>
      <Rows rows={rows} />
    </section>
  );
}

function freshnessSection(route: Route, data: CategoryPageData) {
  const freshness = data.freshness;
  if (!freshness || freshness.dated < MIN_DATED_FOR_FRESHNESS) return null;
  const deck = ui().page.insights;
  const locale = getLocale();
  // The cutoff the fetch counted from: two years before the refresh. A month
  // and a year, because "since 2024" would claim January when it means November
  const cutoff = new Date(Date.parse(data.updatedAt) - RECENT_DAYS * 86400000);
  const since = new Intl.DateTimeFormat(locale, {
    month: locale === "fi" ? "numeric" : "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(cutoff);
  const rows: Row[] = [
    {
      label: interpolate(deck.freshnessRecent, { since }),
      value: `${ofTotal(freshness.recent, freshness.dated)} (${new Intl.NumberFormat(locale, {
        style: "percent",
      }).format(percent(freshness.recent, freshness.dated) / 100)})`,
    },
  ];
  if (freshness.checked) {
    rows.push({
      label: interpolate(deck.freshnessChecked, { since }),
      value: formatCount(freshness.checked),
    });
  }
  rows.push({ label: deck.freshnessMedian, value: String(freshness.medianYear) });
  if (freshness.oldestYear < freshness.medianYear) {
    rows.push({ label: deck.freshnessOldest, value: String(freshness.oldestYear) });
  }
  return (
    <section className="info-sheet-section">
      <h2 className="info-sheet-heading">
        {interpolate(deck.freshnessHeading, cityNames(route.city))}
      </h2>
      <Rows rows={rows} />
    </section>
  );
}

/** The sections that belong above the list: where the points are and when they are open */
export const InsightsBeforeList: React.FC<Props> = ({ route, data }) => (
  <>
    {districtSection(route, data)}
    {hoursSection(route, data)}
    {detailsSection(route, data)}
  </>
);

/** The one that belongs after it, beside the credits it qualifies */
export const InsightsAfterList: React.FC<Props> = ({ route, data }) => (
  <>{freshnessSection(route, data)}</>
);
