"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { adminEmail, isSupabaseConfigured } from "./supabase/config";
import { createSupabaseServerClient } from "./supabase/server";
import { slugify } from "./utils";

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
  } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, error: "You must sign in as admin first." };
  if (adminEmail && user.email?.toLowerCase() !== adminEmail) {
    return { supabase, user: null, error: "This account is not the site admin." };
  }
  return { supabase, user, error: null as string | null };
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
  if (adminEmail && data.user.email?.toLowerCase() !== adminEmail) {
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

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name."),
  email: z.string().trim().email("Please enter a valid email address."),
  subject: z.string().trim().max(160).optional().default(""),
  message: z.string().trim().min(10, "Please write a little more (10+ characters)."),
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

function storagePathFromUrl(url: string | null): string | null {
  if (!url) return null;
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const index = url.indexOf(marker);
  return index === -1 ? null : decodeURIComponent(url.slice(index + marker.length));
}

async function uploadProjectImage(
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>,
  file: File,
): Promise<{ url: string | null; error: string | null }> {
  const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"];
  if (!allowed.includes(file.type)) return { url: null, error: "Image must be JPG, PNG, WebP, GIF or SVG." };
  if (file.size > 5 * 1024 * 1024) return { url: null, error: "Image must be 5 MB or smaller." };
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `projects/${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, ""))}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) return { url: null, error: `Image upload failed: ${error.message}` };
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return { url: data.publicUrl, error: null };
}

async function deleteStoredImage(
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>,
  url: string | null,
) {
  const path = storagePathFromUrl(url);
  if (path) await supabase.storage.from(BUCKET).remove([path]);
}

/* ----------------------------- Projects ------------------------------ */

async function syncProjectTags(
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>,
  projectId: string,
  tagNames: string[],
) {
  await supabase.from("project_tags").delete().eq("project_id", projectId);
  for (const name of tagNames) {
    const slug = slugify(name);
    if (!slug) continue;
    const { data: tag } = await supabase
      .from("tags")
      .upsert({ name, slug }, { onConflict: "slug" })
      .select("id")
      .single();
    if (tag) await supabase.from("project_tags").insert({ project_id: projectId, tag_id: tag.id });
  }
}

export async function saveProjectAction(formData: FormData) {
  const { supabase, error } = await requireAdmin();
  if (!supabase || error) redirect(`/admin/projects?error=${encodeURIComponent(error ?? SETUP_MESSAGE)}`);

  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const slug = slugify(String(formData.get("slug") ?? "") || title);
  if (!title || !slug) redirect("/admin/projects?error=Title%20is%20required");

  let coverImageUrl = String(formData.get("coverImageUrl") ?? "").trim() || null;
  const imageFile = formData.get("image");
  let previousImageUrl: string | null = null;
  if (id) {
    const { data: existing } = await supabase.from("projects").select("cover_image_url").eq("id", id).maybeSingle();
    previousImageUrl = existing?.cover_image_url ?? null;
  }
  if (imageFile instanceof File && imageFile.size > 0) {
    const uploaded = await uploadProjectImage(supabase, imageFile);
    if (uploaded.error) redirect(`/admin/projects?error=${encodeURIComponent(uploaded.error)}`);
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

  const query = id
    ? supabase.from("projects").update(payload).eq("id", id).select("id").single()
    : supabase.from("projects").insert(payload).select("id").single();
  const { data, error: saveError } = await query;
  if (saveError || !data) {
    redirect(`/admin/projects?error=${encodeURIComponent(saveError?.message ?? "Save failed")}`);
  }

  const tagNames = String(formData.get("tags") ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  await syncProjectTags(supabase, data.id, tagNames);

  // Remove the replaced image only after the new one is safely saved.
  if (previousImageUrl && previousImageUrl !== coverImageUrl) {
    await deleteStoredImage(supabase, previousImageUrl);
  }

  revalidatePublic();
  redirect("/admin/projects?success=Project%20saved");
}

export async function deleteProjectAction(formData: FormData) {
  const { supabase, error } = await requireAdmin();
  if (!supabase || error) redirect(`/admin/projects?error=${encodeURIComponent(error ?? SETUP_MESSAGE)}`);
  const id = String(formData.get("id") ?? "");
  const { data: existing } = await supabase.from("projects").select("cover_image_url").eq("id", id).maybeSingle();
  const { error: deleteError } = await supabase.from("projects").delete().eq("id", id);
  if (deleteError) redirect(`/admin/projects?error=${encodeURIComponent(deleteError.message)}`);
  await deleteStoredImage(supabase, existing?.cover_image_url ?? null);
  revalidatePublic();
  redirect("/admin/projects?success=Project%20deleted");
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
  const payload = {
    slug,
    title,
    excerpt: String(formData.get("excerpt") ?? ""),
    content_md: String(formData.get("contentMd") ?? ""),
    cover_image_url: String(formData.get("coverImageUrl") ?? "").trim() || null,
    category: String(formData.get("category") ?? "General").trim() || "General",
    tags: String(formData.get("tags") ?? "").split(",").map((t) => t.trim()).filter(Boolean),
    status,
    published_at: status === "published" ? new Date().toISOString() : null,
  };
  const { error: saveError } = id
    ? await supabase.from("blog_posts").update(payload).eq("id", id)
    : await supabase.from("blog_posts").insert(payload);
  if (saveError) redirect(`/admin/blog?error=${encodeURIComponent(saveError.message)}`);
  revalidatePublic();
  redirect("/admin/blog?success=Post%20saved");
}

export async function deleteBlogPostAction(formData: FormData) {
  const { supabase, error } = await requireAdmin();
  if (!supabase || error) redirect(`/admin/blog?error=${encodeURIComponent(error ?? SETUP_MESSAGE)}`);
  const { error: deleteError } = await supabase.from("blog_posts").delete().eq("id", String(formData.get("id") ?? ""));
  if (deleteError) redirect(`/admin/blog?error=${encodeURIComponent(deleteError.message)}`);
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
  const { error: saveError } = id
    ? await supabase.from("skills").update(payload).eq("id", id)
    : await supabase.from("skills").insert(payload);
  if (saveError) redirect(`/admin/skills?error=${encodeURIComponent(saveError.message)}`);
  revalidatePublic();
  redirect("/admin/skills?success=Skill%20saved");
}

export async function deleteSkillAction(formData: FormData) {
  const { supabase, error } = await requireAdmin();
  if (!supabase || error) redirect(`/admin/skills?error=${encodeURIComponent(error ?? SETUP_MESSAGE)}`);
  const { error: deleteError } = await supabase.from("skills").delete().eq("id", String(formData.get("id") ?? ""));
  if (deleteError) redirect(`/admin/skills?error=${encodeURIComponent(deleteError.message)}`);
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
  const { error: saveError } = id
    ? await supabase.from("timeline_items").update(payload).eq("id", id)
    : await supabase.from("timeline_items").insert(payload);
  if (saveError) redirect(`/admin/timeline?error=${encodeURIComponent(saveError.message)}`);
  revalidatePublic();
  redirect("/admin/timeline?success=Timeline%20item%20saved");
}

export async function deleteTimelineAction(formData: FormData) {
  const { supabase, error } = await requireAdmin();
  if (!supabase || error) redirect(`/admin/timeline?error=${encodeURIComponent(error ?? SETUP_MESSAGE)}`);
  const { error: deleteError } = await supabase.from("timeline_items").delete().eq("id", String(formData.get("id") ?? ""));
  if (deleteError) redirect(`/admin/timeline?error=${encodeURIComponent(deleteError.message)}`);
  revalidatePublic();
  redirect("/admin/timeline?success=Timeline%20item%20deleted");
}

/* ----------------------------- Messages ------------------------------ */

export async function markMessageReadAction(formData: FormData) {
  const { supabase, error } = await requireAdmin();
  if (!supabase || error) redirect(`/admin/messages?error=${encodeURIComponent(error ?? SETUP_MESSAGE)}`);
  await supabase.from("messages").update({ is_read: true }).eq("id", String(formData.get("id") ?? ""));
  revalidatePath("/admin", "layout");
  redirect("/admin/messages?success=Marked%20as%20read");
}

export async function deleteMessageAction(formData: FormData) {
  const { supabase, error } = await requireAdmin();
  if (!supabase || error) redirect(`/admin/messages?error=${encodeURIComponent(error ?? SETUP_MESSAGE)}`);
  const { error: deleteError } = await supabase.from("messages").delete().eq("id", String(formData.get("id") ?? ""));
  if (deleteError) redirect(`/admin/messages?error=${encodeURIComponent(deleteError.message)}`);
  revalidatePath("/admin", "layout");
  redirect("/admin/messages?success=Message%20deleted");
}
