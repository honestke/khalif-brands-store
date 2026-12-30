import "server-only";
import path from "node:path";
import { promises as fs } from "node:fs";
import { DATA_DIR } from "./db";

/* Product photos and videos: Vercel Blob when a store is connected, otherwise a folder on this computer. */
const ID = process.env.BLOB_STORE_ID?.replace(/^store_/, "") || process.env.BLOB_READ_WRITE_TOKEN?.split("_")[3];
const BASE = ID ? `https://${ID.toLowerCase()}.public.blob.vercel-storage.com` : "";
export const isLocal = !BASE;
const sdk = () => import("@vercel/blob");

/* The photos the shop opened with are part of the site itself (public/p) and are never deleted from storage. */
const BUILT_IN = /^shop-[a-z0-9-]+\.webp$/;
export const KEY_RE = /^([a-f0-9-]{36}(-s)?|shop-[a-z0-9-]+)\.webp$/;
export const localPath = (key: string) => path.join(DATA_DIR, "photos", key);
export const urlOf = (key: string) => BUILT_IN.test(key) ? `/p/${key}` : `${BASE}/photos/${key}`;
/** A customer's own picture. */
export const PICTURE_RE = /^[a-f0-9-]{36}\.webp$/;
export const small = (key: string) => key.replace(".webp", "-s.webp");

export async function save(key: string, data: Buffer) {
  if (isLocal) {
    if (process.env.VERCEL) throw new Error("No Blob store is connected, so photos can't be saved.");
    await fs.mkdir(path.dirname(localPath(key)), { recursive: true });
    return fs.writeFile(localPath(key), data);
  }
  await (await sdk()).put(`photos/${key}`, data, { access: "public", addRandomSuffix: false, contentType: "image/webp", cacheControlMaxAge: 31536000 });
}
const drop = async (keys: string[]) => (await sdk()).del(keys).catch((e) => console.error("Files could not be deleted:", e));
export async function remove(all: string[]) {
  const keys = all.filter((k) => !BUILT_IN.test(k));
  if (!keys.length) return;
  if (isLocal) return void (await Promise.all(keys.map((k) => fs.rm(localPath(k), { force: true }))));
  await drop(keys.map((k) => `photos/${k}`));
}

/* Videos are too big to pass through the hosted server, so the owner's browser sends them straight to storage
   using a one-time upload address made here. */
export const VIDEO_RE = /^[a-f0-9-]{36}\.(mp4|webm)$/;
export const videoPath = (key: string) => path.join(DATA_DIR, "videos", key);
export const videoUrl = (key: string) => `${BASE}/videos/${key}`;
export async function videoUpload(key: string, type: string, size: number): Promise<{ put: string; headers: Record<string, string> }> {
  if (isLocal) return { put: `/api/videos?key=${key}`, headers: { "content-type": type } };
  const { issueSignedToken, presignUrl } = await sdk();
  const rules = { pathname: `videos/${key}`, allowedContentTypes: [type], maximumSizeInBytes: size, validUntil: Date.now() + 3600_000 };
  const { presignedUrl } = await presignUrl(await issueSignedToken({ ...rules, operations: ["put"] }), { ...rules, operation: "put", access: "public", addRandomSuffix: false, allowOverwrite: false });
  return { put: presignedUrl, headers: { "x-content-type": type, "x-vercel-blob-access": "public", "x-api-version": "13" } };
}
export async function removeVideo(key: string) {
  if (!VIDEO_RE.test(key)) return;
  if (isLocal) return fs.rm(videoPath(key), { force: true });
  await drop([`videos/${key}`]);
}
