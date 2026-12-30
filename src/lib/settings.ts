import "server-only";
import { cache } from "react";
import { one, q } from "./db";
import { saved } from "./saved";

/* Used until the owner changes them in the admin. */
export const DEFAULTS = {
  name: "Khalif Brands",
  announcement: "",
  heroTitle: "Put your name on it",
  heroText: "Printing, design and branding in Nairobi. Shirts, jerseys, mugs, cards and gifts, made with your name or logo.",
  phone: "+254740467457",
  whatsapp: "+254740467457",
  instagram: "https://www.instagram.com/khalifbrands3",
  tiktok: "https://www.tiktok.com/@khalifbrands3",
  address: "Nairobi, Kenya",
  hours: "",
  exchange: "Please check names, spelling and sizes before we print. Made-for-you items can't be changed afterwards.",
  payMethod: "",
  payNumber: "",
  payName: "",
};
export type Settings = typeof DEFAULTS;
const stored = saved("settings", async () => (await one("select value from settings where key='site'"))?.value ?? {});
export const getSettings = cache(async (): Promise<Settings> => ({ ...DEFAULTS, ...(await stored()) }));
export const saveSettings = (v: Settings) =>
  q("insert into settings (key, value) values ('site', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(v)]);
