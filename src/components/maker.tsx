"use client";
import Link from "next/link";
import { useState } from "react";
import { Printed } from "./photo";

export type Thing = { label: string; slug: string; price: string; photo: { key: string; url: string } };
/** Type a name and see it on photos of the things we print. */
export function Maker({ things, children }: { things: Thing[]; children: React.ReactNode }) {
  const [text, setText] = useState(""), [at, setAt] = useState(0), t = things[at];
  return (
    <section className={`maker tone${at % 3}`}>
      <div className="makertext">{children}
        {t && <div className="try">
          <label>Type your name<input value={text} maxLength={24} onChange={(e) => setText(e.target.value)} placeholder="Wanjiku" autoComplete="off" enterKeyHint="done" /></label>
          <Link className="btn ink" href={`/product/${t.slug}${text.trim() ? `?text=${encodeURIComponent(text.trim())}` : ""}`}>Order this {t.label === "T-shirt" ? t.label : t.label.toLowerCase()}, {t.price}</Link>
          <Link className="ownlink" href={`/product/${t.slug}#picture`}>Or put your own picture on it</Link>
        </div>}
      </div>
      {t && <div className="stage"><Printed key={t.slug} photo={t.photo} text={text.trim() || "Your name"} alt={t.label} />
        <div className="pick" role="group" aria-label="See it on">{things.map((x, i) => <button key={x.slug} aria-pressed={i === at} onClick={() => setAt(i)}>{x.label}</button>)}</div></div>}
    </section>
  );
}
