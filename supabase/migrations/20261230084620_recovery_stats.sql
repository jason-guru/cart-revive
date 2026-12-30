create function public.store_recovery_stats(p_store uuid, p_since timestamptz)
returns table (
  abandoned_carts bigint,
  reminders_sent bigint,
  recovered_orders bigint,
  recovered_revenue numeric,
  reminder_orders bigint,
  reminder_revenue numeric
)
language sql stable security definer set search_path = ''
as $$
  select
    (select count(*) from public.carts c
      where c.store_id = s.id and c.abandoned_at >= p_since),
    (select count(*) from public.recovery_messages m
      join public.carts c on c.id = m.cart_id
      where c.store_id = s.id and m.status = 'sent' and m.sent_at >= p_since),
    count(r.id),
    coalesce(sum(r.order_total), 0),
    count(r.id) filter (where r.recovered_by is not null),
    coalesce(sum(r.order_total) filter (where r.recovered_by is not null), 0)
  from public.stores s
  left join public.carts r
    on r.store_id = s.id and r.status = 'recovered' and r.ordered_at >= p_since
  where s.id = p_store and public.is_member(s.workspace_id)
  group by s.id;
$$;

revoke execute on function public.store_recovery_stats(uuid, timestamptz) from public, anon;
grant execute on function public.store_recovery_stats(uuid, timestamptz) to authenticated;
