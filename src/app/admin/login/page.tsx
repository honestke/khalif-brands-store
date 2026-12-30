import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser, noOwner } from "@/lib/auth";
import { login } from "@/actions/admin";
import { Form } from "@/components/ui";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };
export default async function Login() {
  if (await currentUser()) redirect("/admin");
  if (await noOwner()) redirect("/admin/setup");
  return <main className="gate"><img src="/logo.webp" alt="Khalif Brands" width={158} height={180} /><div className="box"><h1>Shop admin</h1><Form action={login}><label>Email<input name="email" type="email" autoComplete="username" required /></label><label>Password<input name="password" type="password" autoComplete="current-password" required /></label><button className="btn gold">Sign in</button></Form><Link className="fine" href="/admin/setup">Forgot your password?</Link></div></main>;
}
