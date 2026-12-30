import { listProducts } from "@/lib/catalog";

/** Current names, prices and stock for the bag. */
export async function GET(req: Request) {
  const ids = (new URL(req.url).searchParams.get("ids") ?? "").split(",").map(Number).filter((n) => Number.isInteger(n) && n > 0 && n < 2 ** 31).slice(0, 60);
  return Response.json(ids.length ? await listProducts({ ids }) : [], { headers: { "cache-control": "no-store" } });
}
