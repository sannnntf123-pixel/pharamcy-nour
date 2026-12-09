import "server-only";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import type { Medicine } from "./types";

const FILE = path.join(process.cwd(), "data", "medicines.json");

type Db = { syncedAt: string | null; count: number; medicines: (Medicine & { _hay: string; _name: string })[] };
let cache: { mtime: number; db: Db } | null = null;

/** Loads the MOPH list from disk, reloading automatically after a sync. */
export async function loadMedicines(): Promise<Db> {
  let mtime: number;
  try {
    mtime = (await stat(FILE)).mtimeMs;
  } catch {
    return { syncedAt: null, count: 0, medicines: [] };
  }
  if (cache && cache.mtime === mtime) return cache.db;
  const raw = JSON.parse(await readFile(FILE, "utf8"));
  const medicines = (raw.medicines as Medicine[]).map((m) => ({
    ...m,
    _name: m.name.toLowerCase(),
    _hay: `${m.name} ${m.ingredients} ${m.dosage} ${m.form} ${m.atc}`.toLowerCase(),
  }));
  cache = { mtime, db: { syncedAt: raw.syncedAt ?? null, count: medicines.length, medicines } };
  return cache.db;
}

export async function searchMedicines(query: string, limit = 25): Promise<Medicine[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const words = q.split(/\s+/);
  const { medicines } = await loadMedicines();
  const scored: { m: Medicine; s: number }[] = [];
  for (const m of medicines) {
    if (!words.every((w) => m._hay.includes(w))) continue;
    const s = m._name === q ? 0 : m._name.startsWith(q) ? 1 : m._name.includes(q) ? 2 : 3;
    scored.push({ m, s });
  }
  scored.sort((a, b) => a.s - b.s || a.m.name.localeCompare(b.m.name));
  return scored.slice(0, limit).map(({ m }) => ({
    id: m.id,
    atc: m.atc,
    name: m.name,
    bg: m.bg,
    ingredients: m.ingredients,
    dosage: m.dosage,
    form: m.form,
    price: m.price,
  }));
}
