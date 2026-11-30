-- Къде е дошла поръчката от (gclid / utm_*). Само за наша вътрешна статистика.
-- Изпълни в Supabase → SQL Editor.

alter table public.orders
  add column if not exists traffic_source jsonb;

comment on column public.orders.traffic_source is
  'First-touch traffic source captured in the browser (gclid, utm_*, referrer). Internal reporting only.';

-- Бърза справка: поръчки по източник за последните 30 дни
-- select
--   coalesce(traffic_source->>'utm_source',
--            case when traffic_source->>'gclid' is not null then 'google ads' end,
--            'direct') as source,
--   count(*) as orders,
--   sum(total_price) as revenue
-- from public.orders
-- where created_at > now() - interval '30 days'
-- group by 1
-- order by revenue desc nulls last;
