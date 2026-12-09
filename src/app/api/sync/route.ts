import { NextResponse, connection } from "next/server";
import { loadMedicines } from "@/lib/medicines";
import { syncMoph } from "../../../../scripts/moph-sync-core.mjs";

type SyncState = {
  running: boolean;
  page: number;
  total: number;
  count: number;
  error: string | null;
  finishedAt: string | null;
};

// One sync at a time, shared across requests in this server process.
const g = globalThis as unknown as { __mophSync?: SyncState };
const state = (g.__mophSync ??= { running: false, page: 0, total: 0, count: 0, error: null, finishedAt: null });

/** GET /api/sync: status of the local list and of any running sync. */
export async function GET() {
  await connection(); // always read fresh status, never prerender
  const db = await loadMedicines();
  return NextResponse.json({ ...state, syncedAt: db.syncedAt, localCount: db.count });
}

/** POST /api/sync: starts downloading the full MOPH list in the background. */
export async function POST() {
  if (!state.running) {
    Object.assign(state, { running: true, page: 0, total: 0, count: 0, error: null });
    syncMoph({ onProgress: (p) => Object.assign(state, p) })
      .then(() => (state.finishedAt = new Date().toISOString()))
      .catch((e: Error) => (state.error = e.message))
      .finally(() => (state.running = false));
  }
  return NextResponse.json(state, { status: 202 });
}
