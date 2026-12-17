import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { isEngagementSetupError } from "@/lib/data";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { rateLimited, visitorHash } from "@/lib/visitor";

const schema = z.object({ slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120) });
const setup = () => NextResponse.json(
  { ok: false, setupRequired: true, error: "Likes will be available after the database update is applied." },
  { status: 202 },
);

type LikeRow = { liked: boolean; like_count: number };

export async function GET(request: NextRequest) {
  const parsed = schema.safeParse({ slug: request.nextUrl.searchParams.get("slug") ?? "" });
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Invalid article." }, { status: 400 });
  const supabase = await createSupabaseServerClient();
  if (!supabase) return setup();
  const { data, error } = await supabase.rpc("blog_like_status", {
    p_slug: parsed.data.slug,
    p_visitor_hash: visitorHash(request, "blog-like"),
  });
  if (error) {
    if (isEngagementSetupError(error)) return setup();
    return NextResponse.json({ ok: false, error: "Like status could not be loaded." }, { status: 500 });
  }
  const row = (data as LikeRow[] | null)?.[0];
  return NextResponse.json({ ok: true, liked: Boolean(row?.liked), likeCount: Number(row?.like_count ?? 0) });
}

export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Invalid article." }, { status: 400 });
  const supabase = await createSupabaseServerClient();
  if (!supabase) return setup();

  const hash = visitorHash(request, "blog-like");
  if (rateLimited(`like:${hash}`, 30)) {
    return NextResponse.json({ ok: false, error: "Please wait a moment before trying again." }, { status: 429 });
  }

  const { data, error } = await supabase.rpc("toggle_blog_like", {
    p_slug: parsed.data.slug,
    p_visitor_hash: hash,
  });
  if (error) {
    if (isEngagementSetupError(error)) return setup();
    if (/article not found/i.test(error.message ?? "")) {
      return NextResponse.json({ ok: false, error: "Article not found." }, { status: 404 });
    }
    console.error("[blog-like] toggle failed", error);
    return NextResponse.json({ ok: false, error: "Like could not be saved." }, { status: 500 });
  }
  const row = (data as LikeRow[] | null)?.[0];
  return NextResponse.json({ ok: true, liked: Boolean(row?.liked), likeCount: Number(row?.like_count ?? 0) });
}
