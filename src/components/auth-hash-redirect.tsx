"use client";

import { useEffect } from "react";

/** Supabase recovery/invite emails land on the Site URL with tokens in the
 *  hash. Forward those to the password-set page, preserving the hash. */
export function AuthHashRedirect() {
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) return;
    const params = new URLSearchParams(hash.slice(1));
    const type = params.get("type");
    if ((type === "recovery" || type === "invite") && window.location.pathname !== "/admin/reset-password") {
      window.location.replace(`/admin/reset-password${hash}`);
    }
  }, []);
  return null;
}
