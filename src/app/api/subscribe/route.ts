import { NextResponse } from "next/server";
import { z } from "zod";
import { addSubscriber } from "@/lib/repo/subscribers";
import { notify } from "@/lib/notify";

const schema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  source: z.string().trim().max(60).optional().default("website"),
  // Honeypot: real people never fill this, bots fill everything.
  company_website: z.string().optional(),
});

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  const { email, source, company_website } = parsed.data;
  if (company_website) {
    // Silently accept so the bot does not learn it was caught.
    return NextResponse.json({ ok: true });
  }

  try {
    const { isNew } = await addSubscriber(email, source);
    if (isNew) {
      await notify(
        "New email captured",
        { Email: email, Source: source },
        { type: "subscriber", email, source },
      );
    }
    return NextResponse.json({ ok: true });
  } catch (error: unknown) {
    console.error("Subscriber capture failed", error);
    return NextResponse.json({ error: "Could not save" }, { status: 500 });
  }
}
