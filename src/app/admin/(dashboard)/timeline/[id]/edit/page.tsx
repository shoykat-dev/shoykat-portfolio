import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPageTitle } from "@/components/admin/shared";
import { TimelineForm } from "@/components/admin/forms";
import { Card } from "@/components/ui/card";
import { getAdminTimelineById } from "@/lib/data";

export const metadata: Metadata = { title: "Edit timeline item", robots: { index: false } };

export default async function EditTimelinePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = await getAdminTimelineById(id);
  if (!item) notFound();
  return (
    <>
      <AdminPageTitle title="Edit timeline item" />
      <Card className="p-5 sm:p-6">
        <TimelineForm item={item} />
      </Card>
    </>
  );
}
