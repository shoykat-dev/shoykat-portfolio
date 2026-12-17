"use client";

import { Check, Heart, MessageCircle, Share2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "./ui/button";
import { Input, Label, Textarea } from "./ui/input";
import { cn, formatDate } from "@/lib/utils";
import type { BlogComment, BlogEngagement, BlogPost, Profile } from "@/lib/types";

type EngagementSync = { slug: string; liked?: boolean; likeCount?: number; commentCount?: number };
const SYNC_EVENT = "blog-engagement-sync";
function broadcastSync(detail: EngagementSync) {
  window.dispatchEvent(new CustomEvent<EngagementSync>(SYNC_EVENT, { detail }));
}

export function BlogEngagementBar({ post, engagement, compact = false }: { post: BlogPost; engagement?: BlogEngagement; compact?: boolean }) {
  const [likeCount, setLikeCount] = useState(engagement?.likeCount ?? 0);
  const [commentCount, setCommentCount] = useState(engagement?.commentCount ?? 0);
  const [liked, setLiked] = useState(false);
  const [pending, setPending] = useState(false);
  const [shared, setShared] = useState(false);
  const [message, setMessage] = useState("");
  const setupRequired = engagement?.setupRequired;

  // Restore this visitor's liked state (the count alone does not show it)
  // and keep duplicate bars on the same article in sync.
  useEffect(() => {
    let cancelled = false;
    fetch(`/api/blog/like?slug=${encodeURIComponent(post.slug)}`)
      .then((response) => response.json().catch(() => null))
      .then((result: { ok?: boolean; liked?: boolean; likeCount?: number } | null) => {
        if (cancelled || !result?.ok) return;
        setLiked(Boolean(result.liked));
        if (typeof result.likeCount === "number") setLikeCount(result.likeCount);
      })
      .catch(() => {});
    function onSync(event: Event) {
      const detail = (event as CustomEvent<EngagementSync>).detail;
      if (!detail || detail.slug !== post.slug) return;
      if (typeof detail.liked === "boolean") setLiked(detail.liked);
      if (typeof detail.likeCount === "number") setLikeCount(detail.likeCount);
      if (typeof detail.commentCount === "number") setCommentCount(detail.commentCount);
    }
    window.addEventListener(SYNC_EVENT, onSync);
    return () => { cancelled = true; window.removeEventListener(SYNC_EVENT, onSync); };
  }, [post.slug]);

  async function toggleLike() {
    if (pending) return;
    setPending(true); setMessage("");
    try {
      const response = await fetch("/api/blog/like", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug: post.slug }) });
      const result = await response.json().catch(() => null) as { ok?: boolean; liked?: boolean; likeCount?: number; error?: string } | null;
      if (!response.ok || !result?.ok) setMessage(result?.error ?? "Like could not be saved.");
      else {
        const nextLiked = Boolean(result.liked);
        const nextCount = Number(result.likeCount ?? likeCount);
        setLiked(nextLiked); setLikeCount(nextCount);
        broadcastSync({ slug: post.slug, liked: nextLiked, likeCount: nextCount });
      }
    } catch { setMessage("Like could not be saved. Check your connection and try again."); }
    finally { setPending(false); }
  }

  return (
    <div>
      <div className={cn("flex flex-wrap items-center gap-2", compact ? "text-xs" : "text-sm")}>
        <button type="button" onClick={toggleLike} disabled={pending} aria-pressed={liked} aria-label={`${liked ? "Unlike" : "Like"} ${post.title}`}
          className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-bold transition disabled:opacity-60", liked ? "border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200" : "border-[var(--border)] bg-[var(--background)] hover:border-red-300 hover:text-red-700")}>
          <Heart className={cn("h-4 w-4", liked && "fill-current")} aria-hidden /> {likeCount} {likeCount === 1 ? "like" : "likes"}
        </button>
        <a href={`/blog/${post.slug}#comments`} className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 font-bold hover:border-[var(--amber)]">
          <MessageCircle className="h-4 w-4" aria-hidden /> {commentCount} {commentCount === 1 ? "comment" : "comments"}
        </a>
        <button type="button" onClick={async () => {
            const url = `${window.location.origin}/blog/${post.slug}`;
            try {
              if (navigator.share) await navigator.share({ title: post.title, url });
              else { await navigator.clipboard.writeText(url); setShared(true); window.setTimeout(() => setShared(false), 2200); }
            } catch { /* user cancelled share */ }
          }} aria-label={`Share ${post.title}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 font-bold transition hover:border-[var(--amber)]">
          {shared ? <Check className="h-4 w-4" aria-hidden /> : <Share2 className="h-4 w-4" aria-hidden />} {shared ? "Link copied" : "Share"}
        </button>
        {setupRequired && !compact && <span className="text-xs text-[var(--muted-foreground)]">Engagement activates after the database update.</span>}
      </div>
      {message && <p role="status" className="mt-2 text-xs font-semibold text-red-700 dark:text-red-300">{message}</p>}
    </div>
  );
}

export function BlogComments({ post, profile, engagement }: { post: BlogPost; profile: Profile; engagement: BlogEngagement }) {
  const [comments, setComments] = useState<BlogComment[]>(engagement.comments);
  const [authorName, setAuthorName] = useState("");
  const [body, setBody] = useState("");
  const [website, setWebsite] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [ok, setOk] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true); setMessage(""); setOk(false);
    try {
      const response = await fetch("/api/blog/comments", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: post.slug, authorName, body, website }),
      });
      const result = await response.json().catch(() => null) as { ok?: boolean; comment?: BlogComment; error?: string } | null;
      if (!response.ok || !result?.ok || !result.comment) setMessage(result?.error ?? "Comment could not be saved.");
      else {
        setComments((current) => {
          const next = [result.comment!, ...current];
          broadcastSync({ slug: post.slug, commentCount: next.length });
          return next;
        });
        setBody(""); setOk(true); setMessage("Thanks — your comment is now visible.");
      }
    } catch { setMessage("Comment could not be saved. Check your connection and try again."); }
    finally { setPending(false); }
  }

  return (
    <section id="comments" className="mt-12 scroll-mt-28 border-t border-[var(--border)] pt-10" aria-labelledby="comments-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="eyebrow">Discussion</p><h2 id="comments-heading" className="font-display mt-2 text-3xl font-bold">Comments ({comments.length})</h2></div>
        <BlogEngagementBar post={post} engagement={{ ...engagement, commentCount: comments.length }} />
      </div>

      <form onSubmit={submit} className="editorial-card mt-7 grid gap-4 rounded-[1.5rem] p-5 sm:p-6" noValidate>
        <div>
          <Label htmlFor="comment-name">Your name</Label>
          <Input id="comment-name" value={authorName} onChange={(event) => setAuthorName(event.target.value)} minLength={2} maxLength={80} autoComplete="name" placeholder="Your name" required />
        </div>
        <div>
          <Label htmlFor="comment-body">Comment</Label>
          <Textarea id="comment-body" value={body} onChange={(event) => setBody(event.target.value)} minLength={2} maxLength={1200} rows={4} placeholder="Share a helpful thought or question…" required />
          <p className="mt-1 text-right text-xs text-[var(--muted-foreground)]">{body.length}/1200</p>
        </div>
        <div className="sr-only" aria-hidden>
          <label htmlFor="comment-website">Website</label>
          <input id="comment-website" tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={pending}>{pending ? "Posting…" : "Post comment"}</Button>
          <span className="text-xs text-[var(--muted-foreground)]">Be respectful. {profile.name.split(" ")[0]} can hide or delete comments.</span>
        </div>
        {message && <p role="status" className={cn("rounded-xl px-4 py-3 text-sm font-semibold", ok ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200" : "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200")}>{message}</p>}
      </form>

      {comments.length === 0 ? (
        <p className="mt-7 rounded-2xl border border-dashed border-[var(--border)] p-6 text-center text-sm text-[var(--muted-foreground)]">No comments yet. Start the discussion.</p>
      ) : (
        <ol className="mt-7 space-y-4">
          {comments.map((comment) => (
            <li key={comment.id} className="editorial-card rounded-[1.35rem] p-5">
              <div className="flex items-center gap-3">
                <span className="font-display flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] font-bold text-[var(--accent-strong)]" aria-hidden>{comment.authorName.trim().charAt(0).toUpperCase() || "?"}</span>
                <div className="min-w-0"><p className="truncate font-bold">{comment.authorName}</p><p className="text-xs text-[var(--muted-foreground)]">{formatDate(comment.createdAt)}</p></div>
              </div>
              <p className="mt-4 whitespace-pre-wrap leading-7 text-[var(--muted-foreground)] [overflow-wrap:anywhere]">{comment.body}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
