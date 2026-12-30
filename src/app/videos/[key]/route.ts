import { readFile } from "node:fs/promises";
import { isLocal, VIDEO_RE, videoPath } from "@/lib/storage";

/** Videos kept on this computer, in the pieces players ask for. When hosted they come straight from storage. */
export async function GET(req: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const file = isLocal && VIDEO_RE.test(key) ? await readFile(videoPath(key)).catch(() => null) : null;
  if (!file) return new Response("Not found", { status: 404 });
  const headers = { "content-type": key.endsWith("webm") ? "video/webm" : "video/mp4", "accept-ranges": "bytes" };
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get("range") ?? ""), from = m ? Number(m[1]) : 0, to = Math.min(m?.[2] ? Number(m[2]) : Infinity, file.length - 1);
  if (!m) return new Response(new Uint8Array(file), { headers });
  if (from > to) return new Response(null, { status: 416, headers: { "content-range": `bytes */${file.length}` } });
  return new Response(new Uint8Array(file.subarray(from, to + 1)), { status: 206, headers: { ...headers, "content-range": `bytes ${from}-${to}/${file.length}` } });
}
