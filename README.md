# Shoykat Hossain Sabbir — Personal Portfolio Platform

A database-backed personal portfolio web application built as a university
project. Projects, blog posts, skills, timeline entries and contact messages
live in Postgres and are managed from a secure admin dashboard — nothing is
hardcoded in production.

**Live demo:** https://shoykat-portfolio.vercel.app

## Features

### Public site
- Sticky responsive navigation with home-section scrollspy, Blog CTA and an
  accessible mobile drawer (keyboard support, Escape to close,
  `aria-expanded`, visible focus states)
- Editorial indigo/amber redesign with serif display headings, availability
  badge, gradient name, dynamic typing roles and floating skill tiles that
  scroll to and highlight the matching skill
- Downloadable PDF resume, accessible in-page resume preview modal and a
  printable `/resume` page
- Dynamic portfolio stats, About/education/focus section, tabbed
  experience/education master-detail view and services cards
- Experience & education timeline from the database, expandable entries
- Project showcase from the database with search and multi-tag filtering
  (reflected in the URL), dedicated detail pages with architecture notes,
  challenges, live demo and GitHub links
- Markdown blog with syntax-highlighted code blocks, reading time,
  category/tags, category filtering, view counter, database-backed likes
  and moderated comments
- Public skills grouped by category with chips and proficiency levels
- Split contact section with copy-email, phone, GitHub and CV download plus
  a form that saves messages to the database inbox
- GitHub repositories section via the GitHub REST API (graceful fallback;
  contribution graph appears when a server-side token is configured)
- Dark/light theme toggle; first visit follows the OS preference and the
  manual choice is remembered
- Loading, empty, error and 404 states; per-page metadata, sitemap, robots

### Admin dashboard (`/admin`)
- Supabase Auth login (JWT session, hashed passwords), no public signup
- Middleware route protection plus server-side admin authorization re-checked
  on every mutation, and Row Level Security in the database
- Full CRUD for projects (including cloud image upload/replace/delete),
  blog posts (live Markdown preview with the same renderer as the public
  blog), skills/proficiency and timeline items
- Draft/published status — drafts never appear publicly
- Message inbox: view, mark as read, delete
- Blog comment moderation: approve, hide or delete
- Analytics: total page views, most-viewed project, unread messages,
  blog likes and approved comments
- Delete confirmations on every destructive action

### Analytics & privacy
Page views and project/blog views are deduplicated per visitor per day using
a salted SHA-256 visitor hash (raw IP addresses are never stored), and
counters increment atomically through Postgres RPC functions. Blog likes use
the same privacy-safe hash with a unique constraint; comments use length
checks, a honeypot, burst limiting, duplicate detection and admin moderation.
Public engagement reads go through views that omit visitor/body hashes. Set
`ANALYTICS_SALT` to a long random server-only value in production; without
it a random per-process salt is used instead of any known constant, so
deduplication only holds within a single server process.

## Tech stack

- **Framework:** Next.js (App Router) + TypeScript
- **UI:** Tailwind CSS, shadcn-style components, Lucide icons, Framer Motion
- **Database / Auth / Storage:** Supabase (Postgres, Auth, Storage, RLS)
- **Forms & validation:** React Hook Form + Zod
- **Blog:** react-markdown + remark-gfm + rehype-highlight
- **Theme:** next-themes (system preference first)
- **Deployment:** Vercel

## Local setup

```bash
npm install
cp .env.example .env.local   # then fill in the values below
npm run dev                  # http://localhost:3000
```

Without Supabase environment variables the public pages render clearly
structured seed/fallback content for preview, while admin login and the
contact form honestly report that setup is required instead of pretending
to save. Production always reads from Supabase.

Useful scripts:

```bash
npm run lint
npm run typecheck
npm run build
npm run start
```

## Environment variables

| Variable | Required | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon/public key (RLS protects data) |
| `NEXT_PUBLIC_SITE_URL` | Yes | Public site URL, e.g. `https://your-app.vercel.app` |
| `ADMIN_EMAIL` | Yes | The only email allowed into `/admin` |
| `GITHUB_USERNAME` | No | Defaults to `shoykat-dev` |
| `GITHUB_TOKEN` | No | Server-only; enables contribution graph + higher API limits |
| `ANALYTICS_SALT` | Recommended | Server-only long random salt for visitor hashing. Set it in production so deduplication is stable across instances; without it a random per-process salt is used (never a known constant), so dedupe only holds within one server process |

Never commit real values. `.env.local` is git-ignored; only `.env.example`
(variable names only) is committed.

## Supabase setup

1. Create a free project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run `supabase/migrations/20261207000001_schema.sql`
   (tables, indexes, RLS policies, storage bucket, analytics RPCs).
   If the admin email differs from `developer.shoykat@gmail.com`, update it
   in the `is_admin()` function before running.
3. Run `supabase/migrations/20261207000002_seed.sql` to load demo content
   (profile, 6 projects with tags, 3 blog posts, 11 skills, timeline).
   Re-running it never overwrites existing rows.
4. Run `supabase/migrations/20261207000003_hardening.sql` (idempotent).
   This is required for a database created before the hardening was folded
   into the schema migration: draft-tag RLS, constrained public inserts,
   published-only view counters, least-privilege grants and storage
   bucket limits. The app code also works before it is applied.
5. Run `supabase/migrations/20261215000004_redesign_engagement.sql`
   (idempotent). It adds profile phone/availability, corrects the portfolio
   project links, adds blog likes/comments with RLS and safe public views,
   and fills seeded blog covers when empty. Before it is applied, the app
   falls back for phone/availability and reports engagement setup-required
   instead of crashing.
6. In **Authentication → Users**, create the admin user with the
   `ADMIN_EMAIL` address and a strong password. Then in
   **Authentication → Providers → Email**, disable public sign-ups so only
   the owner account exists.
7. In **Project Settings → API**, copy the project URL and anon key into
   `.env.local` (and later into Vercel).
8. Confirm the `portfolio-images` storage bucket exists (the schema
   migration creates it) — public read, admin-only write, 5 MB raster
   images only (JPG/PNG/WebP/GIF; SVG upload is not allowed).

## Deployment (GitHub + Vercel)

1. Create a GitHub repository (suggested name: `shoykat-portfolio`) and push:

   ```bash
   git remote add origin https://github.com/shoykat-dev/shoykat-portfolio.git
   git push -u origin main
   ```

2. In [Vercel](https://vercel.com), import the repository. The framework
   preset is detected as Next.js automatically.
3. Add every environment variable from the table above in
   **Project Settings → Environment Variables** (Production and Preview).
   Set `NEXT_PUBLIC_SITE_URL` to the production Vercel URL.
4. Deploy, then verify on the live URL: public pages, admin login,
   project/blog/skill CRUD, image upload, contact form → inbox,
   analytics counters, dark/light mode and the mobile drawer.
5. Confirm the **Live demo** link at the top of this README points to the
   production URL.

## Project structure

```text
src/
  app/            Routes: home, projects, blog, resume, admin, api/views
  components/     Header, hero, cards, forms, admin forms, UI primitives
  lib/            Data access, server actions, GitHub API, Supabase clients
supabase/
  migrations/     Schema + RLS + storage, then seed content
docs/
  requirement-checklist.md   Acceptance contract (live-verification based)
  build-status.md            Implemented in code vs pending live setup
public/
  resume.pdf, profile.jpg, projects/*.svg, blog/*.svg
```

## Requirement traceability

The assignment requirements are tracked in
[`docs/requirement-checklist.md`](docs/requirement-checklist.md). An item is
only ticked after it is tested on the live deployed site; current code vs
pending live-verification status is in
[`docs/build-status.md`](docs/build-status.md).
