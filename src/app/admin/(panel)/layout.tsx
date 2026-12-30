import type { Metadata } from "next";
import { ownerPage } from "@/lib/auth";
import { one } from "@/lib/db";
import { logout } from "@/actions/admin";
import { AdminNav } from "@/components/admin";
import { Submit } from "@/components/ui";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
export default async function Panel({ children }: { children: React.ReactNode }) {
  await ownerPage();
  const n = (await one("select (select count(*)::int from orders where status='new') as orders, (select count(*)::int from quotes where status='new') as quotes"))!;
  return <div className="adm"><nav className="side" aria-label="Admin"><img src="/mark.webp" alt="" width={60} height={80} /><AdminNav fresh={n.orders} quotes={n.quotes} /><form action={logout}><Submit>Sign out</Submit></form></nav><main className="work">{children}</main></div>;
}
