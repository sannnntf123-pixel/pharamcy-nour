"use client";

import { useMemo, useState } from "react";
import type { Invoice, InvoiceLine, Medicine } from "@/lib/types";
import { formatLL, lineTotal } from "@/lib/format";
import { Receipt, ROWS_PER_PAGE } from "./Receipt";
import { MedicineSearch } from "./MedicineSearch";
import { SyncPanel } from "./SyncPanel";

const NEXT_NO_KEY = "pharmacy.nextInvoiceNumber";
const FIRST_NUMBER = 30853; // first unused number on the paper pad
const PAPERS = { yellow: "#fbf7cf", white: "#ffffff" } as const;

const pad = (n: number) => String(n).padStart(6, "0");
const today = () => new Date().toLocaleDateString("en-CA"); // yyyy-mm-dd, local time
const uid = () => Math.random().toString(36).slice(2, 10);

function readNextNumber() {
  try {
    const v = Number(localStorage.getItem(NEXT_NO_KEY));
    return v > 0 ? v : FIRST_NUMBER;
  } catch {
    return FIRST_NUMBER;
  }
}

function designationFor(m: Medicine) {
  return [m.name, m.dosage, m.form].filter(Boolean).join(" ");
}

export function InvoiceEditor() {
  // Rendered client-only (see InvoiceApp), so localStorage is safe to read here.
  const [invoice, setInvoice] = useState<Invoice>(() => ({ number: pad(readNextNumber()), date: today(), dueFrom: "", lines: [] }));
  const [paper, setPaper] = useState<keyof typeof PAPERS>("yellow");
  const [busy, setBusy] = useState(false);

  const total = useMemo(() => invoice.lines.reduce((s, l) => s + lineTotal(l.qty, l.unitPrice), 0), [invoice.lines]);

  const pages = useMemo(() => {
    const chunks: InvoiceLine[][] = [];
    for (let i = 0; i < invoice.lines.length; i += ROWS_PER_PAGE) chunks.push(invoice.lines.slice(i, i + ROWS_PER_PAGE));
    return chunks.length ? chunks : [[]];
  }, [invoice.lines]);

  const update = (patch: Partial<Invoice>) => setInvoice((inv) => ({ ...inv, ...patch }));
  const updateLine = (key: string, patch: Partial<InvoiceLine>) =>
    setInvoice((inv) => ({ ...inv, lines: inv.lines.map((l) => (l.key === key ? { ...l, ...patch } : l)) }));
  const removeLine = (key: string) => setInvoice((inv) => ({ ...inv, lines: inv.lines.filter((l) => l.key !== key) }));

  const addMedicine = (m: Medicine) =>
    setInvoice((inv) => {
      const existing = inv.lines.find((l) => l.medicineId === m.id);
      if (existing) {
        return { ...inv, lines: inv.lines.map((l) => (l === existing ? { ...l, qty: l.qty + 1 } : l)) };
      }
      return {
        ...inv,
        lines: [...inv.lines, { key: uid(), qty: 1, designation: designationFor(m), unitPrice: m.price ?? 0, medicineId: m.id }],
      };
    });

  const addCustom = () =>
    setInvoice((inv) => ({ ...inv, lines: [...inv.lines, { key: uid(), qty: 1, designation: "", unitPrice: 0 }] }));

  const newInvoice = () => {
    if (invoice.lines.length && !confirm("Start a new invoice? The current one will be cleared.")) return;
    setInvoice({ number: pad(readNextNumber()), date: today(), dueFrom: "", lines: [] });
  };

  const downloadPdf = async () => {
    setBusy(true);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import("html2canvas-pro"), import("jspdf")]);
      await document.fonts.ready;
      const nodes = document.querySelectorAll<HTMLElement>("#receipt-pages .receipt-page");
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a5", compress: true });
      for (let i = 0; i < nodes.length; i++) {
        const canvas = await html2canvas(nodes[i], { scale: 3, backgroundColor: PAPERS[paper], useCORS: true });
        if (i > 0) pdf.addPage("a5", "portrait");
        pdf.addImage(canvas.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, 148, 210);
      }
      pdf.setProperties({ title: `Invoice ${invoice.number}`, creator: "Pharmacie Al-Nour" });
      pdf.save(`invoice-${invoice.number}.pdf`);

      // Remember that this number has been used.
      const used = Number(invoice.number);
      if (used >= readNextNumber()) {
        try {
          localStorage.setItem(NEXT_NO_KEY, String(used + 1));
        } catch {}
      }
    } catch (e) {
      alert(`Could not create the PDF: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  const input =
    "w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20";

  return (
    <div className="mx-auto grid max-w-[1400px] gap-6 p-4 lg:grid-cols-[minmax(0,1fr)_600px] lg:p-6">
      {/* Left: form */}
      <section className="space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-stone-900">Pharmacie Al-Nour · Invoices</h1>
            <p className="text-sm text-stone-500">Medicine names and public prices from the Lebanese Ministry of Public Health</p>
          </div>
          <div className="flex gap-2">
            <button onClick={newInvoice} className="rounded-md border border-stone-300 bg-white px-4 py-2 text-sm font-medium hover:bg-stone-50">
              New invoice
            </button>
            <button
              onClick={downloadPdf}
              disabled={busy}
              className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {busy ? "Creating PDF…" : "Download PDF"}
            </button>
          </div>
        </header>

        <SyncPanel />

        <div className="grid gap-3 rounded-xl border border-stone-200 bg-white p-4 sm:grid-cols-3">
          <label className="text-sm">
            <span className="mb-1 block font-medium text-stone-700">Invoice no.</span>
            <input className={input} value={invoice.number} onChange={(e) => update({ number: e.target.value.replace(/\D/g, "").slice(0, 8) })} />
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium text-stone-700">Date</span>
            <input type="date" className={input} value={invoice.date} onChange={(e) => update({ date: e.target.value })} />
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium text-stone-700">Due from (customer)</span>
            <input className={input} value={invoice.dueFrom} maxLength={60} onChange={(e) => update({ dueFrom: e.target.value })} placeholder="Customer name" />
          </label>
        </div>

        <div className="space-y-3 rounded-xl border border-stone-200 bg-white p-4">
          <h2 className="font-semibold text-stone-800">Add medicines</h2>
          <MedicineSearch onPick={addMedicine} />

          {invoice.lines.length === 0 ? (
            <p className="py-6 text-center text-sm text-stone-500">Search above and press Enter to add a medicine to the invoice.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-stone-200 text-left text-stone-500">
                    <th className="w-20 py-2 pr-2 font-medium">Qty</th>
                    <th className="py-2 pr-2 font-medium">Designation</th>
                    <th className="w-36 py-2 pr-2 font-medium">Unit price (L.L.)</th>
                    <th className="w-32 py-2 pr-2 text-right font-medium">Total</th>
                    <th className="w-8" />
                  </tr>
                </thead>
                <tbody>
                  {invoice.lines.map((l) => (
                    <tr key={l.key} className="border-b border-stone-100">
                      <td className="py-1.5 pr-2">
                        <input
                          type="number"
                          min={1}
                          className={input}
                          value={l.qty}
                          onChange={(e) => updateLine(l.key, { qty: Math.max(0, Math.min(9999, Number(e.target.value) || 0)) })}
                        />
                      </td>
                      <td className="py-1.5 pr-2">
                        <input className={input} value={l.designation} maxLength={70} onChange={(e) => updateLine(l.key, { designation: e.target.value })} />
                      </td>
                      <td className="py-1.5 pr-2">
                        <input
                          inputMode="numeric"
                          className={`${input} text-right tabular-nums`}
                          value={formatLL(l.unitPrice)}
                          onChange={(e) => updateLine(l.key, { unitPrice: Number(e.target.value.replace(/\D/g, "").slice(0, 12)) || 0 })}
                        />
                      </td>
                      <td className="py-1.5 pr-2 text-right font-semibold tabular-nums">{formatLL(lineTotal(l.qty, l.unitPrice))}</td>
                      <td className="py-1.5 text-right">
                        <button onClick={() => removeLine(l.key)} className="rounded px-2 py-1 text-stone-400 hover:bg-red-50 hover:text-red-600" aria-label="Remove line">
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button onClick={addCustom} className="text-sm font-medium text-emerald-700 hover:underline">
              + Add a line by hand
            </button>
            <div className="text-lg font-bold tabular-nums">Total: {formatLL(total)} L.L.</div>
          </div>
        </div>
      </section>

      {/* Right: live receipt */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-stone-800">
            Preview {pages.length > 1 && <span className="text-sm font-normal text-stone-500">({pages.length} pages)</span>}
          </h2>
          <div className="flex rounded-md border border-stone-300 bg-white p-0.5 text-sm">
            {(Object.keys(PAPERS) as (keyof typeof PAPERS)[]).map((p) => (
              <button
                key={p}
                onClick={() => setPaper(p)}
                className={`rounded px-3 py-1 capitalize ${paper === p ? "bg-stone-800 text-white" : "text-stone-600"}`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
        <div id="receipt-pages" className="space-y-4 overflow-x-auto">
          {pages.map((lines, i) => (
            <div key={i} className="w-fit shadow-lg ring-1 ring-black/5">
              <Receipt invoice={invoice} lines={lines} pageIndex={i} pageCount={pages.length} grandTotal={total} paper={PAPERS[paper]} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
