import { createHash, randomBytes } from "crypto";
import type { NextRequest } from "next/server";

const processSalt = randomBytes(32).toString("hex");

/** Salted, non-reversible visitor identifier. Raw IP addresses are never stored. */
export function visitorHash(request: NextRequest, scope = "engagement"): string {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const userAgent = request.headers.get("user-agent") || "unknown";
  const salt = process.env.ANALYTICS_SALT?.trim() || processSalt;
  return createHash("sha256").update(`${salt}:${scope}:${ip}:${userAgent}`).digest("hex");
}

export function contentHash(value: string): string {
  return createHash("sha256").update(value.trim().toLowerCase().replace(/\s+/g, " ")).digest("hex");
}

const buckets = new Map<string, number[]>();
/** Small best-effort burst guard; database constraints remain the durable guard. */
export function rateLimited(key: string, limit: number, windowMs = 60_000): boolean {
  const now = Date.now();
  const recent = (buckets.get(key) ?? []).filter((time) => now - time < windowMs);
  recent.push(now);
  buckets.set(key, recent);
  if (buckets.size > 5000) {
    for (const [bucketKey, times] of buckets) {
      if (times.every((time) => now - time >= windowMs)) buckets.delete(bucketKey);
    }
  }
  return recent.length > limit;
}
