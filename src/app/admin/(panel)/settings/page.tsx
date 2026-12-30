import { ownerPage } from "@/lib/auth";
import { getSettings, type Settings } from "@/lib/settings";
import { ownerLogin, saveSite } from "@/actions/admin";
import { mpesaOn } from "@/lib/mpesa";
import { Form } from "@/components/ui";

export default async function SettingsPage() {
  const u = await ownerPage(), s = await getSettings();
  const f = (k: keyof Settings, label: string, hint = "", long = false) => <label>{label}{hint && <small>{hint}</small>}{long ? <textarea name={k} rows={2} maxLength={400} defaultValue={s[k]} /> : <input name={k} maxLength={400} defaultValue={s[k]} />}</label>;
  return (
    <>
      <h1>Settings</h1>
      <Form action={saveSite} className="stack">
        <div className="box stack"><h2>How customers pay you</h2><p className="fine">{mpesaOn ? "Automatic M-Pesa is on: orders are marked Paid by themselves. These details show as another way to pay." : "Shown on the order page. You check the money and tick Paid yourself."}</p><div className="two">{f("payMethod", "Method", "Like Till number or Pochi la Biashara")}{f("payNumber", "Number")}{f("payName", "Name that shows")}</div></div>
        <div className="box stack"><h2>Homepage</h2>{f("heroTitle", "Headline")}{f("heroText", "Text under it", "", true)}{f("announcement", "Strip at the top", "Leave empty to hide it")}</div>
        <div className="box stack"><h2>Shop details</h2>{f("name", "Shop name")}<div className="two">{f("whatsapp", "WhatsApp number", "Orders go here")}{f("phone", "Phone number")}{f("instagram", "Instagram link")}{f("tiktok", "TikTok link")}</div>{f("address", "Address")}{f("hours", "Opening hours")}{f("exchange", "Note about personalised orders", "", true)}</div>
        <div><button className="btn gold">Save settings</button></div>
      </Form>
      <div className="box" style={{ marginTop: 18 }} id="login"><h2>Your login</h2><p className="fine">Change these to hand the shop to someone else. They then sign in with the new email and password.</p>
        <Form action={ownerLogin} key={u.email + u.name}><div className="two"><label>Name<input name="name" autoComplete="name" defaultValue={u.name} required maxLength={80} /></label><label>Email<input name="email" type="email" autoComplete="username" defaultValue={u.email} required /></label></div>
          <div className="two"><label>Current password<input name="current" type="password" autoComplete="current-password" required /></label><label>New password <small>Leave empty to keep yours</small><input name="next" type="password" autoComplete="new-password" minLength={10} /></label></div>
          <div><button className="btn">Save login</button></div></Form></div>
    </>
  );
}
