import type { Metadata } from "next";
import { AdminPageTitle } from "@/components/admin/shared";
import { TimelineForm } from "@/components/admin/forms";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "New timeline item", robots: { index: false } };

export default function NewTimelinePage() {
  return (
    <>
      <AdminPageTitle title="New timeline item" />
      <Card className="p-5 sm:p-6">
        <TimelineForm />
      </Card>
    </>
  );
}
