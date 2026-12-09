// Crawls the MOPH Lebanon National Drugs Database and writes data/medicines.json.
import { writeFile, mkdir, rename } from "node:fs/promises";
import path from "node:path";
import { parseDrugRows, lastPageNumber, MOPH_SEARCH_URL, MOPH_HEADERS } from "./moph-parse.mjs";

export const MEDICINES_FILE = path.join(process.cwd(), "data", "medicines.json");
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

/**
 * @param {{ maxPages?: number, onProgress?: (p: {page:number,total:number,count:number}) => void }} [opts]
 */
export async function syncMoph({ maxPages = Infinity, onProgress } = {}) {
  const first = await fetchPage(1);
  const total = Math.min(lastPageNumber(first) || 1, maxPages);
  const byId = new Map();
  let failed = 0;
  for (const d of parseDrugRows(first)) byId.set(d.id, d);
  onProgress?.({ page: 1, total, count: byId.size });

  for (let page = 2; page <= total; page++) {
    await sleep(DELAY_MS);
    try {
      for (const d of parseDrugRows(await fetchPage(page))) byId.set(d.id, d);
    } catch {
      failed++;
    }
    onProgress?.({ page, total, count: byId.size });
  }

  if (byId.size === 0) throw new Error("MOPH returned no medicines");
  const medicines = [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
  const payload = {
    source: "https://www.moph.gov.lb",
    syncedAt: new Date().toISOString(),
    count: medicines.length,
    failedPages: failed,
    medicines,
  };
  await mkdir(path.dirname(MEDICINES_FILE), { recursive: true });
  // write to a temp file first so a half-finished sync never corrupts the list
  const tmp = MEDICINES_FILE + ".tmp";
  await writeFile(tmp, JSON.stringify(payload));
  await rename(tmp, MEDICINES_FILE);
  return { count: medicines.length, failedPages: failed, syncedAt: payload.syncedAt };
}
