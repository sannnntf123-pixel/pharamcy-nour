"use client";

import { useCallback, useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";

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
  const { t, lang } = useLang();
  const [s, setS] = useState<Status | null>(null);
  const locale = lang === "ar" ? "ar-LB" : "en-GB";
  const num = (n: number) => n.toLocaleString("en-US");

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
    const timer = setInterval(refresh, 2000);
    return () => clearInterval(timer);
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
            {t.syncRunning(s.page, s.total || "?", num(s.count))}
            <div className="mt-1.5 h-1.5 w-64 overflow-hidden rounded bg-emerald-200">
              <div className="h-full bg-emerald-600 transition-all" style={{ width: `${pct}%` }} />
            </div>
          </>
        ) : s.localCount ? (
          <>
            <b>{t.syncCount(num(s.localCount))}</b> · {t.syncUpdated}{" "}
            {s.syncedAt
              ? new Date(s.syncedAt).toLocaleString(locale, { dateStyle: "medium", timeStyle: "short", numberingSystem: "latn" })
              : "—"}
          </>
        ) : (
          <>{t.syncNone}</>
        )}
        {s.error && (
          <div className="mt-1 text-red-700">
            {t.syncFailed} {s.error}
          </div>
        )}
      </div>
      <button
        onClick={start}
        disabled={s.running}
        className="rounded-md border border-emerald-700 px-3 py-1.5 font-medium text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
      >
        {s.running ? t.syncButtonBusy : t.syncButton}
      </button>
    </div>
  );
}
