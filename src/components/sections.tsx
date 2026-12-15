"use client";

import { ArrowRight, BriefcaseBusiness, ChevronDown, Gauge, GraduationCap, LayoutTemplate, MapPin, MonitorSmartphone, ShoppingBag, Sparkles, Target } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ResumeModal } from "./resume-modal";
import { cn, formatMonth } from "@/lib/utils";
import type { Profile, Skill, TimelineItem } from "@/lib/types";

export function SectionHeading({ id, eyebrow, title, description, level = 2, align = "left" }: {
  id?: string; eyebrow?: string; title: string; description?: string; level?: 1 | 2; align?: "left" | "center";
}) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <div className={cn("mb-10", align === "center" && "mx-auto max-w-3xl text-center")}>
      {eyebrow && <p className={cn("eyebrow", align === "center" && "justify-center")}>{eyebrow}</p>}
      <Heading id={id} className="font-display mt-3 text-3xl font-bold leading-tight tracking-tight [overflow-wrap:anywhere] sm:text-4xl lg:text-[2.75rem]">{title}</Heading>
      {description && <p className={cn("mt-4 max-w-2xl leading-7 text-[var(--muted-foreground)]", align === "center" && "mx-auto")}>{description}</p>}
    </div>
  );
}

export function AboutSection({ profile, timeline, skills }: { profile: Profile; timeline: TimelineItem[]; skills: Skill[] }) {
  const education = timeline.filter((item) => item.type === "education");
  const focus = [...skills].sort((a, b) => b.proficiency - a.proficiency).slice(0, 6);
  return (
    <section id="about" className="scroll-mt-24 border-y border-[var(--border)] bg-[color-mix(in_srgb,var(--surface)_72%,transparent)]" aria-labelledby="about-heading">
      <div className="section-shell py-16 sm:py-20">
        <SectionHeading id="about-heading" eyebrow="About me" title="Practical websites, built with care" description="A WordPress specialist who thinks beyond page building: structure, speed, maintainability and the owner's day-to-day workflow." />
        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-6">
            <div className="editorial-card rounded-[1.6rem] p-6 sm:p-8">
              <p className="leading-8 text-[var(--muted-foreground)]">{profile.bio}</p>
              <p className="mt-4 leading-8 text-[var(--muted-foreground)]">My current work at Softvence Omega (Betopia Group) keeps me close to real business websites and stores, while my CSE studies at Uttara University push me deeper into databases, application design and modern JavaScript.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <ResumeModal resumeUrl={profile.resumeUrl} name={profile.name} />
                <Link href="/#experience" className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-bold text-[var(--accent)] hover:bg-[var(--muted)]">See my journey <ArrowRight className="h-4 w-4" aria-hidden /></Link>
              </div>
            </div>
            <div className="rounded-[1.6rem] bg-[var(--accent)] p-6 text-[var(--accent-foreground)] shadow-[var(--shadow)] sm:p-8">
              <p className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-[0.16em]"><Target className="h-5 w-5" aria-hidden /> My approach</p>
              <p className="font-display mt-4 text-2xl font-bold leading-snug">Start with the business goal, design for the visitor, then optimise until the site feels effortless.</p>
              <p className="mt-3 leading-7 opacity-85">No invented metrics, no decorative complexity — clear structure, honest content and tools the owner can actually maintain.</p>
            </div>
          </div>

          <div className="editorial-card rounded-[1.6rem] p-6 sm:p-8">
            <h3 className="font-display flex items-center gap-2 text-2xl font-bold"><GraduationCap className="h-6 w-6 text-[var(--amber)]" aria-hidden /> Education</h3>
            <ol className="mt-6 space-y-5">
              {education.map((item) => (
                <li key={item.id} className="relative border-l-2 border-[var(--accent-soft)] pl-5">
                  <span className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full bg-[var(--amber)] ring-4 ring-[var(--surface)]" aria-hidden />
                  <span className="rounded-full bg-[var(--amber-soft)] px-3 py-1 text-xs font-extrabold text-[var(--amber)]">{formatMonth(item.startDate)} – {formatMonth(item.endDate, item.isCurrent)}</span>
                  <h4 className="mt-3 font-bold leading-snug">{item.title}</h4>
                  <p className="mt-1 text-sm font-semibold text-[var(--accent)]">{item.organization}</p>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">{item.summary}</p>
                </li>
              ))}
            </ol>
            <div className="mt-8 border-t border-[var(--border)] pt-6">
              <h3 className="flex items-center gap-2 font-bold"><Sparkles className="h-5 w-5 text-[var(--amber)]" aria-hidden /> Current focus areas</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {focus.map((skill) => <button key={skill.id} type="button" onClick={() => { try { sessionStorage.setItem("highlight-skill", skill.name); } catch { /* event below still applies */ } window.dispatchEvent(new CustomEvent("highlight-skill", { detail: skill.name })); document.getElementById("skills")?.scrollIntoView({ behavior: "smooth" }); }} className="rounded-full border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 text-sm font-semibold hover:border-[var(--amber)]">{skill.name}</button>)}
              </div>
              <p className="mt-4 text-sm leading-6 text-[var(--muted-foreground)]">These are working strengths from my current stack, not certificates or claimed credentials.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ExperienceTabs({ items }: { items: TimelineItem[] }) {
  const tabs = useMemo(() => {
    const experience = items.filter((item) => item.type === "experience");
    const education = items.filter((item) => item.type === "education");
    return [
      ...experience.map((item) => ({ id: item.id, kind: "experience" as const, item })),
      ...(education.length ? [{ id: "education-summary", kind: "education" as const, item: education[0], education }] : []),
    ];
  }, [items]);
  const [activeId, setActiveId] = useState(tabs[0]?.id ?? "");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const active = tabs.find((tab) => tab.id === activeId) ?? tabs[0];
  if (!active) return <p className="text-[var(--muted-foreground)]">Experience entries will appear here once added in the admin dashboard.</p>;

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault(); setActiveId(tabs[next].id); tabRefs.current[next]?.focus();
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[0.82fr_1.18fr]">
      <div role="tablist" aria-label="Experience and education" aria-orientation="vertical" className="flex gap-3 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
        {tabs.map((tab, index) => {
          const selected = tab.id === active.id;
          return (
            <button key={tab.id} ref={(node) => { tabRefs.current[index] = node; }} type="button" role="tab" id={`experience-tab-${tab.id}`}
              aria-selected={selected} aria-controls={`experience-panel-${tab.id}`} tabIndex={selected ? 0 : -1}
              onClick={() => setActiveId(tab.id)} onKeyDown={(event) => onKeyDown(event, index)}
              className={cn("min-w-[16rem] rounded-[1.35rem] border p-5 text-left transition lg:min-w-0", selected ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)] shadow-[var(--shadow)]" : "editorial-card hover:border-[var(--amber)]")}>
              <span className={cn("text-xs font-extrabold uppercase tracking-[0.14em]", selected ? "opacity-80" : "text-[var(--amber)]")}>
                {tab.kind === "education" ? "Education summary" : `${formatMonth(tab.item.startDate)} – ${formatMonth(tab.item.endDate, tab.item.isCurrent)}`}
              </span>
              <span className="font-display mt-2 block text-xl font-bold leading-snug">{tab.kind === "education" ? "Study path" : tab.item.title}</span>
              <span className={cn("mt-1 block text-sm", selected ? "opacity-85" : "text-[var(--muted-foreground)]")}>{tab.kind === "education" ? "Uttara University · Magura Polytechnic Institute" : tab.item.organization}</span>
              {tab.item.isCurrent && <span className={cn("mt-3 inline-flex rounded-full px-3 py-1 text-xs font-extrabold", selected ? "bg-[var(--amber-soft)] text-[#7c2d12]" : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200")}>Current</span>}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id={`experience-panel-${active.id}`} aria-labelledby={`experience-tab-${active.id}`} className="editorial-card rounded-[1.6rem] p-6 sm:p-8">
        {active.kind === "education" && "education" in active ? (
          <>
            <p className="eyebrow">Education</p>
            <h3 className="font-display mt-3 text-3xl font-bold">From diploma foundations to CSE</h3>
            <ol className="mt-7 space-y-6">
              {active.education.map((item) => (
                <li key={item.id} className="border-b border-[var(--border)] pb-6 last:border-0 last:pb-0">
                  <div className="flex flex-wrap items-start justify-between gap-2"><h4 className="font-bold">{item.title}</h4><span className="rounded-full bg-[var(--muted)] px-3 py-1 text-xs font-bold">{formatMonth(item.startDate)} – {formatMonth(item.endDate, item.isCurrent)}</span></div>
                  <p className="mt-1 font-semibold text-[var(--accent)]">{item.organization}{item.location ? ` · ${item.location}` : ""}</p>
                  <p className="mt-2 leading-7 text-[var(--muted-foreground)]">{item.details || item.summary}</p>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <>
            <p className="eyebrow">Professional experience</p>
            <h3 className="font-display mt-3 text-3xl font-bold">{active.item.title}</h3>
            <p className="mt-2 text-lg font-bold text-[var(--accent)]">{active.item.organization}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
              <span className="rounded-full bg-[var(--amber-soft)] px-3 py-1.5 text-[var(--amber)]">{formatMonth(active.item.startDate)} – {formatMonth(active.item.endDate, active.item.isCurrent)}</span>
              {active.item.location && <span className="inline-flex items-center gap-1 rounded-full bg-[var(--muted)] px-3 py-1.5"><MapPin className="h-4 w-4" aria-hidden />{active.item.location}</span>}
            </div>
            <p className="mt-6 leading-8 text-[var(--muted-foreground)]">{active.item.summary}</p>
            {active.item.details && (
              <details className="group mt-6 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-5" open>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-bold [&::-webkit-details-marker]:hidden">What the work involves <ChevronDown className="h-5 w-5 transition group-open:rotate-180" aria-hidden /></summary>
                <ul className="mt-4 space-y-3 leading-7 text-[var(--muted-foreground)]">
                  {active.item.details.split(/(?<=\.)\s+/).filter(Boolean).map((sentence) => <li key={sentence} className="flex gap-3"><span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--amber)]" aria-hidden /><span>{sentence}</span></li>)}
                </ul>
              </details>
            )}
            <div className="mt-6 flex flex-wrap gap-2">{["Elementor Pro", "WooCommerce", "Crocoblock", "Figma to WordPress", "Speed & SEO"].map((item) => <span key={item} className="rounded-full bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-bold">{item}</span>)}</div>
          </>
        )}
      </div>
    </div>
  );
}

const SERVICES = [
  { icon: LayoutTemplate, title: "Business websites", text: "Responsive WordPress sites with clear service pages, enquiry paths and an editing experience owners can manage confidently.", points: ["Elementor Pro", "Crocoblock", "Lead forms"] },
  { icon: ShoppingBag, title: "WooCommerce stores", text: "Catalogue structure, product discovery and a short checkout flow designed first for mobile shoppers.", points: ["Store setup", "Dynamic filters", "Checkout flow"] },
  { icon: MonitorSmartphone, title: "Figma to WordPress", text: "Design files translated into consistent templates and responsive sections without duplicating every breakpoint.", points: ["Theme builder", "Reusable sections", "Custom CSS"] },
  { icon: Gauge, title: "Speed, SEO & security", text: "Layer-by-layer optimisation and technical checks, measured carefully so improvements do not break key journeys.", points: ["Caching", "Image optimisation", "Technical SEO"] },
];

export function ServicesSection() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {SERVICES.map((service, index) => (
        <article key={service.title} className={cn("editorial-card group rounded-[1.5rem] p-6 transition hover:-translate-y-1 hover:border-[var(--amber)]", index % 2 === 1 && "xl:translate-y-5 xl:hover:translate-y-4")}>
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] transition group-hover:bg-[var(--amber-soft)] group-hover:text-[var(--amber)]"><service.icon className="h-6 w-6" aria-hidden /></span>
          <h3 className="font-display mt-5 text-2xl font-bold">{service.title}</h3>
          <p className="mt-3 text-sm leading-7 text-[var(--muted-foreground)]">{service.text}</p>
          <ul className="mt-5 flex flex-wrap gap-2">{service.points.map((point) => <li key={point} className="rounded-full bg-[var(--muted)] px-2.5 py-1 text-xs font-bold">{point}</li>)}</ul>
          <Link href="/#contact" className="mt-6 inline-flex items-center gap-1 text-sm font-extrabold text-[var(--accent)] hover:underline">Discuss a project <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </article>
      ))}
    </div>
  );
}

export function SkillsGrid({ skills }: { skills: Skill[] }) {
  const [highlight, setHighlight] = useState("");
  useEffect(() => {
    const apply = (value: string) => {
      setHighlight(value);
      window.setTimeout(() => setHighlight(""), 4200);
    };
    let stored: string | null = null; try { stored = sessionStorage.getItem("highlight-skill"); } catch { stored = null; }
    if (stored) apply(stored);
    const listener = (event: Event) => apply(String((event as CustomEvent).detail ?? ""));
    window.addEventListener("highlight-skill", listener);
    return () => window.removeEventListener("highlight-skill", listener);
  }, []);

  const categories = useMemo(() => {
    const groupFor = (skill: Skill) => {
      const category = skill.category.toLowerCase();
      if (["cms", "page builder", "e-commerce", "dynamic content"].includes(category)) return "WordPress ecosystem";
      if (category === "frontend") return "Frontend craft";
      if (category === "backend" || category === "full-stack") return "Backend & full-stack";
      if (category === "web design") return "Design to build";
      if (category === "performance" || category === "growth") return "Performance & growth";
      return skill.category;
    };
    const grouped = new Map<string, Skill[]>();
    skills.forEach((skill) => {
      const group = groupFor(skill);
      grouped.set(group, [...(grouped.get(group) ?? []), skill]);
    });
    return [...grouped.entries()].sort((a, b) => Math.max(...b[1].map((s) => s.proficiency)) - Math.max(...a[1].map((s) => s.proficiency)));
  }, [skills]);

  if (!skills.length) return <p className="text-sm text-[var(--muted-foreground)]">Skills will appear here once added in the admin dashboard.</p>;
  return (
    <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {categories.map(([category, categorySkills]) => {
        const highlighted = categorySkills.some((skill) => skill.name.toLowerCase() === highlight.toLowerCase() || category.toLowerCase() === highlight.toLowerCase());
        return (
          <li key={category} className={cn("editorial-card rounded-[1.5rem] p-6 transition", highlighted && "skill-highlight")}>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[var(--amber)]">{[...new Set(categorySkills.map((skill) => skill.category))].join(" · ")}</p>
            <h3 className="font-display mt-2 text-2xl font-bold">{category}</h3>
            <div className="mt-5 space-y-4">
              {categorySkills.map((skill) => (
                <div key={skill.id} className={cn("rounded-2xl p-3 transition", skill.name.toLowerCase() === highlight.toLowerCase() && "bg-[var(--amber-soft)]")}>
                  <div className="flex items-baseline justify-between gap-3"><span className="font-bold">{skill.name}</span><span className="text-sm font-extrabold text-[var(--accent)]">{skill.proficiency}%</span></div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--muted)]" role="progressbar" aria-valuenow={skill.proficiency} aria-valuemin={0} aria-valuemax={100} aria-label={`${skill.name} proficiency ${skill.proficiency} percent`}>
                    <div className="h-full rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--amber)]" style={{ width: `${skill.proficiency}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-2">{categorySkills.map((skill) => <span key={skill.id} className="rounded-full border border-[var(--border)] px-2.5 py-1 text-xs font-bold">{skill.name}</span>)}</div>
          </li>
        );
      })}
    </ul>
  );
}

/** Retained expandable chronological timeline for requirement traceability/reuse. */
export function Timeline({ items }: { items: TimelineItem[] }) {
  if (!items.length) return <p className="text-sm text-[var(--muted-foreground)]">Timeline entries will appear here once added in the admin dashboard.</p>;
  return (
    <ol className="relative space-y-4 border-l-2 border-[var(--border)] pl-6 sm:pl-8">
      {items.map((item) => (
        <li key={item.id} className="relative">
          <span className="absolute -left-[37px] top-4 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-foreground)] sm:-left-[45px]">{item.type === "experience" ? <BriefcaseBusiness className="h-3.5 w-3.5" aria-hidden /> : <GraduationCap className="h-3.5 w-3.5" aria-hidden />}</span>
          <details className="editorial-card group rounded-[1.35rem] p-5" open={!item.details}>
            <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
              <span className="flex flex-wrap items-start justify-between gap-2"><span><span className="block font-bold">{item.title}</span><span className="block text-sm text-[var(--muted-foreground)]">{item.organization}{item.location ? ` · ${item.location}` : ""}</span></span><span className="inline-flex items-center gap-1 rounded-full bg-[var(--muted)] px-3 py-1 text-xs font-bold">{formatMonth(item.startDate)} – {formatMonth(item.endDate, item.isCurrent)}<ChevronDown className="h-3.5 w-3.5 transition group-open:rotate-180" aria-hidden /></span></span>
              {item.summary && <span className="mt-2 block text-sm text-[var(--muted-foreground)]">{item.summary}</span>}
            </summary>
            {item.details && <p className="mt-3 whitespace-pre-line border-t border-[var(--border)] pt-3 text-sm leading-7 text-[var(--muted-foreground)]">{item.details}</p>}
          </details>
        </li>
      ))}
    </ol>
  );
}
