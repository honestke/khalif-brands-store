import Link from "next/link";
import { ownerPage } from "@/lib/auth";
import { one, q } from "@/lib/db";
import { mpesaOn } from "@/lib/mpesa";
import { getSettings } from "@/lib/settings";
import { ksh } from "@/lib/shared";
import { OrderList } from "@/components/orderlist";

export default async function Overview() {
  const u = await ownerPage();
  const [n, orders, s] = await Promise.all([
    one(`select (select count(*)::int from orders where status='new') as fresh,
      (select count(*)::int from orders where says_paid_at is not null and not paid and status<>'cancelled') as check_pay,
      (select coalesce(sum(subtotal + coalesce(fee,0)),0)::int from orders where paid and status<>'cancelled' and created_at at time zone 'Africa/Nairobi' >= date_trunc('month', now() at time zone 'Africa/Nairobi')) as month,
      (select count(*)::int from quotes where status='new') as quotes,
      (select coalesce(sum(subtotal + coalesce(fee,0)),0)::int from orders where paid and status<>'cancelled' and (created_at at time zone 'Africa/Nairobi')::date = (now() at time zone 'Africa/Nairobi')::date) as today,
      (select count(*)::int from products where active and jsonb_array_length(photos)=0) as nophoto,
      (select count(*)::int from products where active and stock is not null and stock<=2) as low`),
    q("select * from orders order by id desc limit 6"), getSettings(),
  ]);
  return (
    <>
      <h1>Hello, {u.name.split(" ")[0]}</h1>
      <div className="stats">
        <Link href="/admin/orders?show=new"><b>{n!.fresh}</b>new orders</Link>
        <Link href="/admin/orders?show=check"><b>{n!.check_pay}</b>payments to check</Link>
        <Link href="/admin/quotes"><b>{n!.quotes}</b>new price requests</Link>
        <div><b>{ksh(n!.today)}</b>paid orders today</div>
        <div><b>{ksh(n!.month)}</b>paid orders this month</div>
        <Link href="/admin/products?show=low"><b>{n!.low}</b>running low or sold out</Link>
      </div>
      {(n!.nophoto > 0 || !(s.payNumber || mpesaOn)) && <div className="box stack"><h2>To finish setting up</h2>
        {n!.nophoto > 0 && <p><Link href="/admin/products?show=nophoto">{n!.nophoto} product{n!.nophoto === 1 ? " needs" : "s need"} a photo</Link>. Customers see &quot;Photo coming soon&quot; until you add one.</p>}
        {!(s.payNumber || mpesaOn) && <p><Link href="/admin/settings">Add your payment number</Link>, so customers see how to pay on their order page.</p>}</div>}
      <div className="box"><div className="bar"><h2>Latest orders</h2><Link href="/admin/orders">All orders</Link></div>{orders.length ? <OrderList orders={orders} /> : <p>No orders yet. They&apos;ll show here as soon as someone places one.</p>}</div>
    </>
  );
}
