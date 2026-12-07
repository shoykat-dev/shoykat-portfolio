import type { Metadata } from "next";
import { AdminPageTitle } from "@/components/admin/shared";
import { ProjectForm } from "@/components/admin/forms";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "New project", robots: { index: false } };

export default function NewProjectsPage() {
  return (
    <>
      <AdminPageTitle title="New project" />
      <Card className="p-5 sm:p-6">
        <ProjectForm />
      </Card>
    </>
  );
}
