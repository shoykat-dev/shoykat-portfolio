import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageTitle, DeleteButton, Notice } from "@/components/admin/shared";
import { ButtonLink } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { getAdminSkills } from "@/lib/data";
import { deleteSkillAction } from "@/lib/actions";

export const metadata: Metadata = { title: "Admin Skills", robots: { index: false } };

export default async function AdminSkillsPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const params = await searchParams;
  const items = await getAdminSkills();
  return (
    <>
      <AdminPageTitle
        title="Skills"
        action={<ButtonLink href="/admin/skills/new">New skill</ButtonLink>}
      />
      <Notice success={params.success} error={params.error} />
      {items.length === 0 ? (
        <Card className="p-8 text-center text-sm text-[var(--muted-foreground)]">
          No skills yet. Create the first one to see it here.
        </Card>
      ) : (
        <ul className="grid gap-3">
          {items.map((item) => (
            <li key={item.id}>
              <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="truncate font-bold">{item.name}</p>
                  <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">{item.category} · {item.proficiency}% proficiency</p>
                </div>
                <div className="flex items-center gap-2">
                  {"status" in item && <Badge>{(item as { status: string }).status}</Badge>}
                  <Link
                    href={`/admin/skills/${item.id}/edit`}
                    className="inline-flex h-8 items-center rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium hover:bg-[var(--muted)]"
                  >
                    Edit
                  </Link>
                  <DeleteButton action={deleteSkillAction} id={item.id} label={item.name} />
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
