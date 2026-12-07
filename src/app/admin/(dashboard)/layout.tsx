import { BarChart3, BriefcaseBusiness, FileText, History, LayoutDashboard, LogOut, Mail, Sparkles } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { logoutAction } from "@/lib/actions";
import { adminEmail, isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ADMIN_LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/projects", label: "Projects", icon: BriefcaseBusiness },
  { href: "/admin/blog", label: "Blog", icon: FileText },
  { href: "/admin/skills", label: "Skills", icon: Sparkles },
  { href: "/admin/timeline", label: "Timeline", icon: History },
  { href: "/admin/messages", label: "Messages", icon: Mail },
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  if (!isSupabaseConfigured) redirect("/admin/login?setup=1");
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  if (!user || (adminEmail && user.email?.toLowerCase() !== adminEmail)) {
    redirect("/admin/login");
  }

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[220px_1fr]">
      <aside>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="flex items-center gap-2 font-bold">
            <BarChart3 className="h-5 w-5" aria-hidden /> Admin
          </p>
          <p className="mt-1 break-all text-xs text-[var(--muted-foreground)]">{user.email}</p>
          <nav aria-label="Admin" className="mt-4 flex flex-row flex-wrap gap-1 lg:flex-col">
            {ADMIN_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-[var(--muted)]"
              >
                <link.icon className="h-4 w-4" aria-hidden /> {link.label}
              </Link>
            ))}
          </nav>
          <form action={logoutAction} className="mt-4 border-t border-[var(--border)] pt-4">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"
            >
              <LogOut className="h-4 w-4" aria-hidden /> Sign out
            </button>
          </form>
        </div>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
