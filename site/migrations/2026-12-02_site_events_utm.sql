-- HomeWODRx site metrics: record UTM tags (utm_source, utm_medium, utm_campaign) from the
-- landing link, so visits from apps that send no referrer (Instagram, TikTok) still show
-- where they came from. Approved by Rob 2026-12-02 ("yes").
--
-- Rob pastes this into the Supabase SQL editor himself, BEFORE the code from the
-- utm-tags branch goes live (the new code sends the new p_utm_* values; the old code and
-- the old site keep working after this, because the new values default to null).
--
-- Safety check first: this replaces log_site_event(), so it stops (and changes nothing)
-- if the live function isn't exactly the 2026-11-20 version it was written against.
-- Same privacy rules as before: tags are short plain words, nothing personal.

begin;

do $check$
declare
  current_md5 text;
begin
  select md5(prosrc) into current_md5
  from pg_proc
  where oid = 'public.log_site_event(text, text, text, text, text, text, integer)'::regprocedure;
  if current_md5 is distinct from '6c75da74ab03e63f98d4fb0eba9a63b3' then
    raise exception 'log_site_event() is not the 2026-11-20 version (md5 %). Nothing was changed; ask Claude to update this script.', current_md5;
  end if;
end
$check$;

alter table public.site_events
  add column if not exists utm_source   text,   -- e.g. instagram
  add column if not exists utm_medium   text,   -- e.g. social, bio
  add column if not exists utm_campaign text;   -- e.g. daily20

-- A new parameter list means a new function; drop the old one so there is only one.
drop function public.log_site_event(text, text, text, text, text, text, integer);

create function public.log_site_event(
  p_kind text, p_host text, p_path text, p_referrer text default null,
  p_device text default null, p_query text default null, p_results integer default null,
  p_utm_source text default null, p_utm_medium text default null, p_utm_campaign text default null
) returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  hdr   json := coalesce(nullif(current_setting('request.headers', true), '')::json, '{}'::json);
  ua    text := left(coalesce(hdr->>'user-agent', ''), 400);
  ip    text := split_part(coalesce(hdr->>'x-forwarded-for', hdr->>'x-real-ip', ''), ',', 1);
  s     text;
  ref   text;
begin
  -- Ignore bots and anything malformed.
  if ua = '' or ua ~* '(bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python)' then return; end if;
  if p_kind not in ('view', 'search') then return; end if;
  if p_host is null or p_host !~ '^[a-z0-9.-]{3,80}$' then return; end if;
  if p_path is null or left(p_path, 1) <> '/' or length(p_path) > 300 then return; end if;

  insert into public.site_event_salts (day) values (current_date) on conflict (day) do nothing;
  delete from public.site_event_salts where day < current_date - 1;
  select salt into s from public.site_event_salts where day = current_date;

  ref := lower(substring(coalesce(p_referrer, '') from '^https?://(?:www\.)?([^/:?#]+)'));
  if ref = p_host or ref = '' or ref = replace(p_host, 'www.', '') then ref := null; end if;

  insert into public.site_events (kind, host, path, referrer, device, country, visitor, query, results, utm_source, utm_medium, utm_campaign)
  values (
    p_kind,
    p_host,
    split_part(split_part(p_path, '?', 1), '#', 1),
    left(ref, 120),
    case when p_device in ('mobile', 'tablet', 'desktop') then p_device end,
    nullif(upper(left(coalesce(hdr->>'cf-ipcountry', ''), 2)), ''),
    case when ip <> '' then left(md5(s || ip || ua), 16) end,
    case when p_kind = 'search' then left(lower(trim(p_query)), 100) end,
    case when p_kind = 'search' then greatest(0, least(p_results, 100000)) end,
    -- Short plain tags only (letters, digits, . _ -); anything else is dropped.
    case when lower(p_utm_source) ~ '^[a-z0-9._-]{1,40}$' then lower(p_utm_source) end,
    case when lower(p_utm_medium) ~ '^[a-z0-9._-]{1,40}$' then lower(p_utm_medium) end,
    case when lower(p_utm_campaign) ~ '^[a-z0-9._-]{1,40}$' then lower(p_utm_campaign) end
  );
end;
$$;

revoke all on function public.log_site_event(text, text, text, text, text, text, integer, text, text, text) from public;
grant execute on function public.log_site_event(text, text, text, text, text, text, integer, text, text, text) to anon, authenticated;

commit;

-- Let the API see the new parameters straight away.
notify pgrst, 'reload schema';

-- Check: should list the three new columns.
select column_name from information_schema.columns
where table_schema = 'public' and table_name = 'site_events' and column_name like 'utm_%'
order by column_name;
