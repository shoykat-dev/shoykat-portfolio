import type { Metadata } from "next";
import { AdminPageTitle } from "@/components/admin/shared";
import { BlogForm } from "@/components/admin/forms";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "New post", robots: { index: false } };

export default function NewBlogPage() {
  return (
    <>
      <AdminPageTitle title="New post" />
      <Card className="p-5 sm:p-6">
        <BlogForm />
      </Card>
    </>
  );
}
