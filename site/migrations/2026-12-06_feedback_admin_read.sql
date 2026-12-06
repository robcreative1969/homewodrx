-- Feedback: let any site admin read it (was hard-wired to one email, so the admin
-- account couldn't see anything in Admin > Feedback). Submitting stays open to everyone.
drop policy if exists "Admins can read feedback" on feedback;
create policy "Admins can read feedback" on feedback
  for select to authenticated
  using (public.is_admin());

select policyname, cmd, qual from pg_policies where tablename = 'feedback';
