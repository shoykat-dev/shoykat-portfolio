import { ArrowUpRight, CalendarDays, Clock3, Eye, ExternalLink, Github, Layers3 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { BlogEngagementBar } from "./blog-engagement";
import { Badge, Card } from "./ui/card";
import { formatDate, isAllowedImageUrl, isSvgImageUrl, readingTime } from "@/lib/utils";
import type { BlogEngagement, BlogPost, Project } from "@/lib/types";

function blogFallbackCover(post: BlogPost): string {
  const category = post.category.toLowerCase();
  if (category.includes("design") || category.includes("elementor")) return "/blog/figma-elementor.svg";
  if (category.includes("develop") || category.includes("next")) return "/blog/nextjs-supabase.svg";
  return "/blog/wordpress-speed.svg";
}

export function ProjectCard({ project }: { project: Project }) {
  const category = project.tags[0]?.name ?? "Project";
  return (
    <Card className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] transition duration-300 hover:-translate-y-1 hover:border-[var(--amber)] hover:shadow-[var(--shadow)]">
      <Link href={`/projects/${project.slug}`} className="relative block overflow-hidden" aria-label={`View ${project.title} architecture and details`}>
        {isAllowedImageUrl(project.coverImageUrl) ? (
          <Image src={project.coverImageUrl} alt={`${project.title} cover image`} width={800} height={450} unoptimized={isSvgImageUrl(project.coverImageUrl)} className="aspect-[16/9] w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        ) : (
          <div className="font-display flex aspect-[16/9] items-center justify-center bg-gradient-to-br from-[var(--accent-soft)] to-[var(--amber-soft)] text-4xl font-bold">{project.title.slice(0, 2).toUpperCase()}</div>
        )}
        <span className="absolute left-4 top-4 rounded-full bg-black/65 px-3 py-1 text-xs font-extrabold text-white backdrop-blur">{category}</span>
        {project.featured && <span className="absolute right-4 top-4 rounded-full bg-[var(--amber)] px-3 py-1 text-xs font-extrabold text-white dark:text-[#1f1300]">Featured</span>}
      </Link>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="font-display text-2xl font-bold leading-tight"><Link href={`/projects/${project.slug}`} className="hover:text-[var(--accent)]">{project.title}</Link></h3>
        <p className="mt-3 line-clamp-3 flex-1 text-sm leading-7 text-[var(--muted-foreground)]">{project.summary}</p>
        <div className="mt-5 flex flex-wrap gap-1.5">{project.tags.map((tag) => <Badge key={tag.slug}>{tag.name}</Badge>)}</div>
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--border)] pt-4 text-sm font-bold">
          <Link href={`/projects/${project.slug}`} className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"><Layers3 className="h-4 w-4" aria-hidden /> Architecture</Link>
          {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-[var(--accent)]"><Github className="h-4 w-4" aria-hidden /> GitHub</a>}
          {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-[var(--accent)]"><ExternalLink className="h-4 w-4" aria-hidden /> Live</a>}
          <span className="ml-auto inline-flex items-center gap-1 text-xs text-[var(--muted-foreground)]"><Eye className="h-3.5 w-3.5" aria-hidden />{project.viewCount}</span>
        </div>
      </div>
    </Card>
  );
}

export function BlogCard({ post, engagement, authorName }: { post: BlogPost; engagement?: BlogEngagement; authorName?: string }) {
  const cover = isAllowedImageUrl(post.coverImageUrl) ? post.coverImageUrl : blogFallbackCover(post);
  return (
    <Card className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] transition duration-300 hover:-translate-y-1 hover:border-[var(--amber)] hover:shadow-[var(--shadow)]">
      <Link href={`/blog/${post.slug}`} className="relative block overflow-hidden" aria-label={`Read ${post.title}`}>
        <Image src={cover} alt={`${post.title} cover image`} width={800} height={450} unoptimized={isSvgImageUrl(cover)} className="aspect-[16/9] w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        <span className="absolute left-4 top-4"><Badge>{post.category}</Badge></span>
      </Link>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {authorName && (
          <div className="mb-4 flex items-center gap-3">
            <span className="font-display flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent)] font-bold text-[var(--accent-foreground)]" aria-hidden>{authorName.charAt(0)}</span>
            <span className="min-w-0"><span className="block truncate text-sm font-bold">{authorName}</span><span className="block text-xs text-[var(--muted-foreground)]">{formatDate(post.publishedAt)} · {readingTime(post.contentMd)} min read</span></span>
          </div>
        )}
        <h3 className="font-display text-2xl font-bold leading-tight"><Link href={`/blog/${post.slug}`} className="hover:text-[var(--accent)]">{post.title}</Link></h3>
        <p className="mt-3 line-clamp-3 flex-1 text-sm leading-7 text-[var(--muted-foreground)]">{post.excerpt}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[var(--muted-foreground)]">
          {!authorName && <><span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" aria-hidden />{formatDate(post.publishedAt)}</span><span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" aria-hidden />{readingTime(post.contentMd)} min read</span></>}
          <span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5" aria-hidden />{post.viewCount} {post.viewCount === 1 ? "view" : "views"}</span>
          {post.tags.slice(0, 3).map((tag) => <span key={tag} className="rounded-full bg-[var(--muted)] px-2.5 py-1 font-semibold">#{tag}</span>)}
        </div>
        <div className="mt-5 border-t border-[var(--border)] pt-4">
          <BlogEngagementBar post={post} engagement={engagement} compact />
          <Link href={`/blog/${post.slug}`} className="mt-4 inline-flex items-center gap-1 text-sm font-extrabold text-[var(--accent)] hover:underline">Read full article <ArrowUpRight className="h-4 w-4" aria-hidden /></Link>
        </div>
      </div>
    </Card>
  );
}
