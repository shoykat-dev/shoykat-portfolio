"use client";
import { Download, ExternalLink, FileText, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Button, ButtonLink } from "./ui/button";

export function ResumeModal({ resumeUrl, name, children, className }: { resumeUrl: string; name: string; children?: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => { setOpen(false); requestAnimationFrame(() => triggerRef.current?.focus()); }, []);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); close(); return; }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])');
      if (!focusable.length) return;
      const first = focusable[0]; const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, close]);

  return (
    <>
      <Button ref={triggerRef} type="button" variant="outline" size="lg" className={className} onClick={() => setOpen(true)} aria-haspopup="dialog">
        {children ?? <><FileText className="h-4 w-4" aria-hidden /> View resume</>}
      </Button>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center p-0 sm:items-center sm:p-6" role="presentation">
          <button type="button" aria-label="Close resume viewer" className="absolute inset-0 bg-black/65 backdrop-blur-sm" onClick={close} />
          <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="resume-dialog-title"
            className="relative flex max-h-[94dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-[1.6rem] border border-[var(--border)] bg-[var(--surface)] shadow-2xl sm:rounded-[1.6rem]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-4">
              <div>
                <h2 id="resume-dialog-title" className="font-display text-xl font-bold">{name} — Resume</h2>
                <p className="text-sm text-[var(--muted-foreground)]">Preview, download, or open the printable resume page.</p>
              </div>
              <button ref={closeRef} type="button" onClick={close} aria-label="Close resume viewer" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] hover:bg-[var(--muted)]"><X className="h-5 w-5" aria-hidden /></button>
            </div>
            <iframe title={`${name} resume PDF`} src={`${resumeUrl}#toolbar=1&navpanes=0`} className="h-[62dvh] w-full bg-white" />
            <div className="flex flex-wrap gap-3 border-t border-[var(--border)] px-5 py-4">
              <ButtonLink href={resumeUrl} download><Download className="h-4 w-4" aria-hidden /> Download PDF</ButtonLink>
              <Link href="/resume" onClick={close} className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 text-sm font-semibold hover:bg-[var(--muted)]">
                <ExternalLink className="h-4 w-4" aria-hidden /> Open full resume
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
