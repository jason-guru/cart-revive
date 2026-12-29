alter table public.stores
    add column ai_copy_enabled boolean not null default true,
    add constraint store_brand_voice_length check (char_length(brand_voice) <= 500);

alter table public.recovery_messages
    add column copy_source text check (copy_source in ('ai', 'template')),
    add column copy_subject text,
    add column copy_intro text,
    add column copy_closing text,
    add constraint recovery_messages_ai_copy_complete check (
        copy_source is distinct from 'ai'
        or (copy_subject is not null and copy_intro is not null and copy_closing is not null)
    );

create function public.reminder_context(p_message uuid) returns table (
    brand_voice text,
    ai_copy_enabled boolean,
    copy_source text,
    copy_subject text,
    copy_intro text,
    copy_closing text
)
language sql stable set search_path = ''
as $$
    select s.brand_voice, s.ai_copy_enabled, m.copy_source,
    m.copy_subject, m.copy_intro, m.copy_closing
    from public.recovery_messages m
    join public.carts c on c.id = m.cart_id
    join public.stores s on s.id = c.store_id
    where m.id = p_message;
$$;

create function public.save_reminder_copy(
    p_message uuid,
    p_source text,
    p_subject text default null,
    p_intro text default null,
    p_closing text default null
) returns void
language sql set search_path = ''
as $$
    update public.recovery_messages
    set copy_source = p_source, copy_subject = p_subject, copy_intro = p_intro, copy_closing = p_closing
    where id = p_message and status = 'sending' and copy_source is null;
$$;

revoke execute on function
  public.reminder_context(uuid),
  public.save_reminder_copy(uuid, text, text, text, text)
  from public, anon, authenticated;
grant execute on function
  public.reminder_context(uuid),
  public.save_reminder_copy(uuid, text, text, text, text)
  to service_role;