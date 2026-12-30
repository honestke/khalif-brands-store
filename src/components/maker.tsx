"use client";
import Link from "next/link";
import { useState } from "react";
import { Art } from "./art";

export type Thing = { kind: string; label: string; slug: string; price: string };
/** Type a name and see it on the real things we make. */
export function Maker({ things, children }: { things: Thing[]; children: React.ReactNode }) {
  const [text, setText] = useState(""), [at, setAt] = useState(0), t = things[at];
  return (
    <section className={`maker tone${at % 3}`}>
      <div className="makertext">{children}
        {t && <div className="try">
          <label>Type your name<input value={text} maxLength={24} onChange={(e) => setText(e.target.value)} placeholder={t.kind === "jersey" ? "Otieno 10" : "Wanjiku"} autoComplete="off" enterKeyHint="done" /></label>
          <Link className="btn ink" href={`/product/${t.slug}${text.trim() ? `?text=${encodeURIComponent(text.trim())}` : ""}`}>Order this {t.kind === "tee" ? "T-shirt" : t.label.toLowerCase()}, {t.price}</Link>
        </div>}
      </div>
      {t && <div className="stage"><Art kind={t.kind} seed={at === 0 ? 0 : at === 1 ? 1 : 3} text={text.trim()} />
        <div className="pick" role="group" aria-label="See it on">{things.map((x, i) => <button key={x.slug} aria-pressed={i === at} onClick={() => setAt(i)}>{x.label}</button>)}</div></div>}
    </section>
  );
}
