import { ownerPage } from "@/lib/auth";
import { q } from "@/lib/db";
import { deleteCategory, saveCategory } from "@/actions/admin";
import { ARTS } from "@/lib/shared";
import { Form } from "@/components/ui";

export default async function Categories() {
  await ownerPage();
  const cats = await q("select c.*, (select count(*)::int from products p where p.category_id=c.id) n from categories c order by sort, id");
  const fields = (c?: any) => <div className="two"><label>Name<input name="name" required maxLength={60} defaultValue={c?.name} /></label><label>Short line<input name="blurb" maxLength={120} defaultValue={c?.blurb} /></label><label>Picture<select name="art" defaultValue={c?.art ?? "gift"}>{Object.entries(ARTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label><label>Position<input name="sort" inputMode="numeric" defaultValue={c?.sort ?? cats.length + 1} /></label></div>;
  return (
    <>
      <h1>Categories</h1>
      {cats.map((c) => <div className="box" key={c.id}><Form action={saveCategory}><input type="hidden" name="id" value={c.id} />{fields(c)}<div><button className="btn">Save</button> <span className="fine">{c.n} product{c.n === 1 ? "" : "s"}</span></div></Form><Form action={deleteCategory} confirm={`Delete ${c.name}? Its products stay in the shop without a category.`}><input type="hidden" name="id" value={c.id} /><button className="link danger">Delete category</button></Form></div>)}
      <div className="box"><h2>Add a category</h2><Form action={saveCategory} reset>{fields()}<div><button className="btn gold">Add category</button></div></Form></div>
    </>
  );
}
