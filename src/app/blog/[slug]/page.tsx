import type { Metadata } from "next";
import { ArrowLeft, CalendarDays, Clock3, Eye } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogComments, BlogEngagementBar } from "@/components/blog-engagement";
import { Markdown } from "@/components/markdown";
import { ViewTracker } from "@/components/view-tracker";
import { Badge } from "@/components/ui/card";
import { getBlogEngagement, getBlogPostBySlug, getProfile } from "@/lib/data";
import { formatDate, isAllowedImageUrl, isSvgImageUrl, readingTime } from "@/lib/utils";

function fallbackCover(category: string) {
  const value = category.toLowerCase();
  if (value.includes("design") || value.includes("elementor")) return "/blog/figma-elementor.svg";
  if (value.includes("develop") || value.includes("next")) return "/blog/nextjs-supabase.svg";
  return "/blog/wordpress-speed.svg";
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) return { title: "Article not found" };
  const cover = isAllowedImageUrl(post.coverImageUrl) ? post.coverImageUrl : fallbackCover(post.category);
  return {
    title: post.title, description: post.excerpt, alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { type: "article", url: `/blog/${post.slug}`, title: post.title, description: post.excerpt, publishedTime: post.publishedAt ?? undefined, images: [cover] },
  };
}

export default async function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post, profile] = await Promise.all([getBlogPostBySlug(slug), getProfile()]);
  if (!post) notFound();
  const engagement = await getBlogEngagement(post);
  const cover = isAllowedImageUrl(post.coverImageUrl) ? post.coverImageUrl : fallbackCover(post.category);
  return (
    <article className="mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
      <ViewTracker entityType="blog" entitySlug={post.slug} />
      <Link href="/blog" className="inline-flex items-center gap-1 text-sm font-bold text-[var(--accent)] hover:underline"><ArrowLeft className="h-4 w-4" aria-hidden /> All articles</Link>
      <p className="eyebrow mt-8">{post.category}</p>
      <h1 className="font-display mt-3 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">{post.title}</h1>
      <p className="mt-4 text-lg leading-8 text-[var(--muted-foreground)]">{post.excerpt}</p>
      <div className="mt-7 flex flex-wrap items-center gap-4 border-y border-[var(--border)] py-5 text-sm text-[var(--muted-foreground)]">
        <span className="flex items-center gap-3">
          {isAllowedImageUrl(profile.photoUrl) ? <Image src={profile.photoUrl} alt="" width={44} height={44} unoptimized={isSvgImageUrl(profile.photoUrl)} className="h-11 w-11 rounded-full object-cover" /> : <span className="font-display flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent)] font-bold text-[var(--accent-foreground)]">{profile.name.charAt(0)}</span>}
          <span><span className="block font-bold text-[var(--foreground)]">{profile.name}</span><span>{profile.headline}</span></span>
        </span>
        <Badge>{post.category}</Badge>
        <span className="inline-flex items-center gap-1"><CalendarDays className="h-4 w-4" aria-hidden />{formatDate(post.publishedAt)}</span>
        <span className="inline-flex items-center gap-1"><Clock3 className="h-4 w-4" aria-hidden />{readingTime(post.contentMd)} min read</span>
        <span className="inline-flex items-center gap-1"><Eye className="h-4 w-4" aria-hidden />{post.viewCount} {post.viewCount === 1 ? "view" : "views"}</span>
        {post.tags.map((tag) => <span key={tag} className="rounded-full bg-[var(--muted)] px-2.5 py-1 text-xs font-semibold">#{tag}</span>)}
      </div>
      <Image src={cover} alt={`${post.title} cover image`} width={1200} height={675} unoptimized={isSvgImageUrl(cover)} className="mt-8 aspect-[16/9] w-full rounded-[1.6rem] border border-[var(--border)] object-cover shadow-[var(--shadow)]" />
      <div className="mt-6"><BlogEngagementBar post={post} engagement={engagement} /></div>
      <div className="editorial-card mt-8 rounded-[1.6rem] p-5 sm:p-9"><Markdown content={post.contentMd} /></div>
      <BlogComments post={post} profile={profile} engagement={engagement} />
    </article>
  );
}
