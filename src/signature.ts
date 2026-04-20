import crypto from "node:crypto";

/**
 * Validates the X-Hub-Signature-256 header sent by Meta on every webhook POST.
 *
 * Meta signs the raw request body with your App Secret using HMAC-SHA256.
 * This function recomputes the hash and compares it in constant time to
 * prevent timing attacks.
 *
 * @param rawBody  - The raw request body (string or Buffer)
 * @param header   - The value of the X-Hub-Signature-256 header ("sha256=...")
 * @param secret   - Your Meta App Secret
 * @returns true if the signature is valid
 */
export function verifySignature(
  rawBody: string | Buffer,
  header: string | undefined,
  secret: string,
): boolean {
  if (!header) {
    return false;
  }

  // Header format: "sha256=<hex digest>"
  const expectedSignature = header.startsWith("sha256=")
    ? header.slice(7)
    : header;

  const computedSignature = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");

  // Constant-time comparison to prevent timing attacks
  try {
    return crypto.timingSafeEqual(
      Buffer.from(expectedSignature, "hex"),
      Buffer.from(computedSignature, "hex"),
    );
  } catch {
    // If lengths differ, timingSafeEqual throws — signature is invalid
    return false;
  }
}
