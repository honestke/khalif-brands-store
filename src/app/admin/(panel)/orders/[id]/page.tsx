import { notFound } from "next/navigation";
import { ownerPage } from "@/lib/auth";
import { one, q } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { extra, ksh, orderNo, STATUSES, wa, when, type Item } from "@/lib/shared";
import { updateOrder } from "@/actions/admin";
import { small, urlOf } from "@/lib/storage";
import { Form } from "@/components/ui";

export default async function Order({ params }: { params: Promise<{ id: string }> }) {
  await ownerPage();
  const n = Number((await params).id), o = Number.isInteger(n) && n > 0 && n < 2 ** 31 ? await one("select * from orders where id=$1", [n]) : null;
  if (!o) notFound();
  const [s, pays] = await Promise.all([getSettings(), q("select * from payments where order_id=$1 order by id desc limit 10", [o.id])]), items = o.items as Item[], total = o.subtotal + (o.fee ?? 0);
  const pay = s.payNumber && !o.paid && o.fee !== null ? `\nPlease pay to ${s.payMethod} ${s.payNumber}${s.payName ? ` (${s.payName})` : ""}.` : "";
  const text = `Hi ${o.name.split(" ")[0]}, this is ${s.name} about your order ${orderNo(o.id)}: ${items.map((i) => `${i.qty} x ${i.name}${extra(i)}`).join(", ")}. Total ${ksh(total)}${o.fee === null ? " plus delivery" : ""}.${pay}`;
  return (
    <>
      <div className="bar"><h1>{orderNo(o.id)}</h1><a className="btn gold" href={wa(o.phone, text)}>WhatsApp {o.name.split(" ")[0]}</a></div>
      <div className="box stack">
        <p><b>{o.name}</b>, <a href={`tel:${o.phone}`}>{o.phone}</a><br />{o.area}{o.address && `: ${o.address}`}<br /><span className="fine">{when(o.created_at)}</span></p>
        {o.note && <p><b>Customer&apos;s note:</b> {o.note}</p>}
        <ul className="olines">{items.map((i, k) => <li key={k}><span>{i.qty} × {i.name}{extra(i)}{i.picture && <a className="custpic" href={urlOf(i.picture)} target="_blank" rel="noreferrer"><img src={urlOf(small(i.picture))} alt="The customer's picture" />Open the full picture to print</a>}</span><span>{ksh(i.price * i.qty)}</span></li>)}</ul>
        <dl className="sum">{!o.pickup && <div><dt>Delivery</dt><dd>{o.fee === null ? "Not set yet" : ksh(o.fee)}</dd></div>}<div className="total"><dt>Total</dt><dd>{ksh(total)}</dd></div></dl>
        {o.says_paid_at && !o.paid && <p className="note">The customer said they paid on {when(o.says_paid_at)}. Check that the money arrived, then tick Paid.</p>}
      </div>
      {pays.length > 0 && <div className="box stack"><h2>M-Pesa</h2><ul className="olines">{pays.map((p) => <li key={p.id}><span>{when(p.created_at)}, {p.phone}<br /><span className="fine">{p.status === "paid" ? `Receipt ${p.receipt}` : p.status === "failed" ? p.message : "Waiting for the customer"}</span></span><span>{ksh(p.received ?? p.amount)} <span className={`pill ${p.status === "paid" ? "paid" : p.status === "failed" ? "cancelled" : ""}`}>{p.status === "paid" ? "Received" : p.status === "failed" ? "Not paid" : "Asked"}</span></span></li>)}</ul></div>}
      <div className="box"><Form action={updateOrder}>
        <input type="hidden" name="id" value={o.id} />
        <div className="two">
          <label>Status<select name="status" key={o.status} defaultValue={o.status}>{Object.entries(STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          {o.pickup ? <input type="hidden" name="fee" value={o.fee ?? 0} /> : <label>Delivery fee (KSh)<input name="fee" inputMode="numeric" defaultValue={o.fee ?? ""} /></label>}
        </div>
        <label className="check"><input type="checkbox" name="paid" defaultChecked={o.paid} />Paid. I&apos;ve seen the money arrive</label>
        <label>Private note<textarea name="admin_note" rows={2} maxLength={1000} defaultValue={o.admin_note} /></label>
        <button className="btn gold">Save order</button>
      </Form></div>
    </>
  );
}
