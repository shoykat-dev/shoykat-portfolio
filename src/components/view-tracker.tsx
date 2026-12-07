"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Reports a page view (or a project/blog entity view) once per browser
 * session per path, so refreshes do not inflate counters. The server also
 * deduplicates by privacy-safe visitor hash per day.
 */
export function ViewTracker({
  entityType,
  entitySlug,
}: {
  entityType?: "project" | "blog";
  entitySlug?: string;
}) {
  const pathname = usePathname();
  useEffect(() => {
    const key = entityType && entitySlug ? `view:${entityType}:${entitySlug}` : `view:path:${pathname}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // Session storage unavailable; server-side dedupe still applies.
    }
    fetch("/api/views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        entityType && entitySlug ? { entityType, entitySlug } : { path: pathname },
      ),
      keepalive: true,
    }).catch(() => undefined);
  }, [pathname, entityType, entitySlug]);
  return null;
}
