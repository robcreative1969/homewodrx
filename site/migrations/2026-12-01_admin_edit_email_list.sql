-- Admin can edit who gets which email (Rob's request, 2026-12-01).
-- 1. Admins can change or remove sign-up box entries (email_subscribers).
-- 2. Admins can switch a member's Daily 20 / Blog / News emails, and nothing else
--    on their profile. The account itself is untouched.

begin;

drop policy if exists email_subscribers_admin_update on public.email_subscribers;
create policy email_subscribers_admin_update on public.email_subscribers
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists email_subscribers_admin_delete on public.email_subscribers;
create policy email_subscribers_admin_delete on public.email_subscribers
  for delete using (public.is_admin());

create or replace function public.admin_set_member_emails(p_email text, p_daily boolean, p_blog boolean, p_news boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid;
begin
  if not public.is_admin() then
    return false;
  end if;
  select u.id into uid from auth.users u where lower(u.email) = lower(p_email) limit 1;
  if uid is null then
    return false;
  end if;
  update public.profiles
     set notifications = coalesce(notifications::jsonb, '{}'::jsonb)
       || jsonb_build_object('daily', p_daily, 'blog', p_blog, 'content', p_blog, 'product', p_news)
   where id = uid;
  return found;
end $$;

revoke execute on function public.admin_set_member_emails(text, boolean, boolean, boolean) from public, anon;
grant execute on function public.admin_set_member_emails(text, boolean, boolean, boolean) to authenticated;

commit;
