import "server-only";
import { unstable_cache, updateTag } from "next/cache";
import { DATA_DIR } from "./db";

/** Keeps a copy of what customers read close to the server, so pages don't wait for the database.
    Each published version keeps its own copy, so a new version never shows old products. */
export const saved = <A extends unknown[], T>(name: string, fn: (...a: A) => Promise<T>) =>
  unstable_cache(fn, [name, DATA_DIR, process.env.VERCEL_DEPLOYMENT_ID ?? ""], { tags: ["shop"], revalidate: 300 });
/** Call in an action after changing products, categories, delivery or settings. */
export const refreshShop = () => updateTag("shop");
