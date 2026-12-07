-- Portfolio Project hardening migration.
-- Apply this to the EXISTING live Supabase project (SQL Editor) after
-- 20261207000001_schema.sql and 20261207000002_seed.sql. It is idempotent
-- and safe to re-run. The application code also works before this is
-- applied; this closes the remaining database-level gaps:
--   * draft project tags no longer leak through tags/project_tags
--   * public inserts (messages, page views, view events) are constrained
--   * view-counter RPCs only increment published content
--   * is_admin() compares emails case-insensitively
--   * table grants are least-privilege (RLS still applies on top)
--   * storage bucket enforces size/type limits (no SVG uploads)

-- Admin identity check, case-insensitive.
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

-- Extra column constraints (added only if missing).
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'messages_email_length') then
    alter table public.messages
      add constraint messages_email_length check (char_length(email) between 3 and 254);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'messages_subject_length') then
    alter table public.messages
      add constraint messages_subject_length check (char_length(subject) <= 160);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'page_views_path_shape') then
    alter table public.page_views
      add constraint page_views_path_shape check (
        char_length(path) between 1 and 200
        and left(path, 1) = '/'
        and left(path, 2) <> '//'
        and position('..' in path) = 0
        and position('\' in path) = 0
      );
  end if;
  if not exists (select 1 from pg_constraint where conname = 'page_views_visitor_hash_shape') then
    alter table public.page_views
      add constraint page_views_visitor_hash_shape check (visitor_hash ~ '^[0-9a-f]{64}$');
  end if;
  if not exists (select 1 from pg_constraint where conname = 'view_events_slug_shape') then
    alter table public.view_events
      add constraint view_events_slug_shape check (
        char_length(entity_slug) <= 120
        and entity_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
      );
  end if;
  if not exists (select 1 from pg_constraint where conname = 'view_events_visitor_hash_shape') then
    alter table public.view_events
      add constraint view_events_visitor_hash_shape check (visitor_hash ~ '^[0-9a-f]{64}$');
  end if;
end;
$$;

-- View counters: published content only.
create or replace function public.increment_project_view(p_slug text)
returns void
language sql
security definer
set search_path = public
as $$
  update public.projects
  set view_count = view_count + 1
  where slug = p_slug and status = 'published';
$$;

create or replace function public.increment_blog_view(p_slug text)
returns void
language sql
security definer
set search_path = public
as $$
  update public.blog_posts
  set view_count = view_count + 1
  where slug = p_slug and status = 'published';
$$;

revoke execute on function public.increment_project_view(text) from public;
revoke execute on function public.increment_blog_view(text) from public;
grant execute on function public.increment_project_view(text) to anon, authenticated;
grant execute on function public.increment_blog_view(text) to anon, authenticated;

-- RLS: tags/project_tags must not leak draft projects.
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

-- RLS: constrained public inserts.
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

-- Storage bucket limits: 5 MB, raster images only (no SVG upload).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-images', 'portfolio-images', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
