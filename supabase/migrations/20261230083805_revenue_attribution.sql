alter table public.carts
  add column ordered_at timestamptz,
  add column recovered_by uuid references public.recovery_messages(id) on delete set null;

update public.carts set ordered_at = updated_at
where status in ('purchased', 'recovered') and ordered_at is null;

create index carts_store_recovered on public.carts (store_id, ordered_at) where status = 'recovered';

drop function public.record_order(uuid, text, text, text, numeric);

create function public.record_order(
  p_store uuid,
  p_event_id text,
  p_cart_id text,
  p_order_id text,
  p_total numeric,
  p_reminder uuid default null
) returns text
language plpgsql set search_path = ''
as $$
begin
  if not public.claim_event(p_store, p_event_id, 'order.placed') then
    return 'duplicate';
  end if;
  insert into public.carts as c (store_id, external_cart_id, status, order_id, order_total, ordered_at)
    values (p_store, p_cart_id, 'purchased', p_order_id, p_total, now())
  on conflict (store_id, external_cart_id) do update set
    status = case when c.abandoned_at is null then 'purchased' else 'recovered' end,
    order_id = excluded.order_id,
    order_total = excluded.order_total,
    ordered_at = excluded.ordered_at,
    recovered_by = (
      select m.id from public.recovery_messages m
      where m.id = p_reminder and m.cart_id = c.id and m.status = 'sent'
    ),
    updated_at = now()
  where c.status in ('active', 'abandoned');
  if not found then
    return 'ignored';
  end if;
  return 'ok';
end;
$$;

revoke execute on function public.record_order(uuid, text, text, text, numeric, uuid) from public, anon, authenticated;
grant execute on function public.record_order(uuid, text, text, text, numeric, uuid) to service_role;
