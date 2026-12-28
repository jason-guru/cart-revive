create table public.recovery_messages (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(id) on delete cascade,
  step smallint not null default 1 check (step between 1 and 3),
  status text not null default 'queued'
    check (status in ('queued', 'sending', 'sent', 'failed', 'cancelled', 'skipped')),
  send_after timestamptz not null default now(),
  attempts smallint not null default 0,
  provider_message_id text,
  error text,
  claimed_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  unique (cart_id, step)
);
create index recovery_messages_due on public.recovery_messages (send_after) where status = 'queued';
alter table public.recovery_messages enable row level security;

create table public.email_suppressions (
  store_id uuid not null references public.stores(id) on delete cascade,
  email text not null check (email = lower(email)),
  reason text not null check (reason in ('unsubscribed', 'bounced', 'complained')),
  created_at timestamptz not null default now(),
  primary key (store_id, email)
);
alter table public.email_suppressions enable row level security;

create function public.mark_abandoned(p_quiet_minutes integer) returns integer
language plpgsql set search_path = ''
as $$
declare
  queued integer;
begin
  with quiet as (
    update public.carts c
      set status = 'abandoned',
          abandoned_at = coalesce(c.abandoned_at, now()),
          updated_at = now()
    where c.status = 'active'
      and c.email is not null
      and c.consent
      and jsonb_array_length(c.items) > 0
      and c.last_activity_at < now() - make_interval(mins => p_quiet_minutes)
    returning c.id
  )
  insert into public.recovery_messages (cart_id)
    select id from quiet
  on conflict (cart_id, step) do nothing;
  get diagnostics queued = row_count;
  return queued;
end;
$$;

create function public.claim_reminders(p_limit integer) returns table (
  message_id uuid,
  email text,
  external_cart_id text,
  items jsonb,
  total numeric,
  store_name text,
  site_url text,
  currency text,
  webhook_secret text
)
language plpgsql set search_path = ''
as $$
#variable_conflict use_column
begin
  update public.recovery_messages
    set status = 'failed', error = 'interrupted while sending'
  where status = 'sending' and claimed_at < now() - interval '10 minutes';

  update public.recovery_messages m
    set status = 'skipped', error = 'unsubscribed'
  from public.carts c
  join public.email_suppressions s on s.store_id = c.store_id and s.email = lower(c.email)
  where m.cart_id = c.id and m.status = 'queued';

  return query
  with due as (
    select m.id
    from public.recovery_messages m
    join public.carts c on c.id = m.cart_id
    where m.status = 'queued'
      and m.send_after <= now()
      and c.status = 'abandoned'
    order by m.send_after
    limit p_limit
    for update of m skip locked
  ),
  claimed as (
    update public.recovery_messages m
      set status = 'sending', claimed_at = now(), attempts = m.attempts + 1
    from due
    where m.id = due.id
    returning m.id, m.cart_id
  )
  select claimed.id, c.email, c.external_cart_id, c.items, c.total,
         s.name, s.site_url, s.currency, k.webhook_secret
  from claimed
  join public.carts c on c.id = claimed.cart_id
  join public.stores s on s.id = c.store_id
  join public.store_secrets k on k.store_id = s.id;
end;
$$;

create function public.mark_reminder_sent(p_message uuid, p_provider_id text default null) returns void
language sql set search_path = ''
as $$
  update public.recovery_messages
    set status = 'sent', provider_message_id = p_provider_id, sent_at = now(), error = null
  where id = p_message and status = 'sending';
$$;

create function public.mark_reminder_failed(p_message uuid, p_error text) returns void
language sql set search_path = ''
as $$
  update public.recovery_messages
    set status = 'failed', error = left(p_error, 500)
  where id = p_message and status = 'sending';
$$;

create function public.retry_reminder(p_message uuid, p_error text) returns text
language sql set search_path = ''
as $$
  update public.recovery_messages
    set status = case when attempts < 3 then 'queued' else 'failed' end,
        send_after = now() + interval '15 minutes',
        error = left(p_error, 500)
  where id = p_message and status = 'sending'
  returning status;
$$;

create function public.unsubscribe(p_message uuid) returns boolean
language sql set search_path = ''
as $$
  with target as (
    select c.store_id, lower(c.email) as email
    from public.recovery_messages m
    join public.carts c on c.id = m.cart_id
    where m.id = p_message and c.email is not null
  ),
  saved as (
    insert into public.email_suppressions (store_id, email, reason)
      select store_id, email, 'unsubscribed' from target
    on conflict do nothing
  )
  select exists (select 1 from target);
$$;

create function public.cancel_reminders() returns trigger
language plpgsql set search_path = ''
as $$
begin
  update public.recovery_messages
    set status = 'cancelled', error = 'cart ' || new.status
  where cart_id = new.id and status = 'queued';
  return new;
end;
$$;

create trigger carts_cancel_reminders
  after update of status on public.carts
  for each row
  when (old.status is distinct from new.status and new.status in ('purchased', 'recovered', 'lost'))
  execute function public.cancel_reminders();

revoke all on public.recovery_messages, public.email_suppressions from anon, authenticated;
grant all on public.recovery_messages, public.email_suppressions to service_role;

revoke execute on function
  public.mark_abandoned(integer),
  public.claim_reminders(integer),
  public.mark_reminder_sent(uuid, text),
  public.mark_reminder_failed(uuid, text),
  public.retry_reminder(uuid, text),
  public.unsubscribe(uuid)
  from public, anon, authenticated;
grant execute on function
  public.mark_abandoned(integer),
  public.claim_reminders(integer),
  public.mark_reminder_sent(uuid, text),
  public.mark_reminder_failed(uuid, text),
  public.retry_reminder(uuid, text),
  public.unsubscribe(uuid)
  to service_role;
