"use client";

import { Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

export function DeleteButton({
  action,
  id,
  label,
}: {
  action: (formData: FormData) => Promise<void>;
  id: string;
  label: string;
}) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <Button type="button" variant="danger" size="sm" aria-label={`Delete ${label}`} onClick={() => setConfirming(true)}>
        <Trash2 className="h-3.5 w-3.5" aria-hidden /> Delete
      </Button>
    );
  }
  return (
    <span className="inline-flex items-center gap-2">
      <span className="text-xs font-bold">Delete {label}?</span>
      <form action={action}>
        <input type="hidden" name="id" value={id} />
        <Button type="submit" variant="danger" size="sm" aria-label={`Confirm delete ${label}`}>Yes, delete</Button>
      </form>
      <Button type="button" variant="ghost" size="sm" onClick={() => setConfirming(false)}>Cancel</Button>
    </span>
  );
}

export function Notice({ success, error }: { success?: string; error?: string }) {
  if (!success && !error) return null;
  return (
    <p
      role="status"
      className={`mb-5 rounded-lg px-4 py-3 text-sm ${
        error
          ? "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200"
          : "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
      }`}
    >
      {error ?? success}
    </p>
  );
}

export function AdminPageTitle({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
      {action}
    </div>
  );
}
