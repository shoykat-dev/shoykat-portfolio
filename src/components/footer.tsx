import { ArrowUpRight, Download, Github, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import type { Profile } from "@/lib/types";

export function Footer({ profile }: { profile: Profile }) {
  const initials = profile.name.split(" ").map((part) => part[0]).slice(0, 2).join("");
  return (
    <footer className="site-footer border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="section-shell grid gap-10 py-12 md:grid-cols-[1.3fr_0.7fr_1fr]">
        <div>
          <Link href="/#home" className="inline-flex items-center gap-3">
            <span className="font-display flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent)] font-bold text-[var(--accent-foreground)]">{initials}</span>
            <span><span className="block font-bold">{profile.name}</span><span className="text-sm text-[var(--muted-foreground)]">{profile.headline}</span></span>
          </Link>
          <p className="mt-5 max-w-md text-sm leading-7 text-[var(--muted-foreground)]">Fast, manageable WordPress and WooCommerce websites from Mirpur, Dhaka — with a growing focus on modern full-stack development.</p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--amber-soft)] px-3 py-1.5 text-xs font-extrabold text-[var(--amber)]"><span className="h-2 w-2 rounded-full bg-emerald-600" aria-hidden />{profile.availability}</p>
        </div>
        <nav aria-label="Footer" className="flex flex-col items-start gap-3 text-sm font-semibold">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[var(--amber)]">Explore</p>
          {[["/#about", "About"], ["/#experience", "Experience"], ["/projects", "Projects"], ["/#skills", "Skills"], ["/blog", "Blog"], ["/resume", "Resume"], ["/admin", "Admin login"]].map(([href, label]) => (
            <Link key={href} href={href} className="inline-flex items-center gap-1 hover:text-[var(--accent)]">{label}<ArrowUpRight className="h-3.5 w-3.5" aria-hidden /></Link>
          ))}
        </nav>
        <div className="flex flex-col items-start gap-3 text-sm text-[var(--muted-foreground)]">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[var(--amber)]">Contact</p>
          <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4" aria-hidden />{profile.location}</span>
          <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-2 break-all font-semibold hover:text-[var(--accent)]"><Mail className="h-4 w-4 shrink-0" aria-hidden />{profile.email}</a>
          <a href={`tel:${profile.phone.replace(/[^+\d]/g, "")}`} className="inline-flex items-center gap-2 font-semibold hover:text-[var(--accent)]"><Phone className="h-4 w-4" aria-hidden />{profile.phone}</a>
          <a href={profile.socials.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-semibold hover:text-[var(--accent)]"><Github className="h-4 w-4" aria-hidden />github.com/{profile.githubUsername}</a>
          <a href={profile.resumeUrl} download className="mt-2 inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-4 py-2 font-bold text-[var(--foreground)] hover:border-[var(--amber)]"><Download className="h-4 w-4" aria-hidden />Download resume</a>
        </div>
      </div>
      <div className="border-t border-[var(--border)] py-5 text-center text-xs text-[var(--muted-foreground)]">© {new Date().getFullYear()} {profile.name}. Built with Next.js, Supabase and Tailwind CSS.</div>
    </footer>
  );
}
