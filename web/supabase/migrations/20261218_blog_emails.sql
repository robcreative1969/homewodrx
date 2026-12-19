-- Automatic blog emails + tomorrow's catch-up email (Rob's go, Dec 18 2026).
-- Run AFTER the updated send-broadcast and welcome-series edge functions are deployed.
--
-- 1. blog_emails: one row per blog post that has gone out by email, so a post is never sent
--    twice. Only the edge function (service role) reads or writes it: RLS on, no policies.
-- 2. A Tuesday job at 16:00 UTC (Rob, Dec 19: Tuesdays only) (11am New York in winter, noon in summer) that sends the oldest
--    published post from Dec 14 2026 on that hasn't gone out yet. One post per day at most.
-- 3. A one-off job at 14:00 UTC on Dec 19 (9am New York) that sends the "thanks for joining
--    early" email to existing members, then removes itself.
-- Both jobs copy the Daily 20 job's call, secret included, so the secret never appears here.

create table if not exists public.blog_emails (
  slug text primary key,
  status text not null check (status in ('sending', 'sent', 'failed')),
  recipients integer not null default 0,
  sent_at timestamptz,
  note text,
  created_at timestamptz not null default now()
);

alter table public.blog_emails enable row level security;

select cron.unschedule('blog-emails') where exists (select 1 from cron.job where jobname = 'blog-emails');
select cron.schedule(
  'blog-emails',
  '0 16 * * 2',
  (select replace(command, '/functions/v1/daily-wod-digest', '/functions/v1/send-broadcast')
     from cron.job where jobname = 'daily-wod-digest')
);

select cron.unschedule('welcome-catchup') where exists (select 1 from cron.job where jobname = 'welcome-catchup');
select cron.schedule(
  'welcome-catchup',
  '0 14 19 12 *',
  (select replace(replace(command, '/functions/v1/daily-wod-digest', '/functions/v1/welcome-series'),
                  '''{}''::jsonb', '''{"catchup":"send"}''::jsonb')
          || E'\nselect cron.unschedule(''welcome-catchup'');'
     from cron.job where jobname = 'daily-wod-digest')
);

-- Check: both jobs should show, with the right function names.
select jobname, schedule,
       command like '%/functions/v1/send-broadcast%' as blog_job_ok,
       command like '%welcome-series%' and command like '%catchup%' as catchup_job_ok
from cron.job where jobname in ('blog-emails', 'welcome-catchup');
