import { revalidatePath } from "next/cache";
import { settlePayment } from "@/lib/mpesa";

/** M-Pesa's answer to a payment request. */
export async function POST(req: Request, { params }: { params: Promise<{ secret: string }> }) {
  const text = await req.text();
  let body: unknown = null;
  try { body = text.length < 20_000 ? JSON.parse(text) : null; } catch { /* not from M-Pesa */ }
  if (!(await settlePayment((await params).secret, body))) return Response.json({ ResultCode: 1, ResultDesc: "Rejected" }, { status: 404 });
  revalidatePath("/", "layout");
  return Response.json({ ResultCode: 0, ResultDesc: "Accepted" });
}
