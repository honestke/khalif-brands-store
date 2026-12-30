/* Real photos of plain things, with the place on each one where the customer's words are printed. */
const PRINT: Record<string, { x: number; y: number; w: number; h: number; fill: string; max: number; turn?: number; dark?: boolean }> = {
  "shop-eg-tee.webp": { x: 100, y: 82, w: 74, h: 56, fill: "#16161a", max: 24 },
  "shop-eg-hoodie.webp": { x: 102, y: 82, w: 84, h: 72, fill: "#16161a", max: 24 },
  "shop-eg-mug.webp": { x: 76, y: 114, w: 74, h: 80, fill: "#16161a", max: 22 },
  "shop-eg-cover.webp": { x: 76, y: 116, w: 40, h: 76, fill: "#f7cf1d", max: 20, turn: -1, dark: true },
};
export const printable = (key?: string) => !!key && Object.hasOwn(PRINT, key);
/** Pictures that show the kind of product, not the shop's own item. */
export const isExample = (key?: string) => !!key && key.startsWith("shop-eg-");

function wrap(text: string, max: number) {
  const out: string[] = [];
  for (const w of text.split(/\s+/).filter(Boolean)) { const last = out.at(-1); if (last && `${last} ${w}`.length <= max) out[out.length - 1] = `${last} ${w}`; else out.push(w); }
  return out;
}
/** Words that always fit inside `w` by `h`, centred on x, y. */
function Words({ text, x, y, w, h, fill, max = 30 }: { text: string; x: number; y: number; w: number; h: number; fill: string; max?: number }) {
  const best = [7, 10, 14, 20, 60].map((n) => { const lines = wrap(text, n); return { lines, size: Math.min(max, w / (Math.max(1, ...lines.map((l) => l.length)) * 0.62), h / (Math.max(1, lines.length) * 1.08)) }; }).sort((p, q) => q.size - p.size)[0];
  return <text textAnchor="middle" fill={fill} fontSize={best.size} className="words">{best.lines.map((l, i) => <tspan key={i} x={x} y={y + (i - (best.lines.length - 1) / 2) * best.size * 1.08 + best.size * 0.34}>{l}</tspan>)}</text>;
}
/** The photo with the customer's words and picture printed on it. */
export function Printed({ photo, text, picture, alt = "" }: { photo: { key: string; url: string }; text: string; picture?: string; alt?: string }) {
  const p = PRINT[photo.key], share = picture && text ? 0.74 : 1; // the picture sits above the words
  const words = p && (picture ? { ...p, y: p.y + p.h * 0.39, h: p.h * 0.22 } : p);
  return <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" className="printed" role="img" aria-label={text ? `${alt} with ${text} on it` : alt}><image href={photo.url} width="200" height="200" />{p && picture && <image href={picture} x={p.x - p.w / 2} y={p.y - p.h / 2} width={p.w} height={p.h * share} preserveAspectRatio="xMidYMid meet" transform={`rotate(${p.turn ?? 0} ${p.x} ${p.y})`} style={p.dark ? undefined : { mixBlendMode: "multiply" }} />}{p && text && <g transform={`rotate(${p.turn ?? 0} ${p.x} ${p.y})`} opacity=".9"><Words text={text} {...words} /></g>}</svg>;
}
/** A product's main photo, small. */
export const Thumb = ({ src }: { src?: string }) => src ? <img src={src} alt="" loading="lazy" /> : <span className="nophoto">Photo coming soon</span>;
