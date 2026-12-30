"use client";
import { useState } from "react";
import type { Picture } from "@/lib/shared";

const MAX = 4.2 * 1024 * 1024;
/** Sent untouched when small enough, so see-through logos stay see-through and prints stay sharp. */
async function ready(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => null);
  if (!bmp) throw new Error("That file isn't a picture we can read. Use JPG, PNG or WEBP.");
  if (file.size <= MAX && /^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  for (const side of [3000, 2200, 1500]) {
    const k = Math.min(1, side / Math.max(bmp.width, bmp.height)), c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
    const g = c.getContext("2d")!; g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
    const out = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.9));
    if (out && out.size <= MAX) return out;
  }
  throw new Error("That picture is too big. Try a smaller one.");
}

/** The customer picks their own picture and it goes on the product straight away. */
export function PictureField({ picture, setPicture }: { picture: Picture | null; setPicture: (p: Picture | null) => void }) {
  const [busy, setBusy] = useState(false), [bad, setBad] = useState("");
  async function pick(file?: File) {
    if (!file) return;
    setBad(""); setBusy(true);
    try {
      const r = await fetch("/api/pictures", { method: "POST", headers: { "content-type": "application/octet-stream" }, body: await ready(file) });
      const d = await r.json().catch(() => ({ error: "The picture couldn't be saved. Please try again." }));
      if (!r.ok) throw new Error(d.error);
      setPicture(d);
    } catch (e) { setBad((e as Error).message === "Failed to fetch" ? "No connection. Check your internet and try again." : (e as Error).message); }
    setBusy(false);
  }
  return (
    <div className="ownpic" id="picture">
      <b>Your picture or logo</b><small>Optional. A big, clear picture prints best</small>
      <div>
        {picture && <img src={picture.small} alt="Your picture" />}
        <label className="btn line upload">{busy ? "Adding your picture" : picture ? "Change picture" : "Upload a picture"}<input type="file" accept="image/*" className="sr" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; pick(f); }} /></label>
        {picture && !busy && <button type="button" className="link" onClick={() => setPicture(null)}>Remove</button>}
      </div>
      {bad && <p className="bad" role="alert">{bad}</p>}
    </div>
  );
}
