import type { Metadata } from "next";
import { Download, Github, Mail, MapPin, Phone } from "lucide-react";
import { PrintButton } from "@/components/print-button";
import { ButtonLink } from "@/components/ui/button";
import { getProfile, getSkills, getTimeline } from "@/lib/data";
import { formatMonth } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Resume",
  alternates: { canonical: "/resume" },
  openGraph: { type: "profile", url: "/resume", title: "Resume | Shoykat Hossain Sabbir" },
  description: "Resume of Shoykat Hossain Sabbir, WordPress Developer — download the PDF or print this page.",
};

export default async function ResumePage() {
  const [profile, skills, timeline] = await Promise.all([getProfile(), getSkills(), getTimeline()]);
  const experience = timeline.filter((item) => item.type === "experience");
  const education = timeline.filter((item) => item.type === "education");

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="no-print mb-8 flex flex-wrap gap-3">
        <ButtonLink href={profile.resumeUrl} download>
          <Download className="h-4 w-4" aria-hidden /> Download PDF resume
        </ButtonLink>
        <PrintButton />
      </div>

      <article className="resume-article editorial-card rounded-[1.6rem] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10">
        <header className="border-b border-[var(--border)] pb-6">
          <h1 className="font-display text-4xl font-bold tracking-tight">{profile.name}</h1>
          <p className="mt-1 text-lg font-semibold text-[var(--accent)]">{profile.headline}</p>
          <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[var(--muted-foreground)]">
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" aria-hidden />{profile.location}</span>
            <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-1.5 hover:text-[var(--accent)]">
              <Mail className="h-4 w-4" aria-hidden />{profile.email}
            </a>
            <a href={`tel:${profile.phone.replace(/[^+\d]/g, "")}`} className="inline-flex items-center gap-1.5 hover:text-[var(--accent)]"><Phone className="h-4 w-4" aria-hidden />{profile.phone}</a>
            <a href={profile.socials.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-[var(--accent)]">
              <Github className="h-4 w-4" aria-hidden />github.com/{profile.githubUsername}
            </a>
          </p>
          <p className="mt-4 leading-relaxed text-[var(--muted-foreground)]">{profile.bio}</p>
        </header>

        <section className="mt-8">
          <h2 className="text-xl font-bold">Experience</h2>
          <div className="mt-4 space-y-5">
            {experience.map((item) => (
              <div key={item.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-bold">{item.title} — {item.organization}</h3>
                  <span className="text-sm text-[var(--muted-foreground)]">
                    {formatMonth(item.startDate)} – {formatMonth(item.endDate, item.isCurrent)}
                  </span>
                </div>
                {item.location && <p className="text-sm text-[var(--muted-foreground)]">{item.location}</p>}
                <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[var(--muted-foreground)] [overflow-wrap:anywhere]">{item.details || item.summary}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-xl font-bold">Education</h2>
          <div className="mt-4 space-y-5">
            {education.map((item) => (
              <div key={item.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-bold">{item.title}</h3>
                  <span className="text-sm text-[var(--muted-foreground)]">
                    {formatMonth(item.startDate)} – {formatMonth(item.endDate, item.isCurrent)}
                  </span>
                </div>
                <p className="text-sm text-[var(--muted-foreground)]">
                  {item.organization}{item.location ? ` · ${item.location}` : ""}
                </p>
                <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[var(--muted-foreground)] [overflow-wrap:anywhere]">{item.summary}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-xl font-bold">Skills</h2>
          <ul className="mt-4 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
            {skills.map((skill) => (
              <li key={skill.id} className="flex items-baseline justify-between gap-3 border-b border-[var(--border)] pb-1.5">
                <span>{skill.name} <span className="text-[var(--muted-foreground)]">({skill.category})</span></span>
                <span className="font-semibold">{skill.proficiency}%</span>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </div>
  );
}
