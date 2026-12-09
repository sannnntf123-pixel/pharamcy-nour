"use client";

import { useEffect, useRef, useState } from "react";
import type { Medicine } from "@/lib/types";
import { formatLL } from "@/lib/format";

export function MedicineSearch({ onPick }: { onPick: (m: Medicine) => void }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Medicine[]>([]);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!q.trim()) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/medicines?q=${encodeURIComponent(q)}`, { signal: ctrl.signal });
        const data = await res.json();
        setResults(data.results ?? []);
        setError(data.error ?? null);
        setActive(0);
        setOpen(true);
      } catch (e) {
        if ((e as Error).name !== "AbortError") setError("Search failed");
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  // Results only make sense for a non-empty query.
  const shown = q.trim() ? results : [];

  const pick = (m: Medicine) => {
    onPick(m);
    setQ("");
    setResults([]);
    setOpen(false);
    inputRef.current?.focus();
  };

  return (
    <div className="relative">
      <input
        ref={inputRef}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => shown.length && setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (!open || !shown.length) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => Math.min(a + 1, shown.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === "Enter") {
            e.preventDefault();
            pick(shown[active]);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
        placeholder="Search medicine by name or ingredient, e.g. panadol, amoxicillin…"
        className="w-full rounded-lg border border-stone-300 bg-white px-4 py-3 text-base shadow-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
        autoComplete="off"
      />
      {loading && <span className="absolute right-3 top-3.5 text-xs text-stone-400">searching…</span>}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
      {open && q.trim() && (
        <ul className="absolute z-20 mt-1 max-h-96 w-full overflow-auto rounded-lg border border-stone-200 bg-white shadow-lg">
          {shown.length === 0 && !loading && <li className="px-4 py-3 text-sm text-stone-500">No medicine found in the MOPH list</li>}
          {shown.map((m, i) => (
            <li
              key={m.id}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(m);
              }}
              onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-start justify-between gap-3 px-4 py-2 ${i === active ? "bg-emerald-50" : ""}`}
            >
              <div className="min-w-0">
                <div className="font-semibold text-stone-900">
                  {m.name}{" "}
                  <span className="text-xs font-normal text-stone-500">
                    {m.dosage} · {m.form} {m.bg === "G" ? "· generic" : ""}
                  </span>
                </div>
                <div className="truncate text-xs text-stone-500">{m.ingredients}</div>
              </div>
              <div className="shrink-0 text-right text-sm font-semibold tabular-nums text-emerald-800">
                {m.price != null ? `${formatLL(m.price)} L.L.` : "no price"}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
