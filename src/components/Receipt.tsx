import type { CSSProperties } from "react";
import type { Invoice, InvoiceLine } from "@/lib/types";
import { formatDate, formatLL, lineTotal, numberToArabicWords, numberToWords } from "@/lib/format";
import type { Lang } from "@/lib/i18n";

/** Rows printed on one sheet of the pad. */
export const ROWS_PER_PAGE = 15;

// One A5 sheet (148 x 210 mm) at 96 dpi.
const W = 560;
const H = 794;

const WORDS_LINE = 19; // px per ruled line under "Only / فقط"
const INK = "#2b2b2b";
const RED = "#b3263a";
const BAND = "#c9c8b4";

type Props = {
  invoice: Invoice;
  lines: InvoiceLine[];
  pageIndex: number;
  pageCount: number;
  grandTotal: number;
  paper: string;
  lang: Lang;
};

const ar: CSSProperties = { fontFamily: "var(--font-arabic)", direction: "rtl" };
const dashed = `1px dashed #8a8a7a`;

export function Receipt({ invoice, lines, pageIndex, pageCount, grandTotal, paper, lang }: Props) {
  const isLast = pageIndex === pageCount - 1;
  const inWords =
    !isLast || grandTotal <= 0
      ? ""
      : lang === "ar"
        ? `${numberToArabicWords(grandTotal)} ليرة لبنانية لا غير`
        : `${numberToWords(grandTotal)} Lebanese Pounds`;
  const rows = Array.from({ length: ROWS_PER_PAGE }, (_, i) => lines[i]);

  return (
    <div
      className="receipt-page"
      style={{
        width: W,
        height: H,
        background: paper,
        color: INK,
        fontFamily: "var(--font-form)",
        padding: "22px 26px 18px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        position: "relative",
      }}
    >
      {/* Letterhead */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div style={{ width: 210, textAlign: "center", lineHeight: 1.35 }}>
          <div style={{ fontSize: 19, fontWeight: 700, letterSpacing: 0.5 }}>PHARMACIE AL - NOUR</div>
          <div style={{ fontSize: 13 }}>Dr. Ph. Ali Al Tofayli</div>
          <div style={{ fontSize: 9.5 }}>Baalbeck- A Proximite Sud de La Perfecture</div>
          <div style={{ fontSize: 11 }}>Phone: 08/374494</div>
        </div>
        <Caduceus />
        <div style={{ ...ar, width: 200, textAlign: "center", lineHeight: 1.5 }}>
          <div style={{ fontSize: 21, fontWeight: 700 }}>صيدلية النور</div>
          <div style={{ fontSize: 12 }}>د. صيدلي علي الطفيلي</div>
          <div style={{ fontSize: 12 }}>بعلبك - جوار السراي الحكومي</div>
          <div style={{ fontSize: 12 }}>هاتف: ٠٨/٣٧٤٤٩٤</div>
        </div>
      </div>

      {/* INVOICE band */}
      <div
        style={{
          marginTop: 10,
          background: BAND,
          borderTop: `2px solid ${INK}`,
          borderBottom: `2px solid ${INK}`,
          height: 40,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 18px",
        }}
      >
        <span style={{ fontSize: 17, letterSpacing: 1 }}>INVOICE</span>
        <span style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ color: RED, fontSize: 24, letterSpacing: 2, fontFamily: "var(--font-number)" }}>
            {invoice.number}
          </span>
          <span style={{ ...ar, fontSize: 18 }}>فاتورة</span>
        </span>
      </div>

      {/* Date / Due from */}
      <div style={{ padding: "8px 30px 6px", fontSize: 14 }}>
        <FieldLine label="Date" arLabel="التاريخ" value={formatDate(invoice.date)} />
        <FieldLine label="Due from" arLabel="المطلوب من" value={invoice.dueFrom} />
      </div>

      {/* Items table */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", border: `1.5px solid ${INK}`, borderTop: "none" }}>
        <div style={{ display: "flex", background: BAND, borderTop: `1.5px solid ${INK}`, borderBottom: `1.5px solid ${INK}`, height: 38 }}>
          <HeadCell w={68} en="Qunt" arText="الكمية" />
          <HeadCell flex en="Designation" arText="الشـــرح" />
          <HeadCell w={104} en="Unit Price" arText="السعر الإفرادي" />
          <HeadCell w={104} en="Total Price" arText="السعر الإجمالي" last />
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          {rows.map((line, i) => (
            <div key={i} style={{ flex: 1, display: "flex", borderBottom: dashed, fontSize: 12 }}>
              <Cell w={68} center>{line ? line.qty : ""}</Cell>
              <Cell flex>{line?.designation ?? ""}</Cell>
              <Cell w={104} right>{line ? formatLL(line.unitPrice) : ""}</Cell>
              <Cell w={104} right last>{line ? formatLL(lineTotal(line.qty, line.unitPrice)) : ""}</Cell>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div style={{ display: "flex", marginTop: 0 }}>
        <div style={{ flex: 1, paddingTop: 10, fontSize: 13 }}>
          Signature &amp; Stamp / <span style={ar}>الختم و التوقيع</span>
        </div>
        <div
          style={{
            width: 224,
            borderLeft: `1.5px solid ${INK}`,
            borderBottom: `1.5px solid ${INK}`,
            background: BAND,
            height: 34,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 10px",
            fontSize: 13,
          }}
        >
          <span>
            Total / <span style={ar}>المجموع</span>
          </span>
          <span style={{ fontSize: 13, fontWeight: 700 }}>
            {isLast ? `${formatLL(grandTotal)} L.L.` : lang === "ar" ? <span style={ar}>يتبع</span> : "carried over"}
          </span>
        </div>
      </div>
      {/* Two ruled lines for the amount in words; long amounts wrap onto the second line. */}
      <div style={{ marginLeft: "auto", width: 400, marginTop: 4, display: "flex", gap: 6, fontSize: 11 }}>
        <div
          style={{
            flex: 1,
            height: 2 * WORDS_LINE,
            lineHeight: `${WORDS_LINE}px`,
            overflow: "hidden",
            backgroundImage: `repeating-linear-gradient(to bottom, transparent 0 ${WORDS_LINE - 1}px, #a3a38f ${WORDS_LINE - 1}px ${WORDS_LINE}px)`,
            ...(lang === "ar" ? { ...ar, textAlign: "right", fontSize: 11 } : { paddingLeft: 4 }),
          }}
        >
          {inWords}
        </div>
        <span style={{ fontSize: 13, lineHeight: `${WORDS_LINE}px`, whiteSpace: "nowrap" }}>
          Only / <span style={ar}>فقط</span>
        </span>
      </div>

      {pageCount > 1 && (
        <div style={{ position: "absolute", bottom: 6, left: 26, fontSize: 9, color: "#777" }}>
          Page {pageIndex + 1} / {pageCount}
        </div>
      )}
    </div>
  );
}

function FieldLine({ label, arLabel, value }: { label: string; arLabel: string; value: string }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 24 }}>
      <span style={{ width: 70 }}>{label}</span>
      <span style={{ flex: 1, borderBottom: dashed, fontSize: 13, paddingLeft: 6, paddingBottom: 1, fontWeight: 600 }}>
        {value}
      </span>
      <span style={{ ...ar, width: 70, textAlign: "right" }}>{arLabel}</span>
    </div>
  );
}

function HeadCell({ en, arText, w, flex, last }: { en: string; arText: string; w?: number; flex?: boolean; last?: boolean }) {
  return (
    <div
      style={{
        width: w,
        flex: flex ? 1 : undefined,
        borderRight: last ? "none" : `1.5px solid #2b2b2b`,
        textAlign: "center",
        lineHeight: 1.1,
        paddingTop: 3,
      }}
    >
      <div style={{ ...ar, fontSize: 10.5, direction: "rtl" }}>{arText}</div>
      <div style={{ fontSize: 12.5 }}>{en}</div>
    </div>
  );
}

function Cell({
  children,
  w,
  flex,
  center,
  right,
  last,
}: {
  children: React.ReactNode;
  w?: number;
  flex?: boolean;
  center?: boolean;
  right?: boolean;
  last?: boolean;
}) {
  return (
    <div
      style={{
        width: w,
        flex: flex ? 1 : undefined,
        minWidth: 0,
        borderRight: last ? "none" : `1.5px solid #2b2b2b`,
        display: "flex",
        alignItems: "center",
        justifyContent: center ? "center" : right ? "flex-end" : "flex-start",
        padding: "0 6px",
        overflow: "hidden",
        whiteSpace: "nowrap",
        textOverflow: "ellipsis",
        fontWeight: 600,
      }}
    >
      <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{children}</span>
    </div>
  );
}

/** Bowl of Hygieia with a snake, like the pad's emblem. */
function Caduceus() {
  return (
    <svg width="70" height="88" viewBox="0 0 70 88" aria-hidden>
      <g fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round">
        <path d="M35 10 V80" />
        <path d="M27 80 H43" />
        <path d="M35 4 c-10 0 -12 8 -4 11 c8 3 10 9 2 13 c-9 4 -10 10 -2 14 c6 3 8 7 4 10" />
      </g>
      <path d="M8 44 H62 C60 58 48 64 35 64 C22 64 10 58 8 44 Z" fill={INK} />
      <circle cx="32" cy="5" r="3" fill={INK} />
    </svg>
  );
}
