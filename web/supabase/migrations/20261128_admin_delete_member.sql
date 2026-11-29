-- Admin: delete a member from the Members page.
-- DRAFT for Rob to review. Run it once in Supabase > SQL Editor. Safe to re-run.
--
-- What it does
--   Adds one function, admin_delete_member(member id). It only works when the person
--   calling it is an admin. It refuses to delete your own account or another admin.
--   It removes the member's email from the Daily 20 list, then deletes the account,
--   which also deletes everything tied to it: profile, logged results, saved workouts,
--   lift PRs. It can't be undone.
--
-- Nothing else changes. Logged-out visitors and regular members can't run it.

create or replace function public.admin_delete_member(target uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  em text;
begin
  if not public.is_admin() then
    raise exception 'Only admins can delete members';
  end if;
  if target = auth.uid() then
    raise exception 'You can''t delete your own account here';
  end if;
  if exists (select 1 from public.profiles where id = target and is_admin = true) then
    raise exception 'Admins can''t be deleted here';
  end if;

  select email into em from auth.users where id = target;
  if em is null then
    raise exception 'No member with that id';
  end if;

  delete from public.email_subscribers where lower(email) = lower(em);
  delete from auth.users where id = target;  -- cascades to profiles, results, saved_workouts, lift_prs
end $$;

revoke execute on function public.admin_delete_member(uuid) from public, anon;
grant execute on function public.admin_delete_member(uuid) to authenticated;
