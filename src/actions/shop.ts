"use server";
import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { one, q, tx } from "@/lib/db";
import { id, json, need, phone, str, UserError, type Result } from "@/lib/form";
import { clientIp, limit } from "@/lib/auth";
import { guard } from "@/lib/guard";
import { refreshShop } from "@/lib/saved";
import { PICTURE_RE } from "@/lib/storage";
import { requestPayment } from "@/lib/mpesa";
import { getSettings } from "@/lib/settings";
import { HELLO, quoteNo, TEXT_MAX, wa, type CartLine, type Item, type Option } from "@/lib/shared";

/** Prices, options and stock always come from the database, never from the browser. */
export async function placeOrder(_: Result, fd: FormData): Promise<Result> {
  return guard(async () => {
    const lines = (json(fd, "items") as CartLine[]).slice(0, 40).map((l) => ({ id: Number(l?.id), option: String(l?.option ?? ""), text: String(l?.text ?? "").replace(/\s+/g, " ").trim().slice(0, TEXT_MAX), picture: String(l?.picture?.key ?? ""), qty: Number(l?.qty) }));
    if (!lines.length) throw new UserError("Your bag is empty.");
    if (lines.some((l) => !Number.isInteger(l.id) || l.id < 1 || l.id >= 2 ** 31 || !Number.isInteger(l.qty) || l.qty < 1 || l.qty > 99)) throw new UserError("Something in your bag isn't right. Remove it and add it again.");
    const name = need(fd, "name", "Your name", 80), tel = phone(need(fd, "phone", "Your phone number", 30));
    const areaId = id(fd, "area");
    const area = areaId && (await one("select * from areas where id=$1 and active", [areaId]));
    if (!area) throw new UserError("Choose how you want to get your order.");
    const address = area.pickup ? "" : need(fd, "address", "Where to deliver", 300);
    await limit(`order:${await clientIp()}`, 30, 60);
    const token = randomBytes(16).toString("hex");
    await tx(async (q) => {
      const ids = [...new Set(lines.map((l) => l.id))].sort((a, b) => a - b);
      const rows = new Map((await q("select * from products where id = any($1::int[]) and active order by id for update", [ids])).map((r) => [r.id, r]));
      const items: Item[] = lines.map((l) => {
        const p = rows.get(l.id);
        if (!p) throw new UserError("One of the things in your bag is no longer sold. Remove it to carry on.");
        const opts = p.options as Option[], opt = opts.find((o) => o.name === l.option);
        if (opts.length ? !opt : l.option) throw new UserError(`The choices for ${p.name} have changed. Remove it and add it again.`);
        return { id: p.id, slug: p.slug, name: p.name, option: l.option, text: p.personal ? l.text : "", ...(p.upload && PICTURE_RE.test(l.picture) && { picture: l.picture }), price: opt?.price ?? p.price, qty: l.qty };
      });
      for (const pid of ids) {
        const p = rows.get(pid)!, want = items.filter((i) => i.id === pid).reduce((n, i) => n + i.qty, 0);
        if (p.stock === null) continue;
        if (p.stock < want) throw new UserError(p.stock ? `Only ${p.stock} of ${p.name} left. Lower the number in your bag.` : `${p.name} is sold out. Remove it to carry on.`);
        await q("update products set stock = stock - $2 where id=$1", [pid, want]);
      }
      const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);
      await q("insert into orders (token, name, phone, area, pickup, address, note, items, subtotal, fee) values ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10)",
        [token, name, tel, area.name, area.pickup, address, str(fd, "note", 500), JSON.stringify(items), subtotal, area.fee]);
    });
    refreshShop(); // stock may have changed
    return { go: `/order/${token}${area.pickup ? "" : "#whatsapp"}` }; // deliveries carry straight on to WhatsApp
  });
}

/** Bigger or unusual jobs: saved for the owner, then WhatsApp opens so a logo or design can be sent. */
export async function askQuote(_: Result, fd: FormData): Promise<Result> {
  return guard(async () => {
    const service = need(fd, "service", "What you need", 80), details = need(fd, "details", "The details", 1500), quantity = str(fd, "quantity", 60), by = str(fd, "needed_by", 60);
    const name = need(fd, "name", "Your name", 80), tel = phone(need(fd, "phone", "Your phone number", 30));
    await limit(`quote:${await clientIp()}`, 10, 60);
    const r = await one("insert into quotes (name, phone, service, quantity, needed_by, details) values ($1,$2,$3,$4,$5,$6) returning id", [name, tel, service, quantity, by, details]);
    const s = await getSettings();
    const text = [`${HELLO}. I'd like a price (${quoteNo(r!.id)}):`, service, ...(quantity ? [`How many: ${quantity}`] : []), ...(by ? [`Needed by: ${by}`] : []), details, name].join("\n");
    return { ok: "Your request is saved. WhatsApp is opening so you can send your logo or design.", go: wa(s.whatsapp, text) };
  });
}

/** Asks Safaricom to send the PIN request to the customer's phone. */
export async function payNow(_: Result, fd: FormData): Promise<Result> {
  return guard(async () => {
    const token = str(fd, "token", 64), tel = phone(need(fd, "phone", "M-Pesa number", 30));
    await limit(`pay:${token}`, 6, 30);
    await limit(`pay-ip:${await clientIp()}`, 15, 30);
    await requestPayment(token, tel);
    revalidatePath(`/order/${token}`);
    return { ok: "Check your phone and enter your M-Pesa PIN." };
  });
}

/** The customer says they paid. The owner still checks the money before marking it paid. */
export async function sayPaid(_: Result, fd: FormData): Promise<Result> {
  return guard(async () => {
    const o = await one("update orders set says_paid_at = coalesce(says_paid_at, now()) where token=$1 and not paid and status <> 'cancelled' returning id", [str(fd, "token", 64)]);
    if (!o) throw new UserError("This order can't be updated any more.");
    revalidatePath("/", "layout");
    return { ok: "Thank you. We'll check and confirm." };
  });
}
