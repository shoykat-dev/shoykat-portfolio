import { createHash, randomBytes } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Privacy-safe view tracking.
 * - Page views insert one row per visitor-hash/path/day.
 * - Project/blog views insert a deduplicated view event and atomically
 *   increment the counter through a Postgres RPC. Only published entities
 *   can be counted.
 * The visitor hash is a salted SHA-256 of IP + user agent + date; raw IPs
 * are never stored.
 *
 * ANALYTICS_SALT: set a long random server-only value in production so the
 * hash is stable across instances/restarts. Without it we fall back to a
 * random per-process salt (never a known constant): hashes cannot be
 * reversed with a public salt, but deduplication only holds within one
 * server process, so counts may be slightly higher across instances.
 */
const processSalt = randomBytes(32).toString("hex");

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PATH_PATTERN = /^\/[a-zA-Z0-9\-._~!$&'()*+,;=:@%/]*$/;

function isUniqueViolation(error: { code?: string } | null): boolean {
  return error?.code === "23505";
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ ok: false, error: "Invalid request body" }, { status: 400 });
  }
  const { path: rawPath, entityType, entitySlug } = body as Record<string, unknown>;

  // Validate shape before the setup check so malformed requests are 400s
  // even when Supabase is not configured yet.
  if (entityType !== undefined || entitySlug !== undefined) {
    if (
      (entityType !== "project" && entityType !== "blog") ||
      typeof entitySlug !== "string" ||
      entitySlug.length > 120 ||
      !SLUG_PATTERN.test(entitySlug)
    ) {
      return NextResponse.json({ ok: false, error: "Invalid entity" }, { status: 400 });
    }
  } else if (
    typeof rawPath !== "string" ||
    rawPath.length > 200 ||
    rawPath.startsWith("//") ||
    rawPath.includes("..") ||
    rawPath.includes("\\") ||
    !PATH_PATTERN.test(rawPath)
  ) {
    return NextResponse.json({ ok: false, error: "Invalid path" }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    // Setup not complete yet: acknowledge without pretending to record.
    return NextResponse.json({ ok: false, setupRequired: true }, { status: 202 });
  }

  const today = new Date().toISOString().slice(0, 10);
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const userAgent = request.headers.get("user-agent") ?? "unknown";
  const salt = process.env.ANALYTICS_SALT?.trim() || processSalt;
  const visitorHash = createHash("sha256")
    .update(`${salt}:${ip}:${userAgent}:${today}`)
    .digest("hex");

  if (entityType !== undefined || entitySlug !== undefined) {
    if (
      (entityType !== "project" && entityType !== "blog") ||
      typeof entitySlug !== "string" ||
      entitySlug.length > 120 ||
      !SLUG_PATTERN.test(entitySlug)
    ) {
      return NextResponse.json({ ok: false, error: "Invalid entity" }, { status: 400 });
    }
    // Only published content can accumulate views.
    const table = entityType === "blog" ? "blog_posts" : "projects";
    const { data: entity, error: entityError } = await supabase
      .from(table)
      .select("id")
      .eq("slug", entitySlug)
      .eq("status", "published")
      .maybeSingle();
    if (entityError) {
      console.error("[views] entity lookup failed:", entityError);
      return NextResponse.json({ ok: false, error: "View could not be recorded" }, { status: 500 });
    }
    if (!entity) {
      return NextResponse.json({ ok: false, error: "Entity not found" }, { status: 404 });
    }

    const { error } = await supabase.from("view_events").insert({
      entity_type: entityType,
      entity_slug: entitySlug,
      visitor_hash: visitorHash,
      view_date: today,
    });
    if (error) {
      if (isUniqueViolation(error)) {
        return NextResponse.json({ ok: true, deduplicated: true });
      }
      console.error("[views] view event insert failed:", error);
      return NextResponse.json({ ok: false, error: "View could not be recorded" }, { status: 500 });
    }
    const rpc = entityType === "blog" ? "increment_blog_view" : "increment_project_view";
    const { error: rpcError } = await supabase.rpc(rpc, { p_slug: entitySlug });
    if (rpcError) {
      console.error("[views] counter RPC failed:", rpcError);
      // Remove the dedupe event so a later retry can still count this view.
      // (With the current RLS there is no public delete policy, so this is
      // best-effort; the failure is logged either way.)
      const { error: cleanupError } = await supabase
        .from("view_events")
        .delete()
        .eq("entity_type", entityType)
        .eq("entity_slug", entitySlug)
        .eq("visitor_hash", visitorHash)
        .eq("view_date", today);
      if (cleanupError) console.error("[views] view event cleanup failed:", cleanupError);
      return NextResponse.json({ ok: false, error: "View could not be recorded" }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  }

  if (
    typeof rawPath !== "string" ||
    rawPath.length > 200 ||
    rawPath.startsWith("//") ||
    rawPath.includes("..") ||
    rawPath.includes("\\") ||
    !PATH_PATTERN.test(rawPath)
  ) {
    return NextResponse.json({ ok: false, error: "Invalid path" }, { status: 400 });
  }
  const path = rawPath;
  if (path === "/admin" || path.startsWith("/admin/")) {
    return NextResponse.json({ ok: true, skipped: true });
  }
  const { error } = await supabase.from("page_views").insert({
    path,
    visitor_hash: visitorHash,
    view_date: today,
  });
  if (error) {
    if (isUniqueViolation(error)) {
      return NextResponse.json({ ok: true, deduplicated: true });
    }
    console.error("[views] page view insert failed:", error);
    return NextResponse.json({ ok: false, error: "View could not be recorded" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
