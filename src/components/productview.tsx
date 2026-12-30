"use client";
import { useState } from "react";
import type { Product } from "@/lib/shared";
import { BuyBox } from "./cart";
import { Gallery } from "./gallery";

/** What is typed in the buy box shows on the drawing straight away. */
export function ProductView({ p, start, head, foot }: { p: Product; start: string; head: React.ReactNode; foot: React.ReactNode }) {
  const [text, setText] = useState(start);
  return <div className="product"><Gallery p={p} text={text.trim()} /><div>{head}<BuyBox p={p} text={text} setText={setText} />{foot}</div></div>;
}
