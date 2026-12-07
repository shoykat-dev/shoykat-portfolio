import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPageTitle } from "@/components/admin/shared";
import { SkillForm } from "@/components/admin/forms";
import { Card } from "@/components/ui/card";
import { getAdminSkillById } from "@/lib/data";

export const metadata: Metadata = { title: "Edit skill", robots: { index: false } };

export default async function EditSkillsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = await getAdminSkillById(id);
  if (!item) notFound();
  return (
    <>
      <AdminPageTitle title="Edit skill" />
      <Card className="p-5 sm:p-6">
        <SkillForm skill={item} />
      </Card>
    </>
  );
}
