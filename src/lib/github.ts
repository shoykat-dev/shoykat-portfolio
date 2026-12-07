import { githubUsername } from "./supabase/config";

export interface GithubRepo {
  id: number;
  name: string;
  description: string | null;
  htmlUrl: string;
  language: string | null;
  stars: number;
  forks: number;
  updatedAt: string;
}

export interface ContributionDay { date: string; count: number; level: number; }

/** Discriminated result so the UI can tell "no repos" from "API failed". */
export type GithubReposResult =
  | { status: "ok"; repos: GithubRepo[] }
  | { status: "empty"; repos: [] }
  | { status: "error"; repos: []; message: string };

export type ContributionResult =
  | { status: "ok"; weeks: ContributionDay[][] }
  | { status: "unavailable"; weeks: null }
  | { status: "error"; weeks: null; message: string };

const FETCH_TIMEOUT_MS = 5000;

function timeoutSignal(): AbortSignal {
  return AbortSignal.timeout(FETCH_TIMEOUT_MS);
}

/**
 * Fetches public repositories from the GitHub REST API (cached for an hour,
 * 5s timeout so a slow GitHub never blocks the home page).
 */
export async function getGithubRepos(limit = 6): Promise<GithubReposResult> {
  try {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const res = await fetch(
      `https://api.github.com/users/${encodeURIComponent(githubUsername)}/repos?sort=updated&per_page=30&type=owner`,
      { headers, next: { revalidate: 3600 }, signal: timeoutSignal() },
    );
    if (!res.ok) {
      console.error(`[github] repos request failed: HTTP ${res.status}`);
      return { status: "error", repos: [], message: `GitHub API returned HTTP ${res.status}.` };
    }
    const data: unknown = await res.json();
    if (!Array.isArray(data)) {
      console.error("[github] repos response was not an array");
      return { status: "error", repos: [], message: "GitHub API returned an unexpected response." };
    }
    const repos = data
      .filter((repo) => repo && typeof repo === "object" && !(repo as Record<string, unknown>).fork)
      .sort(
        (a, b) =>
          Number((b as Record<string, unknown>).stargazers_count ?? 0) -
          Number((a as Record<string, unknown>).stargazers_count ?? 0),
      )
      .slice(0, limit)
      .map((raw) => {
        const repo = raw as Record<string, unknown>;
        return {
          id: Number(repo.id),
          name: String(repo.name),
          description: (repo.description as string | null) ?? null,
          htmlUrl: String(repo.html_url),
          language: (repo.language as string | null) ?? null,
          stars: Number(repo.stargazers_count ?? 0),
          forks: Number(repo.forks_count ?? 0),
          updatedAt: String(repo.updated_at),
        };
      })
      .filter((repo) => Number.isFinite(repo.id) && repo.htmlUrl.startsWith("https://github.com/"));
    return repos.length > 0 ? { status: "ok", repos } : { status: "empty", repos: [] };
  } catch (error) {
    console.error("[github] repos fetch failed:", error);
    return { status: "error", repos: [], message: "GitHub could not be reached." };
  }
}

/**
 * Contribution calendar via the GitHub GraphQL API. Requires a server-only
 * GITHUB_TOKEN; without one it reports "unavailable" (repositories alone
 * satisfy the assignment's "repositories or contribution graph" wording).
 */
export async function getContributionCalendar(): Promise<ContributionResult> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return { status: "unavailable", weeks: null };
  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query($login: String!) {
          user(login: $login) {
            contributionsCollection {
              contributionCalendar {
                weeks { contributionDays { date contributionCount contributionLevel } }
              }
            }
          }
        }`,
        variables: { login: githubUsername },
      }),
      next: { revalidate: 3600 },
      signal: timeoutSignal(),
    });
    if (!res.ok) {
      console.error(`[github] contribution request failed: HTTP ${res.status}`);
      return { status: "error", weeks: null, message: `GitHub API returned HTTP ${res.status}.` };
    }
    const json = await res.json();
    if (Array.isArray(json?.errors) && json.errors.length > 0) {
      console.error("[github] contribution GraphQL errors:", json.errors);
      return { status: "error", weeks: null, message: "GitHub contribution data could not be loaded." };
    }
    const weeks = json?.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
    if (!Array.isArray(weeks)) {
      return { status: "error", weeks: null, message: "GitHub returned an unexpected response." };
    }
    const levels: Record<string, number> = {
      NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4,
    };
    return {
      status: "ok",
      weeks: weeks.map((week: { contributionDays: Array<Record<string, unknown>> }) =>
        week.contributionDays.map((day) => ({
          date: String(day.date),
          count: Number(day.contributionCount ?? 0),
          level: levels[String(day.contributionLevel)] ?? 0,
        })),
      ),
    };
  } catch (error) {
    console.error("[github] contribution fetch failed:", error);
    return { status: "error", weeks: null, message: "GitHub could not be reached." };
  }
}
