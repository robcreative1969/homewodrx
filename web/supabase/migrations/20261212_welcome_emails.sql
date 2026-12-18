-- Welcome emails for new accounts (Rob's go, Dec 11 2026).
-- Run AFTER the welcome-series edge function is deployed (Verify JWT off, like signup-alert).
--
-- 1. welcome_emails: one row per member and email, so each email goes only once.
--    Only the edge function (service role) reads or writes it: RLS on, no policies.
-- 2. Everyone who already has an account is marked "existing", so they never get the
--    new-account emails (the confirm reminder included). A catch-up email for them is a separate, by-hand decision.
-- 3. A cron job every 10 minutes. It copies the Daily 20 job's call, secret included,
--    so the secret never appears in this file.

create table if not exists public.welcome_emails (
  user_id uuid not null references public.profiles(id) on delete cascade,
  step text not null check (step in ('confirm', 'day0', 'day3', 'day7', 'catchup')),
  status text not null check (status in ('sending', 'sent', 'failed', 'skipped', 'existing')),
  sent_at timestamptz,
  note text,
  created_at timestamptz not null default now(),
  primary key (user_id, step)
);

alter table public.welcome_emails enable row level security;

insert into public.welcome_emails (user_id, step, status)
select p.id, s.step, 'existing'
from public.profiles p
cross join (values ('confirm'), ('day0'), ('day3'), ('day7')) as s(step)
on conflict do nothing;

select cron.unschedule('welcome-series') where exists (select 1 from cron.job where jobname = 'welcome-series');

select cron.schedule(
  'welcome-series',
  '*/10 * * * *',
  (select replace(command, '/functions/v1/daily-wod-digest', '/functions/v1/welcome-series')
     from cron.job where jobname = 'daily-wod-digest')
);
