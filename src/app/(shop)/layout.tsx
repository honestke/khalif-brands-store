import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { listCategories } from "@/lib/catalog";
import { HELLO, nice, wa } from "@/lib/shared";
import { BagLink } from "@/components/cart";
import { Tabs } from "@/components/tabs";
import { Icon } from "@/components/icon";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [s, cats] = await Promise.all([getSettings(), listCategories()]), chat = wa(s.whatsapp, `${HELLO}. `);
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      {s.announcement && <p className="strip">{s.announcement}</p>}
      <header className="top">
        <Link href="/" className="brand" aria-label={`${s.name}, home`}><img src="/mark.webp" alt="" width={269} height={360} className="mark" /><img src="/word.webp" alt="" width={426} height={75} className="word" /></Link>
        <nav aria-label="Main"><Link href="/shop">Shop</Link><Link href="/quote">Get a price</Link><Link href="/#contact">Contact</Link></nav>
        <Link href="/shop#search" className="iconlink" aria-label="Search"><Icon n="search" /></Link>
        <BagLink />
      </header>
      <main id="main">{children}</main>
      <footer className="foot">
        <div><img src="/word.webp" alt={s.name} width={426} height={75} loading="lazy" /><p>Print, design, brand.</p></div>
        <div><h2>Shop</h2><ul><li><Link href="/shop">Everything</Link></li>{cats.filter((c) => c.n).map((c) => <li key={c.id}><Link href={`/shop?category=${c.slug}`}>{c.name}</Link></li>)}</ul></div>
        <div><h2>Talk to us</h2><ul><li><a href={chat}>WhatsApp {nice(s.whatsapp)}</a></li><li><a href={`tel:${s.phone}`}>Call {nice(s.phone)}</a></li>{s.instagram && <li><a href={s.instagram}>Instagram</a></li>}{s.tiktok && <li><a href={s.tiktok}>TikTok</a></li>}</ul></div>
        <div><h2>Find us</h2><p>{s.address}</p>{s.hours && <p>{s.hours}</p>}</div>
      </footer>
      <a className="float" href={chat}><Icon n="chat" /><span>WhatsApp</span></a>
      <Tabs chat={chat} />
    </>
  );
}
