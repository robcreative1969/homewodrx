-- Scheduled blog posts (Rob, 2026-12-01): a published post dated in the future stays
-- hidden from visitors until that day (New York time), then appears on its own.

begin;

drop policy if exists blog_posts_public_read on public.blog_posts;
create policy blog_posts_public_read on public.blog_posts
  for select using (
    (status = 'published' and date <= (now() at time zone 'America/New_York')::date)
    or public.is_admin()
  );

-- Slugs the public site must hide: drafts, and posts scheduled for a later day.
create or replace function public.blog_draft_slugs()
returns setof text
language sql
stable
security definer
set search_path = ''
as $$
  select slug from public.blog_posts
  where status = 'draft' or date > (now() at time zone 'America/New_York')::date;
$$;

commit;
