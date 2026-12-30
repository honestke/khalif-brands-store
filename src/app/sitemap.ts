import type { MetadataRoute } from "next";
import { listCategories, shopProducts } from "@/lib/catalog";
import { siteUrl } from "@/lib/mpesa";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [cats, all] = await Promise.all([listCategories(), shopProducts()]);
  return ["/", "/shop", "/quote", ...cats.filter((c) => c.n).map((c) => `/shop?category=${c.slug}`), ...all.map((p) => `/product/${p.slug}`)].map((u) => ({ url: siteUrl() + u }));
}
