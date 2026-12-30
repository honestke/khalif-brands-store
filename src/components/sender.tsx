"use client";
import { useEffect } from "react";

/** After a delivery order, opens WhatsApp with the message ready. Coming back or reloading doesn't open it again. */
export function Sender({ href }: { href: string }) {
  useEffect(() => {
    if (location.hash !== "#whatsapp") return;
    history.replaceState(history.state, "", location.pathname);
    location.assign(href);
  }, [href]);
  return null;
}
