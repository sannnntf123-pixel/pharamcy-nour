import type { Metadata } from "next";
import { Inter, Dosis, Noto_Naskh_Arabic, Share_Tech_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-ui", subsets: ["latin"] });
// Rounded, slightly condensed face close to the one printed on the pad.
const dosis = Dosis({ variable: "--font-form", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const arabic = Noto_Naskh_Arabic({ variable: "--font-arabic", subsets: ["arabic"], weight: ["400", "600", "700"] });
// Numbering-machine look for the red invoice number.
const number = Share_Tech_Mono({ variable: "--font-number", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: "Pharmacie Al-Nour · Invoices",
  description: "Fill pharmacy invoices with MOPH Lebanon medicine prices and export them as PDF",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${dosis.variable} ${arabic.variable} ${number.variable} antialiased`}>
      <body className="min-h-screen bg-stone-100 font-[family-name:var(--font-ui)] text-stone-900">{children}</body>
    </html>
  );
}
