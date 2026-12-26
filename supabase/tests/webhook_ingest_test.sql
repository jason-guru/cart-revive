begin;
create extension if not exists pgtap with schema extensions;
select plan(10);

insert into public.workspaces (id, name)
  values ('11111111-1111-1111-1111-111111111111', 'Test workspace');
insert into public.stores (id, workspace_id, name, site_url)
  values ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'Test shop', 'https://shop.test');

select is(
  public.record_cart('22222222-2222-2222-2222-222222222222', 'evt-0001', '2026-12-28 10:00+00', 'cart-a', '[]', 18, true, 'a@shop.test'),
  'ok', 'a new cart is recorded');

select is(
  public.record_cart('22222222-2222-2222-2222-222222222222', 'evt-0001', '2026-12-28 10:05+00', 'cart-a', '[]', 20, true, 'a@shop.test'),
  'duplicate', 'a repeated event ID is ignored');

select is(
  public.record_cart('22222222-2222-2222-2222-222222222222', 'evt-0002', '2026-12-28 09:59+00', 'cart-a', '[]', 99, true),
  'ignored', 'an older event does not overwrite a newer one');

select is(
  (select total from public.carts where external_cart_id = 'cart-a'), 18.00::numeric,
  'the cart keeps the newer total');

do $$ begin
  perform public.record_cart('22222222-2222-2222-2222-222222222222', 'evt-0010', '2026-12-28 10:05+00', 'cart-a', '[]', 20, true, 'a@shop.test');
end $$;
select is(
  (select total from public.carts where external_cart_id = 'cart-a'), 20.00::numeric,
  'a newer event updates the total');

do $$ begin
  perform public.record_order('22222222-2222-2222-2222-222222222222', 'evt-0003', 'cart-a', '1001', 18);
end $$;
select is(
  (select status from public.carts where external_cart_id = 'cart-a'), 'purchased',
  'buying an active cart is a purchase, not a recovery');

do $$ begin
  perform public.record_cart('22222222-2222-2222-2222-222222222222', 'evt-0004', '2026-12-28 10:00+00', 'cart-b', '[]', 30, true, 'b@shop.test');
  update public.carts set status = 'abandoned', abandoned_at = '2026-12-28 11:00+00' where external_cart_id = 'cart-b';
  perform public.record_cart('22222222-2222-2222-2222-222222222222', 'evt-0005', '2026-12-28 12:00+00', 'cart-b', '[]', 30, true);
  perform public.record_order('22222222-2222-2222-2222-222222222222', 'evt-0006', 'cart-b', '1002', 30);
end $$;
select is(
  (select status from public.carts where external_cart_id = 'cart-b'), 'recovered',
  'buying after abandonment is a recovery, even after the shopper came back');

do $$ begin
  perform public.record_order('22222222-2222-2222-2222-222222222222', 'evt-0007', 'cart-c', '1003', 24);
end $$;
select is(
  public.record_cart('22222222-2222-2222-2222-222222222222', 'evt-0008', '2026-12-28 10:00+00', 'cart-c', '[]', 24, true, 'c@shop.test'),
  'ignored', 'a cart event that arrives after its order cannot reopen the cart');

set local role authenticated;
select throws_ok(
  $$select public.record_cart('22222222-2222-2222-2222-222222222222', 'evt-0009', now(), 'cart-d', '[]', 0, false)$$,
  '42501', null, 'logged-in users cannot call record_cart');
select throws_ok(
  'select * from public.webhook_events',
  '42501', null, 'logged-in users cannot read webhook events');

select * from finish();
rollback;