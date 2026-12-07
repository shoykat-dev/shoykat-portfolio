import type { Metadata } from "next";
import { ArrowLeft, CalendarDays, Clock3, Eye } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/markdown";
import { ViewTracker } from "@/components/view-tracker";
import { Badge } from "@/components/ui/card";
import { getBlogPostBySlug } from "@/lib/data";
import { formatDate, isAllowedImageUrl, isSvgImageUrl, readingTime } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) return { title: "Article not found" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      url: `/blog/${post.slug}`,
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt ?? undefined,
      images: isAllowedImageUrl(post.coverImageUrl) ? [post.coverImageUrl] : undefined,
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) notFound();

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <ViewTracker entityType="blog" entitySlug={post.slug} />
      <Link href="/blog" className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)] hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden /> All articles
      </Link>

      <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">{post.title}</h1>
      <p className="mt-3 text-lg text-[var(--muted-foreground)]">{post.excerpt}</p>

      <div className="mt-5 flex flex-wrap items-center gap-3 border-y border-[var(--border)] py-4 text-sm text-[var(--muted-foreground)]">
        <Badge>{post.category}</Badge>
        <span className="inline-flex items-center gap-1">
          <CalendarDays className="h-4 w-4" aria-hidden /> {formatDate(post.publishedAt)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock3 className="h-4 w-4" aria-hidden /> {readingTime(post.contentMd)} min read
        </span>
        <span className="inline-flex items-center gap-1">
          <Eye className="h-4 w-4" aria-hidden /> {post.viewCount} views
        </span>
        {post.tags.map((tag) => (
          <span key={tag} className="rounded-full bg-[var(--muted)] px-2.5 py-0.5 text-xs">#{tag}</span>
        ))}
      </div>

      {isAllowedImageUrl(post.coverImageUrl) && (
        <Image
          src={post.coverImageUrl}
          alt={`${post.title} cover image`}
          width={1200}
          height={675}
          unoptimized={isSvgImageUrl(post.coverImageUrl)}
          className="mt-8 aspect-[16/9] w-full rounded-2xl border border-[var(--border)] object-cover"
        />
      )}

      <div className="mt-8">
        <Markdown content={post.contentMd} />
      </div>
    </article>
  );
}
