-- Dec 20 2026: premium switch (testing) + activity colors. Additive only; safe to run twice.

-- 1. Activity colors and your own activities, on your profile.
--    activity_colors: {"hike": "green", "other:peloton strength": "purple"}
--    my_activities:   ["Peloton Strength", "Pickleball"]
alter table public.profiles add column if not exists activity_colors jsonb not null default '{}'::jsonb;
alter table public.profiles add column if not exists my_activities jsonb not null default '[]'::jsonb;

-- 2. Premium switch. One row per person who has premium. Members can read their own row;
--    nobody can write it from the site (no insert/update/delete policies): only the SQL
--    Editor or server code with the service key. Off for everyone until a row says otherwise.
create table if not exists public.entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  premium boolean not null default false,
  note text,
  updated_at timestamptz not null default now()
);
alter table public.entitlements enable row level security;
drop policy if exists "Read own entitlements" on public.entitlements;
create policy "Read own entitlements" on public.entitlements
  for select to authenticated using (auth.uid() = user_id);

-- Testing: Rob's account and his test account.
insert into public.entitlements (user_id, premium, note) values
  ('95c32e36-2501-4e0d-ac0d-345a25e8928e', true, 'Rob: premium testing'),
  ('d129c225-82d0-4c18-9ef5-1e747d11b454', true, 'Rob test account: premium testing')
on conflict (user_id) do update set premium = excluded.premium, note = excluded.note, updated_at = now();

-- Check: two rows, both premium; and the two new profile columns.
select e.user_id, e.premium, e.note from public.entitlements e;
select count(*) filter (where column_name in ('activity_colors', 'my_activities')) as new_columns
from information_schema.columns where table_schema = 'public' and table_name = 'profiles';
