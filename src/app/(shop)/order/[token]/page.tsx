import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { one } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { Sender } from "@/components/sender";
import { extra, HELLO, ksh, nice, orderNo, STATUSES, wa, when, type Item } from "@/lib/shared";
import { payNow, sayPaid } from "@/actions/shop";
import { lastPayment, mpesaOn } from "@/lib/mpesa";
import { Watcher } from "@/components/watcher";
import { small, urlOf } from "@/lib/storage";
import { siteUrl } from "@/lib/mpesa";
import { Form } from "@/components/ui";

export const metadata: Metadata = { title: "Your order", robots: { index: false }, referrer: "no-referrer" };
const NOW: Record<string, string> = {
  new: "We have your order. Send it to us on WhatsApp so we can confirm it with you.", confirmed: "Your order is confirmed. We're getting it ready.",
  ready: "Your order is ready or on its way.", done: "Delivered. Thank you for choosing us.", cancelled: "This order was cancelled. Message us if that's a surprise.",
};
export default async function OrderPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const o = /^[a-f0-9]{32}$/.test(token) ? await one("select * from orders where token=$1", [token]) : null;
  if (!o) notFound();
  const s = await getSettings(), items = o.items as Item[], total = o.subtotal + (o.fee ?? 0), open = !o.paid && o.status !== "cancelled";
  const last = mpesaOn && open ? await lastPayment(o.id) : null, waiting = last?.status === "pending" && last.fresh;
  const text = [`${HELLO}. My order ${orderNo(o.id)}:`, ...items.flatMap((i) => [`${i.qty} x ${i.name}${extra(i)} ${ksh(i.price * i.qty)}`, ...(i.picture ? [`Picture: ${new URL(urlOf(i.picture), siteUrl())}`] : [])]), ...(o.pickup || o.fee === null ? [] : [`Delivery ${ksh(o.fee)}`]), `Total ${ksh(total)}${o.fee === null ? " + delivery" : ""}`, `${o.name}, ${o.area}${o.address ? `: ${o.address}` : ""}`, ...(o.pickup ? [] : ["Please confirm delivery."])].join("\n");
  return (
    <section className="paper full"><div className="wrap order">
      <h1>{o.status === "new" ? `Thank you, ${o.name.split(" ")[0]}` : `Order ${orderNo(o.id)}`}</h1>
      <p className="lead">{NOW[o.status]}</p>
      {o.status === "new" && <Sender href={wa(s.whatsapp, text)} />}
      <a className="btn gold" href={wa(s.whatsapp, o.status === "new" ? text : `${HELLO}. I'm asking about my order ${orderNo(o.id)}.`)}>{o.status === "new" ? "Send order on WhatsApp" : "Ask about this order"}</a>
      <div className="ordercols">
        <div className="panel">
          <h2>{orderNo(o.id)}</h2><p className="fine">{when(o.created_at)}. {STATUSES[o.status]}{o.paid ? ". Paid" : ""}</p>
          <ul className="olines">{items.map((i, n) => <li key={n}><span>{i.picture && <img src={urlOf(small(i.picture))} alt="Your picture" />}{i.qty} × {i.name}{extra(i)}</span><span>{ksh(i.price * i.qty)}</span></li>)}</ul>
          <dl className="sum">{!o.pickup && <div><dt>Delivery</dt><dd>{o.fee === null ? "We'll confirm" : ksh(o.fee)}</dd></div>}<div className="total"><dt>Total</dt><dd>{ksh(total)}{o.fee === null && " + delivery"}</dd></div></dl>
          <p>{o.area}{o.address && `: ${o.address}`}</p>
        </div>
        <div className="panel">
          <h2>Payment</h2>
          {o.paid ? <p>Paid. Thank you!</p> : !open ? <p>Nothing to pay.</p> : !s.payNumber && !mpesaOn ? <p>We&apos;ll send you how to pay on WhatsApp when we confirm your order.</p> : o.fee === null ? <p>Please wait for us to confirm your delivery fee. How to pay will then show here.</p> : <>
            {mpesaOn && (waiting ? <><Watcher /><p className="note" role="status">Check your phone and enter your M-Pesa PIN. This page updates by itself.</p></> : <Form action={payNow}><input type="hidden" name="token" value={token} />{last?.status === "failed" && <p className="bad">The last payment didn&apos;t go through. Please try again.</p>}<label>M-Pesa number<input name="phone" type="tel" autoComplete="tel" required defaultValue={nice(o.phone)} /></label><button className="btn gold">Pay {ksh(total)} with M-Pesa</button></Form>)}
            {s.payNumber && <><p>{mpesaOn ? "Or send" : "Send"} {ksh(total)} to:</p><p className="paynum"><small>{s.payMethod}</small>{s.payNumber}{s.payName && <small>{s.payName}</small>}</p>
            {o.says_paid_at ? <p>You told us you&apos;ve paid. We&apos;re checking and will confirm here.</p> : <Form action={sayPaid}><input type="hidden" name="token" value={token} /><button className="btn ink">I have paid</button></Form>}</>}
          </>}
          <p className="fine">Keep this page&apos;s link to check your order. {s.exchange}</p>
        </div>
      </div>
    </div></section>
  );
}
