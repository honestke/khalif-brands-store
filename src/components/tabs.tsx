"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BagLink } from "./cart";
import { Icon } from "./icon";

/** The bar at the bottom of the screen on phones. */
export function Tabs({ chat }: { chat: string }) {
  const at = usePathname();
  return (
    <nav className="tabs" aria-label="Quick links">
      <Link href="/" aria-current={at === "/" ? "page" : undefined}><Icon n="home" /><span>Home</span></Link>
      <Link href="/shop" aria-current={/^\/(shop|product)/.test(at) ? "page" : undefined}><Icon n="grid" /><span>Shop</span></Link>
      <Link href="/quote" aria-current={at === "/quote" ? "page" : undefined}><Icon n="tag" /><span>Get a price</span></Link>
      <BagLink at={at === "/cart"} />
      <a href={chat}><Icon n="chat" /><span>WhatsApp</span></a>
    </nav>
  );
}
