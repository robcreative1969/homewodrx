-- ============================================================================
-- Daily 20 email for home page sign-ups (Nov 30, 2026)
-- Run this BEFORE deploying the updated daily-wod-digest function.
-- Adds the date a sign-up got their first Daily 20, so the welcome line
-- at the top of the email only goes out once. Safe to run more than once.
-- ============================================================================

alter table public.email_subscribers
  add column if not exists first_sent_at timestamptz;
