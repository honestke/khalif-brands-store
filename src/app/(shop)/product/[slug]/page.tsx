import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, shopProducts } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { HELLO, TEXT_MAX, wa } from "@/lib/shared";
import { currentUser } from "@/lib/auth";
import { ProductView } from "@/components/productview";
import { Card } from "@/components/card";

/** From the saved copy; only a hidden or unknown product needs the database. */
const find = async (slug: string) => (await shopProducts()).find((p) => p.slug === slug) ?? getProduct("slug", slug);
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find((await params).slug);
  if (!p?.active) return { title: "Product", robots: { index: false } };
  return { title: p.name, description: p.description.slice(0, 160), ...(p.photos[0] && { openGraph: { images: [p.photos[0].url] } }) };
}
export default async function ProductPage({ params, searchParams }: Props) {
  const { text } = await searchParams;
  const p = await find((await params).slug);
  if (!p || (!p.active && !(await currentUser()))) notFound();
  const [s, all] = await Promise.all([getSettings(), shopProducts()]);
  const more = all.filter((x) => x.id !== p.id && (!p.category_id || x.category_id === p.category_id)).slice(0, 4);
  return (
    <section className="paper full"><div className="wrap">
      {!p.active && <p className="note">Hidden from customers. Only you can see this page while you&apos;re signed in.</p>}
      <ProductView p={p} start={typeof text === "string" && p.personal ? text.slice(0, TEXT_MAX) : ""}
        head={<>{p.category && <Link href={`/shop?category=${p.category_slug}`} className="crumb">{p.category}</Link>}<h1>{p.name}</h1><p className="desc">{p.description}</p></>}
        foot={<><a className="btn line wide" href={wa(s.whatsapp, `${HELLO}. I'm asking about the ${p.name}.`)}>Ask on WhatsApp</a>
          <ul className="facts"><li>Pick it up in Nairobi, or we deliver.</li>{p.personal && <li>{s.exchange}</li>}</ul></>} />
      {more.length > 0 && <><h2 className="also">More like this</h2><div className="grid">{more.map((x) => <Card key={x.id} p={x} />)}</div></>}
    </div></section>
  );
}
