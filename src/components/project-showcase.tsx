"use client";
import { useMemo, useState } from "react";
import { ProjectCard } from "./cards";
import { cn } from "@/lib/utils";
import type { Project } from "@/lib/types";

export function ProjectShowcase({ projects }: { projects: Project[] }) {
  const filters = useMemo(() => {
    const tags = new Map<string, string>();
    projects.forEach((project) => project.tags.forEach((tag) => tags.set(tag.slug, tag.name)));
    const preferred = ["wordpress", "woocommerce", "next-js", "elementor", "seo"];
    return [
      { slug: "all", name: "All work" },
      { slug: "featured", name: "Featured" },
      ...preferred.filter((slug) => tags.has(slug)).map((slug) => ({ slug, name: tags.get(slug)! })),
    ];
  }, [projects]);
  const [active, setActive] = useState("all");
  const visible = projects.filter((project) => active === "all" ? true : active === "featured" ? project.featured : project.tags.some((tag) => tag.slug === active));

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter projects">
        {filters.map((filter) => (
          <button key={filter.slug} type="button" onClick={() => setActive(filter.slug)} aria-pressed={active === filter.slug}
            className={cn("rounded-full border px-4 py-2 text-sm font-bold transition", active === filter.slug ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]" : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--amber)]")}>
            {filter.name}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">{visible.length} projects shown</p>
      {visible.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{visible.map((project) => <ProjectCard key={project.id} project={project} />)}</div>
      ) : (
        <p className="rounded-2xl border border-dashed border-[var(--border)] p-8 text-center text-[var(--muted-foreground)]">No projects match this filter yet.</p>
      )}
    </div>
  );
}
