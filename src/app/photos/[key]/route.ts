import { readFile } from "node:fs/promises";
import { isLocal, KEY_RE, localPath } from "@/lib/storage";

/** Photos kept on this computer. When hosted they come straight from storage. */
export async function GET(_: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const file = isLocal && KEY_RE.test(key) ? await readFile(localPath(key)).catch(() => null) : null;
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file), { headers: { "content-type": "image/webp", "cache-control": "public, max-age=31536000, immutable" } });
}
