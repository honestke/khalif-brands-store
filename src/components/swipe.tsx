"use client";
import { useEffect, useRef } from "react";
import { Icon } from "./icon";

/** One row of products. Swipe it, drag it with a mouse or use the arrows. It moves along by itself until someone touches it. */
export function Swipe({ title, more, children }: { title: string; more: React.ReactNode; children: React.ReactNode }) {
  const row = useRef<HTMLDivElement>(null), used = useRef(false), drag = useRef({ x: 0, left: 0, down: false, moved: false });
  const step = (way: number) => {
    const r = row.current, card = r?.firstElementChild as HTMLElement | null;
    if (!r || !card) return;
    const one = card.offsetWidth + (parseFloat(getComputedStyle(r).columnGap) || 0), end = r.scrollWidth - r.clientWidth - 4;
    const left = way > 0 && r.scrollLeft >= end ? 0 : r.scrollLeft + way * one * Math.max(1, used.current ? Math.floor(r.clientWidth / one) - 1 : 1);
    r.scrollTo({ left, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  useEffect(() => {
    const r = row.current;
    if (!r || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let seen = false;
    const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.5 });
    eye.observe(r);
    const t = setInterval(() => { if (used.current) return clearInterval(t); if (seen && !document.hidden && !r.matches(":hover, :focus-within")) step(1); }, 3000);
    return () => { clearInterval(t); eye.disconnect(); };
  }, []);
  const press = (way: number) => { used.current = true; step(way); };
  const drop = () => { drag.current.down = false; row.current?.classList.remove("dragging"); };
  return (
    <>
      <div className="head"><h2>{title}</h2><div className="moves">{more}<button aria-label="Earlier products" onClick={() => press(-1)}><Icon n="left" /></button><button aria-label="More products" onClick={() => press(1)}><Icon n="left" /></button></div></div>
      <div className="swipe" ref={row} role="group" aria-label={title} tabIndex={0}
        onPointerDown={(e) => { used.current = true; if (e.pointerType === "mouse" && e.button === 0) drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, down: true, moved: false }; }}
        onPointerMove={(e) => {
          const d = drag.current, by = e.clientX - d.x;
          if (!d.down) return;
          if (!e.buttons) return drop();
          if (Math.abs(by) > 6 && !d.moved) { d.moved = true; e.currentTarget.classList.add("dragging"); e.currentTarget.setPointerCapture(e.pointerId); }
          if (d.moved) e.currentTarget.scrollLeft = d.left - by;
        }}
        onPointerUp={drop} onPointerCancel={drop} onDragStart={(e) => e.preventDefault()} onWheel={(e) => { if (e.deltaX) used.current = true; }}
        onClickCapture={(e) => { if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false; } }}>{children}</div>
    </>
  );
}
