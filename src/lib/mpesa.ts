import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { one, q, tx } from "./db";
import { UserError } from "./form";

/* Automatic M-Pesa: Safaricom asks for the PIN on the customer's phone, then tells us the result.
   Works once the Daraja keys are set (see .env.example). */
const env = process.env;
export const mpesaOn = !!(env.MPESA_CONSUMER_KEY && env.MPESA_CONSUMER_SECRET && env.MPESA_SHORTCODE && env.MPESA_PASSKEY);
const API = env.MPESA_API || (env.MPESA_ENV === "live" ? "https://api.safaricom.co.ke" : "https://sandbox.safaricom.co.ke");
export const siteUrl = () => (env.SITE_URL || (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3900")).replace(/\/$/, "");
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const ask = (path: string, init: RequestInit) => fetch(`${API}${path}`, { ...init, cache: "no-store", signal: AbortSignal.timeout(20_000) });

/** Sends the PIN request for what is still owed on an order. */
export async function requestPayment(token: string, phone: string) {
  const to = phone.replace("+", "");
  if (!/^254[17]\d{8}$/.test(to)) throw new UserError("Use a Safaricom number, for example 0712 345 678.");
  const secret = randomBytes(24).toString("hex");
  const p = await tx(async (run) => {
    const [o] = await run("select * from orders where token=$1 for update", [token]);
    if (!o || o.paid || o.status === "cancelled" || o.fee === null) throw new UserError("This order can't be paid right now.");
    if ((await run("select 1 from payments where order_id=$1 and status='pending' and created_at > now() - interval '90 seconds'", [o.id])).length)
      throw new UserError("We just sent a request to your phone. Enter your PIN there, or wait a minute and try again.");
    const [{ got }] = await run("select coalesce(sum(received),0)::int as got from payments where order_id=$1 and status='paid'", [o.id]);
    const amount = o.subtotal + o.fee - got;
    if (amount < 1) throw new UserError("Nothing is left to pay on this order.");
    return (await run("insert into payments (order_id, secret_hash, phone, amount) values ($1,$2,$3,$4) returning id, amount, order_id", [o.id, sha(secret), phone, amount]))[0];
  });
  try {
    const basic = Buffer.from(`${env.MPESA_CONSUMER_KEY}:${env.MPESA_CONSUMER_SECRET}`).toString("base64");
    const auth = await ask("/oauth/v1/generate?grant_type=client_credentials", { headers: { authorization: `Basic ${basic}` } });
    if (!auth.ok) throw new Error(`M-Pesa sign-in failed: ${auth.status}`);
    const { access_token } = await auth.json();
    // Safaricom expects Nairobi time, which is always three hours ahead of UTC.
    const at = new Date(Date.now() + 3 * 3600_000).toISOString().replace(/\D/g, "").slice(0, 14), code = env.MPESA_SHORTCODE!;
    const r = await ask("/mpesa/stkpush/v1/processrequest", {
      method: "POST", headers: { authorization: `Bearer ${access_token}`, "content-type": "application/json" },
      body: JSON.stringify({
        BusinessShortCode: code, Password: Buffer.from(code + env.MPESA_PASSKEY + at).toString("base64"), Timestamp: at,
        TransactionType: env.MPESA_TILL ? "CustomerBuyGoodsOnline" : "CustomerPayBillOnline", Amount: p.amount, PartyA: to, PartyB: env.MPESA_TILL || code, PhoneNumber: to,
        CallBackURL: `${siteUrl()}/api/payments/callback/${secret}`, AccountReference: `KB${1000 + p.order_id}`, TransactionDesc: "Order",
      }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || d.ResponseCode !== "0" || !d.CheckoutRequestID) throw new Error(`M-Pesa refused the request: ${r.status} ${d.errorMessage ?? d.ResponseDescription ?? ""}`);
    await q("update payments set checkout_id=$2 where id=$1", [p.id, d.CheckoutRequestID]);
  } catch (e) {
    console.warn("M-Pesa:", (e as Error).message);
    await q("update payments set status='failed', message='The request could not be sent' where id=$1 and status='pending'", [p.id]);
    throw new UserError("M-Pesa didn't answer. Please try again, or pay us directly and message us on WhatsApp.");
  }
}

/** Safaricom's answer. Only it knows the secret address made for this one payment, and each answer counts once. */
export async function settlePayment(secret: string, body: any): Promise<boolean> {
  const cb = body?.Body?.stkCallback;
  if (!/^[a-f0-9]{48}$/.test(secret) || !cb) return false;
  return tx(async (run) => {
    // The order first, then the payment: the same order everywhere, so two answers can't block each other.
    const [ref] = await run("select order_id from payments where secret_hash=$1", [sha(secret)]);
    if (!ref) return false;
    const [o] = await run("select * from orders where id=$1 for update", [ref.order_id]);
    const [p] = await run("select * from payments where secret_hash=$1 for update", [sha(secret)]);
    if (p.checkout_id && p.checkout_id !== cb.CheckoutRequestID) return false;
    if (p.status === "paid") return true;
    if (Number(cb.ResultCode) !== 0) {
      await run("update payments set status='failed', message=$2 where id=$1", [p.id, String(cb.ResultDesc ?? "Not paid").slice(0, 200)]);
      return true;
    }
    const meta = new Map<string, unknown>((Array.isArray(cb.CallbackMetadata?.Item) ? cb.CallbackMetadata.Item : []).map((i: any) => [String(i?.Name), i?.Value]));
    const received = Math.floor(Number(meta.get("Amount")));
    if (!(received > 0)) return false;
    await run("update payments set status='paid', received=$2, receipt=$3, message='' where id=$1", [p.id, received, String(meta.get("MpesaReceiptNumber") ?? "").slice(0, 40)]);
    const [{ got }] = await run("select coalesce(sum(received),0)::int as got from payments where order_id=$1 and status='paid'", [o.id]);
    if (o.fee !== null && got >= o.subtotal + o.fee) await run("update orders set paid=true where id=$1", [o.id]);
    return true;
  });
}
export const lastPayment = (orderId: number) => one("select *, created_at > now() - interval '2 minutes' as fresh from payments where order_id=$1 order by id desc limit 1", [orderId]);
