import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { listCategories, shopProducts } from "@/lib/catalog";
import { HELLO, ksh, nice, wa } from "@/lib/shared";
import { Maker } from "@/components/maker";
import { Card } from "@/components/card";
import { Swipe } from "@/components/swipe";
import { printable, Thumb } from "@/components/photo";

export default async function Home() {
  const [s, cats, all] = await Promise.all([getSettings(), listCategories(), shopProducts()]);
  const picks = all.filter((p) => p.featured).slice(0, 12), show = picks.length ? picks : all.slice(0, 12);
  const things = [["signature-custom-tee", "T-shirt"], ["custom-hoodie", "Hoodie"], ["branded-ceramic-mug", "Mug"], ["personalised-phone-cover", "Phone cover"]].flatMap(([slug, label]) => {
    const p = all.find((x) => x.slug === slug && x.personal && x.stock !== 0), photo = p?.photos.find((x) => printable(x.key));
    return p && photo ? [{ label, slug, price: ksh(p.price), photo: { key: photo.key, url: photo.url } }] : [];
  });
  const art = all.filter((p) => p.category_slug === "art-collection");
  return (
    <>
      <Maker things={things}><h1>{s.heroTitle}</h1><p>{s.heroText}</p></Maker>
      {art.length > 0 && <section className="paper art"><div className="wrap">
        <Swipe title="Our own art, on shirts and hoodies" more={<Link href="/shop?category=art-collection">See all {art.length}</Link>}>{art.map((p) => <Card key={p.id} p={p} />)}</Swipe>
      </div></section>}
      <section className="paper"><div className="wrap">
        <div className="head"><h2>What we make</h2><Link href="/quote">Need something else? Get a price</Link></div>
        <ul className="tiles">{cats.filter((c) => c.n && c.slug !== "art-collection").map((c) => { const photo = all.find((x) => x.category_id === c.id && x.photos[0])?.photos[0].small; return (
          <li key={c.id}><Link href={`/shop?category=${c.slug}`}><span className="pic"><Thumb src={photo} /></span><span><b>{c.name}</b>{c.blurb && <small>{c.blurb}</small>}</span></Link></li>); })}</ul>
      </div></section>
      <section className="paper pale"><div className="wrap">
        <Swipe title="Popular right now" more={<Link href="/shop">See all {all.length}</Link>}>
          {show.map((p) => <Card key={p.id} p={p} />)}
          <Link href="/shop" className="allcard">See everything in the shop</Link>
        </Swipe>
      </div></section>
      <section className="visit" id="contact"><div className="wrap">
        <div><h2>Have a logo or an idea?</h2><p className="lead">Send it to us on WhatsApp and we&apos;ll tell you what it costs. One shirt or a whole team.</p>
          <div className="btns"><a className="btn ink" href={wa(s.whatsapp, `${HELLO}. I'd like something made.`)}>WhatsApp {nice(s.whatsapp)}</a><Link className="btn line" href="/quote">Get a price</Link></div></div>
        <div className="how"><h3>How ordering works</h3><ol><li>Choose a product and type the name or words you want on it.</li><li>We check the design, delivery and payment with you on WhatsApp.</li><li>We make it, then you pick it up or we send it to you.</li></ol><p>{s.exchange}</p></div>
      </div></section>
    </>
  );
}
