"use client";
import { Check, Copy, Download, Github, Mail, MapPin, Phone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ContactForm } from "./contact-form";
import { ButtonLink } from "./ui/button";
import type { Profile } from "@/lib/types";

export function ContactPanel({ profile }: { profile: Profile }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[0.82fr_1.18fr]">
      <aside className="overflow-hidden rounded-[1.6rem] bg-[var(--accent)] p-6 text-[var(--accent-foreground)] shadow-[var(--shadow)] sm:p-8">
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] opacity-80">Direct contact</p>
        <h3 className="font-display mt-3 text-3xl font-bold leading-tight">Let&apos;s build something useful.</h3>
        <p className="mt-3 leading-7 opacity-85">Tell me what your website or store needs to do better. I&apos;ll reply by email after reading your message.</p>
        <div className="mt-7 space-y-4 text-sm">
          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
            <span className="min-w-0 flex-1"><span className="block text-xs font-bold uppercase tracking-wider opacity-75">Email</span><a href={`mailto:${profile.email}`} className="break-all font-bold hover:underline">{profile.email}</a></span>
            <button type="button" onClick={copyEmail} aria-label={copied ? "Email copied" : "Copy email address"} className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 transition hover:bg-white/25 dark:bg-black/15 dark:hover:bg-black/25">
              {copied ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
            </button>
          </div>
          <p role="status" className="min-h-5 pl-8 text-xs font-bold">{copied ? "Email copied" : ""}</p>
          <a href={`tel:${profile.phone.replace(/[^+\d]/g, "")}`} className="flex items-center gap-3 font-bold hover:underline"><Phone className="h-5 w-5" aria-hidden />{profile.phone}</a>
          <p className="flex items-center gap-3 font-semibold"><MapPin className="h-5 w-5" aria-hidden />{profile.location}</p>
          <a href={profile.socials.github} target="_blank" rel="noreferrer" className="flex items-center gap-3 font-bold hover:underline"><Github className="h-5 w-5" aria-hidden />github.com/{profile.githubUsername}</a>
        </div>
        <ButtonLink href={profile.resumeUrl} download variant="outline" className="mt-8 border-white/30 bg-white text-[#312e81] hover:bg-[#fde68a] dark:bg-white dark:hover:bg-[#fde68a] dark:text-[#312e81]">
          <Download className="h-4 w-4" aria-hidden /> Download CV
        </ButtonLink>
      </aside>
      <ContactForm />
    </div>
  );
}
