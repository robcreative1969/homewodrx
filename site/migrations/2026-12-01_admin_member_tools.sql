-- Admin member page (Rob's yes, 2026-12-01): admins can remove a single result and
-- change a member's username. Blocking sign-in and the password help email go through
-- the admin-member Edge Function. Admins still never see passwords or health details.

begin;

-- Remove one result (a mistaken or inappropriate entry).
drop policy if exists results_admin_delete on public.results;
create policy results_admin_delete on public.results
  for delete using (public.is_admin());

-- Change a member's username: same rules as the account page (3-24 letters, numbers, _ . -),
-- never one someone else has. Their logged results carry the new name too.
create or replace function public.admin_set_username(p_target uuid, p_username text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  name text := btrim(p_username);
begin
  if not public.is_admin() then
    return 'not allowed';
  end if;
  if name !~ '^[A-Za-z0-9_.-]{3,24}$' then
    return 'Usernames are 3 to 24 letters or numbers (_ . - are fine too).';
  end if;
  if exists (select 1 from public.profiles where lower(username) = lower(name) and id <> p_target) then
    return 'That username is taken.';
  end if;
  update public.profiles set username = name where id = p_target;
  if not found then
    return 'Member not found.';
  end if;
  update public.results set username = name where user_id = p_target;
  return 'ok';
end $$;

revoke execute on function public.admin_set_username(uuid, text) from public, anon;
grant execute on function public.admin_set_username(uuid, text) to authenticated;

commit;
