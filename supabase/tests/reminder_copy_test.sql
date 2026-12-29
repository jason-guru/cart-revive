begin;
create extension if not exists pgtap with schema extensions;
select plan(5);

insert into public.workspaces (id, name)
  values ('11111111-1111-1111-1111-111111111111', 'Test workspace');
insert into public.stores (id, workspace_id, name, site_url, brand_voice)
  values ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111',
          'Test shop', 'https://shop.test', 'Warm and short.');
insert into public.carts (id, store_id, external_cart_id, email, consent, items, total, status)
  values ('33333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', 'cart-1',
          'a@shop.test', true, '[{"name": "Blue Mug", "quantity": 1, "price": 18}]'::jsonb, 18, 'abandoned');
insert into public.recovery_messages (id, cart_id, status, claimed_at)
  values ('44444444-4444-4444-4444-444444444444', '33333333-3333-3333-3333-333333333333', 'sending', now());

select results_eq(
    $$select brand_voice, ai_copy_enabled, copy_source from public.reminder_context('44444444-4444-4444-4444-444444444444')$$,
    $$values ('Warm and short.'::text, true, null::text)$$,
    'the context carries the store voice and no saved words yet');

select throws_ok(
  $$select public.save_reminder_copy('44444444-4444-4444-4444-444444444444', 'ai', null, 'Hi', 'Bye')$$,
  '23514', null, 'AI copy must have all three parts');

do $$ begin
  perform public.save_reminder_copy('44444444-4444-4444-4444-444444444444', 'ai',
    'Your mug is waiting', 'You left a Blue Mug behind.', 'Your cart is saved for you.');
  perform public.save_reminder_copy('44444444-4444-4444-4444-444444444444', 'template', null, null, null);
end $$;

select results_eq(
  $$select copy_source, copy_subject from public.reminder_context('44444444-4444-4444-4444-444444444444')$$,
  $$values ('ai'::text, 'Your mug is waiting'::text)$$,
  'the first words saved are kept');

select throws_ok(
  $$update public.stores set brand_voice = repeat('a', 501) where id = '22222222-2222-2222-2222-222222222222'$$,
  '23514', null, 'a brand voice is at most 500 characters');

set local role authenticated;
select throws_ok(
  $$select * from public.reminder_context('44444444-4444-4444-4444-444444444444')$$,
  '42501', null, 'logged-in users cannot read reminder context');

select * from finish();
rollback;