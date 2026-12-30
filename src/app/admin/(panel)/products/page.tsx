import Link from "next/link";
import { ownerPage } from "@/lib/auth";
import { listProducts } from "@/lib/catalog";
import { ksh, type Product } from "@/lib/shared";
import { Art } from "@/components/art";

const SHOW: Record<string, [string, (p: Product) => boolean]> = {
  all: ["All", () => true], live: ["On the website", (p) => p.active], hidden: ["Hidden", (p) => !p.active], nophoto: ["Need a photo", (p) => !p.photos.length], low: ["Low stock", (p) => p.stock !== null && p.stock <= 2],
};
export default async function Products({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await ownerPage();
  const sp = await searchParams, show = Object.hasOwn(SHOW, String(sp.show)) ? String(sp.show) : "all", find = String(sp.q ?? "").trim();
  const items = (await listProducts({ all: true, search: find })).filter(SHOW[show][1]);
  return (
    <>
      <div className="bar"><h1>Products</h1><Link className="btn gold" href="/admin/products/new">Add product</Link></div>
      <form className="filters"><label className="searchbox"><span className="sr">Search products</span><input name="q" type="search" defaultValue={find} placeholder="Search products" /></label><button className="btn">Search</button></form>
      <nav className="chips" aria-label="Filter products">{Object.entries(SHOW).map(([k, [label]]) => <Link key={k} href={`/admin/products?show=${k}`} aria-current={k === show ? "page" : undefined}>{label}</Link>)}</nav>
      <div className="box">{items.length ? <ul className="rows">{items.map((p) => <li key={p.id}><Link href={`/admin/products/${p.id}`}><div className="lightbox">{p.photos[0] ? <img src={p.photos[0].small} alt="" /> : <Art kind={p.art} seed={p.id} />}</div><span><b>{p.name}</b><small>{p.category ?? "No category"}{p.stock !== null && `, ${p.stock} in stock`}</small></span><span>{ksh(p.price)}</span><span className={`pill ${p.active ? "live" : ""}`}>{p.active ? "Live" : "Hidden"}</span></Link></li>)}</ul> : <p>No products here.</p>}</div>
    </>
  );
}
