import "server-only";
import crypto from "node:crypto";

// Compares two strings without leaking where they differ
export function sameSecret(a, b) {
  const x = crypto.createHash("sha256").update(a).digest();
  const y = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(x, y);
}
