// The owner: sign-in, products, photos, video, stock, settings, handing over. Payment by hand (no M-Pesa keys).
import { execFileSync } from "node:child_process";
import sharp from "sharp";
import { catchWhatsApp, owner, suite } from "./kit.mjs";

await suite("admin", 3892, {}, async ({ base, env, start, stop, check, open, phone, shot, said, fits }) => {
  const x = await open(), a = await open(), c = await open(); await catchWhatsApp(c);
  for (const u of ["", "/orders", "/quotes", "/products", "/products/1", "/categories", "/delivery", "/settings"]) { await x.goto(`${base}/admin${u}`); if (!x.url().endsWith("/admin/setup")) check(`stranger kept out of ${u}`, false, x.url()); } check("strangers are kept out of every admin page", true);
  check("photo and video upload need sign-in", (await fetch(`${base}/api/photos`, { method: "POST", headers: { "content-type": "application/octet-stream" }, body: "x" })).status === 401 && (await fetch(`${base}/api/videos`, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" })).status === 401);
  check("guessed order link", (await fetch(`${base}/order/${"a".repeat(32)}`)).status === 404);
  await a.goto(`${base}/admin/setup`); await shot(a, "setup", false); await owner(a, base); await shot(a, "admin");
  await x.goto(`${base}/admin/setup#made-up`); await x.fill("[name=name]", "Thief"); await x.fill("[name=email]", "thief@example.test"); await x.fill("[name=password]", "thief-password"); await x.click("text=Save and open admin"); await said(x, "expired or was already used"); check("made-up setup link refused", true);
  const enter = async (p, e, w) => { await p.goto(`${base}/admin/login`); await p.fill("[name=email]", e); await p.fill("[name=password]", w); await p.click("text=Sign in"); await p.locator(".msg.bad").or(p.locator(".stats")).first().waitFor(); return p.url() === `${base}/admin`; };
  check("wrong password refused", !(await enter(x, "owner@example.test", "wrong-password")));

  await a.goto(`${base}/admin/settings`); await a.fill("[name=payMethod]", "Till number"); await a.fill("[name=payNumber]", "000000"); await a.fill("[name=heroTitle]", "Made with your name"); await a.click("text=Save settings"); await said(a, "website is updated"); await shot(a, "settings"); await c.goto(base); check("homepage headline changes", (await c.innerText("h1")) === "Made with your name");

  // Product with photo, stock and video
  const photo = await sharp({ create: { width: 2400, height: 1800, channels: 3, background: "#00aeef" } }).jpeg().toBuffer(), photos = "[type=file][multiple]", film = "[type=file][accept^=video]", refused = (t) => a.locator("[role=alert]", { hasText: t }).waitFor();
  await a.goto(`${base}/admin/products/new`); await a.fill("[name=name]", "Test Hoodie"); await a.fill("[name=price]", "2500"); await a.fill("[name=stock]", "3"); await a.fill("[name=personal]", "Words to print");
  await a.setInputFiles(photos, { name: "photo.jpg", mimeType: "image/jpeg", buffer: photo }); await a.locator(".photos img").waitFor(); await a.setInputFiles(photos, { name: "fake.jpg", mimeType: "image/jpeg", buffer: Buffer.from("not a photo") }); await refused("isn't a photo"); check("fake photo refused", true);
  await a.locator("button", { hasText: "Add product" }).click(); await a.waitForURL(/products\/\d+$/); await a.locator(".photos img").waitFor(); const edit = a.url(); await shot(a, "admin-product");
  await c.goto(`${base}/product/test-hoodie`); check("photo shows in the shop", await c.locator(".lightbox.main img").evaluate((i) => i.decode().then(() => i.naturalWidth === 1500)));
  await c.click("[aria-label='One more']"); await c.click("text=Add to bag"); await c.goto(`${base}/cart`); await c.fill("[name=name]", "Test Customer"); await c.fill("[name=phone]", "0712345678"); await c.click("text=Place order"); await c.waitForURL("**/order/*"); await c.locator(".olines li").first().waitFor();
  check("pay by hand: shows the number", (await c.innerText("main")).includes("000000")); await c.click("text=I have paid"); await c.locator("text=You told us").waitFor();
  await a.goto(`${base}/admin/orders?show=check`); await a.locator(".rows.orders a").first().click(); await a.waitForURL("**/orders/*"); check("owner is told", await a.locator("text=The customer said they paid").isVisible()); await a.check("[name=paid]"); await a.click("text=Save order"); await said(a, "Order saved"); await c.reload(); check("customer sees paid", await c.locator("text=Paid. Thank you!").isVisible());
  await a.goto(`${base}/admin`); check("today's sales", (await a.innerText(".stats")).includes("KSh 5,000")); await a.goto(edit); check("stock went down", (await a.inputValue("[name=stock]")) === "1");
  await c.evaluate((id) => localStorage.setItem("kb_bag", JSON.stringify([{ id, option: "", qty: 5, price: 1 }])), Number(edit.split("/").pop())); await c.goto(`${base}/cart`); await c.locator("text=Only 1 left").waitFor(); check("can't order more than there is", await c.locator("text=Place order").isDisabled());
  await c.locator("text=Place order").evaluate((b) => (b.disabled = false)); await c.fill("[name=name]", "T"); await c.fill("[name=phone]", "0712345678"); await c.click("text=Place order"); await said(c, "Only 1 of"); check("server refuses it too", true);
  await a.goto(`${base}/admin/orders/1`); await a.selectOption("[name=status]", "cancelled"); await a.click("text=Save order"); await said(a, "Order saved"); await a.goto(edit); check("cancelling returns stock", (await a.inputValue("[name=stock]")) === "3");
  await a.bringToFront(); const clip = Buffer.from(await a.evaluate(async () => {
    const v = document.createElement("canvas"); v.width = 360; v.height = 640; v.style.cssText = "position:fixed;inset:0;z-index:99"; document.body.append(v); const g = v.getContext("2d"), rec = new MediaRecorder(v.captureStream(20), { mimeType: "video/webm;codecs=vp8" }), out = [];
    rec.ondataavailable = (e) => out.push(e.data); rec.start(100); for (let i = 0; i < 40; i++) { g.fillStyle = i % 2 ? "#f7cf1d" : "#111"; g.fillRect(0, 0, 360, 640); await new Promise((r) => setTimeout(r, 50)); }
    await new Promise((r) => { rec.onstop = r; rec.stop(); }); v.remove(); return [...new Uint8Array(await new Blob(out).arrayBuffer())];
  }));
  check("test clip was recorded", clip.length > 1000, `${clip.length} bytes, ${clip.subarray(0, 12).toString("latin1")}`);
  await a.setInputFiles(film, { name: "fake.mp4", mimeType: "video/mp4", buffer: Buffer.from("not a video at all") }); await refused("isn't a video"); check("fake video refused", true);
  await a.goto(edit); await a.setInputFiles(film, { name: "clip.webm", mimeType: "video/webm", buffer: clip }); await a.locator(".clip video").waitFor(); await a.click("text=Save product"); await said(a, "Saved"); await c.goto(`${base}/product/test-hoodie`); await c.click("text=Watch the video"); await c.waitForFunction(() => document.querySelector("video")?.videoWidth === 360); check("video plays", true);
  await a.uncheck("[name=active]"); await a.click("text=Save product"); for (let i = 0; i < 20 && (await fetch(`${base}/product/test-hoodie`)).status !== 404; i++) await new Promise((r) => setTimeout(r, 200)); check("hidden product is hidden", (await fetch(`${base}/product/test-hoodie`)).status === 404);
  await a.click("text=Delete product"); await a.waitForURL("**/admin/products"); check("product deleted", !(await a.locator("text=Test Hoodie").count())); await shot(a, "admin-products");
  await a.goto(`${base}/admin/categories`); await a.locator(".box").last().locator("[name=name]").fill("Banners"); await a.click("text=Add category"); await a.locator("[value=Banners]").waitFor(); await a.goto(`${base}/admin/delivery`); const add = a.locator(".box").last(); await add.locator("[name=name]").fill("Deliver in the CBD"); await add.locator("[name=fee]").fill("100"); await add.locator("button").click(); await a.locator("[value='Deliver in the CBD']").waitFor(); check("category and delivery area added", true);
  await a.click("text=Sign out"); await a.waitForURL("**/admin/login"); await a.goto(`${base}/admin/products`); check("signed out", a.url().endsWith("/admin/login"));

  // Phone, handing over, forgotten password
  const m = await phone(); check("phone: sign in", await enter(m, "owner@example.test", "test-owner-pass"));
  for (const u of ["", "/orders", "/orders/1", "/quotes", "/products", "/products/1", "/categories", "/settings"]) { await m.goto(`${base}/admin${u}`); check(`phone: admin${u} fits`, await fits(m)); await shot(m, `m-admin${u.replaceAll("/", "-")}`); }
  const box = m.locator("#login"); await box.locator("[name=email]").fill("client@example.test"); await box.locator("[name=current]").fill("not-my-password"); await box.locator("[name=next]").fill("client-new-pass"); await box.locator("button").click(); await said(m, "current password isn't right"); await box.locator("[name=current]").fill("test-owner-pass"); await box.locator("button").click(); await m.waitForFunction(() => document.querySelector("#login [name=email]").defaultValue === "client@example.test");
  check("old login stops, new one works", !(await enter(x, "owner@example.test", "test-owner-pass")) && (await enter(x, "client@example.test", "client-new-pass")));
  await stop(); const link = execFileSync(process.execPath, ["scripts/setup-link.mjs", base], { env }).toString().trim(); await start();
  const f = await open(); await f.goto(link); await f.fill("[name=name]", "Client"); await f.fill("[name=email]", "client@example.test"); await f.fill("[name=password]", "second-new-pass"); check("link code is not left in the address bar", !f.url().includes("#")); await f.click("text=Save and open admin"); await f.waitForURL(`${base}/admin`); await x.goto(`${base}/admin`); check("one-time link replaces the login and signs others out", x.url().endsWith("/admin/login"));
  await x.goto(link); await x.fill("[name=name]", "Thief"); await x.fill("[name=email]", "thief@example.test"); await x.fill("[name=password]", "thief-password"); await x.click("text=Save and open admin"); await said(x, "already used"); check("the link works only once", true);
});
