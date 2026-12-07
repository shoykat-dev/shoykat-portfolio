import type { Metadata } from "next";
import { AdminPageTitle } from "@/components/admin/shared";
import { SkillForm } from "@/components/admin/forms";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "New skill", robots: { index: false } };

export default function NewSkillsPage() {
  return (
    <>
      <AdminPageTitle title="New skill" />
      <Card className="p-5 sm:p-6">
        <SkillForm />
      </Card>
    </>
  );
}
