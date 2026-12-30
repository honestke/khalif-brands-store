import type { Metadata } from "next";
import { shopAreas } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { Cart } from "@/components/cart";

export const metadata: Metadata = { title: "Your bag", robots: { index: false } };
export default async function CartPage() {
  const [areas, s] = await Promise.all([shopAreas(), getSettings()]);
  return <section className="paper full"><div className="wrap"><h1>Your bag</h1><Cart areas={areas} exchange={s.exchange} /></div></section>;
}
