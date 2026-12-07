import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPageTitle } from "@/components/admin/shared";
import { BlogForm } from "@/components/admin/forms";
import { Card } from "@/components/ui/card";
import { getAdminBlogPostById } from "@/lib/data";

export const metadata: Metadata = { title: "Edit post", robots: { index: false } };

export default async function EditBlogPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = await getAdminBlogPostById(id);
  if (!item) notFound();
  return (
    <>
      <AdminPageTitle title="Edit post" />
      <Card className="p-5 sm:p-6">
        <BlogForm post={item} />
      </Card>
    </>
  );
}
