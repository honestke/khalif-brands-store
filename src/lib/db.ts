import "server-only";
import path from "node:path";
import { mkdirSync } from "node:fs";
import { MIGRATIONS } from "./schema";

/* One SQL dialect everywhere: a PostgreSQL server when the host gives its address, otherwise
   PGlite (PostgreSQL running inside this process) saved to disk in DATA_DIR. */

/** The hosted database. Always encrypted away from this computer. */
function pgConfig() {
  const text = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!text) return null;
  const url = new URL(text), here = ["localhost", "127.0.0.1"].includes(url.hostname);
  const ca = process.env.DATABASE_CA?.replace(/\\n/g, "\n");
  url.search = ""; // pg would let these settings override the choice below
  // The server must prove who it is, so nobody in between can pose as the database.
  return { connectionString: url.toString(), ssl: here ? false : ca ? { ca } : true };
}

export type Row = Record<string, any>;
export type Query = <T = Row>(text: string, params?: unknown[]) => Promise<T[]>;
type Db = { q: Query; tx<T>(fn: (q: Query) => Promise<T>): Promise<T> };

/** True on a real database server, which strangers can reach: the owner account then needs the setup key. */
export const HOSTED = !!pgConfig();
export const DATA_DIR = path.resolve(/* turbopackIgnore: true */ process.env.DATA_DIR || ".data");

async function connect(): Promise<Db> {
  let db: Db;
  const server = pgConfig();
  if (server) {
    const { Pool, types } = (await import("pg")).default;
    types.setTypeParser(20, Number); // bigint
    const pool = new Pool({ ...server, max: Number(process.env.DATABASE_POOL_MAX) || 5 });
    pool.on("error", (e) => console.warn("Database connection closed:", e.message)); // an idle one dropped; the pool opens another
    db = {
      q: async (text, params) => (await pool.query(text, params as any[])).rows as any,
      tx: async (fn) => {
        const c = await pool.connect();
        try {
          await c.query("begin");
          const out = await fn(async (text, params) => (await c.query(text, params as any[])).rows as any);
          await c.query("commit");
          return out;
        } catch (e) {
          await c.query("rollback").catch(() => {});
          throw e;
        } finally {
          c.release();
        }
      },
    };
  } else {
    if (process.env.VERCEL) throw new Error("DATABASE_URL is not set. A hosted shop needs a PostgreSQL database.");
    const { PGlite } = await import("@electric-sql/pglite");
    mkdirSync(DATA_DIR, { recursive: true });
    const lite = await PGlite.create(path.join(DATA_DIR, "db"));
    db = {
      q: async (text, params) => (await lite.query(text, params as any[])).rows as any,
      tx: (fn) => lite.transaction((t) => fn(async (text, params) => (await t.query(text, params as any[])).rows as any)) as any,
    };
  }
  await db.tx(async (q) => {
    await q("select pg_advisory_xact_lock(390038)"); // several servers can wake at once on a new database: one sets it up
    await q("create table if not exists schema_version (version int primary key)");
    const [{ v }] = await q("select coalesce(max(version),0)::int as v from schema_version");
    for (let i = v; i < MIGRATIONS.length; i++) {
      for (const stmt of MIGRATIONS[i].split(/;\s*\n/).map((s) => s.trim()).filter(Boolean)) await q(stmt);
      await q("insert into schema_version values ($1)", [i + 1]);
    }
    // Some hosts also offer the tables straight to browsers. Row security with no policies closes
    // that door; this server connects as the table owner and is unaffected.
    if (v < MIGRATIONS.length)
      for (const { t } of await q("select tablename as t from pg_tables where schemaname = current_schema()"))
        await q(`alter table "${t}" enable row level security`);
  });
  return db;
}

const g = globalThis as unknown as { __db?: Promise<Db> };
function db() {
  if (!g.__db) {
    g.__db = connect();
    g.__db.catch(() => { g.__db = undefined; });
  }
  return g.__db;
}

export const q: Query = async (text, params) => (await db()).q(text, params);
export async function one<T = Row>(text: string, params?: unknown[]): Promise<T | undefined> {
  return (await q<T>(text, params))[0];
}
export async function tx<T>(fn: (q: Query) => Promise<T>): Promise<T> {
  return (await db()).tx(fn);
}
