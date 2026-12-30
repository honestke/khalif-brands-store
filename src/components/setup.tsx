"use client";
import { useEffect, useRef, useState } from "react";
import { setup } from "@/actions/admin";
import { Form } from "./ui";

/** The one-time code sits after the # in the link, so it never reaches server logs and nobody has to type it. */
export function SetupForm(p: { first: boolean; open: boolean }) {
  const [{ first, open }] = useState(p); // saving refreshes the page: keep the form until it has moved on
  const [invite, setInvite] = useState<string | null>(null), code = useRef("");
  useEffect(() => { code.current ||= location.hash.slice(1); setInvite(code.current); history.replaceState(history.state, "", location.pathname); }, []);
  if (invite === null) return null;
  if (!open && !invite) return <><h1>{first ? "Not open yet" : "Need a new login?"}</h1><p>{first ? "The owner hasn't set up this admin yet." : "Ask the person who looks after your website for a one-time setup link."}</p></>;
  return (
    <><h1>{first ? "Create your login" : "Make a new login"}</h1><Form action={setup}>
      <input type="hidden" name="invite" value={invite} />
      <label>Your name<input name="name" autoComplete="name" required maxLength={80} /></label>
      <label>Email<input name="email" type="email" autoComplete="username" required /></label>
      <label>Password <small>At least 10 characters</small><input name="password" type="password" autoComplete="new-password" minLength={10} required /></label>
      <button className="btn gold">Save and open admin</button>
    </Form></>
  );
}
