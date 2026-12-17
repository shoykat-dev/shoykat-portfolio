-- Portfolio Project schema: tables, indexes, RLS, storage, analytics RPCs.
-- Run this in the Supabase SQL editor (or `supabase db push`), then run the
-- seed migration, then 20261207000003_hardening.sql and
-- 20261215000004_redesign_engagement.sql. The later files are idempotent
-- and required for existing databases; fresh databases also run them in
-- order so every environment converges on the same schema.

create extension if not exists pgcrypto;

-- Admin identity check used by RLS policies.
-- If the admin account uses a different email, change it here before running.
create or replace function public.is_admin()
returns boolean
language sql
stable
set search_path = public, auth
as $$
  select coalesce(
    lower(trim(auth.jwt() ->> 'email')) = 'developer.shoykat@gmail.com',
    false
  );
$$;

revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create table if not exists public.site_profile (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  headline text not null,
  bio text not null default '',
  location text not null default '',
  email text not null,
  phone text not null default '+880 1727-340043',
  availability text not null default 'Available for WordPress and WooCommerce projects',
  github_username text not null,
  resume_url text,
  photo_url text,
  socials jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null default '',
  description text not null default '',
  architecture_notes text not null default '',
  challenges text not null default '',
  cover_image_url text,
  live_url text,
  github_url text,
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  view_count integer not null default 0 check (view_count >= 0),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.project_tags (
  project_id uuid not null references public.projects(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  primary key (project_id, tag_id)
);

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  content_md text not null default '',
  cover_image_url text,
  category text not null default 'General',
  tags text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'published')),
  view_count integer not null default 0 check (view_count >= 0),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'General',
  proficiency integer not null default 0 check (proficiency between 0 and 100),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.timeline_items (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('experience', 'education')),
  title text not null,
  organization text not null,
  location text,
  start_date date not null,
  end_date date,
  is_current boolean not null default false,
  summary text not null default '',
  details text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or end_date >= start_date)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (position('@' in email) > 1 and char_length(email) between 3 and 254),
  subject text not null default '' check (char_length(subject) <= 160),
  message text not null check (char_length(message) between 10 and 5000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.page_views (
  id uuid primary key default gen_random_uuid(),
  path text not null check (
    char_length(path) between 1 and 200
    and left(path, 1) = '/'
    and left(path, 2) <> '//'
    and position('..' in path) = 0
    and position('\' in path) = 0
  ),
  visitor_hash text not null check (visitor_hash ~ '^[0-9a-f]{64}$'),
  view_date date not null default current_date,
  created_at timestamptz not null default now(),
  unique (path, visitor_hash, view_date)
);

create table if not exists public.view_events (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null check (entity_type in ('project', 'blog')),
  entity_slug text not null check (
    char_length(entity_slug) <= 120
    and entity_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
  ),
  visitor_hash text not null check (visitor_hash ~ '^[0-9a-f]{64}$'),
  view_date date not null default current_date,
  created_at timestamptz not null default now(),
  unique (entity_type, entity_slug, visitor_hash, view_date)
);

create index if not exists projects_status_sort_idx on public.projects (status, sort_order);
create index if not exists projects_view_count_idx on public.projects (view_count desc);
create index if not exists blog_posts_status_published_idx on public.blog_posts (status, published_at desc);
create index if not exists blog_posts_category_idx on public.blog_posts (category);
create index if not exists skills_sort_idx on public.skills (sort_order);
create index if not exists timeline_sort_idx on public.timeline_items (sort_order, start_date desc);
create index if not exists messages_read_created_idx on public.messages (is_read, created_at desc);
create index if not exists page_views_date_idx on public.page_views (view_date);

-- Keep updated_at fresh.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array['site_profile', 'projects', 'blog_posts', 'skills', 'timeline_items']
  loop
    execute format('drop trigger if exists %I_set_updated_at on public.%I', t, t);
    execute format(
      'create trigger %I_set_updated_at before update on public.%I
       for each row execute function public.set_updated_at()', t, t);
  end loop;
end;
$$;

-- Atomic view-counter increments (called only after a deduplicated view event).
create or replace function public.increment_project_view(p_slug text)
returns void
language sql
security definer
set search_path = public
as $$
  update public.projects set view_count = view_count + 1 where slug = p_slug and status = 'published';
$$;

create or replace function public.increment_blog_view(p_slug text)
returns void
language sql
security definer
set search_path = public
as $$
  update public.blog_posts set view_count = view_count + 1 where slug = p_slug and status = 'published';
$$;

revoke execute on function public.increment_project_view(text) from public;
revoke execute on function public.increment_blog_view(text) from public;
grant execute on function public.increment_project_view(text) to anon, authenticated;
grant execute on function public.increment_blog_view(text) to anon, authenticated;

-- Row Level Security -------------------------------------------------------
alter table public.site_profile enable row level security;
alter table public.projects enable row level security;
alter table public.tags enable row level security;
alter table public.project_tags enable row level security;
alter table public.blog_posts enable row level security;
alter table public.skills enable row level security;
alter table public.timeline_items enable row level security;
alter table public.messages enable row level security;
alter table public.page_views enable row level security;
alter table public.view_events enable row level security;

-- Public reads: published content only.
drop policy if exists "public read profile" on public.site_profile;
create policy "public read profile" on public.site_profile for select using (true);

drop policy if exists "public read published projects" on public.projects;
create policy "public read published projects" on public.projects
  for select using (status = 'published' or public.is_admin());

-- Tags/project_tags must not leak draft projects.
drop policy if exists "public read tags" on public.tags;
create policy "public read tags" on public.tags
  for select using (
    public.is_admin()
    or exists (
      select 1
      from public.project_tags pt
      join public.projects p on p.id = pt.project_id
      where pt.tag_id = tags.id and p.status = 'published'
    )
  );

drop policy if exists "public read project tags" on public.project_tags;
create policy "public read project tags" on public.project_tags
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.projects p
      where p.id = project_tags.project_id and p.status = 'published'
    )
  );

drop policy if exists "public read published blog" on public.blog_posts;
create policy "public read published blog" on public.blog_posts
  for select using (status = 'published' or public.is_admin());

drop policy if exists "public read skills" on public.skills;
create policy "public read skills" on public.skills for select using (true);

drop policy if exists "public read timeline" on public.timeline_items;
create policy "public read timeline" on public.timeline_items for select using (true);

-- Public writes: contact messages and analytics events only.
drop policy if exists "public insert messages" on public.messages;
create policy "public insert messages" on public.messages
  for insert with check (
    is_read = false
    and char_length(name) between 2 and 120
    and char_length(email) between 3 and 254
    and position('@' in email) > 1
    and char_length(subject) <= 160
    and char_length(message) between 10 and 5000
  );

drop policy if exists "public insert page views" on public.page_views;
create policy "public insert page views" on public.page_views
  for insert with check (
    char_length(path) between 1 and 200
    and left(path, 1) = '/'
    and left(path, 2) <> '//'
    and position('..' in path) = 0
    and position('\' in path) = 0
    and path <> '/admin'
    and path not like '/admin/%'
    and visitor_hash ~ '^[0-9a-f]{64}$'
    and view_date = current_date
  );

drop policy if exists "public insert view events" on public.view_events;
create policy "public insert view events" on public.view_events
  for insert with check (
    char_length(entity_slug) <= 120
    and entity_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    and visitor_hash ~ '^[0-9a-f]{64}$'
    and view_date = current_date
    and (
      (entity_type = 'project' and exists (
        select 1 from public.projects p
        where p.slug = entity_slug and p.status = 'published'
      ))
      or (entity_type = 'blog' and exists (
        select 1 from public.blog_posts b
        where b.slug = entity_slug and b.status = 'published'
      ))
    )
  );

-- Admin full access on every table.
do $$
declare
  t text;
begin
  foreach t in array array[
    'site_profile', 'projects', 'tags', 'project_tags', 'blog_posts',
    'skills', 'timeline_items', 'messages', 'page_views', 'view_events'
  ]
  loop
    execute format('drop policy if exists "admin full access" on public.%I', t);
    execute format(
      'create policy "admin full access" on public.%I
       for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end;
$$;

-- Least-privilege table grants (RLS policies still decide row access).
revoke all on table
  public.site_profile, public.projects, public.tags, public.project_tags,
  public.blog_posts, public.skills, public.timeline_items, public.messages,
  public.page_views, public.view_events
from anon, authenticated;

grant select on table
  public.site_profile, public.projects, public.tags, public.project_tags,
  public.blog_posts, public.skills, public.timeline_items
to anon, authenticated;

grant insert on table public.messages, public.page_views, public.view_events
to anon, authenticated;

grant select, insert, update, delete on table
  public.site_profile, public.projects, public.tags, public.project_tags,
  public.blog_posts, public.skills, public.timeline_items, public.messages,
  public.page_views, public.view_events
to authenticated;

-- Storage bucket for project images: public read, admin write, 5 MB raster only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-images', 'portfolio-images', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

drop policy if exists "public read portfolio images" on storage.objects;
create policy "public read portfolio images" on storage.objects
  for select using (bucket_id = 'portfolio-images');

drop policy if exists "admin insert portfolio images" on storage.objects;
create policy "admin insert portfolio images" on storage.objects
  for insert with check (bucket_id = 'portfolio-images' and public.is_admin());

drop policy if exists "admin update portfolio images" on storage.objects;
create policy "admin update portfolio images" on storage.objects
  for update using (bucket_id = 'portfolio-images' and public.is_admin())
  with check (bucket_id = 'portfolio-images' and public.is_admin());

drop policy if exists "admin delete portfolio images" on storage.objects;
create policy "admin delete portfolio images" on storage.objects
  for delete using (bucket_id = 'portfolio-images' and public.is_admin());

-- Redesign engagement (also in 20261215000004 for existing databases) ----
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
-- Atomic blog like toggle/status. Direct anon DELETE on blog_likes cannot
-- see rows under RLS (no public SELECT policy, by design, so visitor hashes
-- stay private), so toggling goes through these security-definer functions.
-- They only ever act on the exact salted visitor hash supplied by the API
-- for a published post, and never return hashes.

create or replace function public.toggle_blog_like(p_slug text, p_visitor_hash text)
returns table (liked boolean, like_count integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_post_id uuid;
  v_deleted integer;
begin
  if p_visitor_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'invalid visitor hash';
  end if;
  select id into v_post_id from public.blog_posts
  where slug = p_slug and status = 'published';
  if v_post_id is null then
    raise exception 'article not found';
  end if;

  delete from public.blog_likes
  where post_id = v_post_id and visitor_hash = p_visitor_hash;
  get diagnostics v_deleted = row_count;

  if v_deleted = 0 then
    insert into public.blog_likes (post_id, visitor_hash)
    values (v_post_id, p_visitor_hash)
    on conflict (post_id, visitor_hash) do nothing;
    liked := true;
  else
    liked := false;
  end if;

  select count(*)::integer into like_count
  from public.blog_likes where post_id = v_post_id;
  return next;
end;
$$;

create or replace function public.blog_like_status(p_slug text, p_visitor_hash text)
returns table (liked boolean, like_count integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_post_id uuid;
begin
  if p_visitor_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'invalid visitor hash';
  end if;
  select id into v_post_id from public.blog_posts
  where slug = p_slug and status = 'published';
  if v_post_id is null then
    liked := false; like_count := 0; return next; return;
  end if;
  select exists (
    select 1 from public.blog_likes
    where post_id = v_post_id and visitor_hash = p_visitor_hash
  ), (select count(*)::integer from public.blog_likes where post_id = v_post_id)
  into liked, like_count;
  return next;
end;
$$;

revoke all on function public.toggle_blog_like(text, text) from public;
revoke all on function public.blog_like_status(text, text) from public;
grant execute on function public.toggle_blog_like(text, text) to anon, authenticated;
grant execute on function public.blog_like_status(text, text) to anon, authenticated;

-- Anon no longer writes the base table directly; the RPC is the only path.
revoke insert, delete on table public.blog_likes from anon;
