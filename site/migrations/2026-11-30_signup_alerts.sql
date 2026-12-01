-- New account alert (Rob's yes, 2026-11-30): when a profile is created, ask the
-- signup-alert function to email the admins. pg_net sends it in the background, and
-- any failure is swallowed so it can never stop someone creating an account.
-- Deploy the signup-alert function first.

create extension if not exists pg_net;

create or replace function public.alert_new_member()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  begin
    perform net.http_post(
      url     := 'https://irtppmztpcakanhefljs.supabase.co/functions/v1/signup-alert',
      headers := jsonb_build_object('Content-Type', 'application/json'),
      body    := jsonb_build_object('kind', 'member', 'id', new.id)
    );
  exception when others then
    null;
  end;
  return new;
end;
$$;

revoke execute on function public.alert_new_member() from public, anon, authenticated;

drop trigger if exists on_profile_created_alert on public.profiles;
create trigger on_profile_created_alert
  after insert on public.profiles
  for each row execute procedure public.alert_new_member();
