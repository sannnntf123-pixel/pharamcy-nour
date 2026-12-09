"use client";

import dynamic from "next/dynamic";

// The editor reads the next invoice number from localStorage, so it renders in the browser only.
export const InvoiceApp = dynamic(() => import("./InvoiceEditor").then((m) => m.InvoiceEditor), {
  ssr: false,
  loading: () => <p className="p-8 text-stone-500">Loading…</p>,
});
