import "server-only";
import { q, type Row } from "./db";
import { saved } from "./saved";
import { small, urlOf, videoUrl } from "./storage";
import type { Area, Category, Product } from "./shared";

const BASE = "select p.*, c.name as category, c.slug as category_slug from products p left join categories c on c.id=p.category_id";
/** Only what the page needs: this object is sent to the browser. */
export const toProduct = (r: Row): Product => ({
  id: r.id, name: r.name, slug: r.slug, description: r.description, price: r.price, compare_at: r.compare_at, category_id: r.category_id,
  option_name: r.option_name, options: r.options, personal: r.personal, art: r.art, video: r.video_file ? { key: r.video_file, url: videoUrl(r.video_file) } : null, stock: r.stock, active: r.active, featured: r.featured,
  category: r.category, category_slug: r.category_slug, photos: (r.photos as string[]).map((key) => ({ key, url: urlOf(key), small: urlOf(small(key)) })),
});

const SORTS: Record<string, string> = { new: "p.created_at desc", low: "p.price, p.id", high: "p.price desc, p.id" };
export async function listProducts(f: { category?: string; search?: string; sort?: string; featured?: boolean; all?: boolean; ids?: number[]; limit?: number } = {}) {
  const rows = await q(
    `${BASE} where ($1 or p.active) and ($2='' or c.slug=$2) and ($3='' or p.name ilike $3 or p.description ilike $3 or c.name ilike $3)
     and (not $4 or p.featured) and ($5::int[] is null or p.id = any($5::int[]))
     order by (p.stock is not null and p.stock=0), ${SORTS[f.sort ?? ""] ?? SORTS.new}, p.id limit ${f.limit ?? 500}`,
    [!!f.all, f.category ?? "", f.search ? `%${f.search.slice(0, 80).replace(/[%_\\]/g, "\\$&")}%` : "", !!f.featured, f.ids ?? null],
  );
  return rows.map(toProduct);
}
export async function getProduct(by: "slug" | "id", value: string | number) {
  const r = (await q(`${BASE} where p.${by}=$1`, [value]))[0];
  return r && toProduct(r);
}
export const listCategories = saved("categories", () =>
  q<Category>(
    "select c.id, c.name, c.slug, c.blurb, c.art, (select count(*)::int from products p where p.category_id=c.id and p.active) as n from categories c order by c.sort, c.id"));

/** Everything customers can buy, newest first. */
export const shopProducts = saved("products", () => listProducts());
export const shopAreas = saved("areas", () => listAreas());
export const listAreas = (all = false) => q<Area>("select id, name, fee, pickup, note, active from areas where $1 or active order by sort, id", [all]);
