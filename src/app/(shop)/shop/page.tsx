import type { Metadata } from "next";
import Link from "next/link";
import { listCategories, listProducts, shopProducts } from "@/lib/catalog";
import { Card } from "@/components/card";
import { Sort } from "@/components/sort";
import { Icon } from "@/components/icon";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (v: unknown) => (typeof v === "string" ? v : "");
/** Fills whole rows of 2, 3 and 4. */
const STEP = 12;
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const slug = one((await searchParams).category), c = (await listCategories()).find((x) => x.slug === slug);
  return { title: c?.name ?? "Shop all" };
}
export default async function Shop({ searchParams }: Props) {
  const sp = await searchParams, category = one(sp.category), search = one(sp.q).trim(), sort = one(sp.sort);
  const [cats, items] = await Promise.all([listCategories(), !category && !search && (!sort || sort === "new") ? shopProducts() : listProducts({ category, search, sort })]);
  const n = Math.min(500, Math.max(STEP, Number(one(sp.show)) || STEP)), more = `/shop?${new URLSearchParams({ ...(category && { category }), ...(search && { q: search }), ...(sort && { sort }), show: String(n + STEP) })}`;
  const cat = cats.find((c) => c.slug === category);
  const href = (c: string) => `/shop?${new URLSearchParams({ ...(c && { category: c }), ...(sort && { sort }) })}`;
  return (
    <section className="paper full"><div className="wrap">
      <h1>{search ? `Results for “${search}”` : cat?.name ?? "Everything in the shop"}</h1>
      <form className="filters" action="/shop" id="search">
        {category && <input type="hidden" name="category" value={category} />}
        <label className="searchbox"><Icon n="search" /><span className="sr">Search</span><input name="q" type="search" defaultValue={search} placeholder="Search the shop" /></label>
        <Sort key={sort} value={sort} />
        <button className="btn ink">Search</button>
      </form>
      <nav className="chips" aria-label="Categories"><Link href={href("")} aria-current={!category ? "page" : undefined}>All</Link>{cats.filter((c) => c.n).map((c) => <Link key={c.id} href={href(c.slug)} aria-current={category === c.slug ? "page" : undefined}>{c.name} <small>{c.n}</small></Link>)}</nav>
      {items.length ? <><p className="count">{items.length} {items.length === 1 ? "product" : "products"}</p><div className="grid">{items.slice(0, n).map((p) => <Card key={p.id} p={p} />)}</div>
        {items.length > n && <Link href={more} scroll={false} replace className="btn showmore">Show more</Link>}</> : <div className="empty"><p>Nothing matches that. Try a shorter word, or ask us for a price.</p><Link href="/shop" className="btn gold">See everything</Link></div>}
    </div></section>
  );
}
