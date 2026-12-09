"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "ar" | "en";
const LANG_KEY = "pharmacy.lang";

const en = {
  appTitle: "Pharmacie Al-Nour · Invoices",
  appSubtitle: "Medicine names and public prices from the Lebanese Ministry of Public Health",
  newInvoice: "New invoice",
  downloadPdf: "Download PDF",
  creatingPdf: "Creating PDF…",
  confirmNew: "Start a new invoice? The current one will be cleared.",
  pdfFailed: "Could not create the PDF:",
  invoiceNo: "Invoice no.",
  date: "Date",
  dueFrom: "Due from (customer)",
  customerPlaceholder: "Customer name",
  addMedicines: "Add medicines",
  emptyLines: "Search above and press Enter to add a medicine to the invoice.",
  qty: "Qty",
  designation: "Designation",
  unitPrice: "Unit price (L.L.)",
  lineTotal: "Total",
  removeLine: "Remove line",
  addByHand: "+ Add a line by hand",
  total: "Total",
  ll: "L.L.",
  preview: "Preview",
  pages: (n: number) => `(${n} pages)`,
  paperYellow: "Yellow",
  paperWhite: "White",
  searchPlaceholder: "Search medicine by name or ingredient, e.g. panadol, amoxicillin…",
  searching: "searching…",
  searchFailed: "Search failed",
  noMedicine: "No medicine found in the MOPH list",
  generic: "generic",
  noPrice: "no price",
  syncRunning: (page: number, total: number | string, count: string) =>
    `Downloading the MOPH list… page ${page} of ${total} (${count} medicines)`,
  syncCount: (count: string) => `${count} medicines from MOPH`,
  syncUpdated: "prices updated",
  syncNone: "No local copy of the MOPH list yet: searches go live to moph.gov.lb. Download it for faster, offline search.",
  syncFailed: "Last update failed:",
  syncButton: "Update prices from MOPH",
  syncButtonBusy: "Updating…",
  switchTo: "العربية",
  loading: "Loading…",
};

const ar: typeof en = {
  appTitle: "صيدلية النور · الفواتير",
  appSubtitle: "أسماء الأدوية وأسعارها الرسمية من وزارة الصحة العامة اللبنانية",
  newInvoice: "فاتورة جديدة",
  downloadPdf: "تنزيل PDF",
  creatingPdf: "جارٍ إنشاء PDF…",
  confirmNew: "بدء فاتورة جديدة؟ سيتم مسح الفاتورة الحالية.",
  pdfFailed: "تعذّر إنشاء ملف PDF:",
  invoiceNo: "رقم الفاتورة",
  date: "التاريخ",
  dueFrom: "المطلوب من (الزبون)",
  customerPlaceholder: "اسم الزبون",
  addMedicines: "إضافة أدوية",
  emptyLines: "ابحث في الأعلى واضغط Enter لإضافة دواء إلى الفاتورة.",
  qty: "الكمية",
  designation: "الشرح",
  unitPrice: "السعر الإفرادي (ل.ل.)",
  lineTotal: "الإجمالي",
  removeLine: "حذف السطر",
  addByHand: "+ إضافة سطر يدويًا",
  total: "المجموع",
  ll: "ل.ل.",
  preview: "معاينة",
  pages: (n: number) => `(${n} صفحات)`,
  paperYellow: "أصفر",
  paperWhite: "أبيض",
  searchPlaceholder: "ابحث عن دواء بالاسم أو المادة الفعالة، مثل panadol أو amoxicillin…",
  searching: "جارٍ البحث…",
  searchFailed: "فشل البحث",
  noMedicine: "لم يُعثر على الدواء في لائحة وزارة الصحة",
  generic: "جنيسي",
  noPrice: "بدون سعر",
  syncRunning: (page, total, count) => `جارٍ تنزيل لائحة وزارة الصحة… الصفحة ${page} من ${total} (${count} دواء)`,
  syncCount: (count) => `${count} دواء من وزارة الصحة`,
  syncUpdated: "آخر تحديث للأسعار",
  syncNone: "لا توجد نسخة محلية من لائحة وزارة الصحة بعد: البحث يتم مباشرة على moph.gov.lb. نزّلها لبحث أسرع ويعمل دون إنترنت.",
  syncFailed: "فشل آخر تحديث:",
  syncButton: "تحديث الأسعار من وزارة الصحة",
  syncButtonBusy: "جارٍ التحديث…",
  switchTo: "English",
  loading: "جارٍ التحميل…",
};

export type Dict = typeof en;
const DICTS: Record<Lang, Dict> = { ar, en };

function readLang(): Lang {
  try {
    return localStorage.getItem(LANG_KEY) === "en" ? "en" : "ar";
  } catch {
    return "ar";
  }
}

const LangContext = createContext<{ lang: Lang; t: Dict; toggle: () => void }>({ lang: "ar", t: ar, toggle: () => {} });

/** Arabic is the default; the choice is remembered in this browser. Client-only (see InvoiceApp). */
export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(readLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {}
  }, [lang]);

  const toggle = () => setLang((l) => (l === "ar" ? "en" : "ar"));
  return <LangContext.Provider value={{ lang, t: DICTS[lang], toggle }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
