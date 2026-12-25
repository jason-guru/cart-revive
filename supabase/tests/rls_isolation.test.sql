begin;
create extension if not exists pgtap with schema extensions;
select plan(5);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'a@test.dev'),
  ('22222222-2222-2222-2222-222222222222', 'b@test.dev');

insert into public.workspaces (id, name) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'Workspace A'),
  ('bbbbbbbb-0000-0000-0000-000000000002', 'Workspace B');

insert into public.workspace_members (workspace_id, user_id) values
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111'),
  ('bbbbbbbb-0000-0000-0000-000000000002', '22222222-2222-2222-2222-222222222222');

insert into public.stores (id, workspace_id, name, site_url) values
  ('aaaaaaaa-1111-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', 'Store A', 'https://a.test'),
  ('bbbbbbbb-1111-0000-0000-000000000002', 'bbbbbbbb-0000-0000-0000-000000000002', 'Store B', 'https://b.test');

insert into public.store_secrets (store_id, webhook_secret) values
  ('aaaaaaaa-1111-0000-0000-000000000001', 'secret-a');

insert into public.carts (store_id, external_cart_id, email) values
  ('aaaaaaaa-1111-0000-0000-000000000001', 'cart-a', 'shopper@a.test'),
  ('bbbbbbbb-1111-0000-0000-000000000002', 'cart-b', 'shopper@b.test');

set local role authenticated;
set local request.jwt.claims = '{"sub": "11111111-1111-1111-1111-111111111111", "role": "authenticated"}';

select results_eq('select external_cart_id from public.carts', $$ values ('cart-a') $$, 'A sees only its own carts');
select results_eq('select name from public.stores', $$ values ('Store A') $$, 'A sees only its own stores');
select results_eq('select name from public.workspaces', $$ values ('Workspace A') $$, 'A sees only its own workspace');
select throws_ok('select * from public.store_secrets', '42501', null, 'Webhook secrets are never readable');
select throws_ok(
    $$ update public.stores
        set workspace_id = 'bbbbbbbb-0000-0000-0000-000000000002'
        where name = 'Store A' $$,
    '42501', null, 'A cannot move a store into workspace B'
);

select * from finish();
rollback;
