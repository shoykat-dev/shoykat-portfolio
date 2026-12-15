import type { Metadata } from "next";
import Link from "next/link";
import { BlogCard } from "@/components/cards";
import { SectionHeading } from "@/components/sections";
import { getBlogCategories, getBlogEngagementMap, getBlogPosts, getProfile } from "@/lib/data";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Blog",
  alternates: { canonical: "/blog" },
  openGraph: { type: "website", url: "/blog", title: "Blog | Shoykat Hossain Sabbir" },
  description: "Technical articles on WordPress, Elementor workflow, speed optimisation and modern web development.",
};

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const [posts, categories, profile] = await Promise.all([getBlogPosts(category), getBlogCategories(), getProfile()]);
  const engagement = await getBlogEngagementMap(posts);

  return (
    <div className="section-shell py-14 sm:py-20">
      <SectionHeading id="blog-heading" level={1} eyebrow="Notes & lessons" title="Blog" description="Technical notes written in Markdown and managed from the admin dashboard." />

      <nav aria-label="Blog categories" className="mb-8 flex flex-wrap gap-2">
        <Link
          href="/blog"
          aria-current={!category ? "page" : undefined}
          className={cn(
            "rounded-full border px-4 py-2 text-sm font-medium",
            !category
              ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
              : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--muted)]",
          )}
        >
          All categories
        </Link>
        {categories.map((item) => (
          <Link
            key={item}
            href={`/blog?category=${encodeURIComponent(item)}`}
            aria-current={category === item ? "page" : undefined}
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-medium",
              category === item
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--muted)]",
            )}
          >
            {item}
          </Link>
        ))}
      </nav>

      {posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] p-10 text-center">
          <p className="font-semibold">No articles in this category yet.</p>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">Published posts will appear here automatically.</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <BlogCard key={post.id} post={post} engagement={engagement.get(post.id)} authorName={profile.name} />
          ))}
        </div>
      )}
    </div>
  );
}
