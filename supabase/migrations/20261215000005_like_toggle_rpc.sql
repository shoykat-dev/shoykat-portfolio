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
