import type { Metadata } from "next";
import { Inter, IBM_Plex_Sans_Arabic, Dosis, Noto_Naskh_Arabic, Share_Tech_Mono } from "next/font/google";
import "./globals.css";

// Interface: Arabic face first, Latin face for English, numbers and medicine names.
const inter = Inter({ variable: "--font-ui-latin", subsets: ["latin"] });
const plexArabic = IBM_Plex_Sans_Arabic({ variable: "--font-ui-arabic", subsets: ["arabic"], weight: ["400", "500", "600", "700"] });
// Receipt: rounded, slightly condensed face close to the one printed on the pad.
const dosis = Dosis({ variable: "--font-form", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const arabic = Noto_Naskh_Arabic({ variable: "--font-arabic", subsets: ["arabic"], weight: ["400", "600", "700"] });
// Numbering-machine look for the red invoice number.
const number = Share_Tech_Mono({ variable: "--font-number", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: "صيدلية النور · الفواتير",
  description: "فواتير صيدلية النور بأسعار وزارة الصحة العامة اللبنانية، مع تنزيلها كملف PDF",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // Arabic is the default; the app switches lang/dir on the client when English is chosen.
    <html
      lang="ar"
      dir="rtl"
      className={`${inter.variable} ${plexArabic.variable} ${dosis.variable} ${arabic.variable} ${number.variable} antialiased`}
    >
      <body className="min-h-screen bg-stone-100 text-stone-900" style={{ fontFamily: "var(--font-ui-latin), var(--font-ui-arabic), sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
