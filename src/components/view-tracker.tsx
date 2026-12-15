"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Reports a page view (or a project/blog entity view) once per browser
 * session per path, so refreshes do not inflate counters. The session flag
 * is set only after the server confirms the view was recorded (or already
 * deduplicated), so a failed request can retry on the next navigation.
 * The server also deduplicates by privacy-safe visitor hash per day.
 */
export function ViewTracker({
  entityType,
  entitySlug,
}: {
  entityType?: "project" | "blog";
  entitySlug?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    const key = entityType && entitySlug ? `view:${entityType}:${entitySlug}` : `view:path:${pathname}`;
    try {
      if (sessionStorage.getItem(key)) return;
    } catch {
      // Session storage unavailable; server-side dedupe still applies.
    }
    let cancelled = false;
    fetch("/api/views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        entityType && entitySlug ? { entityType, entitySlug } : { path: pathname },
      ),
      keepalive: true,
    })
      .then(async (response) => {
        const result = (await response.json().catch(() => null)) as { ok?: boolean } | null;
        if (!cancelled && response.ok && result?.ok) {
          try {
            sessionStorage.setItem(key, "1");
          } catch {
            // Ignore: server-side dedupe still applies.
          }
          if (entityType && entitySlug) router.refresh();
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [pathname, entityType, entitySlug, router]);
  return null;
}
