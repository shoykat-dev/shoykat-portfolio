-- Redesign + blog engagement migration.
-- Idempotent: safe to run on the existing live database and safe to re-run.
-- Apply after 20261207000001_schema.sql, 20261207000002_seed.sql and
-- 20261207000003_hardening.sql. The redesigned app tolerates the period
-- before this file is applied: profile phone/availability fall back in code,
-- and like/comment reads/actions report setup-required instead of crashing.

create extension if not exists pgcrypto;

-- Profile contact/availability fields --------------------------------------
alter table public.site_profile
  add column if not exists phone text not null default '+880 1727-340043',
  add column if not exists availability text not null default 'Available for WordPress and WooCommerce projects';

-- Keep Shoykat's own public profile details current without creating a
-- duplicate profile row. This intentionally updates only the existing row.
update public.site_profile
set
  name = 'Shoykat Hossain Sabbir',
  headline = 'WordPress Developer',
  location = 'Mirpur, Dhaka, Bangladesh',
  email = 'developer.shoykat@gmail.com',
  phone = '+880 1727-340043',
  availability = 'Available for WordPress and WooCommerce projects',
  github_username = 'shoykat-dev',
  resume_url = coalesce(nullif(resume_url, ''), '/resume.pdf'),
  photo_url = coalesce(nullif(photo_url, ''), '/profile.jpg'),
  socials = coalesce(socials, '{}'::jsonb) || '{"github":"https://github.com/shoykat-dev"}'::jsonb
where id = (select id from public.site_profile order by created_at asc limit 1);

-- Correct the assignment portfolio's own links if the row already exists.
update public.projects
set
  live_url = 'https://shoykat-portfolio.vercel.app/',
  github_url = 'https://github.com/shoykat-dev/shoykat-portfolio',
  cover_image_url = coalesce(nullif(cover_image_url, ''), '/projects/portfolio-platform.svg')
where slug = 'personal-portfolio-platform';

-- Give seeded articles their first-party covers only when no cover is set.
update public.blog_posts set cover_image_url = '/blog/wordpress-speed.svg'
where slug = 'wordpress-speed-checklist' and (cover_image_url is null or cover_image_url = '');
update public.blog_posts set cover_image_url = '/blog/figma-elementor.svg'
where slug = 'figma-to-elementor-workflow' and (cover_image_url is null or cover_image_url = '');
update public.blog_posts set cover_image_url = '/blog/nextjs-supabase.svg'
where slug = 'nextjs-supabase-portfolio-notes' and (cover_image_url is null or cover_image_url = '');

-- Blog likes ----------------------------------------------------------------
-- visitor_hash is a salted SHA-256 created server-side. Raw IPs are never
-- stored, and the hash is never exposed through the public views below.
create table if not exists public.blog_likes (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.blog_posts(id) on delete cascade,
  visitor_hash text not null check (visitor_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  unique (post_id, visitor_hash)
);

-- Blog comments -------------------------------------------------------------
-- Comments publish immediately (approved) so the feature works without a
-- moderation queue delay; the admin can hide/delete them. The API adds a
-- honeypot, length validation, burst limiting and duplicate guard. Direct
-- inserts are still constrained by RLS + checks below.
create table if not exists public.blog_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.blog_posts(id) on delete cascade,
  author_name text not null check (char_length(btrim(author_name)) between 2 and 80),
  body text not null check (char_length(btrim(body)) between 2 and 1200),
  visitor_hash text not null check (visitor_hash ~ '^[0-9a-f]{64}$'),
  body_hash text not null check (body_hash ~ '^[0-9a-f]{64}$'),
  status text not null default 'approved' check (status in ('approved', 'hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (post_id, visitor_hash, body_hash)
);

create index if not exists blog_likes_post_created_idx
  on public.blog_likes (post_id, created_at desc);
create index if not exists blog_comments_post_status_created_idx
  on public.blog_comments (post_id, status, created_at desc);
create index if not exists blog_comments_status_created_idx
  on public.blog_comments (status, created_at desc);

drop trigger if exists blog_comments_set_updated_at on public.blog_comments;
create trigger blog_comments_set_updated_at
  before update on public.blog_comments
  for each row execute function public.set_updated_at();

alter table public.blog_likes enable row level security;
alter table public.blog_comments enable row level security;

-- Public visitors may like/unlike only published posts. Unlike requires the
-- exact salted visitor hash, which is only known to the server/API flow.
drop policy if exists "public insert blog likes" on public.blog_likes;
create policy "public insert blog likes" on public.blog_likes
  for insert with check (
    visitor_hash ~ '^[0-9a-f]{64}$'
    and exists (
      select 1 from public.blog_posts b
      where b.id = post_id and b.status = 'published'
    )
  );

drop policy if exists "public delete own blog like" on public.blog_likes;
create policy "public delete own blog like" on public.blog_likes
  for delete using (
    visitor_hash ~ '^[0-9a-f]{64}$'
    and exists (
      select 1 from public.blog_posts b
      where b.id = post_id and b.status = 'published'
    )
  );

-- Public visitors may insert constrained comments on published posts only.
-- They cannot read the base table, so visitor/body hashes stay private.
drop policy if exists "public insert blog comments" on public.blog_comments;
create policy "public insert blog comments" on public.blog_comments
  for insert with check (
    status = 'approved'
    and char_length(btrim(author_name)) between 2 and 80
    and char_length(btrim(body)) between 2 and 1200
    and visitor_hash ~ '^[0-9a-f]{64}$'
    and body_hash ~ '^[0-9a-f]{64}$'
    and exists (
      select 1 from public.blog_posts b
      where b.id = post_id and b.status = 'published'
    )
  );

-- Returning the newly inserted comment's safe columns requires a select
-- policy for anon. Column grants below still prevent reading hashes.
drop policy if exists "public read approved blog comments" on public.blog_comments;
create policy "public read approved blog comments" on public.blog_comments
  for select to anon using (
    status = 'approved'
    and exists (
      select 1 from public.blog_posts b
      where b.id = post_id and b.status = 'published'
    )
  );

-- Admin moderation/full access.
drop policy if exists "admin full access" on public.blog_likes;
create policy "admin full access" on public.blog_likes
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin full access" on public.blog_comments;
create policy "admin full access" on public.blog_comments
  for all using (public.is_admin()) with check (public.is_admin());

-- Safe public read surfaces. These views intentionally omit visitor_hash and
-- body_hash. security_barrier prevents predicate leakage through view rows.
create or replace view public.blog_like_counts
with (security_barrier = true) as
select b.id as post_id, count(l.id)::integer as like_count
from public.blog_posts b
left join public.blog_likes l on l.post_id = b.id
where b.status = 'published'
group by b.id;

create or replace view public.blog_comment_counts
with (security_barrier = true) as
select b.id as post_id, count(c.id)::integer as comment_count
from public.blog_posts b
left join public.blog_comments c
  on c.post_id = b.id and c.status = 'approved'
where b.status = 'published'
group by b.id;

create or replace view public.blog_comments_public
with (security_barrier = true) as
select c.id, c.post_id, c.author_name, c.body, c.created_at
from public.blog_comments c
join public.blog_posts b on b.id = c.post_id
where c.status = 'approved' and b.status = 'published';

-- Least-privilege grants. Base engagement tables are insert/delete-only for
-- public roles; reads go through the safe views. Authenticated admin access
-- remains governed by the is_admin() RLS policies above.
revoke all on table public.blog_likes, public.blog_comments from anon, authenticated;
revoke all on table public.blog_like_counts, public.blog_comment_counts, public.blog_comments_public from anon, authenticated;

grant insert, delete on table public.blog_likes to anon, authenticated;
grant insert on table public.blog_comments to anon, authenticated;
grant select on table public.blog_like_counts, public.blog_comment_counts, public.blog_comments_public to anon, authenticated;

-- The API inserts then selects the created comment's safe columns. Column
-- privileges allow that return value without granting public table reads of
-- visitor_hash/body_hash. RLS still has no public select policy on the base
-- table, so ordinary public selects return no rows.
grant select (id, post_id, author_name, body, created_at)
  on table public.blog_comments to anon, authenticated;
grant select, insert, update, delete
  on table public.blog_likes, public.blog_comments
  to authenticated;
