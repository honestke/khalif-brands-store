import sharp from "sharp";
import { randomUUID } from "node:crypto";
import { currentUser } from "@/lib/auth";
import { save, small, urlOf } from "@/lib/storage";

const no = (error: string, status = 400) => Response.json({ error }, { status });

/** One product photo at a time. The browser shrinks it first; here it is decoded and re-encoded, so only a real picture gets in. */
export async function POST(req: Request) {
  if (!(await currentUser())) return no("You're signed out. Sign in again.", 401);
  // A page on another site can't send this type without permission, and size is checked before anything is decoded.
  if (req.headers.get("content-type") !== "application/octet-stream") return no("Send one photo at a time.");
  const raw = Buffer.from(await req.arrayBuffer());
  if (!raw.length || raw.length > 4.4 * 1024 * 1024) return no("That photo is too big. Try a smaller one.");
  try {
    const img = sharp(raw, { limitInputPixels: 50_000_000 }).rotate();
    const make = (w: number, quality: number) => img.clone().resize(w, w, { fit: "inside", withoutEnlargement: true }).webp({ quality }).toBuffer();
    const [big, little] = await Promise.all([make(1500, 82), make(640, 76)]);
    const key = `${randomUUID()}.webp`;
    await Promise.all([save(key, big), save(small(key), little)]);
    return Response.json({ key, url: urlOf(key), small: urlOf(small(key)) });
  } catch (e) {
    const bad = /unsupported image|Input buffer|corrupt|pixel limit/i.test(String(e));
    if (!bad) console.error(e);
    return no(bad ? "That file isn't a photo we can read. Use JPG, PNG or WEBP." : "The photo couldn't be saved. Please try again.", bad ? 400 : 500);
  }
}
