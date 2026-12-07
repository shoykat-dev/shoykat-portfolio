import { Github, Mail, MapPin } from "lucide-react";
import Link from "next/link";
import type { Profile } from "@/lib/types";

export function Footer({ profile }: { profile: Profile }) {
  return (
    <footer className="site-footer border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-bold">{profile.name}</p>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">{profile.headline}</p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-2 text-sm">
          <Link href="/projects" className="hover:text-[var(--accent)]">Projects</Link>
          <Link href="/blog" className="hover:text-[var(--accent)]">Blog</Link>
          <Link href="/resume" className="hover:text-[var(--accent)]">Resume</Link>
          <Link href="/admin" className="hover:text-[var(--accent)]">Admin login</Link>
        </nav>
        <div className="flex flex-col gap-2 text-sm text-[var(--muted-foreground)]">
          <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4" aria-hidden />{profile.location}</span>
          <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-2 hover:text-[var(--accent)]">
            <Mail className="h-4 w-4" aria-hidden />{profile.email}
          </a>
          <a href={profile.socials.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-[var(--accent)]">
            <Github className="h-4 w-4" aria-hidden />github.com/{profile.githubUsername}
          </a>
        </div>
      </div>
      <div className="border-t border-[var(--border)] py-4 text-center text-xs text-[var(--muted-foreground)]">
        © {new Date().getFullYear()} {profile.name}. Built with Next.js, Supabase and Tailwind CSS.
      </div>
    </footer>
  );
}
