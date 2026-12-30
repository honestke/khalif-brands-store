import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { HOSTED, one, q, tx } from "./db";
import { UserError } from "./form";

const scrypt = promisify(scryptCb) as (p: string, s: string, n: number) => Promise<Buffer>;
const COOKIE = "kb_session";
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
export type User = { id: number; email: string; name: string };

export async function hashPassword(password: string) {
  if (password.length < 10) throw new UserError("Use a password of at least 10 characters.");
  if (password.length > 200) throw new UserError("That password is too long.");
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${(await scrypt(password, salt, 64)).toString("hex")}`;
}
async function verify(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  return timingSafeEqual(await scrypt(password.slice(0, 200), salt, 64), Buffer.from(hash, "hex"));
}

/** Throws once `max` tries for `key` happen inside the window. */
export async function limit(key: string, max: number, minutes: number) {
  await q("delete from rate_hits where at < now() - interval '1 day'");
  const full = await tx(async (run) => {
    await run("select pg_advisory_xact_lock(hashtext($1))", [key]);
    const [r] = await run("select count(*)::int as n from rate_hits where key=$1 and at > now() - make_interval(mins => $2::int)", [key, minutes]);
    if (r.n < max) await run("insert into rate_hits (key) values ($1)", [key]);
    return r.n >= max;
  });
  if (full) throw new UserError("Too many attempts. Please wait a few minutes and try again.");
}
export const clientIp = async () => (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";

export async function startSession(userId: number) {
  const token = randomBytes(32).toString("hex");
  await q("delete from sessions where expires_at < now()");
  await q("insert into sessions (token_hash, user_id, expires_at) values ($1,$2, now() + interval '7 days')", [sha(token), userId]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: 7 * 86400, secure: (await headers()).get("x-forwarded-proto") === "https",
  });
}
export async function endSession() {
  const jar = await cookies(), token = jar.get(COOKIE)?.value;
  if (token) await q("delete from sessions where token_hash=$1", [sha(token)]);
  jar.delete(COOKIE);
}

const DUMMY = `${"0".repeat(32)}:${"0".repeat(128)}`;
export async function signIn(email: string, password: string) {
  email = email.toLowerCase();
  const ip = await clientIp(), tries = `login:${email}:${ip}`;
  await limit(tries, 8, 15);
  await limit(`login-ip:${ip}`, 40, 15);
  await limit(`login-all:${email}`, 100, 15);
  const u = await one("select id, password_hash from users where email=$1", [email]);
  const ok = await verify(password, u?.password_hash ?? DUMMY);
  if (!u || !ok) throw new UserError("That email and password don't match.");
  await q("delete from rate_hits where key=$1", [tries]);
  await startSession(u.id);
}
/** Lets the owner hand the shop over: a new name, email or password, after giving the current password. */
export async function changeLogin(u: User, name: string, email: string, current: string, next: string) {
  await limit(`password:${u.id}`, 8, 15);
  const row = await one("select password_hash from users where id=$1", [u.id]);
  if (!(await verify(current, row!.password_hash))) throw new UserError("Your current password isn't right.");
  await q("update users set name=$2, email=$3, password_hash=$4 where id=$1", [u.id, name, email.toLowerCase(), next ? await hashPassword(next) : row!.password_hash]);
  await q("delete from sessions where user_id=$1", [u.id]);
  await startSession(u.id);
}

export const noOwner = async () => !(await one("select 1 from users limit 1"));
/** Creates the owner. Once there is one, or when hosted, it needs a one-time link from scripts/setup-link.mjs: that is also how a forgotten password is replaced. */
export async function setUpOwner(name: string, email: string, password: string, invite: string) {
  await limit(`setup:${await clientIp()}`, 8, 15);
  const hash = await hashPassword(password);
  const userId = await tx(async (run) => {
    await run("select pg_advisory_xact_lock(390039)");
    if (HOSTED || (await run("select 1 from users limit 1")).length) {
      const used = await run("delete from settings where key='invite' and value->>'hash'=$1 and (value->>'until')::bigint > $2 returning key", [sha(invite), Date.now()]);
      if (!used.length) throw new UserError("This setup link has expired or was already used. Ask for a new one.");
    }
    await run("delete from users"); // one owner: a reset replaces the old login and signs it out everywhere
    return (await run("insert into users (email, name, password_hash) values ($1,$2,$3) returning id", [email.toLowerCase(), name, hash]))[0].id;
  });
  await startSession(userId);
}

export const currentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  return (await one<User>("select u.id, u.email, u.name from sessions s join users u on u.id=s.user_id where s.token_hash=$1 and s.expires_at > now()", [sha(token)])) ?? null;
});
/** Every admin page calls this itself: a layout does not protect the pages inside it. */
export async function ownerPage(): Promise<User> {
  return (await currentUser()) ?? redirect((await noOwner()) ? "/admin/setup" : "/admin/login");
}
export async function owner(): Promise<User> {
  const u = await currentUser();
  if (!u) throw new UserError("You're signed out. Sign in again.");
  return u;
}
