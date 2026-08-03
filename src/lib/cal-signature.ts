import { createHmac, timingSafeEqual } from "node:crypto";

// Cal.com webhook signature verification (HMAC-SHA256).
//
// timingSafeEqual throws when the two buffers differ in length, which is
// itself a mismatch, so the throw is caught and treated as a failed check
// rather than bubbling up as a 500.
export function verifyCalSignature(rawBody: string, header: string, secret: string): boolean {
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  try {
    return timingSafeEqual(Buffer.from(header), Buffer.from(expected));
  } catch {
    return false;
  }
}
