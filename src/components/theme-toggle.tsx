"use client";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(() => () => undefined, () => true, () => false);
  const isDark = mounted && resolvedTheme === "dark";
  return (
    <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface)] p-1" role="group" aria-label="Colour theme">
      <button type="button" onClick={() => setTheme("light")} aria-pressed={mounted && !isDark} aria-label="Use light theme"
        className={cn("inline-flex h-8 w-8 items-center justify-center rounded-full transition", mounted && !isDark ? "bg-[var(--amber-soft)] text-[var(--amber)]" : "text-[var(--muted-foreground)] hover:bg-[var(--muted)]")}>
        <Sun className="h-4 w-4" aria-hidden />
      </button>
      <button type="button" onClick={() => setTheme("dark")} aria-pressed={isDark} aria-label="Use dark theme"
        className={cn("inline-flex h-8 w-8 items-center justify-center rounded-full transition", isDark ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "text-[var(--muted-foreground)] hover:bg-[var(--muted)]")}>
        <Moon className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}
