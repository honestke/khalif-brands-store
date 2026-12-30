// Prints a one-time link (good for one hour) to create the owner login, or to replace a forgotten one.
// This computer (stop the shop first): node scripts/setup-link.mjs
// Live shop: vercel env run -e production -- node scripts/setup-link.mjs https://the-shop-address
import { createHash, randomBytes } from "node:crypto";
import path from "node:path";

const site = (process.argv[2] || "http://localhost:3900").replace(/\/$/, ""), text = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const token = randomBytes(24).toString("base64url"), hash = createHash("sha256").update(token).digest("hex");
const sql = "insert into settings (key, value) values ('invite', $1::jsonb) on conflict (key) do update set value = excluded.value";
const args = [JSON.stringify({ hash, until: Date.now() + 3600_000 })];
if (text) {
  const pg = (await import("pg")).default, url = new URL(text); url.search = "";
  const here = ["localhost", "127.0.0.1"].includes(url.hostname), ca = process.env.DATABASE_CA?.replace(/\\n/g, "\n");
  const c = new pg.Client({ connectionString: url.toString(), ssl: here ? false : ca ? { ca } : true });
  await c.connect(); await c.query(sql, args); await c.end();
} else {
  const { PGlite } = await import("@electric-sql/pglite"), db = await PGlite.create(path.join(process.env.DATA_DIR || ".data", "db"));
  await db.query(sql, args); await db.close();
}
console.log(`${site}/admin/setup#${token}`);
