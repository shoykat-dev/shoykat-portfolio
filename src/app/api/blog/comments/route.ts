import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { isEngagementSetupError } from "@/lib/data";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { contentHash, rateLimited, visitorHash } from "@/lib/visitor";

const schema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120),
  authorName: z.string().trim().min(2).max(80),
  body: z.string().trim().min(2).max(1200),
  website: z.string().max(200).optional().default(""),
});

export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Please add your name and a comment up to 1200 characters." }, { status: 400 });
  if (parsed.data.website) return NextResponse.json({ ok: true, comment: null }); // honeypot: silently drop bots
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ ok: false, setupRequired: true, error: "Comments will be available after the database update is applied." }, { status: 202 });

  const { data: post, error: postError } = await supabase.from("blog_posts").select("id").eq("slug", parsed.data.slug).eq("status", "published").maybeSingle();
  if (postError) return NextResponse.json({ ok: false, error: "Comment could not be saved." }, { status: 500 });
  if (!post) return NextResponse.json({ ok: false, error: "Article not found." }, { status: 404 });

  const hash = visitorHash(request, "blog-comment");
  if (rateLimited(`comment:${hash}`, 8)) return NextResponse.json({ ok: false, error: "Please wait a moment before commenting again." }, { status: 429 });

  const { data, error } = await supabase.from("blog_comments").insert({
    post_id: post.id,
    author_name: parsed.data.authorName,
    body: parsed.data.body,
    visitor_hash: hash,
    body_hash: contentHash(parsed.data.body),
    status: "approved",
  }).select("id, post_id, author_name, body, created_at").single();

  if (error) {
    if (isEngagementSetupError(error)) return NextResponse.json({ ok: false, setupRequired: true, error: "Comments will be available after the database update is applied." }, { status: 202 });
    if (error.code === "23505") return NextResponse.json({ ok: false, error: "You have already posted this comment." }, { status: 409 });
    console.error("[blog-comment] insert failed", error);
    return NextResponse.json({ ok: false, error: "Comment could not be saved." }, { status: 500 });
  }
  return NextResponse.json({
    ok: true,
    comment: { id: data.id, postId: data.post_id, authorName: data.author_name, body: data.body, status: "approved", createdAt: data.created_at },
  }, { status: 201 });
}
