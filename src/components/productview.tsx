"use client";
import { useState } from "react";
import type { Picture, Product } from "@/lib/shared";
import { BuyBox } from "./cart";
import { Gallery } from "./gallery";

/** The words typed and the picture added in the buy box show on the photo straight away. */
export function ProductView({ p, start, head, foot }: { p: Product; start: string; head: React.ReactNode; foot: React.ReactNode }) {
  const [text, setText] = useState(start), [picture, setPicture] = useState<Picture | null>(null);
  return <div className="product"><Gallery p={p} text={text.trim()} picture={picture?.small} /><div>{head}<BuyBox p={p} text={text} setText={setText} picture={picture} setPicture={setPicture} />{foot}</div></div>;
}
