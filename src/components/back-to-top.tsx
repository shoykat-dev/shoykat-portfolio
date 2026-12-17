"use client";
import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
export function BackToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 700);
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (!visible) return null;
  return <button type="button" onClick={() => { if (window.location.pathname === "/") window.history.replaceState(null, "", "/"); window.scrollTo({ top: 0, behavior: "smooth" }); }} aria-label="Back to top" className="no-print fixed bottom-5 right-5 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-foreground)] shadow-xl transition hover:-translate-y-1"><ArrowUp className="h-5 w-5" aria-hidden /></button>;
}
