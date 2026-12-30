// Starts the built shop with an empty throw-away database and a browser (Microsoft Edge, or BROWSER_CHANNEL=chrome).
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium } from "playwright-core";

export async function suite(name, port, more, run) {
  const base = `http://localhost:${port}`, dir = mkdtempSync(path.join(tmpdir(), "khalif-")), shots = process.env.SHOTS;
  if (shots) mkdirSync(shots, { recursive: true });
  const env = { ...process.env, DATA_DIR: dir, SITE_URL: base };
  for (const k of ["DATABASE_URL", "POSTGRES_URL", "BLOB_READ_WRITE_TOKEN", "BLOB_STORE_ID", "VERCEL", "MPESA_CONSUMER_KEY", "MPESA_CONSUMER_SECRET", "MPESA_SHORTCODE", "MPESA_PASSKEY", "MPESA_TILL"]) env[k] = "";
  Object.assign(env, more);
  let server, log = "", good = 0, bad = 0, browser; const errors = [];
  const start = async () => {
    server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { env, stdio: ["ignore", "pipe", "pipe"] });
    for (const s of [server.stdout, server.stderr]) s.on("data", (d) => (log += d));
    for (let i = 0; !(await fetch(base).then((r) => r.ok, () => false)); i++) { if (i > 100) throw new Error("server did not start"); await new Promise((r) => setTimeout(r, 250)); }
  };
  const stop = () => new Promise((r) => { server.once("exit", r); server.kill(); });
  const check = (label, ok, extra = "") => { ok ? good++ : bad++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}: ${label}${ok ? "" : `  ${extra}`}`); };
  const open = async (o = {}) => {
    const p = await (await browser.newContext({ viewport: { width: 1366, height: 860 }, ...o })).newPage(); p.setDefaultTimeout(10000);
    p.on("pageerror", (e) => errors.push(`${p.url()} ${e}`)); p.on("console", (m) => /Content Security Policy|hydrat/i.test(m.text()) && errors.push(`${p.url()} ${m.text()}`)); p.on("dialog", (d) => d.accept());
    return p;
  };
  const phone = () => open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const shot = (p, n, fullPage = true) => shots && p.screenshot({ path: path.join(shots, `${n}.png`), fullPage });
  const said = (p, t) => p.locator(".msg", { hasText: t }).first().waitFor();
  const fits = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  try {
    await start(); browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "msedge" });
    await run({ base, env, start, stop, check, open, phone, shot, said, fits });
    check("no errors in the browser", !errors.length, errors.join(" | ")); check("no errors on the server", !/⨯|Error:/.test(log), log.slice(-1500));
  } catch (e) {
    bad++; console.log(`FAIL  ${name}: stopped early:`, e.stack, "\n", log.slice(-1200));
    for (const [i, c] of (browser?.contexts() ?? []).entries()) for (const p of c.pages()) { console.log(" at", p.url(), await p.locator(".msg").allTextContents().catch(() => "")); await shot(p, `fail-${name}-${i}`, false)?.catch(() => {}); }
  }
  await browser?.close(); await stop(); rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
  console.log(`${name}: ${good} passed, ${bad} failed`); process.exitCode = bad ? 1 : 0;
}
export const owner = async (p, base) => { await p.goto(`${base}/admin/setup`); await p.fill("[name=name]", "Test Owner"); await p.fill("[name=email]", "owner@example.test"); await p.fill("[name=password]", "test-owner-pass"); await p.click("text=Save and open admin"); await p.waitForURL(`${base}/admin`); };
/** WhatsApp is never opened for real. */
export const catchWhatsApp = async (p) => { const got = { url: "" }; await p.context().route("https://wa.me/**", (x) => { got.url = decodeURIComponent(x.request().url()); return x.fulfill({ contentType: "text/html", body: "WhatsApp" }); }); return got; };
