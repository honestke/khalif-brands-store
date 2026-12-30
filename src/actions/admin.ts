"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { one, q, tx } from "@/lib/db";
import { bool, https, id, json, need, phone, slugify, str, UserError, whole, type Result } from "@/lib/form";
import { changeLogin, endSession, owner, setUpOwner, signIn, type User } from "@/lib/auth";
import { guard } from "@/lib/guard";
import { refreshShop } from "@/lib/saved";
import { DEFAULTS, saveSettings } from "@/lib/settings";
import { KEY_RE, remove, removeVideo, small, VIDEO_RE } from "@/lib/storage";
import { ARTS, QUOTE_STATUSES, STATUSES, type Item, type Option } from "@/lib/shared";

/** Every admin change goes through here: signed in first, then the pages are refreshed. */
const admin = (fn: (u: User) => Promise<Result>) => guard(async () => {
  const u = await owner();
  try { return await fn(u); } finally { refreshShop(); revalidatePath("/", "layout"); } // also when it ends in a redirect
});

const mail = (fd: FormData) => {
  const email = need(fd, "email", "Email");
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new UserError("Enter a valid email address.");
  return email;
};
export async function login(_: Result, fd: FormData): Promise<Result> {
  return guard(async () => { await signIn(need(fd, "email", "Email"), String(fd.get("password") ?? "")); return { go: "/admin" }; });
}
export async function setup(_: Result, fd: FormData): Promise<Result> {
  return guard(async () => {
    await setUpOwner(need(fd, "name", "Your name", 80), mail(fd), String(fd.get("password") ?? ""), str(fd, "invite", 100));
    return { go: "/admin" };
  });
}
export async function logout() {
  await endSession();
  redirect("/admin/login");
}
export async function ownerLogin(_: Result, fd: FormData): Promise<Result> {
  return admin(async (u) => { await changeLogin(u, need(fd, "name", "Your name", 80), mail(fd), String(fd.get("current") ?? ""), String(fd.get("next") ?? "")); return { ok: "Login details saved. Other devices are signed out." }; });
}

export async function saveProduct(_: Result, fd: FormData): Promise<Result> {
  return admin(async () => {
    const pid = id(fd), name = need(fd, "name", "Name", 120), art = str(fd, "art");
    const options: Option[] = (json(fd, "options") as Option[]).slice(0, 30).map((o) => ({ name: String(o?.name ?? "").trim().slice(0, 60), price: Number(o?.price) })).filter((o) => o.name);
    if (options.some((o) => !Number.isInteger(o.price) || o.price < 1 || o.price > 10_000_000)) throw new UserError("Give every choice a price, like 750.");
    if (new Set(options.map((o) => o.name)).size !== options.length) throw new UserError("Two choices have the same name.");
    const price = options.length ? Math.min(...options.map((o) => o.price)) : whole(fd, "price", "Price");
    if (!price) throw new UserError("Price is required.");
    const compare = whole(fd, "compare_at", "Old price"), stock = whole(fd, "stock", "Stock", 1_000_000);
    if (compare !== null && compare <= price) throw new UserError("The old price must be higher than the price now. Leave it empty if there is no discount.");
    const sent = str(fd, "video_file"), file = VIDEO_RE.test(sent) ? sent : "";
    const photos = [...new Set(json(fd, "photos").map(String))].filter((k) => KEY_RE.test(k)).slice(0, 10);
    const v = [name, str(fd, "description", 3000), price, compare, id(fd, "category_id"), options.length ? str(fd, "option_name", 40) || "Choice" : "",
      JSON.stringify(options), JSON.stringify(photos), Object.hasOwn(ARTS, art) ? art : "gift", stock, bool(fd, "active"), bool(fd, "featured"), file, str(fd, "personal", 40)];
    if (pid) {
      const old = await one("select photos, video_file from products where id=$1", [pid]);
      if (!old) throw new UserError("That product no longer exists.");
      await q(`update products set name=$1, description=$2, price=$3, compare_at=$4, category_id=$5, option_name=$6, options=$7::jsonb, photos=$8::jsonb,
        art=$9, stock=$10, active=$11, featured=$12, video_file=$13, personal=$14 where id=$15`, [...v, pid]);
      await remove((old.photos as string[]).filter((k) => !photos.includes(k)).flatMap((k) => [k, small(k)]));
      if (old.video_file && old.video_file !== file) await removeVideo(old.video_file);
      return { ok: "Saved" };
    }
    let slug = slugify(name);
    if (await one("select 1 from products where slug=$1", [slug])) slug += `-${Date.now().toString(36)}`;
    const n = await one(`insert into products (name, description, price, compare_at, category_id, option_name, options, photos, art, stock, active, featured, video_file, personal, slug)
      values ($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,$9,$10,$11,$12,$13,$14,$15) returning id`, [...v, slug]);
    return { ok: "Product added", go: `/admin/products/${n!.id}` };
  });
}
export async function deleteProduct(_: Result, fd: FormData): Promise<Result> {
  const done = await admin(async () => {
    const r = await one("delete from products where id=$1 returning photos, video_file", [id(fd)]);
    if (r) await Promise.all([remove((r.photos as string[]).flatMap((k) => [k, small(k)])), removeVideo(r.video_file)]);
    return {};
  });
  if (done.error) return done;
  redirect("/admin/products"); // from here, because the product's own page is already gone
}

export async function saveCategory(_: Result, fd: FormData): Promise<Result> {
  return admin(async () => {
    const cid = id(fd), name = need(fd, "name", "Name", 60), blurb = str(fd, "blurb", 120), sort = whole(fd, "sort", "Position", 999) ?? 0, pick = str(fd, "art"), art = Object.hasOwn(ARTS, pick) ? pick : "gift";
    if (cid) await q("update categories set name=$2, blurb=$3, sort=$4, art=$5 where id=$1", [cid, name, blurb, sort, art]);
    else await q("insert into categories (name, slug, blurb, sort, art) values ($1,$2,$3,$4,$5)", [name, slugify(name), blurb, sort, art]);
    return { ok: cid ? "Saved" : "Category added" };
  });
}
export async function deleteCategory(_: Result, fd: FormData): Promise<Result> {
  return admin(async () => { await q("delete from categories where id=$1", [id(fd)]); return { ok: "Category deleted. Its products are still in the shop." }; });
}

export async function saveArea(_: Result, fd: FormData): Promise<Result> {
  return admin(async () => {
    const aid = id(fd), pickup = bool(fd, "pickup");
    const v = [need(fd, "name", "Name", 80), pickup ? 0 : whole(fd, "fee", "Delivery fee", 100_000), pickup, str(fd, "note", 200), bool(fd, "active"), whole(fd, "sort", "Order", 999) ?? 0];
    if (aid) await q("update areas set name=$1, fee=$2, pickup=$3, note=$4, active=$5, sort=$6 where id=$7", [...v, aid]);
    else await q("insert into areas (name, fee, pickup, note, active, sort) values ($1,$2,$3,$4,$5,$6)", v);
    return { ok: aid ? "Saved" : "Added" };
  });
}
export async function deleteArea(_: Result, fd: FormData): Promise<Result> {
  return admin(async () => { await q("delete from areas where id=$1", [id(fd)]); return { ok: "Removed" }; });
}

export async function updateOrder(_: Result, fd: FormData): Promise<Result> {
  return admin(async () => {
    const oid = id(fd), status = str(fd, "status");
    if (!Object.hasOwn(STATUSES, status)) throw new UserError("Choose a status.");
    await tx(async (run) => {
      const [o] = await run("select * from orders where id=$1 for update", [oid]);
      if (!o) throw new UserError("That order no longer exists.");
      // Cancelling puts the stock back; bringing the order back takes it again.
      const was = o.status === "cancelled", will = status === "cancelled";
      if (was !== will) {
        for (const i of [...(o.items as Item[])].sort((a, b) => a.id - b.id)) {
          const [p] = await run("select stock, name from products where id=$1 for update", [i.id]);
          if (!p || p.stock === null) continue;
          if (was && p.stock < i.qty) throw new UserError(`There isn't enough ${p.name} left to bring this order back.`);
          await run("update products set stock = stock + $2 where id=$1", [i.id, will ? i.qty : -i.qty]);
        }
      }
      await run("update orders set status=$2, paid=$3, fee=$4, admin_note=$5 where id=$1", [oid, status, bool(fd, "paid"), whole(fd, "fee", "Delivery fee", 100_000), str(fd, "admin_note", 1000)]);
    });
    return { ok: "Order saved" };
  });
}

export async function updateQuote(_: Result, fd: FormData): Promise<Result> {
  return admin(async () => {
    const status = str(fd, "status");
    if (!Object.hasOwn(QUOTE_STATUSES, status)) throw new UserError("Choose a status.");
    await q("update quotes set status=$2, admin_note=$3 where id=$1", [id(fd), status, str(fd, "admin_note", 1000)]);
    return { ok: "Saved" };
  });
}
export async function deleteQuote(_: Result, fd: FormData): Promise<Result> {
  return admin(async () => { await q("delete from quotes where id=$1", [id(fd)]); return { ok: "Deleted" }; });
}

export async function saveSite(_: Result, fd: FormData): Promise<Result> {
  return admin(async () => {
    const v = { ...DEFAULTS };
    for (const k of Object.keys(v) as (keyof typeof v)[]) v[k] = str(fd, k, 400);
    if (!v.name) throw new UserError("Shop name is required.");
    if (!v.heroTitle) throw new UserError("Homepage headline is required.");
    v.phone = phone(v.phone); v.whatsapp = phone(v.whatsapp);
    v.instagram = https(fd, "instagram", "Instagram link"); v.tiktok = https(fd, "tiktok", "TikTok link");
    if (!!v.payMethod !== !!v.payNumber) throw new UserError("Fill in both the payment method and the number, or leave both empty.");
    await saveSettings(v);
    return { ok: "Saved. The website is updated." };
  });
}
