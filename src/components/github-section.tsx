import { ExternalLink, GitFork, Github, Star } from "lucide-react";
import { getContributionCalendar, getGithubRepos } from "@/lib/github";
import { githubUsername } from "@/lib/supabase/config";
import { Card } from "./ui/card";
import { SectionHeading } from "./sections";

const LEVEL_CLASSES = [
  "bg-[var(--muted)]",
  "bg-indigo-200 dark:bg-indigo-900",
  "bg-indigo-400 dark:bg-indigo-700",
  "bg-indigo-600 dark:bg-amber-500",
  "bg-amber-600 dark:bg-amber-300",
];

export async function GithubSection() {
  const [reposResult, calendarResult] = await Promise.all([getGithubRepos(), getContributionCalendar()]);
  const repos = reposResult.repos;
  const calendar = calendarResult.weeks;
  return (
    <section className="section-shell py-16 sm:py-20" aria-labelledby="github-heading">
      <SectionHeading
        id="github-heading"
        eyebrow="Open source" title="GitHub activity"
        description={`Live repositories from github.com/${githubUsername}, loaded through the GitHub API.`}
      />
      {reposResult.status !== "ok" ? (
        <Card className="p-6 text-sm text-[var(--muted-foreground)]">
          {reposResult.status === "empty"
            ? "No public repositories to show yet. "
            : "Repositories could not be loaded right now. "}
          <a
            href={`https://github.com/${githubUsername}`}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-[var(--accent)] hover:underline"
          >
            Visit the GitHub profile directly
          </a>
          .
        </Card>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {repos.map((repo) => (
            <li key={repo.id}>
              <Card className="flex h-full flex-col rounded-[1.4rem] p-6 transition hover:-translate-y-1 hover:border-[var(--amber)]">
                <a
                  href={repo.htmlUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 font-bold hover:text-[var(--accent)]"
                >
                  <Github className="h-4 w-4 shrink-0" aria-hidden />
                  <span className="break-all">{repo.name}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
                </a>
                <p className="mt-2 flex-1 text-sm text-[var(--muted-foreground)]">
                  {repo.description ?? "No description provided."}
                </p>
                <p className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[var(--muted-foreground)]">
                  {repo.language && <span>{repo.language}</span>}
                  <span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5" aria-hidden />{repo.stars}</span>
                  <span className="inline-flex items-center gap-1"><GitFork className="h-3.5 w-3.5" aria-hidden />{repo.forks}</span>
                </p>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {calendar && (
        <Card className="mt-6 overflow-x-auto p-5">
          <h3 className="mb-3 text-sm font-bold">Contribution graph (last year)</h3>
          <div className="flex min-w-[640px] gap-[3px]" role="img" aria-label="GitHub contribution graph for the last year">
            {calendar.map((week, weekIndex) => (
              <div key={weekIndex} className="flex flex-col gap-[3px]">
                {week.map((day) => (
                  <span
                    key={day.date}
                    title={`${day.date}: ${day.count} contributions`}
                    className={`h-2.5 w-2.5 rounded-[2px] ${LEVEL_CLASSES[day.level]}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </Card>
      )}
    </section>
  );
}

export function GithubSectionFallback() {
  return (
    <section className="section-shell py-16 sm:py-20" aria-labelledby="github-heading" aria-busy="true">
      <SectionHeading
        id="github-heading"
        eyebrow="Open source" title="GitHub activity"
        description={`Live repositories from github.com/${githubUsername}, loaded through the GitHub API.`}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
        {[0, 1, 2].map((item) => (
          <div key={item} className="h-36 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface)]" />
        ))}
      </div>
      <p className="sr-only" role="status">Loading GitHub repositories…</p>
    </section>
  );
}
