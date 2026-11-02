/**
 * Fetch each city's named neighbourhoods into data/neighbourhoods.json.
 *
 * Run by hand, rarely, like fetch-landmarks.mjs: Gràcia and the Marais do not
 * move. What does — how many toilets each of them has, and how far its middle
 * is from the nearest one — is worked out by fetch-poi-data.mjs on every
 * refresh, against this file. See src/seo/insights.ts for why any of this
 * exists.
 *
 *   node scripts/fetch-neighbourhoods.mjs                 every city
 *   node scripts/fetch-neighbourhoods.mjs --cities=porto  just one, merged into the file
 *   node scripts/fetch-neighbourhoods.mjs --missing       only the cities the file lacks
 *
 * Wikidata rather than OpenStreetMap's place nodes, for the same reason as the
 * sights: the self hosted instance holds only the categories the app queries,
 * the region extracts on disk are already filtered down to them, and the
 * public mirrors answered two cities in ten minutes on the day this was
 * written. Wikidata also hands back the names in every page language and a
 * measure of how well known each neighbourhood is, which is what decides
 * which forty a big city keeps.
 */
import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { createServer } from "vite";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "data", "neighbourhoods.json");

const USER_AGENT = "wayside.cc prerender (https://wayside.cc)";
const SPARQL = "https://query.wikidata.org/sparql";
const LANGUAGES = ["en", "fi", "de", "fr", "it", "es"];
/** Cities in flight at once. The query service allows five per client */
const CONCURRENCY = 3;
/**
 * The most a city keeps, best known first. Past this the rows are ones and
 * twos, and the forty-first neighbourhood of Paris is not one a visitor has
 * heard of
 */
const MAX_PER_CITY = 40;

/**
 * What counts as a neighbourhood, by direct class only. Walking the subclass
 * tree (`wdt:P279*`) times out on the big cities, and it is the direct classes
 * that city articles actually use
 */
const CLASSES = [
  "Q123705", // neighbourhood
  "Q2983893", // quarter
  "Q1149652", // district
  "Q4286337", // city district
  "Q188509", // suburb
];

const args = new Map(
  process.argv.slice(2).map((arg) => {
    const [key, value = "true"] = arg.replace(/^--/, "").split("=");
    return [key, value];
  })
);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function buildQuery(city, radiusKm) {
  return `SELECT ?item ?coord ?sitelinks ?label WHERE {
  SERVICE wikibase:around {
    ?item wdt:P625 ?coord.
    bd:serviceParam wikibase:center "Point(${city.lon} ${city.lat})"^^geo:wktLiteral.
    bd:serviceParam wikibase:radius "${radiusKm}".
  }
  VALUES ?class { ${CLASSES.map((id) => `wd:${id}`).join(" ")} }
  ?item wdt:P31 ?class; wikibase:sitelinks ?sitelinks.
  OPTIONAL { ?item rdfs:label ?label. FILTER(LANG(?label) IN (${LANGUAGES.map((l) => `"${l}"`).join(", ")}, "mul")) }
}`;
}

async function runQuery(query) {
  let lastError;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const response = await fetch(SPARQL, {
        method: "POST",
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "application/sparql-results+json",
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ query }),
        signal: AbortSignal.timeout(90000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return (await response.json()).results.bindings;
    } catch (error) {
      lastError = error;
      await sleep(5000 * (attempt + 1));
    }
  }
  throw lastError;
}

/** One row per item, with its labels gathered from the one-row-per-label answer */
function toNeighbourhoods(bindings) {
  const items = new Map();
  for (const row of bindings) {
    const id = row.item.value.split("/").pop();
    const match = row.coord.value.match(/Point\(([-\d.eE]+) ([-\d.eE]+)\)/);
    if (!match) continue;
    let item = items.get(id);
    if (!item) {
      item = {
        id,
        lat: Number(Number(match[2]).toFixed(6)),
        lon: Number(Number(match[1]).toFixed(6)),
        sitelinks: Number(row.sitelinks.value),
        labels: {},
      };
      items.set(id, item);
    }
    if (row.label) item.labels[row.label["xml:lang"]] = row.label.value;
  }
  return [...items.values()]
    .map(({ labels, ...item }) => {
      const fallback = labels.mul ?? labels.en ?? Object.values(labels)[0];
      if (!fallback) return null;
      const names = { default: fallback };
      for (const language of LANGUAGES) {
        if (labels[language] && labels[language] !== fallback) names[language] = labels[language];
      }
      return { ...item, names };
    })
    .filter(Boolean)
    .sort((a, b) => b.sitelinks - a.sitelinks || a.id.localeCompare(b.id))
    .slice(0, MAX_PER_CITY);
}

async function main() {
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: "custom",
    logLevel: "error",
  });
  try {
    const { CITIES, cityRadius } = await server.ssrLoadModule("/src/seo/cities.ts");
    const existing = existsSync(OUT)
      ? JSON.parse(await readFile(OUT, "utf8"))
      : { generatedAt: null, cities: {} };
    const cityFilter = args.get("cities")?.split(",").map((s) => s.trim());
    const missingOnly = args.get("missing") === "true";
    const queue = CITIES.filter(
      (city) =>
        (!cityFilter || cityFilter.includes(city.slug)) &&
        (!missingOnly || !(city.slug in (existing.cities ?? {})))
    );

    const result = { ...existing.cities };
    const worker = async () => {
      for (let city = queue.shift(); city; city = queue.shift()) {
        // The same radius the points are fetched to, so every neighbourhood
        // kept has the points around it in the data
        const radiusKm = Math.round(cityRadius(city) / 100) / 10;
        try {
          const neighbourhoods = toNeighbourhoods(await runQuery(buildQuery(city, radiusKm)));
          result[city.slug] = neighbourhoods;
          console.log(`- ${city.slug}: ${neighbourhoods.length}`);
        } catch (error) {
          // Keep what the file had: a failed query must never delete data
          console.error(`- ${city.slug}: FAILED, keeping previous (${error.message})`);
        }
      }
    };
    await Promise.all(Array.from({ length: CONCURRENCY }, worker));

    // Sorted, so a rerun that finds the same neighbourhoods changes nothing in git
    const cities = Object.fromEntries(
      Object.entries(result).sort(([a], [b]) => a.localeCompare(b))
    );
    await writeFile(
      OUT,
      JSON.stringify({ generatedAt: new Date().toISOString(), cities }, null, 1) + "\n"
    );
  } finally {
    await server.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
