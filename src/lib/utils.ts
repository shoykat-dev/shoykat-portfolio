import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }

export function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
}

/** Slug field typing: keep a trailing hyphen so users can type the next word. */
export function slugifyInput(value: string) {
  const cleaned = value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+/, "");
  return cleaned;
}

export function readingTime(markdown: string) {
  const words = markdown.replace(/[#>*`\-]/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function formatDate(value: string | null) {
  if (!value) return "";
  return new Intl.DateTimeFormat("en", { year: "numeric", month: "short", day: "numeric" }).format(new Date(value));
}

export function formatMonth(value: string | null, isCurrent = false) {
  if (isCurrent) return "Present";
  if (!value) return "";
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return new Intl.DateTimeFormat("en", { year: "numeric", month: "short" }).format(date);
}

/**
 * Images may only come from this site (relative path), the project's
 * Supabase public storage bucket, or GitHub avatars. This prevents an
 * arbitrary external URL stored in the DB from breaking next/image or
 * turning the portfolio into a hotlink/tracking surface.
 */
export function isAllowedImageUrl(value: string | null | undefined): value is string {
  if (!value || value.length > 2048 || /[\u0000-\u0020\\]/.test(value)) return false;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password) return false;
    if (url.hostname === "avatars.githubusercontent.com") return true;
    return (
      url.hostname.endsWith(".supabase.co") &&
      url.pathname.startsWith("/storage/v1/object/public/portfolio-images/")
    );
  } catch {
    return false;
  }
}

export function isSvgImageUrl(value: string | null | undefined): boolean {
  if (!value) return false;
  try {
    const pathname = value.startsWith("/") ? value.split(/[?#]/)[0] : new URL(value).pathname;
    return pathname.toLowerCase().endsWith(".svg");
  } catch {
    return false;
  }
}
