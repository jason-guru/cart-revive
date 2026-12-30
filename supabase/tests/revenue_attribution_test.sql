begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

insert into public.workspaces (id, name) values ('11111111-1111-1111-1111-111111111111', 'Test workspace');
insert into public.stores (id, workspace_id, name, site_url)
  values ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'Test shop', 'https://shop.test');

insert into public.carts (id, store_id, external_cart_id, email, consent, items, total, status, abandoned_at)
select id::uuid, '22222222-2222-2222-2222-222222222222', ext, ext || '@shop.test', true,
       '[{"name": "Blue Mug", "quantity": 1, "price": 18}]'::jsonb, 18, 'abandoned', now() - interval '2 hours'
from (values
  ('c0000000-0000-0000-0000-000000000001', 'clicked'),
  ('c0000000-0000-0000-0000-000000000002', 'returned'),
  ('c0000000-0000-0000-0000-000000000003', 'borrowed'),
  ('c0000000-0000-0000-0000-000000000004', 'unsent')
) as t (id, ext);

insert into public.recovery_messages (id, cart_id, status, sent_at) values
  ('d0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'sent', now() - interval '1 hour'),
  ('d0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000002', 'sent', now() - interval '1 hour'),
  ('d0000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000003', 'sent', now() - interval '1 hour'),
  ('d0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000004', 'queued', null);

select is(
  public.record_order('22222222-2222-2222-2222-222222222222', 'evt-clicked', 'clicked', '101', 18,
                      'd0000000-0000-0000-0000-000000000001'),
  'ok', 'an order from a reminder link is recorded');
select is(
  (select recovered_by from public.carts where external_cart_id = 'clicked'),
  'd0000000-0000-0000-0000-000000000001'::uuid, 'the order is credited to the reminder that was clicked');
select ok(
  (select status = 'recovered' and ordered_at is not null from public.carts where external_cart_id = 'clicked'),
  'the cart is recovered and keeps the time of the order');

select is(
  public.record_order('22222222-2222-2222-2222-222222222222', 'evt-returned', 'returned', '102', 18),
  'ok', 'an order without a reminder ID is recorded');
select ok(
  (select status = 'recovered' and recovered_by is null from public.carts where external_cart_id = 'returned'),
  'a shopper who came back on their own is recovered but not credited');

select is(
  public.record_order('22222222-2222-2222-2222-222222222222', 'evt-borrowed', 'borrowed', '103', 18,
                      'd0000000-0000-0000-0000-000000000001'),
  'ok', 'an order with another cart''s reminder ID is still recorded');
select ok(
  (select recovered_by is null from public.carts where external_cart_id = 'borrowed'),
  'another cart''s reminder ID is not credited');

select is(
  public.record_order('22222222-2222-2222-2222-222222222222', 'evt-unsent', 'unsent', '104', 18,
                      'd0000000-0000-0000-0000-000000000004'),
  'ok', 'an order with an unsent reminder ID is still recorded');
select ok(
  (select recovered_by is null from public.carts where external_cart_id = 'unsent'),
  'a reminder that was never sent is not credited');

select * from finish();
rollback;
