import { NextResponse } from "next/server";
import { loadMedicines, searchMedicines } from "@/lib/medicines";
import { parseDrugRows, MOPH_SEARCH_URL, MOPH_HEADERS } from "../../../../scripts/moph-parse.mjs";

/** GET /api/medicines?q=panadol: searches the local MOPH list, or MOPH directly if nothing is synced yet. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.slice(0, 100) ?? "";
  const db = await loadMedicines();

  if (db.count > 0) {
    return NextResponse.json({ source: "local", syncedAt: db.syncedAt, results: await searchMedicines(q) });
  }

  // No local copy yet: ask MOPH live (name search only).
  if (!q.trim()) return NextResponse.json({ source: "moph-live", syncedAt: null, results: [] });
  try {
    const res = await fetch(`${MOPH_SEARCH_URL}?name=${encodeURIComponent(q)}`, {
      headers: MOPH_HEADERS,
      signal: AbortSignal.timeout(15000),
    });
    const results = parseDrugRows(await res.text());
    return NextResponse.json({ source: "moph-live", syncedAt: null, results });
  } catch {
    return NextResponse.json({ source: "moph-live", syncedAt: null, results: [], error: "MOPH is unreachable" }, { status: 502 });
  }
}
