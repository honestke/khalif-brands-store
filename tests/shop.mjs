// Customers: homepage, shop, personalising, bag, order, price request, phone layout, M-Pesa.
import { createServer } from "node:http";
import sharp from "sharp";
import { catchWhatsApp, owner, suite } from "./kit.mjs";

// Stands in for Safaricom.
const asks = []; let refuse = false;
const fake = createServer((req, res) => { let b = ""; req.on("data", (d) => (b += d)).on("end", () => {
  const send = (o, s = 200) => { res.writeHead(s, { "content-type": "application/json" }); res.end(JSON.stringify(o)); };
  if (req.url.startsWith("/oauth")) return req.headers.authorization === `Basic ${Buffer.from("k:s").toString("base64")}` ? send({ access_token: "tok" }) : send({}, 401);
  if (refuse) return send({ errorMessage: "Busy" }, 500);
  asks.push(JSON.parse(b)); send({ ResponseCode: "0", CheckoutRequestID: `ws_${asks.length}` });
}); }).listen(3981);
const result = (n, code, amount) => ({ Body: { stkCallback: { CheckoutRequestID: `ws_${n}`, ResultCode: code, ResultDesc: code ? "Request cancelled by user" : "ok", ...(code ? {} : { CallbackMetadata: { Item: [{ Name: "Amount", Value: amount }, { Name: "MpesaReceiptNumber", Value: "TESTRECEIPT" }] } }) } } });
const post = (u, b) => fetch(u, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) });

await suite("shop", 3891, { MPESA_CONSUMER_KEY: "k", MPESA_CONSUMER_SECRET: "s", MPESA_SHORTCODE: "600000", MPESA_PASSKEY: "pass", MPESA_API: "http://localhost:3981" }, async ({ base, check, open, phone, shot, said, fits }) => {
  const c = await open(), wa = await catchWhatsApp(c);
  await c.goto(base); await shot(c, "home"); check("homepage: 8 kinds of work, 12 art pieces, 12 products", (await c.locator(".tiles li").count()) === 8 && (await c.locator(".card").count()) === 24);
  await c.fill(".try input", "Amina"); check("typed name shows on the shirt", (await c.locator(".stage svg").textContent()).includes("Amina")); await c.click(".pick >> text=Mug"); await c.fill(".try input", "Amina 7"); check("and on the mug", (await c.locator(".stage tspan").allTextContents()).join(" ") === "Amina 7"); await shot(c, "home-mug", false);
  await c.click(".try a"); await c.waitForURL("**/product/branded-ceramic-mug?text=Amina%207"); check("name is carried to the product", (await c.inputValue(".personal input")) === "Amina 7" && (await c.locator(".gallery tspan").allTextContents()).join(" ") === "Amina 7"); await shot(c, "mug", false); await c.goto(`${base}/product/elite-football-jersey?text=Amina%207`);
  await c.click("text=Add to bag"); check("asks for a size first", (await c.innerText(".added")) === "Choose a size first"); await c.locator(".choices span", { hasText: /^L$/ }).click(); await c.click("text=Add to bag"); await c.locator(".added a").waitFor(); await shot(c, "product");
  await c.fill(".personal input", "Baraka 9"); await c.click("text=Add to bag"); await c.goto(`${base}/product/branded-ceramic-mug`); await c.click("text=Add to bag"); await c.locator(".added a").click(); await c.locator(".lines li").nth(2).waitFor();
  check("different names stay separate", (await c.locator(".lines li").count()) === 3 && (await c.innerText(".lines")).includes("“Baraka 9”")); check("bag total", (await c.innerText(".sum .total")).includes("6,500"), await c.innerText(".sum .total"));
  await c.fill("[name=name]", "Test Customer"); await c.fill("[name=phone]", "12"); await c.locator(".areas label").nth(1).click(); await c.fill("[name=address]", "Test Estate, house 4"); await shot(c, "cart");
  const goes = c.locator(".checkout .btn.gold"); await goes.click(); await said(c, "valid phone"); check("bad phone refused, typing kept", (await c.inputValue("[name=address]")).includes("house 4"));
  await c.fill("[name=phone]", "0712 345 678"); await goes.click(); await c.waitForURL("https://wa.me/**");
  check("WhatsApp gets the whole order", wa.url.startsWith("https://wa.me/254740467457?text=Hello from Khalif Brands website") && wa.url.includes("Elite Football Jersey (L, “Amina 7”)") && wa.url.includes("Total KSh 6,500 + delivery"), wa.url);
  await c.goBack(); await c.waitForURL("**/order/*"); await c.locator(".olines li").first().waitFor(); const order = c.url(); check("delivery order can't be paid before the fee is set", !(await c.locator("text=with M-Pesa").count())); await shot(c, "order");
  await c.goto(`${base}/cart`); check("bag emptied", await c.locator("text=Your bag is empty").waitFor().then(() => true, () => false));
  await c.goto(`${base}/shop`); check("shop shows 12 first", (await c.locator(".card").count()) === 12); await c.click("text=Show more"); await c.locator(".card").nth(20).waitFor(); await c.click("text=Show more"); await c.locator(".card").nth(30).waitFor(); await c.click("text=Show more"); await c.locator(".card").nth(42).waitFor(); check("then the rest", (await c.locator(".card").count()) === 43); check("every product has a real photo that opens", await c.evaluate(async () => { const all = [...document.querySelectorAll(".card img")]; const ok = await Promise.all(all.map((i) => { i.loading = "eager"; return i.decode().then(() => i.naturalWidth > 300, () => false); })); return all.length === 43 && ok.every(Boolean); })); await shot(c, "shop");
  await c.goto(`${base}/shop?q=mug`); check("search", (await c.locator(".card").count()) === 1); await c.goto(`${base}/shop?category=sports-equipment&sort=low`); check("sorted by price", (await c.locator(".card").first().innerText()).includes("1,200"));
  await c.goto(`${base}/catalog`); check("old address still works", c.url() === `${base}/shop`);

  // Price request
  await c.goto(`${base}/quote`); await c.selectOption("[name=service]", "Graphic design"); await c.fill("[name=details]", "A banner for our shop"); await c.fill("[name=quantity]", "2"); await c.fill("[name=name]", "Quote Person"); await c.fill("[name=phone]", "0712345678"); await shot(c, "quote"); await c.click("text=Send request"); await c.waitForURL("https://wa.me/**");
  check("price request opens WhatsApp", wa.url.includes("Q-101") && wa.url.includes("A banner for our shop"), wa.url);

  // The owner sets the fee, then the customer pays with M-Pesa
  const a = await open(); await owner(a, base); await a.goto(`${base}/admin/quotes`); check("owner sees the request", (await a.innerText("main")).includes("A banner for our shop")); await shot(a, "admin-quotes");
  await a.goto(`${base}/admin/orders/1`); check("owner sees the names to print", (await a.innerText(".olines")).includes("“Baraka 9”")); await a.fill("[name=fee]", "300"); await a.click("text=Save order"); await said(a, "Order saved");
  await c.goto(order); await shot(c, "order-pay"); await c.click("text=with M-Pesa"); await c.locator("[role=status]", { hasText: "enter your M-Pesa PIN" }).first().waitFor();
  check("right amount asked from the right phone", asks[0].Amount === 6800 && asks[0].PartyA === "254712345678" && asks[0].TransactionType === "CustomerPayBillOnline" && asks[0].CallBackURL.startsWith(`${base}/api/payments/callback/`), JSON.stringify(asks[0]));
  const back = asks[0].CallBackURL;
  check("made-up payment refused", (await post(`${base}/api/payments/callback/${"a".repeat(48)}`, result(1, 0, 6800))).status === 404); check("answer for another payment refused", (await post(back, result(99, 0, 6800))).status === 404); check("nonsense refused", (await post(back, "hi")).status === 404);
  await c.goto(order); check("still not paid", !(await c.innerText("main")).includes("Paid. Thank you"));
  await post(back, result(1, 1032)); await c.locator("text=didn't go through").waitFor(); check("cancelled PIN says so by itself", true);
  refuse = true; await c.click("text=with M-Pesa"); await said(c, "M-Pesa didn't answer"); check("M-Pesa being down is handled", true); refuse = false;
  await c.click("text=with M-Pesa"); await c.locator("[role=status]", { hasText: "enter your M-Pesa PIN" }).first().waitFor(); await post(asks[1].CallBackURL, result(2, 0, 1000)); await c.goto(order); check("part payment doesn't mark it paid", !(await c.innerText("main")).includes("Paid. Thank you"));
  await c.click("text=with M-Pesa"); await c.locator("[role=status]", { hasText: "enter your M-Pesa PIN" }).first().waitFor(); check("then only the rest is asked", asks[2].Amount === 5800, String(asks[2].Amount));
  await Promise.all([1, 2, 3].map(() => post(asks[2].CallBackURL, result(3, 0, 5800)))); await c.locator("text=Paid. Thank you!").waitFor(); check("paid shows by itself", true);
  await a.reload(); check("owner sees paid and the receipt", (await a.isChecked("[name=paid]")) && (await a.innerText("main")).includes("TESTRECEIPT")); await shot(a, "admin-order");

  // A customer's own picture on a hoodie
  const d = await open(), dwa = await catchWhatsApp(d), pic = "[type=file]", png = await sharp({ create: { width: 900, height: 700, channels: 3, background: "#e0262f" } }).png().toBuffer();
  await d.goto(`${base}/product/custom-hoodie`); check("hoodie is KSh 2,500", (await d.innerText(".bigprice")).includes("2,500"));
  await d.setInputFiles(pic, { name: "fake.png", mimeType: "image/png", buffer: Buffer.from("not a picture") }); await d.locator("[role=alert]", { hasText: "isn't a picture" }).waitFor(); check("fake picture refused", true);
  check("server refuses a fake picture too", (await fetch(`${base}/api/pictures`, { method: "POST", headers: { "content-type": "application/octet-stream" }, body: "<svg onload=alert(1)>" })).status === 400);
  await d.setInputFiles(pic, { name: "logo.png", mimeType: "image/png", buffer: png }); await d.locator(".gallery image").nth(1).waitFor(); check("picture shows on the hoodie", true); await d.fill(".personal input", "Team Wanjiku"); await shot(d, "own-picture", false);
  await d.locator(".choices span", { hasText: /^L$/ }).click(); await d.click("text=Add to bag"); await d.locator(".added a").click(); await d.locator(".lines li").waitFor(); check("bag shows the picture", (await d.innerText(".lines")).includes("your picture") && (await d.locator(".lines img").getAttribute("src")).includes("-s.webp"));
  await d.fill("[name=name]", "Picture Person"); await d.fill("[name=phone]", "0712345678"); await d.click("text=Place order"); await d.waitForURL("**/order/*"); const send = decodeURIComponent(await d.locator(".order > .btn.gold").getAttribute("href")), full = send.match(/Picture: \S+\/photos\/([a-f0-9-]{36}\.webp)/)?.[1];
  check("WhatsApp message links the picture", !!full, send); await a.goto(`${base}/admin/orders/2`); const big = await a.locator(".custpic").getAttribute("href"); check("owner can open the full picture", big.endsWith(full) && (await fetch(new URL(big, base))).status === 200); await shot(a, "admin-picture");
  await d.goto(`${base}/product/golden-hour-hoodie`); check("art comes in black or white", (await d.locator(".choices label").count()) === 10); await shot(d, "art", false);

  // Phone
  const m = await phone(); await m.goto(base); await shot(m, "m-first", false); check("phone: tab bar", (await m.locator(".tabs a").count()) === 5); await m.goto(`${base}/product/signature-custom-tee?text=Amina`); await shot(m, "m-product-first", false);
  await m.locator(".choices span", { hasText: /^M$/ }).tap(); await m.click("text=Add to bag"); await m.locator(".added a").waitFor(); const b = await m.locator(".buybar .btn").boundingBox(); check("phone: Add to bag stays on screen", b && b.y + b.height <= 844);
  await m.goto(base); check("phone: tab bar counts the bag", (await m.innerText(".tabs .baglink b")) === "1");
  for (const [n, u] of [["home", "/"], ["shop", "/shop"], ["product", "/product/custom-hoodie"], ["art", "/shop?category=art-collection"], ["quote", "/quote"], ["cart", "/cart"], ["order", new URL(order).pathname], ["login", "/admin/login"], ["lost", "/nothing"]]) { await m.goto(base + u); if (n === "cart") await m.locator(".lines li").waitFor(); check(`phone: ${n} fits`, await fits(m)); await shot(m, `m-${n}`); }
  for (const w of [320, 768, 1024]) { await m.setViewportSize({ width: w, height: 800 }); for (const u of ["/", "/product/signature-custom-tee", "/cart"]) { await m.goto(base + u); check(`${w}px: ${u} fits`, await fits(m)); } if (w === 768) { await m.goto(base); await shot(m, "tablet", false); } }
});
fake.close();
