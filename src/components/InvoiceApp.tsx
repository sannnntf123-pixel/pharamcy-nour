"use client";

import dynamic from "next/dynamic";

// The app reads the invoice number and language from localStorage, so it renders in the browser only.
export const InvoiceApp = dynamic(
  async () => {
    const [{ InvoiceEditor }, { LangProvider }] = await Promise.all([import("./InvoiceEditor"), import("@/lib/i18n")]);
    return function App() {
      return (
        <LangProvider>
          <InvoiceEditor />
        </LangProvider>
      );
    };
  },
  { ssr: false, loading: () => <p className="p-8 text-stone-500">جارٍ التحميل…</p> },
);
