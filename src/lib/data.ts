import { seedBlogPosts, seedProfile, seedProjects, seedSkills, seedTimeline } from "./seed-data";
import { createSupabaseServerClient } from "./supabase/server";
import type {
  Analytics,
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
    coverImageUrl: row.cover_image_url ?? null,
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
    coverImageUrl: row.cover_image_url ?? null,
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

export async function getProfile(): Promise<Profile> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return seedProfile;
  const { data, error } = await supabase.from("site_profile").select("*").limit(1).maybeSingle();
  if (error || !data) return seedProfile;
  return {
    id: data.id,
    name: data.name,
    headline: data.headline,
    bio: data.bio,
    location: data.location,
    email: data.email,
    githubUsername: data.github_username,
    resumeUrl: data.resume_url ?? "/resume.pdf",
    photoUrl: data.photo_url ?? "/profile.jpg",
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
    projects = error || !data ? seedProjects.filter((p) => p.status === "published") : data.map(mapProject);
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
  if (error) return seedProjects.find((p) => p.slug === slug && p.status === "published") ?? null;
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
    posts = error || !data ? seedBlogPosts.filter((p) => p.status === "published") : data.map(mapBlogPost);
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
  if (error) return seedBlogPosts.find((p) => p.slug === slug && p.status === "published") ?? null;
  return data ? mapBlogPost(data) : null;
}

export async function getSkills(): Promise<Skill[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [...seedSkills].sort((a, b) => a.sortOrder - b.sortOrder);
  const { data, error } = await supabase.from("skills").select("*").order("sort_order");
  if (error || !data) return [...seedSkills].sort((a, b) => a.sortOrder - b.sortOrder);
  return data.map(mapSkill);
}

export async function getTimeline(): Promise<TimelineItem[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [...seedTimeline].sort((a, b) => a.sortOrder - b.sortOrder);
  const { data, error } = await supabase
    .from("timeline_items")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("start_date", { ascending: false });
  if (error || !data) return [...seedTimeline].sort((a, b) => a.sortOrder - b.sortOrder);
  return data.map(mapTimeline);
}

/* ---------------- Admin reads (RLS + middleware restrict these) ---------------- */

export async function getAdminProjects(): Promise<Project[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("projects")
    .select(PROJECT_SELECT)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  return (data ?? []).map(mapProject);
}

export async function getAdminProjectById(id: string): Promise<Project | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data } = await supabase.from("projects").select(PROJECT_SELECT).eq("id", id).maybeSingle();
  return data ? mapProject(data) : null;
}

export async function getAdminBlogPosts(): Promise<BlogPost[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data } = await supabase.from("blog_posts").select("*").order("created_at", { ascending: false });
  return (data ?? []).map(mapBlogPost);
}

export async function getAdminBlogPostById(id: string): Promise<BlogPost | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data } = await supabase.from("blog_posts").select("*").eq("id", id).maybeSingle();
  return data ? mapBlogPost(data) : null;
}

export async function getAdminSkills(): Promise<Skill[]> {
  return getSkills();
}

export async function getAdminSkillById(id: string): Promise<Skill | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data } = await supabase.from("skills").select("*").eq("id", id).maybeSingle();
  return data ? mapSkill(data) : null;
}

export async function getAdminTimeline(): Promise<TimelineItem[]> {
  return getTimeline();
}

export async function getAdminTimelineById(id: string): Promise<TimelineItem | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data } = await supabase.from("timeline_items").select("*").eq("id", id).maybeSingle();
  return data ? mapTimeline(data) : null;
}

export async function getMessages(): Promise<Message[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data } = await supabase.from("messages").select("*").order("created_at", { ascending: false });
  return (data ?? []).map((row: any) => ({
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
    return { totalPageViews: 0, unreadMessages: 0, totalProjects: 0, totalBlogPosts: 0, mostViewedProject: null };
  }
  const [views, unread, projects, posts, mostViewed] = await Promise.all([
    supabase.from("page_views").select("id", { count: "exact", head: true }),
    supabase.from("messages").select("id", { count: "exact", head: true }).eq("is_read", false),
    supabase.from("projects").select("id", { count: "exact", head: true }),
    supabase.from("blog_posts").select("id", { count: "exact", head: true }),
    supabase
      .from("projects")
      .select("title, slug, view_count")
      .order("view_count", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  return {
    totalPageViews: views.count ?? 0,
    unreadMessages: unread.count ?? 0,
    totalProjects: projects.count ?? 0,
    totalBlogPosts: posts.count ?? 0,
    mostViewedProject: mostViewed.data
      ? { title: mostViewed.data.title, slug: mostViewed.data.slug, viewCount: mostViewed.data.view_count ?? 0 }
      : null,
  };
}
