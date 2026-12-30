import "server-only";
import { UserError, type Result } from "./form";

/** Turns errors into messages people can act on. Unexpected ones are logged, never shown. */
export async function guard(fn: () => Promise<Result>): Promise<Result> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof UserError) return { error: e.message };
    if ((e as any)?.code === "23505") return { error: "Something else already uses that name. Choose a different one." };
    console.error(e);
    return { error: "Something went wrong and nothing was saved. Please try again." };
  }
}
