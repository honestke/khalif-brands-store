import Link from "next/link";
import type { Row } from "@/lib/db";
import { extra, ksh, orderNo, STATUSES, when, type Item } from "@/lib/shared";

export function OrderList({ orders }: { orders: Row[] }) {
  return <ul className="rows orders">{orders.map((o) => <li key={o.id}><Link href={`/admin/orders/${o.id}`}><b>{orderNo(o.id)}</b><span><b>{o.name}</b><small>{(o.items as Item[]).map((i) => `${i.qty} × ${i.name}${extra(i)}`).join(", ")}</small><small>{when(o.created_at)}</small></span><span>{ksh(o.subtotal + (o.fee ?? 0))}</span><span className={`pill ${o.status === "cancelled" || o.status === "new" ? o.status : o.paid ? "paid" : ""}`}>{STATUSES[o.status]}{o.status !== "cancelled" && (o.paid ? ", paid" : o.says_paid_at ? ", says paid" : "")}</span></Link></li>)}</ul>;
}
