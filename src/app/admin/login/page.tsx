import type { Metadata } from "next";
import { LockKeyhole } from "lucide-react";
import { Notice } from "@/components/admin/shared";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { loginAction } from "@/lib/actions";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; setup?: string; next?: string }>;
}) {
  const params = await searchParams;
  const setupRequired = !isSupabaseConfigured || params.setup === "1";

  return (
    <div className="mx-auto w-full max-w-md px-4 py-16 sm:px-6">
      <Card className="p-6 sm:p-8">
        <div className="mb-6 text-center">
          <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)]">
            <LockKeyhole className="h-6 w-6" aria-hidden />
          </span>
          <h1 className="text-2xl font-extrabold">Admin login</h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Sign in to manage projects, blog posts, skills and messages.
          </p>
        </div>

        <Notice error={params.error} />

        {setupRequired ? (
          <div className="rounded-lg bg-amber-100 px-4 py-3 text-sm text-amber-950 dark:bg-amber-950 dark:text-amber-100" role="status">
            <p className="font-semibold">Setup required before login works.</p>
            <p className="mt-1">
              Create a Supabase project, run the SQL migrations in <code>supabase/migrations</code>,
              create the admin user, and set <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>. Full steps are in the README.
            </p>
          </div>
        ) : (
          <form action={loginAction} className="grid gap-4">
            <input type="hidden" name="next" value={params.next ?? "/admin"} />
            <div>
              <Label htmlFor="email">Admin email</Label>
              <Input id="email" name="email" type="email" autoComplete="username" required />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" autoComplete="current-password" required />
            </div>
            <Button type="submit" className="w-full">Sign in</Button>
            <p className="text-center text-xs text-[var(--muted-foreground)]">
              There is no public signup. Only the site owner&apos;s account can sign in.
            </p>
          </form>
        )}
      </Card>
    </div>
  );
}
