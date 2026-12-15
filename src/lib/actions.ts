"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { isAdminEmail, isSupabaseConfigured } from "./supabase/config";
import { createSupabaseServerClient } from "./supabase/server";
import { isAllowedImageUrl, slugify } from "./utils";

export interface ActionState { ok: boolean; message: string; }

const SETUP_MESSAGE =
  "Database setup is not complete yet. Add the Supabase environment variables (see README) before this can save.";

/**
 * Server-side admin gate used by every mutation. Middleware protects the
 * routes, but each action re-verifies the session and admin email itself.
 */
async function requireAdmin() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { supabase: null, user: null, error: SETUP_MESSAGE };
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError) {
    console.error("[actions] requireAdmin auth check failed:", authError);
    return { supabase, user: null, error: "Admin session could not be verified. Sign in again." };
  }
  if (!user) return { supabase, user: null, error: "You must sign in as admin first." };
  // Fail closed: a missing ADMIN_EMAIL means nobody is authorized.
  if (!isAdminEmail(user.email)) {
    return { supabase, user: null, error: "This account is not the site admin." };
  }
  return { supabase, user, error: null as string | null };
}

type SupabaseClient = NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>;

/** Verify an update/delete/insert affected exactly one row. */
function exactlyOneRow(
  data: Array<{ id: string }> | null,
  error: { message: string } | null,
  label: string,
): string | null {
  if (error) return error.message;
  if (!data || data.length !== 1) return `${label} was not found or could not be changed.`;
  return null;
}

function revalidatePublic() {
  revalidatePath("/", "layout");
  revalidatePath("/projects");
  revalidatePath("/blog");
  revalidatePath("/admin", "layout");
}

/* ------------------------------- Auth ------------------------------- */

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/admin");
  if (!isSupabaseConfigured) redirect("/admin/login?setup=1");
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login?setup=1");
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) redirect("/admin/login?error=Invalid%20email%20or%20password");
  if (!isAdminEmail(data.user.email)) {
    await supabase.auth.signOut();
    redirect("/admin/login?error=This%20account%20is%20not%20the%20site%20admin");
  }
  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function logoutAction() {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/admin/login");
}

/* ----------------------------- Contact ------------------------------ */

// Lengths mirror the messages table constraints in the schema migration.
const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(120, "Name is too long."),
  email: z.string().trim().email("Please enter a valid email address.").max(254, "Email is too long."),
  subject: z.string().trim().max(160, "Subject is too long.").optional().default(""),
  message: z
    .string()
    .trim()
    .min(10, "Please write a little more (10+ characters).")
    .max(5000, "Message is too long (5000 characters maximum)."),
});

export async function submitContactAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject") ?? "",
    message: formData.get("message"),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Please check the form." };
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: SETUP_MESSAGE };
  const { error } = await supabase.from("messages").insert({
    name: parsed.data.name,
    email: parsed.data.email,
    subject: parsed.data.subject,
    message: parsed.data.message,
  });
  if (error) return { ok: false, message: "Message could not be saved. Please try again or email me directly." };
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Thanks — your message has been saved and I will reply by email." };
}

/* --------------------------- Image storage --------------------------- */

const BUCKET = "portfolio-images";

/**
 * Parse a public storage URL back to its object path, rejecting anything
 * that is not exactly this project's public bucket URL (no traversal, no
 * encoded separators, no other bucket/host).
 */
function storagePathFromUrl(url: string | null): string | null {
  if (!url) return null;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" || !parsed.hostname.endsWith(".supabase.co")) return null;
  const prefix = `/storage/v1/object/public/${BUCKET}/`;
  if (!parsed.pathname.startsWith(prefix)) return null;
  const rawPath = parsed.pathname.slice(prefix.length);
  if (!rawPath) return null;
  let path: string;
  try {
    path = rawPath.split("/").map((segment) => decodeURIComponent(segment)).join("/");
  } catch {
    return null;
  }
  if (
    path.startsWith("/") ||
    path.includes("\\") ||
    path.split("/").some((segment) => !segment || segment === "." || segment === "..")
  ) {
    return null;
  }
  return path;
}

// SVG uploads are disallowed: an uploaded SVG can carry script. Seeded
// first-party SVGs under /public still render (see isSvgImageUrl usage).
const UPLOAD_TYPES: Record<string, string[]> = {
  "image/jpeg": ["jpg", "jpeg"],
  "image/png": ["png"],
  "image/webp": ["webp"],
  "image/gif": ["gif"],
};

async function uploadProjectImage(
  supabase: SupabaseClient,
  file: File,
): Promise<{ url: string | null; error: string | null }> {
  const extensions = UPLOAD_TYPES[file.type];
  if (!extensions) return { url: null, error: "Image must be JPG, PNG, WebP or GIF (SVG upload is not allowed)." };
  if (file.size > 5 * 1024 * 1024) return { url: null, error: "Image must be 5 MB or smaller." };
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!extensions.includes(ext)) {
    return { url: null, error: "Image file extension does not match its type." };
  }
  const base = slugify(file.name.replace(/\.[^.]+$/, "")) || "image";
  const path = `projects/${Date.now()}-${crypto.randomUUID()}-${base}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) return { url: null, error: `Image upload failed: ${error.message}` };
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return { url: data.publicUrl, error: null };
}

/**
 * Delete a stored image only when no project/blog row still references it.
 * Returns a warning string when cleanup could not be completed (the caller
 * surfaces/logs it instead of silently leaking or deleting shared files).
 */
async function deleteStoredImage(supabase: SupabaseClient, url: string | null): Promise<string | null> {
  const path = storagePathFromUrl(url);
  if (!path || !url) return null;
  const [projects, posts] = await Promise.all([
    supabase.from("projects").select("id", { count: "exact", head: true }).eq("cover_image_url", url),
    supabase.from("blog_posts").select("id", { count: "exact", head: true }).eq("cover_image_url", url),
  ]);
  if (projects.error || posts.error) {
    console.error("[actions] image reference check failed:", projects.error ?? posts.error);
    return "Old image was kept because its references could not be checked.";
  }
  if ((projects.count ?? 0) + (posts.count ?? 0) > 0) return null; // still shared
  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  if (error) {
    console.error("[actions] storage remove failed:", error);
    return `Old image could not be removed from storage: ${error.message}`;
  }
  return null;
}

function validateCoverImageUrl(value: string): string | null {
  if (!value) return null;
  return isAllowedImageUrl(value)
    ? null
    : "Cover image URL must be a site-relative path (e.g. /projects/cover.svg) or an image in this site's Supabase storage bucket.";
}

/* ----------------------------- Projects ------------------------------ */

/**
 * Replace a project's tags, checking every step. New tags are upserted
 * before old links are removed; if linking fails, the previous links are
 * restored on a best-effort basis and the error is returned to the caller
 * instead of failing silently. (A single RPC would make this atomic; the
 * restore path keeps behaviour correct with the current live schema.)
 */
async function syncProjectTags(
  supabase: SupabaseClient,
  projectId: string,
  tagNames: string[],
): Promise<string | null> {
  const deduped = new Map<string, string>();
  for (const name of tagNames) {
    const slug = slugify(name);
    if (slug && !deduped.has(slug)) deduped.set(slug, name.trim());
  }

  const { data: oldLinks, error: oldError } = await supabase
    .from("project_tags")
    .select("tag_id")
    .eq("project_id", projectId);
  if (oldError) return `Tags could not be loaded: ${oldError.message}`;

  const tagIds: string[] = [];
  for (const [slug, name] of deduped) {
    const { data: tag, error } = await supabase
      .from("tags")
      .upsert({ name, slug }, { onConflict: "slug" })
      .select("id")
      .single();
    if (error || !tag) return `Tag "${name}" could not be saved: ${error?.message ?? "unknown error"}`;
    tagIds.push(tag.id);
  }

  const { error: deleteError } = await supabase
    .from("project_tags")
    .delete()
    .eq("project_id", projectId);
  if (deleteError) return `Old tags could not be cleared: ${deleteError.message}`;

  if (tagIds.length > 0) {
    const { error: insertError } = await supabase
      .from("project_tags")
      .insert(tagIds.map((tagId) => ({ project_id: projectId, tag_id: tagId })));
    if (insertError) {
      // Best-effort restore of the previous links.
      if (oldLinks && oldLinks.length > 0) {
        const { error: restoreError } = await supabase
          .from("project_tags")
          .insert(oldLinks.map((link) => ({ project_id: projectId, tag_id: link.tag_id })));
        if (restoreError) console.error("[actions] tag restore failed:", restoreError);
      }
      return `Tags could not be linked: ${insertError.message}`;
    }
  }
  return null;
}

export async function saveProjectAction(formData: FormData) {
  const { supabase, error } = await requireAdmin();
  if (!supabase || error) redirect(`/admin/projects?error=${encodeURIComponent(error ?? SETUP_MESSAGE)}`);

  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const slug = slugify(String(formData.get("slug") ?? "") || title);
  if (!title || !slug) redirect("/admin/projects?error=Title%20is%20required");

  let coverImageUrl = String(formData.get("coverImageUrl") ?? "").trim() || null;
  const coverError = validateCoverImageUrl(coverImageUrl ?? "");
  if (coverError) redirect(`/admin/projects?error=${encodeURIComponent(coverError)}`);

  const imageFile = formData.get("image");
  let previousImageUrl: string | null = null;
  if (id) {
    const { data: existing, error: existingError } = await supabase
      .from("projects")
      .select("cover_image_url")
      .eq("id", id)
      .maybeSingle();
    if (existingError) redirect(`/admin/projects?error=${encodeURIComponent(existingError.message)}`);
    if (!existing) redirect("/admin/projects?error=Project%20was%20not%20found");
    previousImageUrl = existing.cover_image_url ?? null;
  }

  let uploadedImageUrl: string | null = null;
  if (imageFile instanceof File && imageFile.size > 0) {
    const uploaded = await uploadProjectImage(supabase, imageFile);
    if (uploaded.error || !uploaded.url) {
      redirect(`/admin/projects?error=${encodeURIComponent(uploaded.error ?? "Image upload failed")}`);
    }
    uploadedImageUrl = uploaded.url;
    coverImageUrl = uploaded.url;
  }

  const payload = {
    slug,
    title,
    summary: String(formData.get("summary") ?? ""),
    description: String(formData.get("description") ?? ""),
    architecture_notes: String(formData.get("architectureNotes") ?? ""),
    challenges: String(formData.get("challenges") ?? ""),
    cover_image_url: coverImageUrl,
    live_url: String(formData.get("liveUrl") ?? "").trim() || null,
    github_url: String(formData.get("githubUrl") ?? "").trim() || null,
    featured: formData.get("featured") === "on",
    status: formData.get("status") === "published" ? "published" : "draft",
    sort_order: Number(formData.get("sortOrder") ?? 0) || 0,
  };

  const { data, error: saveError } = id
    ? await supabase.from("projects").update(payload).eq("id", id).select("id")
    : await supabase.from("projects").insert(payload).select("id");
  const rowError = exactlyOneRow(data, saveError, "Project");
  if (rowError || !data?.[0]) {
    // Do not leak the just-uploaded file when the save itself failed.
    if (uploadedImageUrl) {
      const cleanupWarning = await deleteStoredImage(supabase, uploadedImageUrl);
      if (cleanupWarning) console.error("[actions] uploaded image cleanup:", cleanupWarning);
    }
    redirect(`/admin/projects?error=${encodeURIComponent(rowError ?? "Save failed")}`);
  }

  const tagNames = String(formData.get("tags") ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const tagError = await syncProjectTags(supabase, data[0].id, tagNames);
  if (tagError) {
    revalidatePublic();
    redirect(
      `/admin/projects?error=${encodeURIComponent(`Project saved, but tags failed: ${tagError}`)}`,
    );
  }

  // Remove the replaced image only after the new one is safely saved and
  // no other row references it.
  let warning: string | null = null;
  if (previousImageUrl && previousImageUrl !== coverImageUrl) {
    warning = await deleteStoredImage(supabase, previousImageUrl);
  }

  revalidatePublic();
  redirect(
    `/admin/projects?success=${encodeURIComponent(warning ? `Project saved. ${warning}` : "Project saved")}`,
  );
}

export async function deleteProjectAction(formData: FormData) {
  const { supabase, error } = await requireAdmin();
  if (!supabase || error) redirect(`/admin/projects?error=${encodeURIComponent(error ?? SETUP_MESSAGE)}`);
  const id = String(formData.get("id") ?? "");
  const { data: existing, error: existingError } = await supabase
    .from("projects")
    .select("cover_image_url")
    .eq("id", id)
    .maybeSingle();
  if (existingError) redirect(`/admin/projects?error=${encodeURIComponent(existingError.message)}`);
  if (!existing) redirect("/admin/projects?error=Project%20was%20not%20found");
  const { data, error: deleteError } = await supabase
    .from("projects")
    .delete()
    .eq("id", id)
    .select("id");
  const rowError = exactlyOneRow(data, deleteError, "Project");
  if (rowError) redirect(`/admin/projects?error=${encodeURIComponent(rowError)}`);
  const warning = await deleteStoredImage(supabase, existing.cover_image_url ?? null);
  revalidatePublic();
  redirect(
    `/admin/projects?success=${encodeURIComponent(warning ? `Project deleted. ${warning}` : "Project deleted")}`,
  );
}

/* ------------------------------ Blog -------------------------------- */

export async function saveBlogPostAction(formData: FormData) {
  const { supabase, error } = await requireAdmin();
  if (!supabase || error) redirect(`/admin/blog?error=${encodeURIComponent(error ?? SETUP_MESSAGE)}`);
  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const slug = slugify(String(formData.get("slug") ?? "") || title);
  if (!title || !slug) redirect("/admin/blog?error=Title%20is%20required");
  const status = formData.get("status") === "published" ? "published" : "draft";
  const coverImageUrl = String(formData.get("coverImageUrl") ?? "").trim() || null;
  const coverError = validateCoverImageUrl(coverImageUrl ?? "");
  if (coverError) redirect(`/admin/blog?error=${encodeURIComponent(coverError)}`);
  // Preserve the original published_at across edits; only stamp it when a
  // post is published for the first time.
  let publishedAt: string | null = null;
  if (id) {
    const { data: existing, error: existingError } = await supabase
      .from("blog_posts")
      .select("published_at")
      .eq("id", id)
      .maybeSingle();
    if (existingError) redirect(`/admin/blog?error=${encodeURIComponent(existingError.message)}`);
    if (!existing) redirect("/admin/blog?error=Post%20was%20not%20found");
    publishedAt = existing.published_at ?? null;
  }
  if (status === "published" && !publishedAt) publishedAt = new Date().toISOString();
  const payload = {
    slug,
    title,
    excerpt: String(formData.get("excerpt") ?? ""),
    content_md: String(formData.get("contentMd") ?? ""),
    cover_image_url: coverImageUrl,
    category: String(formData.get("category") ?? "General").trim() || "General",
    tags: String(formData.get("tags") ?? "").split(",").map((t) => t.trim()).filter(Boolean),
    status,
    published_at: publishedAt,
  };
  const { data, error: saveError } = id
    ? await supabase.from("blog_posts").update(payload).eq("id", id).select("id")
    : await supabase.from("blog_posts").insert(payload).select("id");
  const rowError = exactlyOneRow(data, saveError, "Post");
  if (rowError) redirect(`/admin/blog?error=${encodeURIComponent(rowError)}`);
  revalidatePublic();
  redirect("/admin/blog?success=Post%20saved");
}

export async function deleteBlogPostAction(formData: FormData) {
  const { supabase, error } = await requireAdmin();
  if (!supabase || error) redirect(`/admin/blog?error=${encodeURIComponent(error ?? SETUP_MESSAGE)}`);
  const { data, error: deleteError } = await supabase
    .from("blog_posts")
    .delete()
    .eq("id", String(formData.get("id") ?? ""))
    .select("id");
  const rowError = exactlyOneRow(data, deleteError, "Post");
  if (rowError) redirect(`/admin/blog?error=${encodeURIComponent(rowError)}`);
  revalidatePublic();
  redirect("/admin/blog?success=Post%20deleted");
}

/* ------------------------------ Skills ------------------------------- */

export async function saveSkillAction(formData: FormData) {
  const { supabase, error } = await requireAdmin();
  if (!supabase || error) redirect(`/admin/skills?error=${encodeURIComponent(error ?? SETUP_MESSAGE)}`);
  const id = String(formData.get("id") ?? "");
  const proficiency = Math.min(100, Math.max(0, Number(formData.get("proficiency") ?? 0) || 0));
  const payload = {
    name: String(formData.get("name") ?? "").trim(),
    category: String(formData.get("category") ?? "General").trim() || "General",
    proficiency,
    sort_order: Number(formData.get("sortOrder") ?? 0) || 0,
  };
  if (!payload.name) redirect("/admin/skills?error=Skill%20name%20is%20required");
  const { data, error: saveError } = id
    ? await supabase.from("skills").update(payload).eq("id", id).select("id")
    : await supabase.from("skills").insert(payload).select("id");
  const rowError = exactlyOneRow(data, saveError, "Skill");
  if (rowError) redirect(`/admin/skills?error=${encodeURIComponent(rowError)}`);
  revalidatePublic();
  redirect("/admin/skills?success=Skill%20saved");
}

export async function deleteSkillAction(formData: FormData) {
  const { supabase, error } = await requireAdmin();
  if (!supabase || error) redirect(`/admin/skills?error=${encodeURIComponent(error ?? SETUP_MESSAGE)}`);
  const { data, error: deleteError } = await supabase
    .from("skills")
    .delete()
    .eq("id", String(formData.get("id") ?? ""))
    .select("id");
  const rowError = exactlyOneRow(data, deleteError, "Skill");
  if (rowError) redirect(`/admin/skills?error=${encodeURIComponent(rowError)}`);
  revalidatePublic();
  redirect("/admin/skills?success=Skill%20deleted");
}

/* ----------------------------- Timeline ------------------------------ */

export async function saveTimelineAction(formData: FormData) {
  const { supabase, error } = await requireAdmin();
  if (!supabase || error) redirect(`/admin/timeline?error=${encodeURIComponent(error ?? SETUP_MESSAGE)}`);
  const id = String(formData.get("id") ?? "");
  const isCurrent = formData.get("isCurrent") === "on";
  const payload = {
    type: formData.get("type") === "education" ? "education" : "experience",
    title: String(formData.get("title") ?? "").trim(),
    organization: String(formData.get("organization") ?? "").trim(),
    location: String(formData.get("location") ?? "").trim() || null,
    start_date: String(formData.get("startDate") ?? ""),
    end_date: isCurrent ? null : String(formData.get("endDate") ?? "") || null,
    is_current: isCurrent,
    summary: String(formData.get("summary") ?? ""),
    details: String(formData.get("details") ?? ""),
    sort_order: Number(formData.get("sortOrder") ?? 0) || 0,
  };
  if (!payload.title || !payload.organization || !payload.start_date) {
    redirect("/admin/timeline?error=Title%2C%20organization%20and%20start%20date%20are%20required");
  }
  const { data, error: saveError } = id
    ? await supabase.from("timeline_items").update(payload).eq("id", id).select("id")
    : await supabase.from("timeline_items").insert(payload).select("id");
  const rowError = exactlyOneRow(data, saveError, "Timeline item");
  if (rowError) redirect(`/admin/timeline?error=${encodeURIComponent(rowError)}`);
  revalidatePublic();
  redirect("/admin/timeline?success=Timeline%20item%20saved");
}

export async function deleteTimelineAction(formData: FormData) {
  const { supabase, error } = await requireAdmin();
  if (!supabase || error) redirect(`/admin/timeline?error=${encodeURIComponent(error ?? SETUP_MESSAGE)}`);
  const { data, error: deleteError } = await supabase
    .from("timeline_items")
    .delete()
    .eq("id", String(formData.get("id") ?? ""))
    .select("id");
  const rowError = exactlyOneRow(data, deleteError, "Timeline item");
  if (rowError) redirect(`/admin/timeline?error=${encodeURIComponent(rowError)}`);
  revalidatePublic();
  redirect("/admin/timeline?success=Timeline%20item%20deleted");
}

/* ----------------------------- Messages ------------------------------ */

export async function markMessageReadAction(formData: FormData) {
  const { supabase, error } = await requireAdmin();
  if (!supabase || error) redirect(`/admin/messages?error=${encodeURIComponent(error ?? SETUP_MESSAGE)}`);
  const { data, error: updateError } = await supabase
    .from("messages")
    .update({ is_read: true })
    .eq("id", String(formData.get("id") ?? ""))
    .select("id");
  const rowError = exactlyOneRow(data, updateError, "Message");
  if (rowError) redirect(`/admin/messages?error=${encodeURIComponent(rowError)}`);
  revalidatePath("/admin", "layout");
  redirect("/admin/messages?success=Marked%20as%20read");
}

export async function deleteMessageAction(formData: FormData) {
  const { supabase, error } = await requireAdmin();
  if (!supabase || error) redirect(`/admin/messages?error=${encodeURIComponent(error ?? SETUP_MESSAGE)}`);
  const { data, error: deleteError } = await supabase
    .from("messages")
    .delete()
    .eq("id", String(formData.get("id") ?? ""))
    .select("id");
  const rowError = exactlyOneRow(data, deleteError, "Message");
  if (rowError) redirect(`/admin/messages?error=${encodeURIComponent(rowError)}`);
  revalidatePath("/admin", "layout");
  redirect("/admin/messages?success=Message%20deleted");
}

/* ------------------------- Blog comment moderation ------------------------ */

export async function setBlogCommentStatusAction(formData: FormData) {
  const { supabase, error } = await requireAdmin();
  if (!supabase || error) redirect(`/admin/comments?error=${encodeURIComponent(error ?? SETUP_MESSAGE)}`);
  const status = formData.get("status") === "hidden" ? "hidden" : "approved";
  const { data, error: updateError } = await supabase
    .from("blog_comments")
    .update({ status })
    .eq("id", String(formData.get("id") ?? ""))
    .select("id");
  const rowError = exactlyOneRow(data, updateError, "Comment");
  if (rowError) redirect(`/admin/comments?error=${encodeURIComponent(rowError)}`);
  revalidatePublic();
  redirect(`/admin/comments?success=${encodeURIComponent(status === "hidden" ? "Comment hidden" : "Comment approved")}`);
}

export async function deleteBlogCommentAction(formData: FormData) {
  const { supabase, error } = await requireAdmin();
  if (!supabase || error) redirect(`/admin/comments?error=${encodeURIComponent(error ?? SETUP_MESSAGE)}`);
  const { data, error: deleteError } = await supabase
    .from("blog_comments")
    .delete()
    .eq("id", String(formData.get("id") ?? ""))
    .select("id");
  const rowError = exactlyOneRow(data, deleteError, "Comment");
  if (rowError) redirect(`/admin/comments?error=${encodeURIComponent(rowError)}`);
  revalidatePublic();
  redirect("/admin/comments?success=Comment%20deleted");
}
