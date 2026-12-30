import Link from "next/link";
import { ksh, type Product } from "@/lib/shared";
import { Art } from "./art";

export function Card({ p }: { p: Product }) {
  const from = new Set(p.options.map((o) => o.price)).size > 1;
  return (
    <Link href={`/product/${p.slug}`} className="card">
      <div className="lightbox">
        {p.photos[0] ? <img src={p.photos[0].small} alt="" loading="lazy" /> : p.video ? <video src={`${p.video.url}#t=0.1`} muted playsInline preload="metadata" aria-hidden="true" tabIndex={-1} /> : <Art kind={p.art} seed={p.id} />}
        {p.stock === 0 ? <span className="tag">Sold out</span> : p.compare_at ? <span className="tag sale">Save {ksh(p.compare_at - p.price)}</span> : null}
      </div>
      <h3>{p.name}</h3>
      <p>{from && "From "}{ksh(p.price)}{p.compare_at && <s>{ksh(p.compare_at)}</s>}</p>
    </Link>
  );
}
