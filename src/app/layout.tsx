import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import { getSettings } from "@/lib/settings";
import { siteUrl } from "@/lib/mpesa";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--display", weight: "variable" });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--body", weight: "variable" });
export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#ffffff" };

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return { metadataBase: new URL(siteUrl()), title: { default: `${s.name} | Print, design and branding in Nairobi`, template: `%s | ${s.name}` }, description: s.heroText, openGraph: { siteName: s.name, type: "website", locale: "en_KE" } };
}
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={`${display.variable} ${body.variable}`}><body>{children}</body></html>;
}
