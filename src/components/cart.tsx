"use client";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { placeOrder } from "@/actions/shop";
import { ksh, TEXT_MAX, type Area, type CartLine, type Picture, type Product } from "@/lib/shared";
import { Icon } from "./icon";
import { Thumb } from "./photo";
import { PictureField } from "./picture";
import { Form } from "./ui";

/* The bag lives in this browser only. */
const KEY = "kb_bag", EMPTY: CartLine[] = [];
let raw: string | null = null, lines = EMPTY;
const listeners = new Set<() => void>();
function read(): CartLine[] {
  let now: string | null = null;
  try { now = localStorage.getItem(KEY); } catch { return lines; }
  if (now !== raw) {
    raw = now;
    try { const a = JSON.parse(now || "[]"); lines = Array.isArray(a) ? a.filter((l) => l && Number.isInteger(l.id) && l.qty > 0).map((l) => ({ ...l, option: String(l.option ?? ""), text: String(l.text ?? "") })) : EMPTY; } catch { lines = EMPTY; }
  }
  return lines;
}
function write(next: CartLine[]) {
  lines = next; raw = JSON.stringify(next);
  try { localStorage.setItem(KEY, raw); } catch { /* private window: the bag lasts until the page closes */ }
  listeners.forEach((f) => f());
}
const subscribe = (f: () => void) => { listeners.add(f); window.addEventListener("storage", f); return () => { listeners.delete(f); window.removeEventListener("storage", f); }; };
const useBag = () => useSyncExternalStore(subscribe, read, () => EMPTY);
const same = (a: CartLine, b: Omit<CartLine, "qty">) => a.id === b.id && a.option === b.option && a.text === b.text && a.picture?.key === b.picture?.key;
const setQty = (l: Omit<CartLine, "qty">, qty: number) => write(qty < 1 ? read().filter((x) => !same(x, l)) : read().map((x) => (same(x, l) ? { ...x, qty: Math.min(99, qty) } : x)));
function add(l: CartLine) {
  const old = read().find((x) => same(x, l));
  if (old) setQty(l, old.qty + l.qty); else write([...read(), l]);
}

export function BagLink({ at }: { at?: boolean }) {
  const n = useBag().reduce((t, l) => t + l.qty, 0);
  return <Link href="/cart" className="baglink" aria-current={at ? "page" : undefined} aria-label={`Your bag, ${n} item${n === 1 ? "" : "s"}`}><Icon n="bag" /><span>Bag</span>{n > 0 && <b>{n}</b>}</Link>;
}

function Stepper({ qty, onChange, max = 99, label }: { qty: number; onChange: (n: number) => void; max?: number; label: string }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(qty - 1)} aria-label="One less">−</button><output>{qty}</output>
      <button type="button" onClick={() => onChange(qty + 1)} disabled={qty >= max} aria-label="One more">+</button>
    </div>
  );
}

export function BuyBox({ p, text, setText, picture, setPicture }: { p: Product; text: string; setText: (t: string) => void; picture: Picture | null; setPicture: (x: Picture | null) => void }) {
  const [option, setOption] = useState(p.options.length === 1 ? p.options[0].name : ""), [qty, setN] = useState(1), [added, setAdded] = useState(false), [missing, setMissing] = useState(false);
  const price = p.options.find((o) => o.name === option)?.price ?? p.price;
  const varies = new Set(p.options.map((o) => o.price)).size > 1;
  return (
    <div className="buybox">
      <p className="bigprice">{ksh(price)}{p.compare_at && p.compare_at > price && <s>{ksh(p.compare_at)}</s>}</p>
      {p.options.length > 0 && (
        <fieldset className="choices"><legend>{p.option_name}</legend>
          {p.options.map((o) => <label key={o.name}><input type="radio" name="option" checked={option === o.name} onChange={() => { setOption(o.name); setAdded(false); setMissing(false); }} /><span>{o.name}{varies && <small>{ksh(o.price)}</small>}</span></label>)}
        </fieldset>
      )}
      {p.personal && <label className="personal">{p.personal} <small>Optional{!p.upload && ". Send logos to us on WhatsApp"}</small><input value={text} maxLength={TEXT_MAX} autoComplete="off" enterKeyHint="done" onChange={(e) => { setText(e.target.value); setAdded(false); }} /></label>}
      {p.upload && <PictureField picture={picture} setPicture={(x) => { setPicture(x); setAdded(false); }} />}
      {p.stock === 0 ? <p className="soldout">Sold out for now. Message us and we&apos;ll tell you when it&apos;s back.</p> : (
        <div className="buybar">
          <p className={`added${missing ? " bad" : ""}`} role="status">{missing ? `Choose a ${p.option_name.toLowerCase()} first` : added && <>Added. <Link href="/cart">Go to your bag</Link></>}</p>
          <div className="buyrow">
          <Stepper qty={qty} max={p.stock ?? 99} onChange={(n) => setN(Math.max(1, n))} label="How many" />
          <button className="btn gold" onClick={() => { if (p.options.length && !option) { setMissing(true); document.querySelector(".choices")?.scrollIntoView({ block: "center", behavior: "smooth" }); return; } add({ id: p.id, option, text: p.personal ? text.replace(/\s+/g, " ").trim() : "", ...(p.upload && picture && { picture }), qty }); setAdded(true); setN(1); }}>Add to bag</button>
          </div>
        </div>
      )}
      {p.stock !== null && p.stock > 0 && p.stock <= 5 && <p className="fine">Only {p.stock} left</p>}
    </div>
  );
}

export function Cart({ areas, exchange }: { areas: Area[]; exchange: string }) {
  const bag = useBag();
  const [items, setItems] = useState<Product[] | null>(null), [failed, setFailed] = useState(false), [areaId, setArea] = useState(areas[0]?.id);
  const ids = [...new Set(bag.map((l) => l.id))].sort((a, b) => a - b).join(",");
  useEffect(() => {
    let live = true;
    setFailed(false);
    fetch(`/api/quote?ids=${ids}`).then((r) => { if (!r.ok) throw r; return r.json(); }).then((d) => live && setItems(d), () => live && setFailed(true));
    return () => { live = false; };
  }, [ids]);
  if (failed) return <div className="empty"><p>We couldn&apos;t load your bag. Check your connection, then try again.</p><button className="btn" onClick={() => location.reload()}>Try again</button></div>;
  if (!items) return <div className="empty"><p>Loading your bag</p></div>;
  if (!bag.length) return <div className="empty"><p>Your bag is empty.</p><Link href="/shop" className="btn gold">See everything</Link></div>;
  const rows = bag.map((l) => {
    const p = items.find((x) => x.id === l.id), o = p?.options.find((x) => x.name === l.option);
    const gone = !p || (p.options.length ? !o : !!l.option) ? "No longer available" : p.stock !== null && p.stock < l.qty ? (p.stock ? `Only ${p.stock} left` : "Sold out") : "";
    return { l, p, price: o?.price ?? p?.price ?? 0, gone };
  });
  const area = areas.find((a) => a.id === areaId), subtotal = rows.reduce((n, r) => n + r.price * r.l.qty, 0), blocked = rows.some((r) => r.gone);
  return (
    <div className="cart">
      <ul className="lines">
        {rows.map(({ l, p, price, gone }) => (
          <li key={`${l.id}-${l.option}-${l.text}-${l.picture?.key}`}>
            <div className="lightbox"><Thumb src={l.picture?.small ?? p?.photos[0]?.small} /></div>
            <div><h2>{p ? <Link href={`/product/${p.slug}`}>{p.name}</Link> : "Product"}</h2>{(l.option || l.text || l.picture) && <p>{[l.option, l.text && `“${l.text}”`, l.picture && "your picture"].filter(Boolean).join(", ")}</p>}{gone ? <p className="bad">{gone}</p> : <p>{ksh(price * l.qty)}</p>}</div>
            <div className="lineend"><Stepper qty={l.qty} max={p?.stock ?? 99} onChange={(n) => setQty(l, n)} label={`How many ${p?.name ?? "of this"}`} /><button type="button" className="link" onClick={() => setQty(l, 0)}>Remove</button></div>
          </li>
        ))}
      </ul>
      <Form action={placeOrder} className="checkout" onDone={() => write([])}>
        <h2>Your details</h2>
        <input type="hidden" name="items" value={JSON.stringify(bag)} />
        <label>Name<input name="name" autoComplete="name" required maxLength={80} /></label>
        <label>Phone number<input name="phone" type="tel" autoComplete="tel" required placeholder="0712 345 678" /></label>
        <fieldset className="areas"><legend>How do you want it?</legend>
          {areas.map((a) => <label key={a.id}><input type="radio" name="area" value={a.id} checked={areaId === a.id} onChange={() => setArea(a.id)} /><span><b>{a.name}</b>{a.note && <small>{a.note}</small>}</span><em>{a.fee === null ? "Fee to confirm" : a.fee ? ksh(a.fee) : "Free"}</em></label>)}
        </fieldset>
        {area && !area.pickup && <label>Where should we deliver?<textarea name="address" rows={2} required maxLength={300} autoComplete="street-address" placeholder="Area, building, house number" /></label>}
        <label>Note (optional)<textarea name="note" rows={2} maxLength={500} /></label>
        <dl className="sum"><div><dt>Items</dt><dd>{ksh(subtotal)}</dd></div>{area && !area.pickup && <div><dt>Delivery</dt><dd>{area.fee === null ? "We'll confirm" : ksh(area.fee)}</dd></div>}<div className="total"><dt>Total</dt><dd>{ksh(subtotal + (area?.fee ?? 0))}{area?.fee === null && " + delivery"}</dd></div></dl>
        <button className="btn gold wide" disabled={blocked || !areas.length}>{area && !area.pickup ? <><Icon n="chat" />Go to WhatsApp, {ksh(subtotal + (area.fee ?? 0))}</> : "Place order"}</button>
        <p className="fine">{area && !area.pickup && "We save your order, then WhatsApp opens with your items and the total. Just press send. "}You don&apos;t pay on this page. {exchange}</p>
      </Form>
    </div>
  );
}
