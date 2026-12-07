"use client";

import { motion } from "framer-motion";
import { ArrowRight, Download, MapPin } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ButtonLink } from "./ui/button";
import { cn } from "@/lib/utils";
import type { Profile } from "@/lib/types";

const ROLES = ["WordPress Developer", "WooCommerce Builder", "Elementor Specialist", "Speed & SEO Optimizer"];

const FOCUS_AREAS = [
  {
    id: "wordpress",
    label: "WordPress Sites",
    text: "Business websites with Elementor Pro and Crocoblock — designed in Figma, built responsive, and easy for owners to update.",
  },
  {
    id: "woocommerce",
    label: "WooCommerce Stores",
    text: "Complete store setup: catalogue structure, dynamic product filters, short checkout flow and mobile-first storefronts.",
  },
  {
    id: "performance",
    label: "Speed & SEO",
    text: "Layer-by-layer performance work — caching, images, scripts — plus technical SEO basics, measured before and after.",
  },
];

function useTyping(words: string[]) {
  const [text, setText] = useState("");
  useEffect(() => {
    let wordIndex = 0;
    let charIndex = 0;
    let deleting = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const word = words[wordIndex];
      if (!deleting) {
        charIndex += 1;
        setText(word.slice(0, charIndex));
        if (charIndex === word.length) {
          deleting = true;
          timer = setTimeout(tick, 1600);
          return;
        }
        timer = setTimeout(tick, 65);
      } else {
        charIndex -= 1;
        setText(word.slice(0, charIndex));
        if (charIndex === 0) {
          deleting = false;
          wordIndex = (wordIndex + 1) % words.length;
        }
        timer = setTimeout(tick, 32);
      }
    };
    timer = setTimeout(tick, 300);
    return () => clearTimeout(timer);
  }, [words]);
  return text;
}

export function Hero({ profile }: { profile: Profile }) {
  const typed = useTyping(ROLES);
  const [focus, setFocus] = useState(FOCUS_AREAS[0]);

  return (
    <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.2fr_0.8fr] lg:pt-20">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <p className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold">
          <MapPin className="h-3.5 w-3.5" aria-hidden /> {profile.location}
        </p>
        <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          Hi, I&apos;m {profile.name.split(" ")[0]}.
          <span className="mt-2 block min-h-[1.2em] text-[var(--accent)]" aria-label={profile.headline}>
            <span aria-hidden>{typed}</span>
            <span aria-hidden className="animate-pulse">|</span>
          </span>
        </h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
          {profile.bio}
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <ButtonLink href="/projects" size="lg">
            View projects <ArrowRight className="h-4 w-4" aria-hidden />
          </ButtonLink>
          <ButtonLink href={profile.resumeUrl} variant="outline" size="lg" download>
            <Download className="h-4 w-4" aria-hidden /> Download resume
          </ButtonLink>
        </div>

        <div className="mt-10">
          <div role="tablist" aria-label="Focus areas" className="flex flex-wrap gap-2">
            {FOCUS_AREAS.map((area) => (
              <button
                key={area.id}
                role="tab"
                aria-selected={focus.id === area.id}
                onClick={() => setFocus(area)}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                  focus.id === area.id
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                    : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--muted)]",
                )}
              >
                {area.label}
              </button>
            ))}
          </div>
          <motion.p
            key={focus.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 max-w-xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm leading-relaxed text-[var(--muted-foreground)]"
          >
            {focus.text}
          </motion.p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="mx-auto w-full max-w-sm"
      >
        <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-lg">
          {profile.photoUrl ? (
            <Image
              src={profile.photoUrl}
              alt={`Portrait of ${profile.name}`}
              width={600}
              height={600}
              priority
              className="aspect-square w-full object-cover"
            />
          ) : (
            <div className="flex aspect-square items-center justify-center bg-[var(--accent-soft)] text-6xl font-extrabold">
              {profile.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}
            </div>
          )}
          <div className="p-5">
            <p className="font-bold">{profile.name}</p>
            <p className="text-sm text-[var(--muted-foreground)]">{profile.headline}</p>
            <a href={`mailto:${profile.email}`} className="mt-2 block break-all text-sm font-medium text-[var(--accent)] hover:underline">
              {profile.email}
            </a>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
