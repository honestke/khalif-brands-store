import { ownerPage } from "@/lib/auth";
import { q } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { QUOTE_STATUSES, quoteNo, wa, when } from "@/lib/shared";
import { deleteQuote, updateQuote } from "@/actions/admin";
import { Form } from "@/components/ui";

export default async function Quotes() {
  await ownerPage();
  const [rows, s] = await Promise.all([q("select * from quotes order by (status='closed'), id desc limit 200"), getSettings()]);
  return (
    <>
      <h1>Price requests</h1>
      {!rows.length && <div className="box"><p>No requests yet. They come from the Get a price page.</p></div>}
      {rows.map((r) => (
        <details className="box post" key={r.id} open={r.status === "new"}>
          <summary><span><b>{r.service}</b><br /><span className="fine">{quoteNo(r.id)}, {r.name}, {when(r.created_at)}</span></span><span className={`pill ${r.status === "new" ? "new" : r.status === "won" ? "paid" : ""}`}>{QUOTE_STATUSES[r.status]}</span></summary>
          <div className="stack">
            <p className="desc">{r.details}</p>
            <p>{r.quantity && <>How many: <b>{r.quantity}</b><br /></>}{r.needed_by && <>Needed by: <b>{r.needed_by}</b></>}</p>
            <div className="btns flat"><a className="btn gold" href={wa(r.phone, `Hi ${r.name.split(" ")[0]}, this is ${s.name} about your request ${quoteNo(r.id)} (${r.service}). `)}>WhatsApp {r.name.split(" ")[0]}</a><a className="btn" href={`tel:${r.phone}`}>Call</a></div>
            <Form action={updateQuote} className="stack"><input type="hidden" name="id" value={r.id} />
              <div className="two"><label>Status<select name="status" key={r.status} defaultValue={r.status}>{Object.entries(QUOTE_STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label><label>Private note<input name="admin_note" maxLength={1000} defaultValue={r.admin_note} /></label></div>
              <div><button className="btn">Save</button></div></Form>
            <Form action={deleteQuote} confirm={`Delete the request from ${r.name}? This can't be undone.`}><input type="hidden" name="id" value={r.id} /><button className="link danger">Delete request</button></Form>
          </div>
        </details>
      ))}
    </>
  );
}
