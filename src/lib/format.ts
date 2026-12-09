export const formatLL = (n: number) => Math.round(n).toLocaleString("en-US");

export const formatDate = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return y && m && d ? `${d}/${m}/${y}` : iso;
};

export const lineTotal = (qty: number, unit: number) => (qty || 0) * (unit || 0);

const ONES = [
  "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
  "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen",
];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const SCALES = ["", "Thousand", "Million", "Billion", "Trillion"];

function under1000(n: number): string {
  const parts: string[] = [];
  if (n >= 100) {
    parts.push(`${ONES[Math.floor(n / 100)]} Hundred`);
    n %= 100;
  }
  if (n >= 20) {
    parts.push(TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ""));
  } else if (n > 0) {
    parts.push(ONES[n]);
  }
  return parts.join(" ");
}

/** 1250000 -> "One Million Two Hundred Fifty Thousand" */
export function numberToWords(value: number): string {
  let n = Math.round(Math.abs(value));
  if (n === 0) return "Zero";
  const groups: string[] = [];
  let i = 0;
  while (n > 0 && i < SCALES.length) {
    const chunk = n % 1000;
    if (chunk) groups.unshift(`${under1000(chunk)}${SCALES[i] ? " " + SCALES[i] : ""}`);
    n = Math.floor(n / 1000);
    i++;
  }
  return groups.join(" ");
}

// ---- Arabic amount in words (تفقيط) ----
const AR_ONES = ["", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة"];
const AR_TEENS = ["عشرة", "أحد عشر", "اثنا عشر", "ثلاثة عشر", "أربعة عشر", "خمسة عشر", "ستة عشر", "سبعة عشر", "ثمانية عشر", "تسعة عشر"];
const AR_TENS = ["", "", "عشرون", "ثلاثون", "أربعون", "خمسون", "ستون", "سبعون", "ثمانون", "تسعون"];
const AR_HUNDREDS = ["", "مائة", "مئتان", "ثلاثمائة", "أربعمائة", "خمسمائة", "ستمائة", "سبعمائة", "ثمانمائة", "تسعمائة"];
// [singular, dual, plural (3-10)]
const AR_SCALES: [string, string, string][] = [
  ["", "", ""],
  ["ألف", "ألفان", "آلاف"],
  ["مليون", "مليونان", "ملايين"],
  ["مليار", "ملياران", "مليارات"],
  ["تريليون", "تريليونان", "تريليونات"],
];

function arUnder1000(n: number): string {
  const parts: string[] = [];
  if (n >= 100) {
    parts.push(AR_HUNDREDS[Math.floor(n / 100)]);
    n %= 100;
  }
  if (n >= 20) {
    parts.push(n % 10 ? `${AR_ONES[n % 10]} و${AR_TENS[Math.floor(n / 10)]}` : AR_TENS[Math.floor(n / 10)]);
  } else if (n >= 10) {
    parts.push(AR_TEENS[n - 10]);
  } else if (n > 0) {
    parts.push(AR_ONES[n]);
  }
  return parts.join(" و");
}

/** 2500000 -> "مليونان وخمسمائة ألف" */
export function numberToArabicWords(value: number): string {
  let n = Math.round(Math.abs(value));
  if (n === 0) return "صفر";
  const groups: string[] = [];
  for (let i = 0; n > 0 && i < AR_SCALES.length; i++) {
    const chunk = n % 1000;
    n = Math.floor(n / 1000);
    if (!chunk) continue;
    if (i === 0) {
      groups.unshift(arUnder1000(chunk));
      continue;
    }
    // The last two digits decide the scale word's form: 702,000 = سبعمائة وألفان, 703,000 = سبعمائة وثلاثة آلاف.
    const [one, two, many] = AR_SCALES[i];
    const hundreds = AR_HUNDREDS[Math.floor(chunk / 100)];
    const rest = chunk % 100;
    let tail: string;
    if (rest === 0) tail = one;
    else if (rest === 1) tail = one;
    else if (rest === 2) tail = two;
    else if (rest <= 10) tail = `${arUnder1000(rest)} ${many}`;
    else tail = `${arUnder1000(rest)} ${one}`;
    groups.unshift(!hundreds ? tail : rest === 0 ? `${hundreds} ${tail}` : `${hundreds} و${tail}`);
  }
  return groups.join(" و");
}
