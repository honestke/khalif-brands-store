import Link from "next/link";
import { notFound } from "next/navigation";
import { ownerPage } from "@/lib/auth";
import { getProduct, listCategories } from "@/lib/catalog";
import { deleteProduct } from "@/actions/admin";
import { ProductForm } from "@/components/admin";
import { Form } from "@/components/ui";

export default async function Edit({ params }: { params: Promise<{ id: string }> }) {
  await ownerPage();
  const { id } = await params, n = Number(id), cats = (await listCategories()).map(({ id, name }) => ({ id, name }));
  if (id === "new") return <><h1>Add product</h1><ProductForm cats={cats} /></>;
  const p = Number.isInteger(n) && n > 0 && n < 2 ** 31 ? await getProduct("id", n) : null;
  if (!p) notFound();
  return (
    <>
      <div className="bar"><h1>{p.name}</h1><Link href={`/product/${p.slug}`}>See it on the website</Link></div>
      <ProductForm key={p.id} p={p} cats={cats} />
      <Form action={deleteProduct} confirm={`Delete ${p.name} and its photos? This can't be undone. To take it off the website for now, untick "Show on the website" instead.`}><input type="hidden" name="id" value={p.id} /><button className="btn danger">Delete product</button></Form>
    </>
  );
}
