import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { currentUser } from "@/lib/auth";
import { VIDEO_MB } from "@/lib/shared";
import { isLocal, VIDEO_RE, videoPath, videoUpload, videoUrl } from "@/lib/storage";

const no = (error: string, status = 400) => Response.json({ error }, { status });
const MAX = VIDEO_MB * 1024 * 1024;

/** Gives the owner's browser an address to send one video to. */
export async function POST(req: Request) {
  if (!(await currentUser())) return no("You're signed out. Sign in again.", 401);
  if (!req.headers.get("content-type")?.startsWith("application/json")) return no("Send one video at a time.");
  const b = await req.json().catch(() => null), type = b?.type;
  if (type !== "mp4" && type !== "webm") return no("Use an MP4, MOV or WEBM video.");
  if (!(b.size > 0 && b.size <= MAX)) return no(`Videos can be up to ${VIDEO_MB} MB. Trim it or lower its quality.`);
  try {
    const key = `${randomUUID()}.${type}`;
    return Response.json({ key, url: videoUrl(key), ...(await videoUpload(key, `video/${type}`, b.size)) });
  } catch (e) {
    console.error(e);
    return no("The video couldn't be saved. Please try again.", 500);
  }
}
/** Only on this computer: saves the video to disk. When hosted it goes straight to storage. */
export async function PUT(req: Request) {
  if (!isLocal || process.env.VERCEL) return no("Not found", 404);
  if (!(await currentUser())) return no("You're signed out. Sign in again.", 401);
  const key = new URL(req.url).searchParams.get("key") ?? "", data = Buffer.from(await req.arrayBuffer());
  if (!VIDEO_RE.test(key) || !data.length || data.length > MAX) return no("That video can't be saved.");
  await mkdir(path.dirname(videoPath(key)), { recursive: true });
  await writeFile(videoPath(key), data, { flag: "wx" });
  return Response.json({});
}
