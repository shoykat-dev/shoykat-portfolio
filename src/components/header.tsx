"use client";

import { Menu, PenLine, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ThemeToggle } from "./theme-toggle";
import { cn } from "@/lib/utils";

const SECTION_LINKS = [
  { id: "home", href: "/#home", label: "Home" },
  { id: "about", href: "/#about", label: "About" },
  { id: "experience", href: "/#experience", label: "Experience" },
  { id: "projects", href: "/#projects", label: "Projects" },
  { id: "skills", href: "/#skills", label: "Skills" },
  { id: "contact", href: "/#contact", label: "Contact" },
];
const ROUTE_LINKS = [
  { href: "/projects", label: "All projects" },
  { href: "/resume", label: "Resume" },
  { href: "/contact", label: "Contact page" },
];

export function Header({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const pathname = usePathname();
  const closeRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const initials = name.split(" ").map((part) => part[0]).slice(0, 2).join("");

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) { setPrevPathname(pathname); setOpen(false); }

  const closeDrawer = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) menuButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (pathname !== "/") return;
    const updateActiveSection = () => {
      const marker = window.innerHeight * 0.38;
      let current = "home";
      for (const link of SECTION_LINKS) {
        const section = document.getElementById(link.id);
        if (section && section.getBoundingClientRect().top <= marker) current = link.id;
      }
      setActiveSection(current);
      if (current === "home" && window.location.hash === "#home") {
        window.history.replaceState(null, "", "/");
      }
    };
    const scrollToHash = () => {
      const id = window.location.hash.slice(1);
      if (!SECTION_LINKS.some((link) => link.id === id)) return;
      requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "auto", block: "start" });
        updateActiveSection();
      });
    };
    updateActiveSection();
    scrollToHash();
    const hashTimer = window.setTimeout(scrollToHash, 350);
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    window.addEventListener("hashchange", scrollToHash);
    return () => {
      window.clearTimeout(hashTimer);
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
      window.removeEventListener("hashchange", scrollToHash);
    };
  }, [pathname]);

  const handleSectionClick = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    if (pathname !== "/") return;
    const section = document.getElementById(id);
    if (!section) return;
    event.preventDefault();
    if (id === "home") {
      window.history.pushState(null, "", "/");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      window.history.pushState(null, "", `/#${id}`);
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setActiveSection(id);
  };

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); closeDrawer(); return; }
      if (event.key !== "Tab" || !drawerRef.current) return;
      const focusable = drawerRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (!focusable.length) return;
      const first = focusable[0]; const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    const media = window.matchMedia("(min-width: 1024px)");
    const onBreakpoint = (event: MediaQueryListEvent) => { if (event.matches) closeDrawer(false); };
    document.addEventListener("keydown", onKey);
    media.addEventListener("change", onBreakpoint);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); media.removeEventListener("change", onBreakpoint); document.body.style.overflow = ""; };
  }, [open, closeDrawer]);

  const sectionActive = (id: string) =>
    (pathname === "/" && activeSection === id) ||
    (id === "projects" && pathname.startsWith("/projects")) ||
    (id === "contact" && pathname === "/contact");

  return (
    <header className="site-header sticky top-0 z-40 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--background)_88%,transparent)] backdrop-blur-xl">
      <div className="section-shell flex h-[4.5rem] items-center justify-between gap-3">
        <Link href="/#home" className="flex min-w-0 items-center gap-3" aria-label={`${name} home`}>
          <span className="font-display flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent)] text-base font-bold text-[var(--accent-foreground)] shadow-lg">{initials}</span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-bold tracking-tight">{name}</span>
            <span className="hidden text-[0.68rem] font-bold uppercase tracking-[0.18em] text-[var(--amber)] sm:block">WordPress Developer</span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {SECTION_LINKS.map((link) => (
            <Link key={link.id} href={link.href} onClick={(event) => handleSectionClick(event, link.id)} aria-current={sectionActive(link.id) ? "location" : undefined}
              className={cn("rounded-full px-3 py-2 text-sm font-semibold transition hover:bg-[var(--muted)]", sectionActive(link.id) && "bg-[var(--accent-soft)] text-[var(--accent-strong)]")}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <Link href="/blog" aria-current={pathname.startsWith("/blog") ? "page" : undefined}
            className="hidden h-10 items-center gap-2 rounded-full bg-[var(--amber)] px-4 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 sm:inline-flex dark:text-[#1f1300]">
            <PenLine className="h-4 w-4" aria-hidden /> Blog
          </Link>
          <button ref={menuButtonRef} type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="mobile-drawer" aria-label="Open navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] lg:hidden">
            <Menu className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close navigation menu" className="absolute inset-0 bg-black/55" onClick={() => closeDrawer()} />
          <div ref={drawerRef} id="mobile-drawer" role="dialog" aria-modal="true" aria-label="Navigation menu"
            className="absolute inset-y-0 right-0 flex w-80 max-w-[88vw] flex-col overflow-y-auto bg-[var(--surface)] p-5 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <span className="font-display text-xl font-bold">Menu</span>
              <button ref={closeRef} type="button" onClick={() => closeDrawer()} aria-label="Close navigation menu" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)]"><X className="h-5 w-5" aria-hidden /></button>
            </div>
            <nav aria-label="Mobile sections" className="flex flex-col gap-1">
              {SECTION_LINKS.map((link) => (
                <Link key={link.id} href={link.href} onClick={(event) => { handleSectionClick(event, link.id); closeDrawer(false); }} aria-current={sectionActive(link.id) ? "location" : undefined}
                  className={cn("rounded-2xl px-4 py-3 font-semibold hover:bg-[var(--muted)]", sectionActive(link.id) && "bg-[var(--accent-soft)] text-[var(--accent-strong)]")}>{link.label}</Link>
              ))}
            </nav>
            <div className="mt-5 border-t border-[var(--border)] pt-5">
              <p className="mb-2 px-4 text-xs font-bold uppercase tracking-[0.16em] text-[var(--muted-foreground)]">Pages</p>
              <nav aria-label="Mobile pages" className="flex flex-col gap-1">
                <Link href="/blog" onClick={() => closeDrawer(false)} className="rounded-2xl px-4 py-3 font-semibold hover:bg-[var(--muted)]">Blog</Link>
                {ROUTE_LINKS.map((link) => <Link key={link.href} href={link.href} onClick={() => closeDrawer(false)} className="rounded-2xl px-4 py-3 font-semibold hover:bg-[var(--muted)]">{link.label}</Link>)}
                <Link href="/admin" onClick={() => closeDrawer(false)} className="rounded-2xl px-4 py-3 font-semibold hover:bg-[var(--muted)]">Admin</Link>
              </nav>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
