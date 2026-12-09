// Parses the HTML table returned by https://www.moph.gov.lb/drugs-ajax/search
export const MOPH_SEARCH_URL = "https://www.moph.gov.lb/drugs-ajax/search";
export const MOPH_HEADERS = {
  "User-Agent": "Mozilla/5.0 (pharmacy-invoice)",
  "X-Requested-With": "XMLHttpRequest",
};

const decode = (s) =>
  s
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();

/** @returns {{id:number, atc:string, name:string, bg:string, ingredients:string, dosage:string, form:string, price:number|null}[]} */
export function parseDrugRows(html) {
  const out = [];
  const rowRe = /<tr class="drug-row" data-drug-id="(\d+)">([\s\S]*?)<\/tr>/g;
  let m;
  while ((m = rowRe.exec(html))) {
    const cells = [...m[2].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((c) => decode(c[1]));
    if (cells.length < 7) continue;
    const digits = cells[6].replace(/[^\d]/g, "");
    out.push({
      id: Number(m[1]),
      atc: cells[0],
      name: cells[1],
      bg: cells[2], // B = brand, G = generic
      ingredients: cells[3].replace(/\s*-\s*$/, ""),
      dosage: cells[4],
      form: cells[5],
      price: digits ? Number(digits) : null, // Lebanese pounds
    });
  }
  return out;
}

export function lastPageNumber(html) {
  const nums = [...html.matchAll(/[?&]page=(\d+)/g)].map((x) => Number(x[1]));
  return nums.length ? Math.max(...nums) : 1;
}
