import type { Metadata } from "next";
import { Search, X } from "lucide-react";
import { ProjectCard } from "@/components/cards";
import { SectionHeading } from "@/components/sections";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { getAllTags, getProjects } from "@/lib/data";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Projects",
  alternates: { canonical: "/projects" },
  openGraph: { type: "website", url: "/projects", title: "Projects | Shoykat Hossain Sabbir" },
  description: "Projects by Shoykat Hossain Sabbir — search and filter by technology tags.",
};

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tags?: string | string[] }>;
}) {
  const params = await searchParams;
  const query = params.q ?? "";
  const selectedTags = (Array.isArray(params.tags) ? params.tags : params.tags ? [params.tags] : [])
    .flatMap((value) => value.split(","))
    .map((value) => value.trim())
    .filter(Boolean);

  const [projects, allTags] = await Promise.all([
    getProjects({ query, tagSlugs: selectedTags }),
    getAllTags(),
  ]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <SectionHeading
        id="projects-heading"
        level={1}
        title="Projects"
        description="Loaded from the database. Search by title, summary or tag, and combine multiple tags to narrow the list."
      />

      <form key={`${query}|${selectedTags.join(",")}`} method="get" className="mb-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <Label htmlFor="project-search">Search projects</Label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Input
            id="project-search"
            name="q"
            defaultValue={query}
            placeholder="e.g. WooCommerce, Next.js, speed…"
            className="flex-1"
          />
          <Button type="submit">
            <Search className="h-4 w-4" aria-hidden /> Search & filter
          </Button>
          {(query || selectedTags.length > 0) && (
            <ButtonLink href="/projects" variant="outline">
              <X className="h-4 w-4" aria-hidden /> Clear
            </ButtonLink>
          )}
        </div>
        <fieldset className="mt-5">
          <legend className="text-sm font-medium">Filter by tags (multiple allowed)</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {allTags.map((tag) => {
              const checked = selectedTags.includes(tag.slug);
              return (
                <label
                  key={tag.slug}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm",
                    checked
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] font-semibold"
                      : "border-[var(--border)] bg-[var(--background)] hover:bg-[var(--muted)]",
                  )}
                >
                  <input
                    type="checkbox"
                    name="tags"
                    value={tag.slug}
                    defaultChecked={checked}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  {tag.name}
                </label>
              );
            })}
          </div>
        </fieldset>
      </form>

      <p className="mb-5 text-sm text-[var(--muted-foreground)]" role="status">
        {projects.length} project{projects.length === 1 ? "" : "s"} found
        {query ? ` for “${query}”` : ""}
        {selectedTags.length > 0 ? ` with tags: ${selectedTags.join(", ")}` : ""}.
      </p>

      {projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] p-10 text-center">
          <p className="font-semibold">No projects match this search.</p>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">Try fewer tags or a different keyword.</p>
          <div className="mt-4">
            <ButtonLink href="/projects" variant="outline">Show all projects</ButtonLink>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
