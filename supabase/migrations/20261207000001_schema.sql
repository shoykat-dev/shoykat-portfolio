-- Portfolio Project schema: tables, indexes, RLS, storage, analytics RPCs.
-- Run this in the Supabase SQL editor (or `supabase db push`), then run the seed migration.

create extension if not exists pgcrypto;

-- Admin identity check used by RLS policies.
-- If the admin account uses a different email, change it here before running.
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce(
    (auth.jwt() ->> 'email') = 'developer.shoykat@gmail.com',
    false
  );
$$;

create table if not exists public.site_profile (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  headline text not null,
  bio text not null default '',
  location text not null default '',
  email text not null,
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
  email text not null check (position('@' in email) > 1),
  subject text not null default '',
  message text not null check (char_length(message) between 10 and 5000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.page_views (
  id uuid primary key default gen_random_uuid(),
  path text not null,
  visitor_hash text not null,
  view_date date not null default current_date,
  created_at timestamptz not null default now(),
  unique (path, visitor_hash, view_date)
);

create table if not exists public.view_events (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null check (entity_type in ('project', 'blog')),
  entity_slug text not null,
  visitor_hash text not null,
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
  update public.projects set view_count = view_count + 1 where slug = p_slug;
$$;

create or replace function public.increment_blog_view(p_slug text)
returns void
language sql
security definer
set search_path = public
as $$
  update public.blog_posts set view_count = view_count + 1 where slug = p_slug;
$$;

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

drop policy if exists "public read tags" on public.tags;
create policy "public read tags" on public.tags for select using (true);

drop policy if exists "public read project tags" on public.project_tags;
create policy "public read project tags" on public.project_tags for select using (true);

drop policy if exists "public read published blog" on public.blog_posts;
create policy "public read published blog" on public.blog_posts
  for select using (status = 'published' or public.is_admin());

drop policy if exists "public read skills" on public.skills;
create policy "public read skills" on public.skills for select using (true);

drop policy if exists "public read timeline" on public.timeline_items;
create policy "public read timeline" on public.timeline_items for select using (true);

-- Public writes: contact messages and analytics events only.
drop policy if exists "public insert messages" on public.messages;
create policy "public insert messages" on public.messages for insert with check (true);

drop policy if exists "public insert page views" on public.page_views;
create policy "public insert page views" on public.page_views for insert with check (true);

drop policy if exists "public insert view events" on public.view_events;
create policy "public insert view events" on public.view_events for insert with check (true);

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

-- Storage bucket for project images: public read, admin write.
insert into storage.buckets (id, name, public)
values ('portfolio-images', 'portfolio-images', true)
on conflict (id) do update set public = true;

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
