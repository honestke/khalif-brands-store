import { ownerPage } from "@/lib/auth";
import { q } from "@/lib/db";
import { deleteArea, saveArea } from "@/actions/admin";
import { Form } from "@/components/ui";

export default async function Delivery() {
  await ownerPage();
  const areas = await q("select * from areas order by sort, id");
  const fields = (a?: any) => <>
    <div className="two"><label>Name<input name="name" required maxLength={80} defaultValue={a?.name} placeholder="Deliver in the CBD" /></label><label>Fee (KSh) <small>Empty: you confirm it on each order</small><input name="fee" inputMode="numeric" defaultValue={a?.fee ?? ""} /></label><label>Position<input name="sort" inputMode="numeric" defaultValue={a?.sort ?? areas.length + 1} /></label></div>
    <label>Note for customers<input name="note" maxLength={200} defaultValue={a?.note} /></label>
    <div className="two"><label className="check"><input type="checkbox" name="pickup" defaultChecked={a?.pickup} />Customer picks it up (free)</label><label className="check"><input type="checkbox" name="active" defaultChecked={a?.active ?? true} />Customers can choose it</label></div>
  </>;
  return (
    <>
      <h1>Delivery and pickup</h1>
      {areas.map((a) => <div className="box" key={a.id}><Form action={saveArea}><input type="hidden" name="id" value={a.id} />{fields(a)}<div><button className="btn">Save</button></div></Form><Form action={deleteArea} confirm={`Remove ${a.name}? Past orders keep it.`}><input type="hidden" name="id" value={a.id} /><button className="link danger">Remove</button></Form></div>)}
      <div className="box"><h2>Add a delivery area or pickup point</h2><Form action={saveArea} reset>{fields()}<div><button className="btn gold">Add</button></div></Form></div>
    </>
  );
}
