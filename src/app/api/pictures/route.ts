import sharp from "sharp";
import { randomUUID } from "node:crypto";
import { clientIp, limit } from "@/lib/auth";
import { UserError } from "@/lib/form";
import { save, small, urlOf } from "@/lib/storage";

const no = (error: string, status = 400) => Response.json({ error }, { status });

/** A customer's own picture, to be printed. Anyone may send one, so it is limited, decoded and re-encoded before it is kept. */
export async function POST(req: Request) {
  // A page on another site can't send this type without permission.
  if (req.headers.get("content-type") !== "application/octet-stream") return no("Send one picture at a time.");
  if (Number(req.headers.get("content-length")) > 4.4 * 1024 * 1024) return no("That picture is too big. Try a smaller one.");
  try {
    await limit(`picture:${await clientIp()}`, 20, 60);
    const raw = Buffer.from(await req.arrayBuffer());
    if (!raw.length || raw.length > 4.4 * 1024 * 1024) return no("That picture is too big. Try a smaller one.");
    const img = sharp(raw, { limitInputPixels: 50_000_000 }).rotate();
    const make = (w: number, quality: number) => img.clone().resize(w, w, { fit: "inside", withoutEnlargement: true }).webp({ quality }).toBuffer();
    const [big, little] = await Promise.all([make(3000, 90), make(640, 80)]); // the big one is what gets printed
    const key = `${randomUUID()}.webp`;
    await Promise.all([save(key, big), save(small(key), little)]);
    return Response.json({ key, small: urlOf(small(key)) });
  } catch (e) {
    if (e instanceof UserError) return no(e.message, 429);
    const bad = /unsupported image|Input buffer|corrupt|pixel limit/i.test(String(e));
    if (!bad) console.error(e);
    return no(bad ? "That file isn't a picture we can read. Use JPG, PNG or WEBP." : "The picture couldn't be saved. Please try again.", bad ? 400 : 500);
  }
}
