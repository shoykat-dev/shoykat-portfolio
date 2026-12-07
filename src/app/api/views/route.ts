import { createHash } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Privacy-safe view tracking.
 * - Page views insert one row per visitor-hash/path/day.
 * - Project/blog views insert a deduplicated view event and atomically
 *   increment the counter through a Postgres RPC.
 * The visitor hash is a salted SHA-256 of IP + user agent + date; raw IPs
 * are never stored.
 */
export async function POST(request: NextRequest) {
  let body: { path?: string; entityType?: string; entitySlug?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    // Setup not complete yet: acknowledge without pretending to record.
    return NextResponse.json({ ok: false, setupRequired: true }, { status: 202 });
  }

  const today = new Date().toISOString().slice(0, 10);
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const userAgent = request.headers.get("user-agent") ?? "unknown";
  const salt = process.env.ANALYTICS_SALT ?? "portfolio-analytics";
  const visitorHash = createHash("sha256")
    .update(`${salt}:${ip}:${userAgent}:${today}`)
    .digest("hex");

  if (body.entityType && body.entitySlug) {
    const entityType = body.entityType === "blog" ? "blog" : "project";
    const { error } = await supabase.from("view_events").insert({
      entity_type: entityType,
      entity_slug: body.entitySlug,
      visitor_hash: visitorHash,
      view_date: today,
    });
    if (error) {
      // Unique-violation means this visitor already counted today.
      return NextResponse.json({ ok: true, deduplicated: true });
    }
    const rpc = entityType === "blog" ? "increment_blog_view" : "increment_project_view";
    await supabase.rpc(rpc, { p_slug: body.entitySlug });
    return NextResponse.json({ ok: true });
  }

  const path = typeof body.path === "string" && body.path.startsWith("/") ? body.path : "/";
  if (path.startsWith("/admin")) return NextResponse.json({ ok: true, skipped: true });
  const { error } = await supabase.from("page_views").insert({
    path,
    visitor_hash: visitorHash,
    view_date: today,
  });
  return NextResponse.json({ ok: true, deduplicated: Boolean(error) });
}
