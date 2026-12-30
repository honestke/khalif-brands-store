import type { Metadata } from "next";
import { HOSTED } from "@/lib/db";
import { noOwner } from "@/lib/auth";
import { SetupForm } from "@/components/setup";

export const metadata: Metadata = { title: "Set up", robots: { index: false } };
export default async function Setup() {
  const first = await noOwner();
  return <main className="gate"><img src="/logo.webp" alt="Khalif Brands" width={158} height={180} /><div className="box"><SetupForm first={first} open={first && !HOSTED} /></div></main>;
}
