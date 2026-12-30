"use client";
import { useState } from "react";
import type { Product } from "@/lib/shared";
import { Art, Icon } from "./art";

/** The owner's own photos and video of a product. */
export function Gallery({ p, text }: { p: Product; text: string }) {
  const film = p.video?.url, only = !!film && !p.photos.length;
  const [i, setI] = useState(0), [play, setPlay] = useState(false);
  const photo = p.photos[i], showing = !!film && (play || only);
  return (
    <div className="gallery">
      <div className={`lightbox main${showing ? " playing" : ""}`}>
        {showing ? <video src={only ? `${film}#t=0.1` : film} poster={photo?.url} controls autoPlay={!only} playsInline preload="metadata" aria-label={`Video of ${p.name}`} /> : photo ? <img src={photo.url} alt={p.name} /> : <><Art kind={p.art} seed={p.id} text={text} /><span className="drawn">Drawing, not a photo of the product</span></>}
      </div>
      {(p.photos.length > 1 || (film && !only)) && (
        <div className="thumbs">
          {p.photos.length > 1 && p.photos.map((x, n) => <button key={x.key} aria-label={`Photo ${n + 1}`} aria-pressed={!play && n === i} onClick={() => { setI(n); setPlay(false); }}><img src={x.small} alt="" /></button>)}
          {film && <button className="playbtn" aria-pressed={play} onClick={() => setPlay(!play)}><Icon n={play ? "x" : "play"} />{play ? "Close video" : "Watch the video"}</button>}
        </div>
      )}
    </div>
  );
}
