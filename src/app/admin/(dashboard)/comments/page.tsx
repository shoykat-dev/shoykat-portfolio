import type { Metadata } from "next";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { AdminPageTitle, DeleteButton, Notice } from "@/components/admin/shared";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { deleteBlogCommentAction, setBlogCommentStatusAction } from "@/lib/actions";
import { getAdminBlogComments } from "@/lib/data";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin Comments", robots: { index: false } };

export default async function AdminCommentsPage({ searchParams }: { searchParams: Promise<{ success?: string; error?: string }> }) {
  const [{ success, error }, result] = await Promise.all([searchParams, getAdminBlogComments()]);
  return (
    <>
      <AdminPageTitle title="Blog comments" />
      <Notice success={success} error={error} />
      {result.setupRequired ? (
        <Card className="p-6 text-sm leading-relaxed text-[var(--muted-foreground)]">
          Comment moderation will appear after <code>20261215000004_redesign_engagement.sql</code> is applied to Supabase.
        </Card>
      ) : result.comments.length === 0 ? (
        <Card className="p-6 text-sm text-[var(--muted-foreground)]">No blog comments yet.</Card>
      ) : (
        <ul className="space-y-4">
          {result.comments.map((comment) => (
            <li key={comment.id}>
              <Card className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold">{comment.authorName}</p>
                    <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                      {formatDate(comment.createdAt)} · {comment.status}
                      {comment.postSlug && <> · <Link className="font-semibold text-[var(--accent)] hover:underline" href={`/blog/${comment.postSlug}`}>{comment.postTitle ?? comment.postSlug}</Link></>}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <form action={setBlogCommentStatusAction}>
                      <input type="hidden" name="id" value={comment.id} />
                      <input type="hidden" name="status" value={comment.status === "approved" ? "hidden" : "approved"} />
                      <Button type="submit" variant="outline" size="sm">
                        {comment.status === "approved" ? <><EyeOff className="h-3.5 w-3.5" aria-hidden /> Hide</> : <><Eye className="h-3.5 w-3.5" aria-hidden /> Approve</>}
                      </Button>
                    </form>
                    <DeleteButton action={deleteBlogCommentAction} id={comment.id} label="this comment" />
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[var(--muted-foreground)]">{comment.body}</p>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
