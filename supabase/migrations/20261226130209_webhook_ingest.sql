alter table public.carts rename column recovered_order_id to order_id;
alter table public.carts rename column recovered_total to order_total;
alter table public.carts
  add column last_activity_at timestamptz not null default now(),
  add column updated_at timestamptz not null default now();
alter table public.carts drop constraint carts_status_check;
alter table public.carts add constraint carts_status_check
  check (status in ('active', 'abandoned', 'recovered', 'purchased', 'lost'));

create table public.webhook_events (
  store_id uuid not null references public.stores(id) on delete cascade,
  event_id text not null check (char_length(event_id) between 8 and 64),
  type text not null,
  received_at timestamptz not null default now(),
  primary key (store_id, event_id)
);
alter table public.webhook_events enable row level security;

create function public.claim_event(p_store uuid, p_event_id text, p_type text) returns boolean
language plpgsql set search_path = ''
as $$
begin
  insert into public.webhook_events (store_id, event_id, type)
    values (p_store, p_event_id, p_type)
    on conflict do nothing;
  return found;
end;
$$;

create function public.record_cart(
  p_store uuid,
  p_event_id text,
  p_occurred_at timestamptz,
  p_cart_id text,
  p_items jsonb,
  p_total numeric,
  p_consent boolean,
  p_email text default null,
  p_utm jsonb default null
) returns text
language plpgsql set search_path = ''
as $$
begin
  if not public.claim_event(p_store, p_event_id, 'cart.updated') then
    return 'duplicate';
  end if;
  insert into public.carts as c
    (store_id, external_cart_id, email, consent, items, total, utm, last_activity_at)
    values (p_store, p_cart_id, p_email, p_consent, p_items, p_total, p_utm, p_occurred_at)
  on conflict (store_id, external_cart_id) do update set
    email = coalesce(excluded.email, c.email),
    consent = case when excluded.email is null then c.consent else excluded.consent end,
    items = excluded.items,
    total = excluded.total,
    utm = coalesce(c.utm, excluded.utm),
    status = 'active',
    last_activity_at = excluded.last_activity_at,
    updated_at = now()
  where c.status in ('active', 'abandoned')
    and c.last_activity_at < excluded.last_activity_at;
  if not found then
    return 'ignored';
  end if;
  return 'ok';
end;
$$;

create function public.record_order(
  p_store uuid,
  p_event_id text,
  p_cart_id text,
  p_order_id text,
  p_total numeric
) returns text
language plpgsql set search_path = ''
as $$
begin
  if not public.claim_event(p_store, p_event_id, 'order.placed') then
    return 'duplicate';
  end if;
  insert into public.carts as c (store_id, external_cart_id, status, order_id, order_total)
    values (p_store, p_cart_id, 'purchased', p_order_id, p_total)
  on conflict (store_id, external_cart_id) do update set
    status = case when c.abandoned_at is null then 'purchased' else 'recovered' end,
    order_id = excluded.order_id,
    order_total = excluded.order_total,
    updated_at = now()
  where c.status in ('active', 'abandoned');
  if not found then
    return 'ignored';
  end if;
  return 'ok';
end;
$$;

revoke all on public.webhook_events from anon, authenticated;
grant all on public.webhook_events to service_role;

revoke execute on function public.claim_event(uuid, text, text) from public, anon, authenticated;
revoke execute on function public.record_cart(uuid, text, timestamptz, text, jsonb, numeric, boolean, text, jsonb) from public, anon, authenticated;
revoke execute on function public.record_order(uuid, text, text, text, numeric) from public, anon, authenticated;
grant execute on function public.claim_event(uuid, text, text) to service_role;
grant execute on function public.record_cart(uuid, text, timestamptz, text, jsonb, numeric, boolean, text, jsonb) to service_role;
grant execute on function public.record_order(uuid, text, text, text, numeric) to service_role;
