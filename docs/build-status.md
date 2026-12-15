# Build status

Local codebase build for the Portfolio Project assignment.
Rule from `docs/requirement-checklist.md`: checklist items stay unticked
until verified on the live deployed site. This file maps what is
implemented in code versus what still needs live setup/verification.

## Implemented in code

### Public site
- Sticky responsive nav; accessible mobile drawer (Escape, aria-expanded,
  focus handling); active-link state.
- Hero typing effect + interactive focus-area tabs; profile photo card.
- Resume PDF download (`public/resume.pdf`) and printable `/resume` page.
- DB-backed expandable experience/education timeline.
- DB-backed projects with search + multi-tag filter in the URL;
  `/projects/[slug]` with architecture notes, challenges, live/GitHub links.
- Markdown blog list/detail: syntax highlighting, reading time,
  category/tags, category filter, view counter.
- Public skills with proficiency bars (accessible progressbar roles).
- Contact form (React Hook Form + Zod client validation, server action
  re-validates and inserts into `messages`; honest setup-required error
  when Supabase env vars are missing).
- GitHub repositories via REST API with 1-hour cache and graceful fallback;
  contribution graph rendered when server-only `GITHUB_TOKEN` is set.
- Dark/light toggle via next-themes: OS preference first, manual choice
  persisted. Loading, empty, error and 404 states. Metadata, sitemap,
  robots. `overflow-x: clip` plus responsive grids for no horizontal scroll.

### Admin
- Supabase Auth login/logout; no public signup UI; setup-required state on
  the login page until env vars exist.
- Middleware guards `/admin/*` (except login); every server action
  re-checks the session and `ADMIN_EMAIL`; RLS enforces the same in DB.
- Dashboard analytics: total page views, most-viewed project, unread
  messages, project/post totals.
- Full CRUD: projects (Supabase Storage image upload, replace deletes the
  old file after save, delete removes the stored image), blog posts with
  live Markdown preview using the public renderer, skills/proficiency,
  timeline items. Draft/published handling; delete confirmations.
- Message inbox: list, mark read, delete, unread badge/count.

### Analytics
- `POST /api/views`: page views and project/blog entity views.
- Salted SHA-256 visitor hash (no raw IP stored), unique constraints
  deduplicate per visitor/day, client session dedupe, atomic counter
  increments via `increment_project_view` / `increment_blog_view` RPCs.

### Database & content
- `supabase/migrations/20261207000001_schema.sql`: all tables
  (site_profile, projects, tags, project_tags, blog_posts, skills,
  timeline_items, messages, page_views, view_events), indexes,
  constraints, updated_at triggers, RLS policies (public read published
  only, public insert messages/analytics only, admin full access),
  `portfolio-images` storage bucket + policies, analytics RPCs.
- `supabase/migrations/20261207000002_seed.sql`: profile, 6 published
  projects with varied tags, 3 published blog posts (code blocks included),
  11 skills, experience/education timeline. Mirrors `src/lib/seed-data.ts`,
  which is only a preview fallback when Supabase env vars are missing.
- Real content only: neutral "WordPress Developer" headline (no Co-Leader /
  Senior Executive title), LeadGen Pro and existing portfolio links,
  editable case-study entries with no invented clients or metrics.
- `public/resume.pdf` and `public/profile.jpg` copied from verified files.

### Docs & config
- `README.md` (features, stack, setup, env vars, Supabase setup,
  GitHub/Vercel deployment, live link), `.env.example`
  (names only, no secrets), `.gitignore` excluding env files.

## Live setup progress

- GitHub repository created and pushed:
  https://github.com/shoykat-dev/shoykat-portfolio (all 79 files on main).
- Supabase free project `shoykat-portfolio` created in Singapore
  (ap-southeast-1), ref `augnlvpjrskmqgrrmmip`. Schema and seed SQL ran
  successfully (profile 1, projects 6, tags 15, project_tags 20,
  blog_posts 3, skills 11, timeline 4, messages 0). The
  `portfolio-images` bucket exists and is public, and public sign-ups
  are disabled. An admin invitation was sent to
  developer.shoykat@gmail.com; admin login verification waits until the
  owner accepts it and sets his own password.
- Vercel project `shoykat-portfolio` was created importing the GitHub
  repo, with `ADMIN_EMAIL`, `GITHUB_USERNAME`,
  `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and
  `NEXT_PUBLIC_SITE_URL` env vars set for Production and Preview
  (`ANALYTICS_SALT` unset).
- Production deployment is live at https://shoykat-portfolio.vercel.app
  (Ready, commit `2e03e46`, verified 2026-12-07). Home, `/projects`
  (6 projects), `/blog` (3 articles), `/resume` and `/admin/login`
  load on the production URL. The previous `shoykat-protfolio`
  project/site was not touched.

## Pending live setup / verification
- Apply `supabase/migrations/20261207000003_hardening.sql` to the live
  Supabase project (idempotent). Code works with the current live schema;
  the migration adds draft-tag RLS, constrained public inserts,
  published-only view counters, least-privilege grants and bucket limits.
- Set a long random `ANALYTICS_SALT` in Vercel (Production + Preview).
  Until then a random per-process salt is used, so view deduplication
  only holds within one server process.
- Live verification of every checklist item on the production URL:
  admin login/logout, CRUD for projects/blog/skills/timeline, image
  upload, contact form → inbox → mark read/delete, analytics counters,
  search/multi-tag filter, dark/light + OS preference, mobile drawer,
  responsive widths 360/768/1024/1440 with no horizontal overflow.
- Confirm final job title (Co-Leader vs Senior Executive) before using it
  anywhere; current copy uses the neutral "WordPress Developer".
- Contribution graph needs a server-only `GITHUB_TOKEN`; without it the
  repositories section still satisfies the bonus wording.

## Verification performed locally

Local verification on 2026-12-07 (no Supabase env vars configured, so
public pages used the seed fallback and admin showed its setup state):

- `npm install` — 491 packages installed successfully.
- `npm run typecheck` — clean, no errors.
- `npm run lint` — clean, no errors or warnings.
- `npm run build` — production build succeeded; all 25 routes listed.
- Route smoke tests against `npm run start` (port 3100): `/`, `/projects`,
  filtered `/projects?q=woocommerce&tags=wordpress&tags=woocommerce`
  (match present, non-match excluded), `/projects/leadgen-pro`
  (architecture/challenges/live/GitHub sections present), `/blog`,
  `/blog?category=WordPress`, `/blog/wordpress-speed-checklist`
  (syntax-highlighting classes + reading time present), `/resume`,
  `/admin/login` (honest setup-required state), `/sitemap.xml`,
  `/robots.txt`, `/resume.pdf`, `/profile.jpg` all returned 200;
  `/admin` and `/admin/projects` returned 307 to `/admin/login?setup=1`;
  unknown route returned the 404 page.
- `POST /api/views` without Supabase returned
  `{"ok":false,"setupRequired":true}` instead of pretending to record.
- GitHub section loaded live repositories for `shoykat-dev` during the
  home-page smoke test.
- Requirement checklist remains 97 unticked / 0 ticked items, per its
  live-verification rule.

Local success does not tick any live checklist item.

## Audit-fix pass (local, 2026-12-07)

Seed fallback now applies only when Supabase is unconfigured; configured
query errors throw/log instead of resurrecting seed content. CRUD verifies
exactly one affected row, tag sync dedupes/checks/restores, image URLs are
allow-listed with SVG-upload disallowed and shared-image reference checks,
the mobile drawer traps focus, `ADMIN_EMAIL` fails closed, GitHub loading
is Suspense-wrapped with a timeout and distinct error/empty states, view
tracking validates published entities and only marks success after the
server confirms, and accessibility/print/metadata issues from the audit
were addressed. Typecheck, lint and production build pass locally; live
verification is still pending per the checklist rule.


## Professional redesign pass (local, 2026-12-15)

Implemented locally only; not committed, pushed or deployed in this pass, and
the live database has not been updated yet.

- Distinct royal indigo/blue + amber editorial design (cool ivory light theme,
  charcoal-navy dark theme, Georgia display headings), deliberately different
  from the reference portfolio's colours, copy, visuals and layout details.
- Header monogram, home-section scrollspy, Blog CTA, segmented theme toggle
  and accessible mobile drawer with section + route links.
- Hero availability badge, gradient name, typing roles, three CTAs, accessible
  resume PDF modal, distinctive photo frame and floating skill buttons that
  scroll to/highlight skills.
- Dynamic stats from published project/skill/article counts plus BSc CSE
  running status; About/education/focus areas; accessible experience tabs;
  services cards; client-side project filter pills; category skill cards;
  restyled GitHub section; richer footer and back-to-top.
- Blog cards/detail show covers (with category fallback), author, views,
  likes and comments. Likes/comments are database-backed through
  `/api/blog/like` and `/api/blog/comments`, with salted visitor hashes,
  validation, honeypot, burst limiting and duplicate guards. Admin comment
  moderation lives at `/admin/comments`; dashboard analytics include likes
  and approved comments when the migration is present.
- Split contact panel with copy-email feedback, phone, location, GitHub, CV
  download and the existing database-backed form on home and `/contact`.
- Original indigo/amber geometric SVG covers refreshed for all projects and
  added for the three seeded blog posts.
- New idempotent migration
  `supabase/migrations/20261215000004_redesign_engagement.sql` adds profile
  phone/availability, corrects Personal Portfolio links, creates
  `blog_likes`/`blog_comments`, indexes, RLS, least-privilege grants and safe
  public views. The same schema is folded into the base schema/seed for fresh
  setups. Code tolerates the pre-migration live DB.
- Remaining live blockers are unchanged: Supabase login is required to apply
  hardening + redesign migrations and verify admin CRUD/moderation; deployment
  and live responsive/checklist verification still need to happen before any
  checklist item is ticked.
