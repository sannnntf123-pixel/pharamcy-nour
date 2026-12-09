// Downloads the Lebanon National Drugs Database (MOPH) into data/medicines.json.
// Usage: npm run sync-moph            (all pages)
//        npm run sync-moph -- 5       (first 5 pages only, for testing)
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { parseDrugRows, lastPageNumber, MOPH_SEARCH_URL, MOPH_HEADERS } from "./moph-parse.mjs";

const OUT = path.join(process.cwd(), "data", "medicines.json");
const DELAY_MS = 400; // be polite to the ministry's server
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchPage(page, attempt = 1) {
  try {
    const res = await fetch(`${MOPH_SEARCH_URL}?page=${page}`, { headers: MOPH_HEADERS });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } catch (err) {
    if (attempt >= 4) throw err;
    await sleep(1500 * attempt);
    return fetchPage(page, attempt + 1);
  }
}

const limit = Number(process.argv[2]) || Infinity;
const first = await fetchPage(1);
const total = Math.min(lastPageNumber(first) || 1, limit);
const byId = new Map();
for (const d of parseDrugRows(first)) byId.set(d.id, d);
console.log(`MOPH: ${total} pages to fetch`);

for (let page = 2; page <= total; page++) {
  await sleep(DELAY_MS);
  try {
    for (const d of parseDrugRows(await fetchPage(page))) byId.set(d.id, d);
  } catch (err) {
    console.warn(`  page ${page} failed: ${err.message}`);
  }
  if (page % 25 === 0) console.log(`  ${page}/${total} pages, ${byId.size} medicines`);
}

const medicines = [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
await mkdir(path.dirname(OUT), { recursive: true });
await writeFile(
  OUT,
  JSON.stringify({ source: "https://www.moph.gov.lb", syncedAt: new Date().toISOString(), count: medicines.length, medicines }),
);
console.log(`Saved ${medicines.length} medicines to ${OUT}`);
