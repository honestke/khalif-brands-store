/* Drawings in the logo's colours, shown until a product has its own photo. Some of them carry the customer's own words. */
const GOLD = "#f7cf1d", BLUE = "#00aeef", INK = "#0b0b0c", WHITE = "#fff", PALE = "#dff3fd";
/** Background, main colour, accent, colour of the words. Each product keeps its own mix. */
const MIX = [[GOLD, INK, BLUE, WHITE], [BLUE, WHITE, GOLD, INK], [INK, GOLD, WHITE, INK], [PALE, BLUE, INK, WHITE]] as const;
type Mix = { a: string; b: string; t: string; bg: string; text: string };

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
const SHIRT = "M70 40 40 53 18 90l24 14 12-16v80h92V88l12 16 24-14-22-37-30-13q-30 22-60 0Z";

const DRAW: Record<string, (m: Mix) => React.ReactNode> = {
  tee: ({ a, b, t, text }) => <><path d={SHIRT} fill={a} /><path d="M70 40q30 22 60 0l-6-3q-24 15-48 0Z" fill={b} /><Words text={text || "Your logo"} x={100} y={108} w={82} h={72} fill={t} /></>,
  jersey: ({ a, b, t, text }) => { const n = text.match(/\d{1,3}/)?.[0] ?? (text ? "" : "10"), name = text.replace(/\d{1,3}/, "").replace(/[#,]/g, " ").trim() || (text ? "" : "Your name");
    return <><path d={SHIRT} fill={a} /><path d="M54 92v76h9V84zM146 92v76h-9V84zM18 90l24 14 5-7-25-15zM182 90l-24 14-5-7 25-15z" fill={b} /><path d="M70 40q30 22 60 0l-6-3q-24 15-48 0Z" fill={b} />{name && <Words text={name.toUpperCase()} x={100} y={n ? 80 : 110} w={70} h={n ? 20 : 60} max={n ? 15 : 26} fill={t} />}{n && <Words text={n} x={100} y={126} w={66} h={66} max={62} fill={t} />}</>; },
  track: ({ a, b }) => <><path d="M46 34 66 26h26l8 6 8-6h26l20 8 14 66-16 4-10-38v42H58V66L48 104l-16-4z" fill={a} /><path d="M98 32h4v76h-4zM38 72l6-26 6 1-7 32zM162 72l-6-26-6 1 7 32z" fill={b} /><path d="M62 114h76l4 66h-26l-16-46-16 46H58z" fill={a} /><path d="M64 114h7l-4 66h-7zM136 114h-7l4 66h7z" fill={b} /></>,
  mug: ({ a, b, t, text }) => <><path d="M138 78h12a26 26 0 0 1 0 60h-12v-14h11a12 12 0 0 0 0-32h-11z" fill={b} /><path d="M38 52h102v92a20 20 0 0 1-20 20H58a20 20 0 0 1-20-20z" fill={a} /><path d="M38 52h102v9H38z" fill={b} /><Words text={text || "Your name"} x={89} y={112} w={86} h={76} fill={t} /></>,
  cards: ({ a, b, t, bg, text }) => <><g transform="rotate(-12 100 100)"><rect x="30" y="46" width="128" height="78" rx="7" fill={b} /></g><g transform="rotate(5 100 100)"><rect x="40" y="72" width="132" height="80" rx="7" fill={a} stroke={bg} strokeWidth="4" /><path d="M50 138h54v3H50zM50 130h38v3H50z" fill={t} opacity=".55" /><path d="M150 126h12v16h-12z" fill={b} /><Words text={text || "Your name"} x={106} y={100} w={112} h={32} max={22} fill={t} /></g></>,
  design: ({ a, b, t }) => <><rect x="34" y="34" width="106" height="132" rx="6" fill={a} /><circle cx="74" cy="78" r="24" fill={b} /><path d="M86 122l22-44 22 44z" fill={t} opacity=".9" /><path d="M46 136h82v6H46zM46 148h54v6H46z" fill={t} opacity=".6" /><path d="M118 172l8-28 40-40 20 20-40 40z" fill={b} /><path d="M118 172l8-28 20 20z" fill={WHITE} /><path d="M118 172l4-13 9 9z" fill={INK} /></>,
  pendant: ({ a, b, t, text }) => <><path d="M34 22q10 74 66 78 56-4 66-78" fill="none" stroke={b} strokeWidth="4" strokeDasharray="7 4" strokeLinecap="round" /><circle cx="100" cy="99" r="6" fill="none" stroke={b} strokeWidth="4" /><rect x="38" y="106" width="124" height="48" rx="24" fill={a} /><rect x="43" y="111" width="114" height="38" rx="19" fill="none" stroke={t} strokeWidth="1.5" opacity=".5" /><Words text={text || "Your name"} x={100} y={130} w={98} h={30} max={24} fill={t} /></>,
  cover: ({ a, b, t, text }) => <><rect x="56" y="18" width="88" height="164" rx="17" fill={a} /><rect x="64" y="27" width="34" height="38" rx="10" fill={b} /><circle cx="74" cy="38" r="6" fill={INK} /><circle cx="74" cy="54" r="6" fill={INK} /><circle cx="89" cy="46" r="5" fill={INK} /><Words text={text || "Your name"} x={100} y={120} w={74} h={86} max={26} fill={t} /></>,
  ball: ({ b }) => <><circle cx="100" cy="100" r="66" fill={WHITE} stroke={INK} strokeWidth="4" /><path d="M100 74l25 18-10 29H85L75 92z" fill={INK} /><path d="M100 74V46M125 92l27-9M115 121l17 24M85 121l-17 24M75 92l-27-9" stroke={INK} strokeWidth="4" /><path d="M84 38q16-5 32 0l-16 12zM154 72q10 12 11 28l-14-14zM142 151q-10 9-23 13l10-20zM58 151q10 9 23 13l-10-20zM46 72q-10 12-11 28l14-14z" fill={b === WHITE ? BLUE : b} /></>,
  gloves: ({ a, b, bg }) => <>{[0, 1].map((n) => <g key={n} transform={n ? "translate(200 0) scale(-1 1)" : undefined}><path d="M34 100V62a7 7 0 0 1 14 0v22h2V48a7 7 0 0 1 14 0v36h2V52a7 7 0 0 1 14 0v40l8-10a7 7 0 0 1 11 9l-17 30v18H40q-6-20-6-39z" fill={a} stroke={bg} strokeWidth="2" /><rect x="38" y="138" width="46" height="24" rx="5" fill={b} /><path d="M46 100h28v22H46z" fill={b} opacity=".85" /></g>)}</>,
  cones: ({ a, b }) => <>{[[48, 78, 0.8], [152, 78, 0.8], [100, 74, 1.15]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><path d="M-7-32h14l19 80h-52z" fill={a} /><path d="M-12-10h24l5 20h-34z" fill={b} /><rect x="-34" y="48" width="68" height="10" rx="4" fill={a} /></g>)}</>,
  bib: ({ a, b, t, text }) => <><path d="M64 34h18q18 26 36 0h18q-4 36 16 52v82H48V86q20-16 16-52z" fill={a} /><path d="M48 150h104v10H48z" fill={b} /><Words text={text || "7"} x={100} y={114} w={78} h={56} max={56} fill={t} /></>,
  boots: ({ a, b }) => <><path d="M36 54h42q4 20 26 28l46 16q22 8 22 26v12H36z" fill={a} /><path d="M36 136h136v9H36z" fill={b} /><path d="M46 145h12v13H46zM72 145h12v13H72zM118 145h12v13h-12zM146 145h12v13h-12z" fill={b} /><path d="M84 88l12-12M98 96l12-12M113 102l11-12" stroke={b} strokeWidth="5" strokeLinecap="round" /><path d="M36 100q34 26 78 26l-6 10H36z" fill={b} opacity=".8" /></>,
  kit: ({ a, b, t }) => <><path d="M66 74V60q0-20 34-20t34 20v14" fill="none" stroke={b} strokeWidth="8" /><rect x="24" y="72" width="152" height="82" rx="30" fill={a} /><path d="M58 72h12v82H58zM130 72h12v82h-12z" fill={b} /><path d="M82 100h36v26H82z" fill={t} opacity=".9" /></>,
  gift: ({ a, b }) => <><rect x="46" y="88" width="108" height="78" rx="5" fill={a} /><rect x="38" y="66" width="124" height="28" rx="5" fill={a} /><path d="M91 66h18v100H91z" fill={b} /><path d="M100 66q-44-2-38-24t38 24q-6-46 34-28t-34 28z" fill="none" stroke={b} strokeWidth="8" strokeLinejoin="round" /></>,
};
export function Art({ kind, seed = 0, text = "" }: { kind: string; seed?: number; text?: string }) {
  const [bg, a, b, t] = MIX[Math.abs(seed) % MIX.length], draw = Object.hasOwn(DRAW, kind) ? DRAW[kind] : DRAW.gift;
  return <svg viewBox="0 0 200 200" className="art" style={{ background: bg }} aria-hidden="true">{draw({ bg, a, b, t, text })}</svg>;
}

const ICONS: Record<string, string> = {
  bag: "M6 8h12l1 12H5L6 8Zm3 0a3 3 0 0 1 6 0", search: "M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm5 12 4 4", tag: "M4 12V4h8l8 8-8 8-8-8Zm4-4h.01",
  play: "M8 5v14l11-7L8 5Z", home: "M4 11l8-7 8 7v9h-5v-6H9v6H4v-9Z", grid: "M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z", chat: "M4 20l1.300-4A8.500 8.500 0 1 1 8.500 19L4 20Z", x: "M6 6l12 12M18 6 6 18", left: "M15 5l-7 7 7 7",
};
export const Icon = ({ n }: { n: string }) => <svg viewBox="0 0 24 24" className="icon" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={ICONS[n]} /></svg>;
