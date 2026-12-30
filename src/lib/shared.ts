/* Used by both the browser and the server. */
export type Option = { name: string; price: number };
export type Product = {
  id: number; name: string; slug: string; description: string; price: number; compare_at: number | null; category_id: number | null;
  option_name: string; options: Option[]; personal: string; photos: { url: string; small: string; key: string }[]; art: string; video: { key: string; url: string } | null;
  stock: number | null; active: boolean; featured: boolean; category?: string | null; category_slug?: string | null;
};
export type Category = { id: number; name: string; slug: string; blurb: string; art: string; n: number };
export type Area = { id: number; name: string; fee: number | null; pickup: boolean; note: string; active: boolean };
export type Item = { id: number; slug: string; name: string; option: string; text?: string; price: number; qty: number };
export type CartLine = { id: number; option: string; text: string; qty: number };

export const TEXT_MAX = 60;
export const ksh = (n: number) => `KSh ${n.toLocaleString("en-KE")}`;
export const orderNo = (id: number) => `KB-${1000 + id}`;
export const quoteNo = (id: number) => `Q-${100 + id}`;
export const STATUSES: Record<string, string> = { new: "New", confirmed: "Confirmed", ready: "Ready or on the way", done: "Delivered", cancelled: "Cancelled" };
export const QUOTE_STATUSES: Record<string, string> = { new: "New", sent: "Price sent", won: "Going ahead", closed: "Closed" };
export const wa = (phone: string, text: string) => `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
/** How every message sent from the website starts. */
export const HELLO = "Hello from Khalif Brands website";
export const nice = (phone: string) => phone.replace(/^\+254(\d{3})(\d{3})/, "0$1 $2 ");
export const when = (d: string | Date) => new Date(d).toLocaleString("en-GB", { timeZone: "Africa/Nairobi", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
/** What a customer chose, in brackets after the product name. */
export const extra = (i: { option: string; text?: string }) => { const x = [i.option, i.text && `“${i.text}”`].filter(Boolean).join(", "); return x && ` (${x})`; };

export const ARTS: Record<string, string> = {
  tee: "T-shirt", jersey: "Jersey", track: "Tracksuit", mug: "Mug", cards: "Business cards", design: "Design work", pendant: "Pendant", cover: "Phone cover",
  ball: "Football", gloves: "Goalkeeper gloves", cones: "Cones", bib: "Training bib", boots: "Football boots", kit: "Training kit", gift: "Gift",
};
/** Drawings that can show the customer's own words. */
export const WRITES = ["tee", "jersey", "mug", "cards", "pendant", "cover", "bib"];

export const VIDEO_MB = 45;
