-- Welcome email 1 on signup, the rest once a day in the morning (Rob, Dec 20 2026).
-- Run AFTER the new welcome-series function is deployed.
--
-- 1. When someone confirms their email address (the code step of signup), the database
--    asks welcome-series to send their welcome email right away. Like the new-member
--    alert, pg_net sends it in the background and any failure is swallowed, so it can
--    never stop someone signing up. The daily run below sends it if this call fails.
-- 2. The welcome-series job goes from hourly to once a day at 10am Eastern (15:00 UTC).

create or replace function public.welcome_on_confirm()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email_confirmed_at is not null
     and (tg_op = 'INSERT' or old.email_confirmed_at is null) then
    begin
      perform net.http_post(
        url     := 'https://irtppmztpcakanhefljs.supabase.co/functions/v1/welcome-series',
        headers := jsonb_build_object('Content-Type', 'application/json'),
        body    := jsonb_build_object('kind', 'confirmed', 'id', new.id)
      );
    exception when others then
      null;
    end;
  end if;
  return new;
end;
$$;

revoke execute on function public.welcome_on_confirm() from public, anon, authenticated;

drop trigger if exists on_auth_user_confirmed_welcome on auth.users;
create trigger on_auth_user_confirmed_welcome
  after insert or update of email_confirmed_at on auth.users
  for each row execute procedure public.welcome_on_confirm();

select cron.alter_job(jobid, schedule := '0 15 * * *')
from cron.job where jobname = 'welcome-series';

select jobname, schedule from cron.job where jobname = 'welcome-series';
