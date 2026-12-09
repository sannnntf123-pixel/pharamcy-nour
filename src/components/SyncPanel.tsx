"use client";

import { useCallback, useEffect, useState } from "react";

type Status = {
  running: boolean;
  page: number;
  total: number;
  count: number;
  error: string | null;
  syncedAt: string | null;
  localCount: number;
};

export function SyncPanel() {
  const [s, setS] = useState<Status | null>(null);

  const refresh = useCallback(async () => {
    try {
      setS(await (await fetch("/api/sync")).json());
    } catch {}
  }, []);

  useEffect(() => {
    fetch("/api/sync")
      .then((r) => r.json())
      .then(setS)
      .catch(() => {});
  }, []);

  // Poll only while a sync is running.
  useEffect(() => {
    if (!s?.running) return;
    const t = setInterval(refresh, 2000);
    return () => clearInterval(t);
  }, [s?.running, refresh]);

  const start = async () => {
    await fetch("/api/sync", { method: "POST" });
    refresh();
  };

  if (!s) return null;
  const pct = s.total ? Math.round((s.page / s.total) * 100) : 0;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm">
      <div className="text-emerald-900">
        {s.running ? (
          <>
            Downloading the MOPH list… page {s.page} of {s.total || "?"} ({s.count.toLocaleString()} medicines)
            <div className="mt-1.5 h-1.5 w-64 overflow-hidden rounded bg-emerald-200">
              <div className="h-full bg-emerald-600 transition-all" style={{ width: `${pct}%` }} />
            </div>
          </>
        ) : s.localCount ? (
          <>
            <b>{s.localCount.toLocaleString()}</b> medicines from MOPH · prices updated{" "}
            {s.syncedAt ? new Date(s.syncedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "—"}
          </>
        ) : (
          <>No local copy of the MOPH list yet: searches go live to moph.gov.lb. Download it for faster, offline search.</>
        )}
        {s.error && <div className="mt-1 text-red-700">Last update failed: {s.error}</div>}
      </div>
      <button
        onClick={start}
        disabled={s.running}
        className="rounded-md border border-emerald-700 px-3 py-1.5 font-medium text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
      >
        {s.running ? "Updating…" : "Update prices from MOPH"}
      </button>
    </div>
  );
}
