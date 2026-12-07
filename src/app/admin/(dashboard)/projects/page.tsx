import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageTitle, DeleteButton, Notice } from "@/components/admin/shared";
import { ButtonLink } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { getAdminProjects } from "@/lib/data";
import { deleteProjectAction } from "@/lib/actions";

export const metadata: Metadata = { title: "Admin Projects", robots: { index: false } };

export default async function AdminProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const params = await searchParams;
  const items = await getAdminProjects();
  return (
    <>
      <AdminPageTitle
        title="Projects"
        action={<ButtonLink href="/admin/projects/new">New project</ButtonLink>}
      />
      <Notice success={params.success} error={params.error} />
      {items.length === 0 ? (
        <Card className="p-8 text-center text-sm text-[var(--muted-foreground)]">
          No projects yet. Create the first one to see it here.
        </Card>
      ) : (
        <ul className="grid gap-3">
          {items.map((item) => (
            <li key={item.id}>
              <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="truncate font-bold">{item.title}</p>
                  <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">{item.status} · {item.viewCount} views · {item.tags.map((t) => t.name).join(', ')}</p>
                </div>
                <div className="flex items-center gap-2">
                  {"status" in item && <Badge>{(item as { status: string }).status}</Badge>}
                  <Link
                    href={`/admin/projects/${item.id}/edit`}
                    className="inline-flex h-8 items-center rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium hover:bg-[var(--muted)]"
                  >
                    Edit
                  </Link>
                  <DeleteButton action={deleteProjectAction} id={item.id} label={item.title} />
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
