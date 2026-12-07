import { ArrowUpRight, CalendarDays, Clock3, Eye } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge, Card } from "./ui/card";
import { formatDate, isAllowedImageUrl, isSvgImageUrl, readingTime } from "@/lib/utils";
import type { BlogPost, Project } from "@/lib/types";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Card className="flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md">
      {isAllowedImageUrl(project.coverImageUrl) ? (
        <Image
          src={project.coverImageUrl}
          alt={`${project.title} cover image`}
          width={800}
          height={450}
          unoptimized={isSvgImageUrl(project.coverImageUrl)}
          className="aspect-[16/9] w-full object-cover"
        />
      ) : (
        <div className="flex aspect-[16/9] items-center justify-center bg-[var(--accent-soft)] text-2xl font-extrabold">
          {project.title.slice(0, 2).toUpperCase()}
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-bold">
          <Link href={`/projects/${project.slug}`} className="hover:text-[var(--accent)]">
            {project.title}
          </Link>
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--muted-foreground)]">{project.summary}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.tags.map((tag) => (
            <Badge key={tag.slug}>{tag.name}</Badge>
          ))}
        </div>
        <Link
          href={`/projects/${project.slug}`}
          className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)] hover:underline"
        >
          View details <ArrowUpRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </Card>
  );
}

export function BlogCard({ post }: { post: BlogPost }) {
  return (
    <Card className="flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md">
      {isAllowedImageUrl(post.coverImageUrl) && (
        <Image
          src={post.coverImageUrl}
          alt={`${post.title} cover image`}
          width={800}
          height={450}
          unoptimized={isSvgImageUrl(post.coverImageUrl)}
          className="aspect-[16/9] w-full object-cover"
        />
      )}
      <div className="flex flex-1 flex-col p-5">
      <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted-foreground)]">
        <Badge>{post.category}</Badge>
        <span className="inline-flex items-center gap-1">
          <CalendarDays className="h-3.5 w-3.5" aria-hidden /> {formatDate(post.publishedAt)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock3 className="h-3.5 w-3.5" aria-hidden /> {readingTime(post.contentMd)} min read
        </span>
        <span className="inline-flex items-center gap-1">
          <Eye className="h-3.5 w-3.5" aria-hidden /> {post.viewCount} views
        </span>
      </div>
      <h3 className="mt-3 text-lg font-bold">
        <Link href={`/blog/${post.slug}`} className="hover:text-[var(--accent)]">
          {post.title}
        </Link>
      </h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--muted-foreground)]">{post.excerpt}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {post.tags.map((tag) => (
          <span key={tag} className="rounded-full bg-[var(--muted)] px-2.5 py-0.5 text-xs">#{tag}</span>
        ))}
      </div>
      </div>
    </Card>
  );
}
