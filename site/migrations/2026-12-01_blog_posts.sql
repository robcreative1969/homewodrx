-- Blog posts in the database, so the admin can list, edit and publish them (Rob, 2026-12-01).
-- The site still reads the post files in web/content/blog; a row here with the same slug
-- replaces the file's version. A new weekly draft arrives as a file and becomes a row the
-- first time it's saved or published in Admin > Blog.
-- Visitors can read published rows only. Admins can read and change everything.

begin;

create table if not exists public.blog_posts (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 120),
  title text not null check (length(title) between 1 and 200),
  excerpt text not null default '' check (length(excerpt) <= 600),
  description text not null default '' check (length(description) <= 600),
  category text not null check (category ~ '^[a-z0-9-]+$'),
  category_label text not null,
  date date not null,
  read_time text not null default '',
  tags text[] not null default '{}',
  toc jsonb not null default '[]'::jsonb,
  body_html text not null default '' check (length(body_html) <= 200000),
  status text not null default 'draft' check (status in ('draft', 'published')),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

alter table public.blog_posts enable row level security;

drop policy if exists blog_posts_public_read on public.blog_posts;
create policy blog_posts_public_read on public.blog_posts
  for select using (status = 'published' or public.is_admin());

drop policy if exists blog_posts_admin_insert on public.blog_posts;
create policy blog_posts_admin_insert on public.blog_posts
  for insert with check (public.is_admin());

drop policy if exists blog_posts_admin_update on public.blog_posts;
create policy blog_posts_admin_update on public.blog_posts
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists blog_posts_admin_delete on public.blog_posts;
create policy blog_posts_admin_delete on public.blog_posts
  for delete using (public.is_admin());

-- Slugs of saved drafts (no content), so the public site can hide a post file that
-- the admin has moved back to draft.
create or replace function public.blog_draft_slugs()
returns setof text
language sql
stable
security definer
set search_path = ''
as $$
  select slug from public.blog_posts where status = 'draft';
$$;
revoke all on function public.blog_draft_slugs() from public;
grant execute on function public.blog_draft_slugs() to anon, authenticated;

grant select on public.blog_posts to anon, authenticated;
grant insert, update, delete on public.blog_posts to authenticated;

commit;
