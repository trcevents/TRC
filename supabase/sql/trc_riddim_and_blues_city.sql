-- TRC Events only. Applied 2026-12-02.
-- Riddim & Blues Sundays (/riddim-and-blues) reads and writes song pairings
-- through Sing Ova's existing functions (sos_feed, sos_submit_pairing,
-- sos_toggle_heart), which key everything on a sos_cities row. This adds that
-- row. Nothing else changes: no schema, no policies, no functions.
-- Idempotent: safe to re-run.
--   supabase db query --linked -f supabase/sql/trc_riddim_and_blues_city.sql
--
-- Until this runs the page still works but says "Song submissions open soon".
-- To moderate the new pairings, a super admin uses /sing-ova-sundays-admin and
-- picks "Riddim & Blues Sundays" (city admins added for Chicago do not see it
-- unless given a row for this city there).
insert into public.sos_cities
  (slug, name, status, launch_date, venue_name, venue_address, hours_label, timezone)
values
  ('riddim-and-blues', 'Riddim & Blues Sundays', 'published', date '2027-02-21',
   'Privilege Restaurant & Bar', '6947 S South Chicago Ave, Chicago, IL 60637', null, 'America/Chicago')
on conflict (slug) do nothing;

select slug, name, status, launch_date, to_char(launch_date, 'FMDay') as weekday
from public.sos_cities order by slug;
