import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { isEngagementSetupError } from "@/lib/data";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { rateLimited, visitorHash } from "@/lib/visitor";

const schema = z.object({ slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120) });

export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Invalid article." }, { status: 400 });
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ ok: false, setupRequired: true, error: "Likes will be available after the database update is applied." }, { status: 202 });

  const { data: post, error: postError } = await supabase.from("blog_posts").select("id").eq("slug", parsed.data.slug).eq("status", "published").maybeSingle();
  if (postError) return NextResponse.json({ ok: false, error: "Like could not be saved." }, { status: 500 });
  if (!post) return NextResponse.json({ ok: false, error: "Article not found." }, { status: 404 });

  const hash = visitorHash(request, "blog-like");
  if (rateLimited(`like:${hash}`, 30)) return NextResponse.json({ ok: false, error: "Please wait a moment before trying again." }, { status: 429 });

  const inserted = await supabase.from("blog_likes").insert({ post_id: post.id, visitor_hash: hash });
  let liked = true;
  if (inserted.error) {
    if (isEngagementSetupError(inserted.error)) {
      return NextResponse.json({ ok: false, setupRequired: true, error: "Likes will be available after the database update is applied." }, { status: 202 });
    }
    if (inserted.error.code !== "23505") return NextResponse.json({ ok: false, error: "Like could not be saved." }, { status: 500 });
    const removed = await supabase.from("blog_likes").delete().eq("post_id", post.id).eq("visitor_hash", hash);
    if (removed.error) return NextResponse.json({ ok: false, error: "Like could not be removed." }, { status: 500 });
    liked = false;
  }

  const { data: countRow, error: countError } = await supabase.from("blog_like_counts").select("like_count").eq("post_id", post.id).maybeSingle();
  if (countError && !isEngagementSetupError(countError)) console.error("[blog-like] count failed", countError);
  return NextResponse.json({ ok: true, liked, likeCount: Number(countRow?.like_count ?? (liked ? 1 : 0)) });
}
