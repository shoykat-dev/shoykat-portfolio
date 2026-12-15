import type { Metadata } from "next";
import { ArrowLeft, ExternalLink, Eye, Github } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTracker } from "@/components/view-tracker";
import { Badge } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { getProjectBySlug } from "@/lib/data";
import { isAllowedImageUrl, isSvgImageUrl } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project not found" };
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      type: "article",
      url: `/projects/${project.slug}`,
      title: project.title,
      description: project.summary,
      images: isAllowedImageUrl(project.coverImageUrl) ? [project.coverImageUrl] : undefined,
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  return (
    <article className="mx-auto w-full max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
      <ViewTracker entityType="project" entitySlug={project.slug} />
      <Link href="/projects" className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)] hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden /> All projects
      </Link>

      <h1 className="font-display mt-5 text-4xl font-bold tracking-tight sm:text-5xl">{project.title}</h1>
      <p className="mt-3 text-lg text-[var(--muted-foreground)]">{project.summary}</p>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {project.tags.map((tag) => (
          <Badge key={tag.slug}>{tag.name}</Badge>
        ))}
        <span className="inline-flex items-center gap-1 text-xs text-[var(--muted-foreground)]">
          <Eye className="h-3.5 w-3.5" aria-hidden /> {project.viewCount} views
        </span>
      </div>

      {isAllowedImageUrl(project.coverImageUrl) && (
        <Image
          src={project.coverImageUrl}
          alt={`${project.title} cover image`}
          width={1200}
          height={675}
          unoptimized={isSvgImageUrl(project.coverImageUrl)}
          className="mt-8 aspect-[16/9] w-full rounded-[1.6rem] border border-[var(--border)] object-cover shadow-[var(--shadow)]"
        />
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        {project.liveUrl && (
          <ButtonLink href={project.liveUrl} external>
            <ExternalLink className="h-4 w-4" aria-hidden /> Live demo
          </ButtonLink>
        )}
        {project.githubUrl && (
          <ButtonLink href={project.githubUrl} variant="outline" external>
            <Github className="h-4 w-4" aria-hidden /> GitHub repository
          </ButtonLink>
        )}
      </div>

      <section className="mt-10">
        <h2 className="font-display text-3xl font-bold">Overview</h2>
        <p className="mt-3 whitespace-pre-line leading-relaxed text-[var(--muted-foreground)] [overflow-wrap:anywhere]">{project.description}</p>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-3xl font-bold">Architecture notes</h2>
        <p className="mt-3 whitespace-pre-line leading-relaxed text-[var(--muted-foreground)] [overflow-wrap:anywhere]">{project.architectureNotes}</p>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-3xl font-bold">Challenges faced</h2>
        <p className="mt-3 whitespace-pre-line leading-relaxed text-[var(--muted-foreground)] [overflow-wrap:anywhere]">{project.challenges}</p>
      </section>
    </article>
  );
}
