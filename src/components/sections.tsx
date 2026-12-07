import { BriefcaseBusiness, ChevronDown, GraduationCap } from "lucide-react";
import { formatMonth } from "@/lib/utils";
import type { Skill, TimelineItem } from "@/lib/types";

export function SectionHeading({
  id,
  title,
  description,
  level = 2,
}: {
  id?: string;
  title: string;
  description?: string;
  level?: 1 | 2;
}) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <div className="mb-8">
      <Heading id={id} className="text-2xl font-extrabold tracking-tight [overflow-wrap:anywhere] sm:text-3xl">
        {title}
      </Heading>
      {description && <p className="mt-2 max-w-2xl text-sm text-[var(--muted-foreground)] sm:text-base">{description}</p>}
    </div>
  );
}

export function SkillsGrid({ skills }: { skills: Skill[] }) {
  if (skills.length === 0) {
    return <p className="text-sm text-[var(--muted-foreground)]">Skills will appear here once added in the admin dashboard.</p>;
  }
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {skills.map((skill) => (
        <li key={skill.id} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-semibold">{skill.name}</span>
            <span className="text-sm font-bold text-[var(--accent)]">{skill.proficiency}%</span>
          </div>
          <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">{skill.category}</p>
          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--muted)]"
            role="progressbar"
            aria-valuenow={skill.proficiency}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${skill.name} proficiency ${skill.proficiency} percent`}
          >
            <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${skill.proficiency}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Timeline({ items }: { items: TimelineItem[] }) {
  if (items.length === 0) {
    return <p className="text-sm text-[var(--muted-foreground)]">Timeline entries will appear here once added in the admin dashboard.</p>;
  }
  return (
    <ol className="relative space-y-4 border-l-2 border-[var(--border)] pl-6 sm:pl-8">
      {items.map((item) => (
        <li key={item.id} className="relative">
          <span className="absolute -left-[37px] top-4 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-foreground)] sm:-left-[45px]">
            {item.type === "experience" ? (
              <BriefcaseBusiness className="h-3.5 w-3.5" aria-hidden />
            ) : (
              <GraduationCap className="h-3.5 w-3.5" aria-hidden />
            )}
          </span>
          {item.details.trim() ? (
            <details className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                <span className="flex flex-wrap items-start justify-between gap-2">
                  <span className="min-w-0">
                    <span className="block font-bold [overflow-wrap:anywhere]">{item.title}</span>
                    <span className="block text-sm text-[var(--muted-foreground)] [overflow-wrap:anywhere]">
                      {item.organization}
                      {item.location ? ` · ${item.location}` : ""}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--muted)] px-3 py-1 text-xs font-semibold">
                    {formatMonth(item.startDate)} – {formatMonth(item.endDate, item.isCurrent)}
                    <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" aria-hidden />
                  </span>
                </span>
                {item.summary && (
                  <span className="mt-2 block whitespace-pre-line text-sm text-[var(--muted-foreground)] [overflow-wrap:anywhere]">
                    {item.summary}
                  </span>
                )}
              </summary>
              <p className="mt-3 whitespace-pre-line border-t border-[var(--border)] pt-3 text-sm leading-relaxed text-[var(--muted-foreground)] [overflow-wrap:anywhere]">
                {item.details}
              </p>
            </details>
          ) : (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold [overflow-wrap:anywhere]">{item.title}</p>
                  <p className="text-sm text-[var(--muted-foreground)] [overflow-wrap:anywhere]">
                    {item.organization}
                    {item.location ? ` · ${item.location}` : ""}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--muted)] px-3 py-1 text-xs font-semibold">
                  {formatMonth(item.startDate)} – {formatMonth(item.endDate, item.isCurrent)}
                </span>
              </div>
              {item.summary && (
                <p className="mt-2 whitespace-pre-line text-sm text-[var(--muted-foreground)] [overflow-wrap:anywhere]">
                  {item.summary}
                </p>
              )}
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}
