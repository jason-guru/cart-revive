begin;
create extension if not exists pgtap with schema extensions;
select plan(15);

delete from public.carts;
insert into public.workspaces (id, name)
  values ('11111111-1111-1111-1111-111111111111', 'Test workspace');
insert into public.stores (id, workspace_id, name, site_url)
  values ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'Test shop', 'https://shop.test');
insert into public.store_secrets (store_id, webhook_secret)
  values ('22222222-2222-2222-2222-222222222222', 'test-secret');
insert into public.email_suppressions (store_id, email, reason)
  values ('22222222-2222-2222-2222-222222222222', 'gone@shop.test', 'unsubscribed');

insert into public.carts (store_id, external_cart_id, email, consent, items, total, last_activity_at)
select '22222222-2222-2222-2222-222222222222', cart_id, email, consent,
       '[{"name": "Blue Mug", "quantity": 1, "price": 18}]'::jsonb, 18, now() - quiet
from (values
  ('quiet-a', 'a@shop.test', true, interval '2 hours'),
  ('quiet-b', 'b@shop.test', true, interval '2 hours'),
  ('gone', 'Gone@shop.test', true, interval '2 hours'),
  ('no-consent', 'c@shop.test', false, interval '2 hours'),
  ('recent', 'd@shop.test', true, interval '10 minutes')
) as t (cart_id, email, consent, quiet);

select is(public.mark_abandoned(60), 3, 'quiet carts with an email and consent are abandoned');

select is(
  (select count(*)::int from public.carts where status = 'active'), 2,
  'carts without consent or with recent activity stay active');

select is(public.mark_abandoned(60), 0, 'a second run queues no new reminders');

do $$ begin
  perform public.record_order('22222222-2222-2222-2222-222222222222', 'evt-1001', 'quiet-b', '2001', 18);
end $$;
select is(
  (select m.status from public.recovery_messages m join public.carts c on c.id = m.cart_id
    where c.external_cart_id = 'quiet-b'),
  'cancelled', 'buying an abandoned cart cancels its reminder');

select results_eq(
  'select external_cart_id from public.claim_reminders(10)',
  $$values ('quiet-a')$$,
  'only the cart that is still abandoned and not unsubscribed is claimed');

select is(
  (select m.status from public.recovery_messages m join public.carts c on c.id = m.cart_id
    where c.external_cart_id = 'gone'),
  'skipped', 'an unsubscribed address is skipped, whatever its case');

select is_empty('select * from public.claim_reminders(10)', 'a claimed reminder is not claimed again');

do $$ begin
  perform public.mark_reminder_sent(
    (select m.id from public.recovery_messages m join public.carts c on c.id = m.cart_id
      where c.external_cart_id = 'quiet-a'),
    'sg-test-1');
end $$;
select is(
  (select m.status from public.recovery_messages m join public.carts c on c.id = m.cart_id
    where c.external_cart_id = 'quiet-a'),
  'sent', 'a delivered reminder is marked sent');

select ok(
  public.unsubscribe(
    (select m.id from public.recovery_messages m join public.carts c on c.id = m.cart_id
      where c.external_cart_id = 'quiet-a')),
  'an unsubscribe for a real reminder is accepted');

select is(
  (select reason from public.email_suppressions where email = 'a@shop.test'),
  'unsubscribed', 'the address is suppressed for this store');

do $$ begin
  perform public.record_cart('22222222-2222-2222-2222-222222222222', 'evt-2001', now() - interval '3 hours', 'held-early', '[{"name": "Blue Mug", "quantity": 1, "price": 18}]', 18, true, 'e@shop.test');
  perform public.record_cart('22222222-2222-2222-2222-222222222222', 'evt-2002', now() - interval '2 hours', 'held-early', '[]', 0, true, 'e@shop.test');
  perform public.record_cart('22222222-2222-2222-2222-222222222222', 'evt-2003', now() - interval '3 hours', 'held-late', '[{"name": "Blue Mug", "quantity": 1, "price": 18}]', 18, true, 'f@shop.test');
  perform public.mark_abandoned(60);
  perform public.record_cart('22222222-2222-2222-2222-222222222222', 'evt-2004', now() - interval '2 hours', 'held-late', '[]', 0, true, 'f@shop.test');
  perform public.mark_abandoned(60);
end $$;
select is_empty(
  $$select 1 from public.recovery_messages m join public.carts c on c.id = m.cart_id where c.external_cart_id = 'held-early'$$,
  'a cart emptied by an unpaid order gets no reminder');
select is_empty(
  $$select 1 from public.claim_reminders(10) where external_cart_id = 'held-late'$$,
  'a reminder queued before the cart was emptied is not claimed');

do $$ begin
  perform public.record_order('22222222-2222-2222-2222-222222222222', 'evt-2005', 'held-late', '2002', 18);
end $$;
select is(
  (select c.status || ' ' || m.status from public.recovery_messages m join public.carts c on c.id = m.cart_id
    where c.external_cart_id = 'held-late'),
  'recovered cancelled', 'paying later still counts as a recovery and cancels the reminder');

set local role authenticated;
select throws_ok('select * from public.recovery_messages', '42501', null, 'logged-in users cannot read reminders');
select throws_ok('select * from public.claim_reminders(10)', '42501', null, 'logged-in users cannot claim reminders');

select * from finish();
rollback;
