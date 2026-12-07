export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
// Fail closed: when ADMIN_EMAIL is missing/blank, nobody is the admin.
export const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() || undefined;
export function isAdminEmail(email: string | null | undefined): boolean {
  return Boolean(adminEmail && email && email.trim().toLowerCase() === adminEmail);
}
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export const githubUsername = process.env.GITHUB_USERNAME ?? "shoykat-dev";
