import { seedBlogPosts, seedProfile, seedProjects, seedSkills, seedTimeline } from "./seed-data";
import { createSupabaseServerClient } from "./supabase/server";
import { isAllowedImageUrl } from "./utils";
import type {
  Analytics,
  BlogComment,
  BlogEngagement,
  BlogPost,
  Message,
  Profile,
  Project,
  Skill,
  Tag,
  TimelineItem,
} from "./types";

/* eslint-disable @typescript-eslint/no-explicit-any */

function mapProject(row: any): Project {
  const tags: Tag[] = (row.project_tags ?? [])
    .map((pt: any) => pt.tags)
    .filter(Boolean)
    .map((t: any) => ({ id: t.id, name: t.name, slug: t.slug }));
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary ?? "",
    description: row.description ?? "",
    architectureNotes: row.architecture_notes ?? "",
    challenges: row.challenges ?? "",
    coverImageUrl: isAllowedImageUrl(row.cover_image_url) ? row.cover_image_url : null,
    liveUrl: row.live_url ?? null,
    githubUrl: row.github_url ?? null,
    featured: Boolean(row.featured),
    status: row.status,
    viewCount: row.view_count ?? 0,
    sortOrder: row.sort_order ?? 0,
    tags,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapBlogPost(row: any): BlogPost {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt ?? "",
    contentMd: row.content_md ?? "",
    coverImageUrl: isAllowedImageUrl(row.cover_image_url) ? row.cover_image_url : null,
    category: row.category ?? "General",
    tags: row.tags ?? [],
    status: row.status,
    viewCount: row.view_count ?? 0,
    publishedAt: row.published_at ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapSkill(row: any): Skill {
  return {
    id: row.id,
    name: row.name,
    category: row.category ?? "General",
    proficiency: row.proficiency ?? 0,
    sortOrder: row.sort_order ?? 0,
  };
}

function mapTimeline(row: any): TimelineItem {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    organization: row.organization,
    location: row.location ?? null,
    startDate: row.start_date,
    endDate: row.end_date ?? null,
    isCurrent: Boolean(row.is_current),
    summary: row.summary ?? "",
    details: row.details ?? "",
    sortOrder: row.sort_order ?? 0,
  };
}

const PROJECT_SELECT = "*, project_tags(tags(id, name, slug))";

type QueryError = { message?: string; code?: string } | null;

/**
 * Seed content is a preview fallback ONLY when Supabase is unconfigured.
 * Once configured, a query error (or a missing profile row) is an explicit
 * failure: silently substituting seed data would resurrect draft/deleted
 * content and hide real outages.
 */
function throwOnError(context: string, error: QueryError): void {
  if (!error) return;
  console.error(`[data] ${context} failed:`, error);
  throw new Error(`Database query failed (${context}). Please try again later.`);
}

function requireRows<T>(context: string, data: T[] | null, error: QueryError): T[] {
  throwOnError(context, error);
  if (!data) {
    console.error(`[data] ${context} returned no result set`);
    throw new Error(`Database query failed (${context}). Please try again later.`);
  }
  return data;
}

/**
 * Admin reads never substitute seed/empty data at runtime. The fallback is
 * returned only while Next.js prerenders admin pages during `next build`
 * without Supabase env vars (the admin layout redirects to the setup state
 * at runtime); any real request without configuration throws explicitly.
 */
function adminUnavailable<T>(fallback: T): T {
  if (process.env.NEXT_PHASE === "phase-production-build") return fallback;
  console.error("[data] admin read attempted without Supabase configuration");
  throw new Error(
    "Database setup is not complete yet. Add the Supabase environment variables (see README).",
  );
}

function sortTimelineChronologically(items: TimelineItem[]): TimelineItem[] {
  return [...items].sort((a, b) => {
    const byStart = b.startDate.localeCompare(a.startDate);
    if (byStart !== 0) return byStart;
    const aEnd = a.isCurrent || !a.endDate ? "9999-12-31" : a.endDate;
    const bEnd = b.isCurrent || !b.endDate ? "9999-12-31" : b.endDate;
    const byEnd = bEnd.localeCompare(aEnd);
    return byEnd !== 0 ? byEnd : a.sortOrder - b.sortOrder;
  });
}

export async function getProfile(): Promise<Profile> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return seedProfile;
  const { data, error } = await supabase.from("site_profile").select("*").limit(1).maybeSingle();
  throwOnError("getProfile", error);
  if (!data) {
    console.error("[data] getProfile: Supabase is configured but site_profile is empty");
    throw new Error("Site profile is missing from the database. Run the seed migration.");
  }
  return {
    id: data.id,
    name: data.name,
    headline: data.headline,
    bio: data.bio,
    location: data.location,
    email: data.email,
    phone: data.phone || seedProfile.phone,
    availability: data.availability || seedProfile.availability,
    githubUsername: data.github_username,
    resumeUrl: data.resume_url ?? "/resume.pdf",
    photoUrl: isAllowedImageUrl(data.photo_url) ? data.photo_url : "/profile.jpg",
    socials: data.socials ?? { github: `https://github.com/${data.github_username}` },
  };
}

export async function getProjects(options?: {
  query?: string;
  tagSlugs?: string[];
  featuredOnly?: boolean;
}): Promise<Project[]> {
  const supabase = await createSupabaseServerClient();
  let projects: Project[];
  if (!supabase) {
    projects = seedProjects.filter((p) => p.status === "published");
  } else {
    const { data, error } = await supabase
      .from("projects")
      .select(PROJECT_SELECT)
      .eq("status", "published")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    projects = requireRows("getProjects", data, error).map(mapProject);
  }
  if (options?.featuredOnly) projects = projects.filter((p) => p.featured);
  const q = options?.query?.trim().toLowerCase();
  if (q) {
    projects = projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.tags.some((t) => t.name.toLowerCase().includes(q)),
    );
  }
  const tagSlugs = options?.tagSlugs?.filter(Boolean) ?? [];
  if (tagSlugs.length > 0) {
    // Multi-tag filtering: a project must carry every selected tag.
    projects = projects.filter((p) =>
      tagSlugs.every((slug) => p.tags.some((t) => t.slug === slug)),
    );
  }
  return projects;
}

export async function getAllTags(): Promise<Tag[]> {
  const projects = await getProjects();
  const bySlug = new Map<string, Tag>();
  projects.forEach((p) => p.tags.forEach((t) => bySlug.set(t.slug, t)));
  return [...bySlug.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return seedProjects.find((p) => p.slug === slug && p.status === "published") ?? null;
  }
  const { data, error } = await supabase
    .from("projects")
    .select(PROJECT_SELECT)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  throwOnError("getProjectBySlug", error);
  return data ? mapProject(data) : null;
}

export async function getBlogPosts(category?: string): Promise<BlogPost[]> {
  const supabase = await createSupabaseServerClient();
  let posts: BlogPost[];
  if (!supabase) {
    posts = seedBlogPosts.filter((p) => p.status === "published");
  } else {
    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("status", "published")
      .order("published_at", { ascending: false });
    posts = requireRows("getBlogPosts", data, error).map(mapBlogPost);
  }
  if (category) posts = posts.filter((p) => p.category === category);
  return posts;
}

export async function getBlogCategories(): Promise<string[]> {
  const posts = await getBlogPosts();
  return [...new Set(posts.map((p) => p.category))].sort();
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return seedBlogPosts.find((p) => p.slug === slug && p.status === "published") ?? null;
  }
  const { data, error } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  throwOnError("getBlogPostBySlug", error);
  return data ? mapBlogPost(data) : null;
}

export async function getSkills(): Promise<Skill[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [...seedSkills].sort((a, b) => a.sortOrder - b.sortOrder);
  const { data, error } = await supabase.from("skills").select("*").order("sort_order");
  return requireRows("getSkills", data, error).map(mapSkill);
}

export async function getTimeline(): Promise<TimelineItem[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return sortTimelineChronologically(seedTimeline);
  const { data, error } = await supabase
    .from("timeline_items")
    .select("*")
    .order("start_date", { ascending: false })
    .order("sort_order", { ascending: true });
  return sortTimelineChronologically(requireRows("getTimeline", data, error).map(mapTimeline));
}


const ENGAGEMENT_SETUP_CODES = new Set(["42P01", "PGRST200", "PGRST202", "PGRST204", "PGRST205"]);
export function isEngagementSetupError(error: QueryError): boolean {
  if (!error) return false;
  // A unique-violation message names the constraint (blog_likes_..._key);
  // that is a duplicate like/comment, not a missing-table setup problem.
  if (error.code === "23505") return false;
  return Boolean(
    (error.code && ENGAGEMENT_SETUP_CODES.has(error.code)) ||
      /relation .* does not exist|could not find the (table|function)|schema cache/i.test(error.message ?? ""),
  );
}

function emptyEngagement(postId: string, setupRequired = false): BlogEngagement {
  return { postId, likeCount: 0, commentCount: 0, comments: [], setupRequired };
}

export async function getBlogEngagementMap(posts: BlogPost[]): Promise<Map<string, BlogEngagement>> {
  const result = new Map(posts.map((post) => [post.id, emptyEngagement(post.id)]));
  if (posts.length === 0) return result;
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    posts.forEach((post) => result.set(post.id, emptyEngagement(post.id, true)));
    return result;
  }
  const ids = posts.map((post) => post.id);
  const [likes, commentCounts, comments] = await Promise.all([
    supabase.from("blog_like_counts").select("post_id, like_count").in("post_id", ids),
    supabase.from("blog_comment_counts").select("post_id, comment_count").in("post_id", ids),
    supabase.from("blog_comments_public").select("id, post_id, author_name, body, created_at").in("post_id", ids).order("created_at", { ascending: false }).limit(200),
  ]);
  if (isEngagementSetupError(likes.error) || isEngagementSetupError(commentCounts.error) || isEngagementSetupError(comments.error)) {
    posts.forEach((post) => result.set(post.id, emptyEngagement(post.id, true)));
    return result;
  }
  throwOnError("getBlogEngagement.likes", likes.error);
  throwOnError("getBlogEngagement.commentCounts", commentCounts.error);
  throwOnError("getBlogEngagement.comments", comments.error);
  for (const row of likes.data ?? []) {
    const item = result.get(row.post_id);
    if (item) item.likeCount = Number(row.like_count ?? 0);
  }
  for (const row of commentCounts.data ?? []) {
    const item = result.get(row.post_id);
    if (item) item.commentCount = Number(row.comment_count ?? 0);
  }
  for (const row of comments.data ?? []) {
    const item = result.get(row.post_id);
    if (!item) continue;
    item.comments.push({
      id: row.id, postId: row.post_id, authorName: row.author_name,
      body: row.body, status: "approved", createdAt: row.created_at,
    });
  }
  return result;
}

export async function getBlogEngagement(post: BlogPost): Promise<BlogEngagement> {
  return (await getBlogEngagementMap([post])).get(post.id) ?? emptyEngagement(post.id, true);
}

export async function getAdminBlogComments(): Promise<{ comments: BlogComment[]; setupRequired: boolean }> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return adminUnavailable({ comments: [], setupRequired: true });
  const { data, error } = await supabase
    .from("blog_comments")
    .select("id, post_id, author_name, body, status, created_at, blog_posts(slug, title)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (isEngagementSetupError(error)) return { comments: [], setupRequired: true };
  throwOnError("getAdminBlogComments", error);
  return {
    setupRequired: false,
    comments: (data ?? []).map((row: any) => ({
      id: row.id, postId: row.post_id, authorName: row.author_name, body: row.body,
      status: row.status, createdAt: row.created_at,
      postSlug: row.blog_posts?.slug, postTitle: row.blog_posts?.title,
    })),
  };
}

/* ---------------- Admin reads (RLS + middleware restrict these) ---------------- */

export async function getAdminProjects(): Promise<Project[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return adminUnavailable([]);
  const { data, error } = await supabase
    .from("projects")
    .select(PROJECT_SELECT)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  return requireRows("getAdminProjects", data, error).map(mapProject);
}

export async function getAdminProjectById(id: string): Promise<Project | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return adminUnavailable(null);
  const { data, error } = await supabase.from("projects").select(PROJECT_SELECT).eq("id", id).maybeSingle();
  throwOnError("getAdminProjectById", error);
  return data ? mapProject(data) : null;
}

export async function getAdminBlogPosts(): Promise<BlogPost[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return adminUnavailable([]);
  const { data, error } = await supabase.from("blog_posts").select("*").order("created_at", { ascending: false });
  return requireRows("getAdminBlogPosts", data, error).map(mapBlogPost);
}

export async function getAdminBlogPostById(id: string): Promise<BlogPost | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return adminUnavailable(null);
  const { data, error } = await supabase.from("blog_posts").select("*").eq("id", id).maybeSingle();
  throwOnError("getAdminBlogPostById", error);
  return data ? mapBlogPost(data) : null;
}

export async function getAdminSkills(): Promise<Skill[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return adminUnavailable([]);
  const { data, error } = await supabase.from("skills").select("*").order("sort_order");
  return requireRows("getAdminSkills", data, error).map(mapSkill);
}

export async function getAdminSkillById(id: string): Promise<Skill | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return adminUnavailable(null);
  const { data, error } = await supabase.from("skills").select("*").eq("id", id).maybeSingle();
  throwOnError("getAdminSkillById", error);
  return data ? mapSkill(data) : null;
}

export async function getAdminTimeline(): Promise<TimelineItem[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return adminUnavailable([]);
  const { data, error } = await supabase
    .from("timeline_items")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("start_date", { ascending: false });
  return requireRows("getAdminTimeline", data, error).map(mapTimeline);
}

export async function getAdminTimelineById(id: string): Promise<TimelineItem | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return adminUnavailable(null);
  const { data, error } = await supabase.from("timeline_items").select("*").eq("id", id).maybeSingle();
  throwOnError("getAdminTimelineById", error);
  return data ? mapTimeline(data) : null;
}

export async function getMessages(): Promise<Message[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return adminUnavailable([]);
  const { data, error } = await supabase.from("messages").select("*").order("created_at", { ascending: false });
  return requireRows("getMessages", data, error).map((row: any) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    subject: row.subject ?? "",
    message: row.message,
    isRead: Boolean(row.is_read),
    createdAt: row.created_at,
  }));
}

export async function getAnalytics(): Promise<Analytics> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return adminUnavailable({
      totalPageViews: 0,
      unreadMessages: 0,
      totalProjects: 0,
      totalBlogPosts: 0,
      totalBlogLikes: 0,
      totalBlogComments: 0,
      hiddenBlogComments: 0,
      engagementSetupRequired: true,
      mostViewedProject: null,
    });
  }
  const [views, unread, projects, posts, mostViewed, likes, comments, hiddenComments] = await Promise.all([
    supabase.from("page_views").select("id", { count: "exact", head: true }),
    supabase.from("messages").select("id", { count: "exact", head: true }).eq("is_read", false),
    supabase.from("projects").select("id", { count: "exact", head: true }),
    supabase.from("blog_posts").select("id", { count: "exact", head: true }),
    supabase
      .from("projects")
      .select("title, slug, view_count")
      .eq("status", "published")
      .order("view_count", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase.from("blog_likes").select("id", { count: "exact", head: true }),
    supabase.from("blog_comments").select("id", { count: "exact", head: true }).eq("status", "approved"),
    supabase.from("blog_comments").select("id", { count: "exact", head: true }).eq("status", "hidden"),
  ]);
  throwOnError("getAnalytics.pageViews", views.error);
  throwOnError("getAnalytics.unreadMessages", unread.error);
  throwOnError("getAnalytics.projects", projects.error);
  throwOnError("getAnalytics.blogPosts", posts.error);
  throwOnError("getAnalytics.mostViewedProject", mostViewed.error);
  const engagementSetupRequired = [likes.error, comments.error, hiddenComments.error].some(isEngagementSetupError);
  if (!engagementSetupRequired) {
    throwOnError("getAnalytics.blogLikes", likes.error);
    throwOnError("getAnalytics.blogComments", comments.error);
    throwOnError("getAnalytics.hiddenBlogComments", hiddenComments.error);
  }
  return {
    totalPageViews: views.count ?? 0,
    unreadMessages: unread.count ?? 0,
    totalProjects: projects.count ?? 0,
    totalBlogPosts: posts.count ?? 0,
    totalBlogLikes: engagementSetupRequired ? 0 : likes.count ?? 0,
    totalBlogComments: engagementSetupRequired ? 0 : comments.count ?? 0,
    hiddenBlogComments: engagementSetupRequired ? 0 : hiddenComments.count ?? 0,
    engagementSetupRequired,
    mostViewedProject: mostViewed.data
      ? { title: mostViewed.data.title, slug: mostViewed.data.slug, viewCount: mostViewed.data.view_count ?? 0 }
      : null,
  };
}
