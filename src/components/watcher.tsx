"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** While a payment request is on the customer's phone, checks for the answer. */
export function Watcher() {
  const router = useRouter();
  useEffect(() => { const t = setInterval(() => !document.hidden && router.refresh(), 4000); return () => clearInterval(t); }, [router]);
  return null;
}
