import { ArrowRight, BookOpen, FolderKanban, GraduationCap, Sparkles } from "lucide-react";
import { Suspense } from "react";
import { BlogCard } from "@/components/cards";
import { ContactPanel } from "@/components/contact-panel";
import { GithubSection, GithubSectionFallback } from "@/components/github-section";
import { Hero } from "@/components/hero";
import { ProjectShowcase } from "@/components/project-showcase";
import { AboutSection, ExperienceTabs, SectionHeading, ServicesSection, SkillsGrid } from "@/components/sections";
import { ButtonLink } from "@/components/ui/button";
import { getBlogEngagementMap, getBlogPosts, getProfile, getProjects, getSkills, getTimeline } from "@/lib/data";

export default async function HomePage() {
  const [profile, projects, posts, skills, timeline] = await Promise.all([
    getProfile(), getProjects(), getBlogPosts(), getSkills(), getTimeline(),
  ]);
  const engagement = await getBlogEngagementMap(posts.slice(0, 3));
  const stats = [
    { icon: FolderKanban, value: String(projects.length), label: "Published projects" },
    { icon: Sparkles, value: String(skills.length), label: "Skills tracked" },
    { icon: BookOpen, value: String(posts.length), label: "Technical articles" },
    { icon: GraduationCap, value: "BSc CSE", label: "Running at Uttara University" },
  ];
  return (
    <>
      <Hero profile={profile} />
      <section className="section-shell relative z-10 -mt-2 pb-16" aria-label="Portfolio highlights">
        <dl className="editorial-card grid overflow-hidden rounded-[1.6rem] shadow-[var(--shadow)] sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="flex items-center gap-4 border-b border-[var(--border)] p-5 last:border-b-0 sm:border-r sm:[&:nth-child(2)]:border-r-0 lg:border-b-0 lg:[&:nth-child(2)]:border-r lg:last:border-r-0">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]"><stat.icon className="h-6 w-6" aria-hidden /></span>
              <span className="flex flex-col"><dt className="order-2 text-xs font-bold uppercase tracking-wide text-[var(--muted-foreground)]">{stat.label}</dt><dd className="font-display order-1 text-2xl font-bold leading-tight">{stat.value}</dd></span>
            </div>
          ))}
        </dl>
      </section>
      <AboutSection profile={profile} timeline={timeline} skills={skills} />
      <section id="experience" className="section-shell scroll-mt-24 py-16 sm:py-20" aria-labelledby="experience-heading">
        <SectionHeading id="experience-heading" eyebrow="Journey" title="Experience & education" description="Select a role or the education summary to explore the details. Everything here is managed from the database." />
        <ExperienceTabs items={timeline} />
      </section>
      <section className="border-y border-[var(--border)] bg-[color-mix(in_srgb,var(--surface)_72%,transparent)]" aria-labelledby="services-heading">
        <div className="section-shell py-16 sm:py-24">
          <SectionHeading id="services-heading" eyebrow="What I do" title="Services shaped around real business needs" description="Focused WordPress work — from first structure to launch, optimisation and ongoing improvements." />
          <ServicesSection />
        </div>
      </section>
      <section id="projects" className="section-shell scroll-mt-24 py-16 sm:py-20" aria-labelledby="projects-heading">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <SectionHeading id="projects-heading" eyebrow="Selected work" title="Projects with the thinking included" description="Filter the showcase, open architecture notes, or jump straight to a live site and repository." />
          <ButtonLink href="/projects" variant="outline" className="mb-10">Search all projects <ArrowRight className="h-4 w-4" aria-hidden /></ButtonLink>
        </div>
        {projects.length ? <ProjectShowcase projects={projects} /> : <p className="text-[var(--muted-foreground)]">Projects will appear here once published in the admin dashboard.</p>}
      </section>
      <section id="skills" className="scroll-mt-24 border-y border-[var(--border)] bg-[color-mix(in_srgb,var(--surface)_72%,transparent)]" aria-labelledby="skills-heading">
        <div className="section-shell py-16 sm:py-20">
          <SectionHeading id="skills-heading" eyebrow="Capabilities" title="Skills, grouped by how I use them" description="Self-rated proficiency from the database. Use the floating tiles in the hero to jump to a highlighted strength." />
          <SkillsGrid skills={skills} />
        </div>
      </section>
      <Suspense fallback={<GithubSectionFallback />}><GithubSection /></Suspense>
      <section className="border-y border-[var(--border)] bg-[color-mix(in_srgb,var(--surface)_72%,transparent)]" aria-labelledby="blog-heading">
        <div className="section-shell py-16 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <SectionHeading id="blog-heading" eyebrow="Notes & lessons" title="Latest articles" description="Practical writing on WordPress performance, Elementor workflow and building with Next.js and Supabase." />
            <ButtonLink href="/blog" variant="outline" className="mb-10">All articles <ArrowRight className="h-4 w-4" aria-hidden /></ButtonLink>
          </div>
          {posts.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{posts.slice(0, 3).map((post) => <BlogCard key={post.id} post={post} engagement={engagement.get(post.id)} authorName={profile.name} />)}</div> : <p className="text-[var(--muted-foreground)]">Articles will appear here once published in the admin dashboard.</p>}
        </div>
      </section>
      <section id="contact" className="section-shell scroll-mt-24 py-16 sm:py-20" aria-labelledby="contact-heading">
        <SectionHeading id="contact-heading" eyebrow="Contact" title="Have a website or store to improve?" description="Use the form, copy my email, or call directly. Form messages are saved to the admin inbox." />
        <ContactPanel profile={profile} />
      </section>
    </>
  );
}
