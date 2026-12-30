begin;
create extension if not exists pgtap with schema extensions;
select plan(4);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'owner@test.dev'),
  ('22222222-2222-2222-2222-222222222222', 'other@test.dev');
insert into public.workspaces (id, name) values ('aaaaaaaa-0000-0000-0000-000000000001', 'Workspace A');
insert into public.workspace_members (workspace_id, user_id)
  values ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111');
insert into public.stores (id, workspace_id, name, site_url)
  values ('aaaaaaaa-1111-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', 'Store A', 'https://a.test');

insert into public.carts (id, store_id, external_cart_id, status, abandoned_at, order_total, ordered_at) values
  ('c0000000-0000-0000-0000-000000000001', 'aaaaaaaa-1111-0000-0000-000000000001', 'clicked', 'recovered',
    now() - interval '3 days', 50, now() - interval '2 days'),
  ('c0000000-0000-0000-0000-000000000002', 'aaaaaaaa-1111-0000-0000-000000000001', 'returned', 'recovered',
    now() - interval '3 days', 30, now() - interval '2 days'),
  ('c0000000-0000-0000-0000-000000000003', 'aaaaaaaa-1111-0000-0000-000000000001', 'waiting', 'abandoned',
    now() - interval '1 day', null, null),
  ('c0000000-0000-0000-0000-000000000004', 'aaaaaaaa-1111-0000-0000-000000000001', 'old', 'recovered',
    now() - interval '60 days', 99, now() - interval '59 days');

insert into public.recovery_messages (id, cart_id, status, sent_at) values
  ('d0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'sent', now() - interval '3 days'),
  ('d0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000002', 'sent', now() - interval '3 days'),
  ('d0000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000003', 'queued', null);

update public.carts set recovered_by = 'd0000000-0000-0000-0000-000000000001'
where external_cart_id = 'clicked';

set local role authenticated;
set local request.jwt.claims = '{"sub": "11111111-1111-1111-1111-111111111111", "role": "authenticated"}';

select results_eq(
  $$ select abandoned_carts, reminders_sent, recovered_orders, recovered_revenue, reminder_orders, reminder_revenue
     from public.store_recovery_stats('aaaaaaaa-1111-0000-0000-000000000001', now() - interval '30 days') $$,
  $$ values (3::bigint, 2::bigint, 2::bigint, 80::numeric, 1::bigint, 50::numeric) $$,
  'the owner sees the last 30 days, with reminder clicks counted apart');

select results_eq(
  $$ select recovered_orders, recovered_revenue
     from public.store_recovery_stats('aaaaaaaa-1111-0000-0000-000000000001', now() - interval '90 days') $$,
  $$ values (3::bigint, 179::numeric) $$,
  'a longer period includes older recoveries');

set local request.jwt.claims = '{"sub": "22222222-2222-2222-2222-222222222222", "role": "authenticated"}';
select is_empty(
  $$ select * from public.store_recovery_stats('aaaaaaaa-1111-0000-0000-000000000001', now() - interval '30 days') $$,
  'another user gets no stats for the store');

set local role anon;
select throws_ok(
  $$ select * from public.store_recovery_stats('aaaaaaaa-1111-0000-0000-000000000001', now() - interval '30 days') $$,
  '42501', null, 'logged-out visitors cannot call it');

select * from finish();
rollback;
