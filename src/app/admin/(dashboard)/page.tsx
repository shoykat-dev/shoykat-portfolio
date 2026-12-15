import type { Metadata } from "next";
import { Eye, FileText, FolderKanban, Heart, MailWarning, MessageCircle, Trophy } from "lucide-react";
import Link from "next/link";
import { AdminPageTitle } from "@/components/admin/shared";
import { Card } from "@/components/ui/card";
import { getAnalytics } from "@/lib/data";

export const metadata: Metadata = { title: "Admin dashboard", robots: { index: false } };

export default async function AdminDashboardPage() {
  const analytics = await getAnalytics();
  const stats = [
    { label: "Total page views", value: analytics.totalPageViews, icon: Eye },
    { label: "Unread messages", value: analytics.unreadMessages, icon: MailWarning, href: "/admin/messages" },
    { label: "Projects", value: analytics.totalProjects, icon: FolderKanban, href: "/admin/projects" },
    { label: "Blog posts", value: analytics.totalBlogPosts, icon: FileText, href: "/admin/blog" },
    { label: "Blog likes", value: analytics.totalBlogLikes, icon: Heart, href: "/admin/blog" },
    { label: "Approved comments", value: analytics.totalBlogComments, icon: MessageCircle, href: "/admin/comments" },
  ];

  return (
    <>
      <AdminPageTitle title="Dashboard" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => {
          const content = (
            <Card className="h-full p-5">
              <stat.icon className="h-6 w-6 text-[var(--accent)]" aria-hidden />
              <p className="mt-3 text-3xl font-extrabold">{stat.value}</p>
              <p className="mt-1 text-sm text-[var(--muted-foreground)]">{stat.label}</p>
            </Card>
          );
          return stat.href ? (
            <Link key={stat.label} href={stat.href} className="block">{content}</Link>
          ) : (
            <div key={stat.label}>{content}</div>
          );
        })}
      </div>

      {analytics.engagementSetupRequired && <Card className="mt-6 p-6 text-sm leading-relaxed text-[var(--muted-foreground)]">Blog likes/comments analytics will activate after <code>20261215000004_redesign_engagement.sql</code> is applied to Supabase.</Card>}
      <Card className="mt-6 p-6">
        <h2 className="flex items-center gap-2 font-bold">
          <Trophy className="h-5 w-5 text-[var(--accent)]" aria-hidden /> Most-viewed project
        </h2>
        {analytics.mostViewedProject ? (
          <p className="mt-3 text-sm text-[var(--muted-foreground)]">
            <Link href={`/projects/${analytics.mostViewedProject.slug}`} className="font-semibold text-[var(--accent)] hover:underline">
              {analytics.mostViewedProject.title}
            </Link>{" "}
            — {analytics.mostViewedProject.viewCount} views
          </p>
        ) : (
          <p className="mt-3 text-sm text-[var(--muted-foreground)]">
            No project views recorded yet. Views appear here after visitors open project pages.
          </p>
        )}
      </Card>
    </>
  );
}
