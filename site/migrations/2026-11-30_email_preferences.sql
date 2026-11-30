-- ============================================================================
-- Email preferences for sign-ups without an account (Nov 30, 2026)
-- Run this BEFORE deploying the updated subscribe, daily-wod-digest and
-- send-broadcast functions. Safe to run more than once.
--
-- One row per address with a switch for each email:
--   daily = The Daily 20, blog = new blog posts, news = HomeWODRx news.
-- first_sent_at = when they got their first Daily 20 (the welcome line goes out once).
-- "source" stays as the box they first signed up from.
-- ============================================================================

do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'email_subscribers' and column_name = 'daily'
  ) then
    alter table public.email_subscribers
      add column daily boolean not null default false,
      add column blog boolean not null default false,
      add column news boolean not null default false,
      add column first_sent_at timestamptz;

    -- Carry over what each existing sign-up asked for (first run only).
    update public.email_subscribers set daily = true where source = 'homepage_digest';
    update public.email_subscribers set blog = true where source = 'blog';
  end if;
end $$;

-- One row per address: fold any duplicates into the oldest row, then remove the rest.
with agg as (
  select lower(email) as e, bool_or(daily) as d, bool_or(blog) as b, bool_or(news) as n,
         (array_agg(id order by subscribed_at))[1] as keep_id
  from public.email_subscribers
  group by lower(email)
)
update public.email_subscribers s
set daily = agg.d, blog = agg.b, news = agg.n
from agg
where s.id = agg.keep_id;

delete from public.email_subscribers s
where exists (
  select 1 from public.email_subscribers o
  where lower(o.email) = lower(s.email) and o.subscribed_at < s.subscribed_at
);

create unique index if not exists email_subscribers_email_lower on public.email_subscribers (lower(email));
