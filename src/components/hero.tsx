"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BriefcaseBusiness, Github, Layers3, Mail, MapPin, MonitorSmartphone, Phone, ShoppingBag, Sparkles } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ResumeModal } from "./resume-modal";
import { ButtonLink } from "./ui/button";
import { cn, isAllowedImageUrl, isSvgImageUrl } from "@/lib/utils";
import type { Profile } from "@/lib/types";

const ROLES = ["WordPress Developer", "WooCommerce Builder", "Elementor Specialist", "Speed & SEO Optimizer", "Next.js Explorer"];
const SKILL_TILES = [
  { label: "WordPress", target: "WordPress", icon: Layers3, className: "-left-3 top-10 sm:-left-8", float: "float-slow" },
  { label: "WooCommerce", target: "WooCommerce", icon: ShoppingBag, className: "-right-2 top-24 sm:-right-7", float: "float-slower" },
  { label: "Elementor", target: "Elementor Pro", icon: MonitorSmartphone, className: "-left-2 bottom-28 sm:-left-7", float: "float-slower" },
  { label: "Next.js", target: "Next.js / TypeScript", icon: Sparkles, className: "-right-2 bottom-10 sm:-right-6", float: "float-slow" },
];

function useTyping(words: string[], enabled: boolean) {
  const [text, setText] = useState("");
  useEffect(() => {
    if (!enabled) return;
    let wordIndex = 0, charIndex = 0, deleting = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const word = words[wordIndex];
      if (!deleting) {
        charIndex += 1; setText(word.slice(0, charIndex));
        if (charIndex === word.length) { deleting = true; timer = setTimeout(tick, 1650); return; }
        timer = setTimeout(tick, 62);
      } else {
        charIndex -= 1; setText(word.slice(0, charIndex));
        if (charIndex === 0) { deleting = false; wordIndex = (wordIndex + 1) % words.length; }
        timer = setTimeout(tick, 30);
      }
    };
    timer = setTimeout(tick, 280);
    return () => clearTimeout(timer);
  }, [words, enabled]);
  return enabled ? text : words[0];
}

function highlightSkill(target: string) {
  try { sessionStorage.setItem("highlight-skill", target); } catch { /* event below still applies */ }
  window.dispatchEvent(new CustomEvent("highlight-skill", { detail: target }));
  document.getElementById("skills")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function Hero({ profile }: { profile: Profile }) {
  const reduceMotion = useReducedMotion();
  const typed = useTyping(ROLES, !reduceMotion);
  const firstName = profile.name.split(" ")[0];

  return (
    <section id="home" className="relative scroll-mt-24 overflow-hidden" aria-labelledby="hero-heading">
      <div className="grid-texture pointer-events-none absolute inset-0" aria-hidden />
      <div className="pointer-events-none absolute -right-24 top-16 h-72 w-72 rounded-full bg-[var(--amber-soft)] opacity-70 blur-3xl" aria-hidden />
      <div className="section-shell relative grid items-center gap-14 pb-16 pt-12 sm:pt-16 lg:grid-cols-[1.08fr_0.92fr] lg:pb-20 lg:pt-20">
        <motion.div initial={reduceMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.55 }}>
          <p className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-bold shadow-sm">
            <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-600" /></span>
            {profile.availability}
          </p>
          <p className="mt-8 text-sm font-bold uppercase tracking-[0.2em] text-[var(--amber)]">Hello, I am</p>
          <h1 id="hero-heading" className="font-display mt-3 text-5xl font-bold leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl">
            <span className="gradient-name">{profile.name}</span>
          </h1>
          <p className="mt-5 min-h-9 text-2xl font-bold tracking-tight sm:text-3xl">
            <span className="sr-only">{profile.headline}</span>
            <span aria-hidden>{typed}</span>
            {!reduceMotion && <span aria-hidden className="animate-pulse text-[var(--amber)]">|</span>}
          </p>
          <p className="mt-5 max-w-2xl text-base leading-8 text-[var(--muted-foreground)] sm:text-lg">
            I turn business goals into fast, manageable websites — from Elementor and WooCommerce builds to performance tuning and modern full-stack experiments. Based in {profile.location}, currently studying CSE at Uttara University.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/#projects" size="lg">View projects <ArrowRight className="h-4 w-4" aria-hidden /></ButtonLink>
            <ButtonLink href="/#contact" variant="outline" size="lg"><Mail className="h-4 w-4" aria-hidden /> Contact me</ButtonLink>
            <ResumeModal resumeUrl={profile.resumeUrl} name={profile.name} />
          </div>
          <div className="mt-8 flex flex-wrap gap-2 text-sm">
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--muted)] px-3 py-2 font-semibold"><MapPin className="h-4 w-4 text-[var(--amber)]" aria-hidden />{profile.location}</span>
            <a href={`tel:${profile.phone.replace(/[^+\d]/g, "")}`} className="inline-flex items-center gap-2 rounded-full bg-[var(--muted)] px-3 py-2 font-semibold hover:text-[var(--accent)]"><Phone className="h-4 w-4 text-[var(--amber)]" aria-hidden />{profile.phone}</a>
            <a href={profile.socials.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[var(--muted)] px-3 py-2 font-semibold hover:text-[var(--accent)]"><Github className="h-4 w-4 text-[var(--amber)]" aria-hidden />@{profile.githubUsername}</a>
          </div>
          <p className="mt-7 flex items-center gap-2 text-sm font-semibold text-[var(--muted-foreground)]"><BriefcaseBusiness className="h-4 w-4 text-[var(--accent)]" aria-hidden /> WordPress Developer at Softvence Omega (Betopia Group)</p>
        </motion.div>

        <motion.div initial={reduceMotion ? false : { opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: reduceMotion ? 0 : 0.55, delay: reduceMotion ? 0 : 0.1 }} className="relative mx-auto w-full max-w-[30rem] px-5 sm:px-8">
          <div className="absolute inset-x-10 top-8 h-full rotate-3 rounded-[2.2rem] bg-[var(--accent-soft)]" aria-hidden />
          <div className="absolute inset-x-12 top-5 h-full -rotate-2 rounded-[2.2rem] border border-[var(--amber)] opacity-50" aria-hidden />
          <figure className="editorial-card relative overflow-hidden rounded-[2rem] p-3 shadow-[var(--shadow)]">
            {isAllowedImageUrl(profile.photoUrl) ? (
              <Image src={profile.photoUrl} alt={`Portrait of ${profile.name}`} width={600} height={600} priority unoptimized={isSvgImageUrl(profile.photoUrl)} className="aspect-[4/4.4] w-full rounded-[1.55rem] object-cover object-top" />
            ) : (
              <div className="font-display flex aspect-[4/4.4] items-center justify-center rounded-[1.55rem] bg-[var(--accent-soft)] text-7xl font-bold">{firstName[0]}</div>
            )}
            <figcaption className="flex flex-wrap items-end justify-between gap-3 px-3 pb-2 pt-4">
              <span><span className="font-display block text-xl font-bold">{profile.name}</span><span className="text-sm text-[var(--muted-foreground)]">{profile.headline}</span></span>
              <span className="rounded-full bg-[var(--amber-soft)] px-3 py-1 text-xs font-bold text-[var(--amber)]">Dhaka, Bangladesh</span>
            </figcaption>
          </figure>
          {SKILL_TILES.map((tile) => (
            <button key={tile.label} type="button" onClick={() => highlightSkill(tile.target)} aria-label={`Show ${tile.label} in skills`}
              className={cn("editorial-card absolute z-10 inline-flex items-center gap-2 rounded-2xl px-3 py-2.5 text-xs font-extrabold shadow-lg transition hover:-translate-y-1 hover:border-[var(--amber)] sm:text-sm", tile.className, !reduceMotion && tile.float)}>
              <tile.icon className="h-4 w-4 text-[var(--accent)]" aria-hidden />{tile.label}
            </button>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
