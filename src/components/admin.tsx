"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { saveProduct } from "@/actions/admin";
import { ARTS, VIDEO_MB, type Option, type Product } from "@/lib/shared";
import { Art } from "./art";
import { Form } from "./ui";

export function AdminNav({ fresh, quotes }: { fresh: number; quotes: number }) {
  const at = usePathname();
  const item = (href: string, label: string, n = 0) => <Link href={href} aria-current={(href === "/admin" ? at === href : at.startsWith(href)) ? "page" : undefined}>{label}{n > 0 && <b>{n}</b>}</Link>;
  return <>{item("/admin", "Overview")}{item("/admin/orders", "Orders", fresh)}{item("/admin/quotes", "Quotes", quotes)}{item("/admin/products", "Products")}{item("/admin/categories", "Categories")}{item("/admin/delivery", "Delivery")}{item("/admin/settings", "Settings")}<Link href="/">View website</Link></>;
}

/** Shrinks a phone photo before sending it, so uploads are quick on mobile data. */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => null);
  if (!bmp) throw new Error(`${file.name} isn't a photo this browser can read. Use JPG, PNG or WEBP.`);
  const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height)), c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  // Safari can't write WEBP and gives PNG back, so ask it for JPEG instead.
  const make = (t: string) => new Promise<Blob | null>((r) => c.toBlob(r, t, 0.88));
  const webp = await make("image/webp"), out = webp?.type === "image/webp" ? webp : await make("image/jpeg");
  if (!out) throw new Error(`${file.name} couldn't be prepared. Try another photo.`);
  return out;
}

/** Checks a video before spending anyone's data on it, and says which kind it is. */
async function checkVideo(file: File): Promise<"mp4" | "webm"> {
  if (file.size > VIDEO_MB * 1024 * 1024) throw new Error(`That video is ${Math.ceil(file.size / 1048576)} MB. Videos can be up to ${VIDEO_MB} MB: trim it or lower its quality.`);
  const text = async (b: Blob) => new TextDecoder("latin1").decode(await b.arrayBuffer()), piece = 4 * 1024 * 1024;
  const head = await text(file.slice(0, piece)), tail = await text(file.slice(Math.max(piece, file.size - piece)));
  if (head.startsWith("\x1aE\u00df\u00a3")) return "webm";
  if (head.slice(4, 8) !== "ftyp") throw new Error("That file isn't a video we can use. Choose an MP4, MOV or WEBM video.");
  if (/hvc1|hev1|dvh1/.test(head + tail)) throw new Error("Many phones can't play this kind of video (HEVC). In your camera settings choose Most Compatible or H.264, or send the video to yourself on WhatsApp and upload that copy.");
  return "mp4";
}
/** Opens the video here first. A slow phone gets the benefit of the doubt. */
const opens = (file: File) => new Promise<boolean>((done) => {
  const v = document.createElement("video"), url = URL.createObjectURL(file);
  const end = (ok: boolean) => { clearTimeout(late); v.removeAttribute("src"); URL.revokeObjectURL(url); done(ok); };
  const late = setTimeout(() => end(true), 8000);
  v.muted = true; v.playsInline = true; v.preload = "metadata"; v.onloadedmetadata = () => end(v.videoWidth > 0); v.onerror = () => end(false); v.src = url;
});
/** Sends the file with progress, which fetch can't report. */
const send = (to: string, file: Blob, headers: Record<string, string>, tell: (percent: number) => void) => new Promise<void>((ok, no) => {
  const x = new XMLHttpRequest();
  x.open("PUT", to); for (const [k, v] of Object.entries(headers)) x.setRequestHeader(k, v);
  x.upload.onprogress = (e) => e.lengthComputable && tell(Math.round((e.loaded / e.total) * 100));
  x.onload = () => (x.status < 300 ? ok() : no(new Error("The video couldn't be saved. Please try again.")));
  x.onerror = () => no(new Error("The connection dropped while sending the video. Please try again."));
  x.send(file);
});

export function ProductForm({ p, cats }: { p?: Product; cats: { id: number; name: string }[] }) {
  const [photos, setPhotos] = useState(p?.photos ?? []), [busy, setBusy] = useState(""), [bad, setBad] = useState("");
  const [opts, setOpts] = useState<{ name: string; price: string }[]>(p?.options.map((o) => ({ name: o.name, price: String(o.price) })) ?? []);
  const [art, setArt] = useState(p?.art ?? "gift");
  const change = (i: number, v: Partial<{ name: string; price: string }>) => setOpts(opts.map((o, n) => (n === i ? { ...o, ...v } : o)));
  async function upload(files: File[]) {
    setBad("");
    for (const [i, f] of files.slice(0, 10 - photos.length).entries()) {
      setBusy(`Adding photo ${i + 1} of ${files.length}`);
      try {
        const r = await fetch("/api/photos", { method: "POST", headers: { "content-type": "application/octet-stream" }, body: await shrink(f) });
        const d = await r.json().catch(() => ({ error: "The photo couldn't be saved. Please try again." }));
        if (!r.ok) throw new Error(d.error);
        setPhotos((x) => [...x, d]);
      } catch (e) { setBad((e as Error).message === "Failed to fetch" ? "No connection. Check your internet and try again." : (e as Error).message); }
    }
    setBusy("");
  }
  const [video, setVideo] = useState(p?.video ?? null), [badVideo, setBadVideo] = useState("");
  async function uploadVideo(file?: File) {
    if (!file) return;
    setBadVideo(""); setBusy("Checking the video");
    try {
      const type = await checkVideo(file);
      if (!(await opens(file))) throw new Error("This video won't open. It may be damaged, so try another copy.");
      const r = await fetch("/api/videos", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ type, size: file.size }) });
      const d = await r.json().catch(() => ({ error: "The video couldn't be saved. Please try again." }));
      if (!r.ok) throw new Error(d.error);
      await send(d.put, file, d.headers, (n) => setBusy(`Sending the video, ${n}%`));
      setVideo({ key: d.key, url: d.url });
    } catch (e) { setBadVideo((e as Error).message === "Failed to fetch" ? "No connection. Check your internet and try again." : (e as Error).message); }
    setBusy("");
  }
  const options: Option[] = opts.filter((o) => o.name.trim()).map((o) => ({ name: o.name.trim(), price: Number(o.price.replace(/[,\s]/g, "")) }));
  return (
    <Form action={saveProduct} className="stack">
      {p && <input type="hidden" name="id" value={p.id} />}
      <input type="hidden" name="photos" value={JSON.stringify(photos.map((x) => x.key))} /><input type="hidden" name="options" value={JSON.stringify(options)} />
      <div className="box stack">
        <h2>Photos</h2>
        <div className="photos">
          {photos.map((x, i) => <figure key={x.key}><div className="lightbox"><img src={x.small} alt={`Photo ${i + 1}`} /></div><div>{i ? <button type="button" className="link" onClick={() => setPhotos([x, ...photos.filter((y) => y !== x)])}>Make main</button> : <span className="fine">Main</span>}<button type="button" className="link danger" onClick={() => setPhotos(photos.filter((y) => y !== x))}>Remove</button></div></figure>)}
          {!photos.length && <figure><div className="lightbox"><Art kind={art} seed={p?.id} /></div><span className="fine">Drawing for now</span></figure>}
        </div>
        {photos.length < 10 && <label className="btn upload">{/photo/.test(busy) ? busy : "Add photos"}<input type="file" accept="image/*" multiple className="sr" disabled={!!busy} onChange={(e) => { const f = [...(e.target.files ?? [])]; e.target.value = ""; upload(f); }} /></label>}
        {bad && <p className="bad" role="alert">{bad}</p>}
        {!photos.length && <label>Drawing to show until you add a photo<select name="art" value={art} onChange={(e) => setArt(e.target.value)}>{Object.entries(ARTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>}
        {photos.length > 0 && <input type="hidden" name="art" value={art} />}
      </div>
      <div className="box stack">
        <h2>Video</h2>
        <input type="hidden" name="video_file" value={video?.key ?? ""} />
        {video && <div className="clip"><video src={video.url} controls playsInline preload="metadata" /><button type="button" className="link danger" onClick={() => setVideo(null)}>Remove video</button></div>}
        <label className="btn upload">{/video/.test(busy) ? busy : video ? "Replace video" : "Upload a video"}<input type="file" accept="video/mp4,video/quicktime,video/webm" className="sr" disabled={!!busy} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; uploadVideo(f); }} /></label>
        <p className="fine">Up to {VIDEO_MB} MB, about a minute. It plays right on the product page.</p>
        {badVideo && <p className="bad" role="alert">{badVideo}</p>}
      </div>
      <div className="box stack">
        <h2>Details</h2>
        <label>Name<input name="name" required maxLength={120} defaultValue={p?.name} /></label>
        <label>Description<textarea name="description" rows={4} maxLength={3000} defaultValue={p?.description} /></label>
        <div className="two">
          <label>Category<select name="category_id" defaultValue={p?.category_id ?? ""}><option value="">None</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label>Number in stock <small>Empty means always available</small><input name="stock" inputMode="numeric" defaultValue={p?.stock ?? ""} /></label>
        </div>
      </div>
      <div className="box stack">
        <h2>Personalising</h2>
        <label>What can customers have printed or engraved? <small>They type it on the product page. Leave empty if it can&apos;t be personalised</small><input name="personal" maxLength={40} defaultValue={p?.personal} placeholder="Name and number" /></label>
      </div>
      <div className="box stack">
        <h2>Price</h2>
        <div className="two">
          {!opts.length && <label>Price (KSh)<input name="price" inputMode="numeric" required defaultValue={p?.price} /></label>}
          <label>Old price (KSh) <small>Only when discounted</small><input name="compare_at" inputMode="numeric" defaultValue={p?.compare_at ?? ""} /></label>
        </div>
        {opts.length > 0 && <label>What do customers choose?<input name="option_name" defaultValue={p?.option_name} maxLength={40} placeholder="Size" /></label>}
        <div>
          {opts.map((o, i) => <div className="optrow" key={i}><input aria-label={`Choice ${i + 1}`} value={o.name} placeholder="Medium" onChange={(e) => change(i, { name: e.target.value })} /><input aria-label={`Price of choice ${i + 1}`} value={o.price} inputMode="numeric" placeholder="Price" onChange={(e) => change(i, { price: e.target.value })} /><button type="button" className="link" onClick={() => setOpts(opts.filter((_, n) => n !== i))}>Remove</button></div>)}
          <button type="button" className="link" onClick={() => setOpts([...opts, { name: "", price: opts.at(-1)?.price ?? String(p?.price ?? "") }])}>{opts.length ? "Add another choice" : "Add choices, like sizes"}</button>
        </div>
      </div>
      <div className="box stack">
        <label className="check"><input type="checkbox" name="active" defaultChecked={p?.active ?? true} />Show on the website</label>
        <label className="check"><input type="checkbox" name="featured" defaultChecked={p?.featured ?? false} />Show on the homepage</label>
        <button className="btn gold" disabled={!!busy}>{p ? "Save product" : "Add product"}</button>
      </div>
    </Form>
  );
}
