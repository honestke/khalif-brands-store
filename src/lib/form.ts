/** An error whose message is safe and useful to show to the person using the site. */
export class UserError extends Error {}
export type Result = { ok?: string; error?: string; go?: string };

export const str = (fd: FormData, k: string, max = 300) => String(fd.get(k) ?? "").trim().slice(0, max);
export const bool = (fd: FormData, k: string) => fd.get(k) === "on";
export function need(fd: FormData, k: string, label: string, max = 300) {
  const v = str(fd, k, max);
  if (!v) throw new UserError(`${label} is required.`);
  return v;
}
/** Whole number, or null when left empty. */
export function whole(fd: FormData, k: string, label: string, max = 10_000_000): number | null {
  const s = str(fd, k).replace(/[,\s]/g, "");
  if (!s) return null;
  const v = Number(s);
  if (!Number.isInteger(v) || v < 0 || v > max) throw new UserError(`${label} must be a whole number, like 1500.`);
  return v;
}
export function id(fd: FormData, k = "id"): number | null {
  const v = Number(str(fd, k));
  return Number.isInteger(v) && v > 0 && v < 2 ** 31 ? v : null;
}
export function json(fd: FormData, k: string): unknown[] {
  try { const a = JSON.parse(String(fd.get(k) || "[]")); return Array.isArray(a) ? a : []; } catch { return []; }
}
export function https(fd: FormData, k: string, label: string) {
  const v = str(fd, k, 500);
  if (v && (!/^https:\/\/[^\s/]+\.[^\s/]+/i.test(v) || !URL.canParse(v))) throw new UserError(`${label} must be a full link starting with https://`);
  return v;
}
export const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/['’\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "item";
/** Kenyan 07.. / 01.. / 254.. become +254..; other international numbers keep their code. */
export function phone(raw: string) {
  let d = raw.replace(/[^\d+]/g, "");
  if (/^0[17]\d{8}$/.test(d)) d = `+254${d.slice(1)}`;
  else if (/^254\d{9}$/.test(d)) d = `+${d}`;
  if (!/^\+\d{9,15}$/.test(d)) throw new UserError("Enter a valid phone number, for example 0712 345 678.");
  return d;
}
