"use client";

import { KeyRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function AdminResetPasswordPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState(isSupabaseConfigured ? "" : "Setup required before password reset works.");
  const [ok, setOk] = useState(false);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    (async () => {
      const code = new URLSearchParams(window.location.search).get("code");
      if (code) await supabase.auth.exchangeCodeForSession(code).catch(() => null);
      const hash = new URLSearchParams(window.location.hash.slice(1));
      const accessToken = hash.get("access_token");
      const refreshToken = hash.get("refresh_token");
      if (accessToken && refreshToken) {
        await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken }).catch(() => null);
      }
      const { data } = await supabase.auth.getSession();
      if (data.session) setReady(true);
      else setMessage("This reset link is invalid or expired. Request a new password recovery email.");
    })();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    const confirm = String(form.get("confirm") ?? "");
    if (password.length < 8) { setMessage("Password must be at least 8 characters."); return; }
    if (password !== confirm) { setMessage("Passwords do not match."); return; }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    setPending(true); setMessage("");
    const { error } = await supabase.auth.updateUser({ password });
    setPending(false);
    if (error) { setMessage(error.message); return; }
    setOk(true);
    setMessage("Password updated. Redirecting to the admin dashboard…");
    window.setTimeout(() => router.push("/admin"), 1200);
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 py-16 sm:px-6">
      <Card className="p-6 sm:p-8">
        <div className="mb-6 text-center">
          <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)]">
            <KeyRound className="h-6 w-6" aria-hidden />
          </span>
          <h1 className="text-2xl font-extrabold">Set admin password</h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">Choose a new password for the site owner account.</p>
        </div>
        {message && (
          <p role="status" className={`mb-4 rounded-lg px-4 py-3 text-sm font-semibold ${ok ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200" : "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200"}`}>{message}</p>
        )}
        <form onSubmit={submit} className="grid gap-4">
          <div>
            <Label htmlFor="password">New password</Label>
            <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required disabled={!ready || pending} />
          </div>
          <div>
            <Label htmlFor="confirm">Confirm password</Label>
            <Input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required disabled={!ready || pending} />
          </div>
          <Button type="submit" className="w-full" disabled={!ready || pending}>{pending ? "Updating…" : "Set password"}</Button>
        </form>
      </Card>
    </div>
  );
}
