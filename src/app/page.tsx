import { ArrowRight } from "lucide-react";
import { BlogCard, ProjectCard } from "@/components/cards";
import { ContactForm } from "@/components/contact-form";
import { Suspense } from "react";
import { GithubSection, GithubSectionFallback } from "@/components/github-section";
import { Hero } from "@/components/hero";
import { SectionHeading, SkillsGrid, Timeline } from "@/components/sections";
import { ButtonLink } from "@/components/ui/button";
import { getBlogPosts, getProfile, getProjects, getSkills, getTimeline } from "@/lib/data";

export default async function HomePage() {
  const [profile, featured, projects, posts, skills, timeline] = await Promise.all([
    getProfile(),
    getProjects({ featuredOnly: true }),
    getProjects(),
    getBlogPosts(),
    getSkills(),
    getTimeline(),
  ]);
  const showcase = (featured.length > 0 ? featured : projects).slice(0, 3);

  return (
    <>
      <Hero profile={profile} />

      <section className="border-y border-[var(--border)] bg-[var(--surface)]" aria-labelledby="skills-heading">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
          <SectionHeading id="skills-heading" title="Skills" description="Tools and technologies I use, with self-rated proficiency managed from the admin dashboard." />
          <SkillsGrid skills={skills} />
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6" aria-labelledby="timeline-heading">
        <SectionHeading id="timeline-heading" title="Experience & education" description="Select any entry to expand its details." />
        <Timeline items={timeline} />
      </section>

      <section className="border-y border-[var(--border)] bg-[var(--surface)]" aria-labelledby="projects-heading">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
          <SectionHeading id="projects-heading" title="Featured projects" description="Selected work loaded from the database." />
          {showcase.length === 0 ? (
            <p className="text-sm text-[var(--muted-foreground)]">Projects will appear here once published in the admin dashboard.</p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {showcase.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
          <div className="mt-8">
            <ButtonLink href="/projects" variant="outline">
              All projects <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
          </div>
        </div>
      </section>

      <Suspense fallback={<GithubSectionFallback />}>
        <GithubSection />
      </Suspense>

      <section className="border-y border-[var(--border)] bg-[var(--surface)]" aria-labelledby="blog-heading">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
          <SectionHeading id="blog-heading" title="Latest articles" description="Notes on WordPress, design workflow and modern web development." />
          {posts.length === 0 ? (
            <p className="text-sm text-[var(--muted-foreground)]">Articles will appear here once published in the admin dashboard.</p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {posts.slice(0, 3).map((post) => (
                <BlogCard key={post.id} post={post} />
              ))}
            </div>
          )}
          <div className="mt-8">
            <ButtonLink href="/blog" variant="outline">
              All articles <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
          </div>
        </div>
      </section>

      <section id="contact" className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6" aria-labelledby="contact-heading">
        <SectionHeading
          id="contact-heading"
          title="Contact"
          description={`Send a message below, or email me directly at ${profile.email}. Messages are saved to the site inbox.`}
        />
        <ContactForm />
      </section>
    </>
  );
}
