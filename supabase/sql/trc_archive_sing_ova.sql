-- TRC Events only. NOT YET APPLIED: needs the owner's OK first.
-- Adds Sing Ova Sundays to the /past-events archive list (trc_past_events).
-- The page also has the same entry in FALLBACK_EVENTS in -past-events-page.tsx.
-- Idempotent: safe to re-run.
insert into public.trc_past_events (slug, name, event_date, date_label, path, description) values
  ('sing-ova-sundays', 'Sing Ova Sundays', '2026-12-02', 'Sunday series at Irie Jerk', '/sing-ova',
   'The reggae x R&B Sunday day party. It was replaced by Riddim & Blues Sundays before it opened.')
on conflict (slug) do nothing;

select slug, name, path from public.trc_past_events order by event_date desc;
