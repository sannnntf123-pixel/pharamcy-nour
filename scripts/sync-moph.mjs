// Downloads the Lebanon National Drugs Database (MOPH) into data/medicines.json.
// Usage: npm run sync-moph            (all pages)
//        npm run sync-moph -- 5       (first 5 pages only, for testing)
import { syncMoph, MEDICINES_FILE } from "./moph-sync-core.mjs";

const maxPages = Number(process.argv[2]) || Infinity;
const result = await syncMoph({
  maxPages,
  onProgress: ({ page, total, count }) => {
    if (page === 1) console.log(`MOPH: ${total} pages to fetch`);
    if (page % 25 === 0 || page === total) console.log(`  ${page}/${total} pages, ${count} medicines`);
  },
});
console.log(`Saved ${result.count} medicines to ${MEDICINES_FILE} (${result.failedPages} pages failed)`);
