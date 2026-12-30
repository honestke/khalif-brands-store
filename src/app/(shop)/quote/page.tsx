import type { Metadata } from "next";
import { listCategories } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { nice } from "@/lib/shared";
import { askQuote } from "@/actions/shop";
import { Form } from "@/components/ui";

export const metadata: Metadata = { title: "Get a price", description: "Tell us what you want printed, designed or branded and we'll send you a price." };
export default async function Quote() {
  const [cats, s] = await Promise.all([listCategories(), getSettings()]);
  return (
    <section className="paper full"><div className="wrap narrow">
      <h1>Get a price</h1>
      <p className="lead">For bulk orders, banners, logos, team kits or anything that isn&apos;t in the shop. We save your request, then WhatsApp opens so you can send your logo or design.</p>
      <Form action={askQuote} className="checkout" reset>
        <label>What do you need?<select name="service" required defaultValue=""><option value="" disabled>Choose one</option>{cats.map((c) => <option key={c.id}>{c.name}</option>)}<option>Something else</option></select></label>
        <label>Tell us about it<textarea name="details" rows={4} required maxLength={1500} placeholder="30 black T-shirts with our logo on the front, sizes M to XL" /></label>
        <div className="two"><label>How many? (optional)<input name="quantity" maxLength={60} placeholder="30" /></label><label>When do you need it? (optional)<input name="needed_by" maxLength={60} placeholder="Friday next week" /></label></div>
        <div className="two"><label>Your name<input name="name" autoComplete="name" required maxLength={80} /></label><label>Phone number<input name="phone" type="tel" autoComplete="tel" required placeholder="0712 345 678" /></label></div>
        <button className="btn gold wide">Send request</button>
        <p className="fine">Prefer to talk? Call {nice(s.phone)}.</p>
      </Form>
    </div></section>
  );
}
