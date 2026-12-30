"use client";
import { startTransition, useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import type { Result } from "@/lib/form";

type Act = (prev: Result, fd: FormData) => Promise<Result>;

/** A form that keeps what was typed when something is wrong, and says what happened. */
export function Form({ action, children, className, confirm, onDone, reset }: { action: Act; children: React.ReactNode; className?: string; confirm?: string; onDone?: () => void; reset?: boolean }) {
  const [r, run, busy] = useActionState(action, {});
  const router = useRouter(), form = useRef<HTMLFormElement>(null), seen = useRef(r);
  useEffect(() => {
    if (seen.current === r) return;
    seen.current = r;
    if (r.error) return void form.current?.querySelector(".msg")?.scrollIntoView({ block: "nearest" });
    onDone?.();
    if (reset) form.current?.reset();
    if (r.go) r.go.startsWith("https://") ? location.assign(r.go) : router.push(r.go);
  }, [r, router, onDone, reset]);
  return (
    <form ref={form} className={className} onSubmit={(e) => {
      e.preventDefault(); // submitting this way keeps the fields as typed
      if (busy || (confirm && !window.confirm(confirm))) return;
      const fd = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
      startTransition(() => run(fd));
    }}>
      <fieldset disabled={busy}>{children}</fieldset>
      <p className={`msg ${r.error ? "bad" : "good"}`} role={r.error ? "alert" : "status"}>{!busy && (r.error || r.ok)}</p>
    </form>
  );
}
/** For plain forms such as sign out. */
export function Submit({ children, className }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return <button className={className} disabled={pending}>{children}</button>;
}
