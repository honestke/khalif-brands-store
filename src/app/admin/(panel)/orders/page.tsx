import Link from "next/link";
import { ownerPage } from "@/lib/auth";
import { q } from "@/lib/db";
import { OrderList } from "@/components/orderlist";

const SHOW: Record<string, [string, string]> = {
  all: ["All", "true"], new: ["New", "status='new'"], check: ["Payments to check", "says_paid_at is not null and not paid and status<>'cancelled'"],
  open: ["In progress", "status in ('confirmed','ready')"], done: ["Delivered", "status='done'"], cancelled: ["Cancelled", "status='cancelled'"],
};
export default async function Orders({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await ownerPage();
  const sp = await searchParams, show = Object.hasOwn(SHOW, String(sp.show)) ? String(sp.show) : "all", find = String(sp.q ?? "").trim().slice(0, 60), page = Math.max(1, Math.min(10000, Math.trunc(Number(sp.page)) || 1));
  const digits = find.replace(/\D/g, "").replace(/^0/, "");
  const rows = await q(`select * from orders where ${SHOW[show][1]} and ($1='' or name ilike '%'||$1||'%' or ($2<>'' and (phone like '%'||$2||'%' or (1000+id)::text=$2))) order by id desc limit 41 offset ${(page - 1) * 40}`, [find.replace(/[%_\\]/g, "\\$&"), digits]);
  const link = (p: number) => `/admin/orders?${new URLSearchParams({ show, ...(find && { q: find }), page: String(p) })}`;
  return (
    <>
      <h1>Orders</h1>
      <form className="filters"><input type="hidden" name="show" value={show} /><label className="searchbox"><span className="sr">Search orders</span><input name="q" type="search" defaultValue={find} placeholder="Name, phone or order number" /></label><button className="btn">Search</button></form>
      <nav className="chips" aria-label="Filter orders">{Object.entries(SHOW).map(([k, [label]]) => <Link key={k} href={`/admin/orders?show=${k}`} aria-current={k === show ? "page" : undefined}>{label}</Link>)}</nav>
      <div className="box">{rows.length ? <OrderList orders={rows.slice(0, 40)} /> : <p>No orders here.</p>}</div>
      <div className="btns">{page > 1 && <Link className="btn" href={link(page - 1)}>Newer</Link>}{rows.length > 40 && <Link className="btn" href={link(page + 1)}>Older</Link>}</div>
    </>
  );
}
