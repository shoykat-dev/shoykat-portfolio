import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPageTitle } from "@/components/admin/shared";
import { ProjectForm } from "@/components/admin/forms";
import { Card } from "@/components/ui/card";
import { getAdminProjectById } from "@/lib/data";

export const metadata: Metadata = { title: "Edit project", robots: { index: false } };

export default async function EditProjectsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = await getAdminProjectById(id);
  if (!item) notFound();
  return (
    <>
      <AdminPageTitle title="Edit project" />
      <Card className="p-5 sm:p-6">
        <ProjectForm project={item} />
      </Card>
    </>
  );
}
