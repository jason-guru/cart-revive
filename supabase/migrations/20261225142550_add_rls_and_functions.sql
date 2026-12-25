alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.stores enable row level security;
alter table public.store_secrets enable row level security;
alter table public.carts enable row level security;

create function public.is_member(ws uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.workspace_members m
    where m.workspace_id = ws and m.user_id = (select auth.uid())
  );
$$;

create policy "members read their workspaces" on public.workspaces
  for select to authenticated using (public.is_member(id));

create policy "users read their memberships" on public.workspace_members
  for select to authenticated using (user_id = (select auth.uid()));

create policy "members manage their stores" on public.stores
  for all to authenticated
  using (public.is_member(workspace_id))
  with check (public.is_member(workspace_id));

create policy "members read their carts" on public.carts
  for select to authenticated
  using (exists (
    select 1 from public.stores s
    where s.id = carts.store_id and public.is_member(s.workspace_id)
  ));

create function public.create_workspace(ws_name text) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare ws_id uuid;
begin
  if (select auth.uid()) is null then raise exception 'not signed in'; end if;
  insert into public.workspaces (name) values (ws_name) returning id into ws_id;
  insert into public.workspace_members (workspace_id, user_id, role)
    values (ws_id, (select auth.uid()), 'owner');
  return ws_id;
end;
$$;

create function public.create_store(ws uuid, store_name text, url text) returns text
language plpgsql security definer set search_path = ''
as $$
declare new_store uuid; secret text;
begin
  if not public.is_member(ws) then raise exception 'not a member of this workspace'; end if;
  insert into public.stores (workspace_id, name, site_url)
    values (ws, store_name, url) returning id into new_store;
  secret := encode(extensions.gen_random_bytes(32), 'hex');
  insert into public.store_secrets (store_id, webhook_secret) values (new_store, secret);
  return secret;
end;
$$;

revoke execute on function public.create_workspace(text) from public, anon;
revoke execute on function public.create_store(uuid, text, text) from public, anon;
grant execute on function public.create_workspace(text) to authenticated;
grant execute on function public.create_store(uuid, text, text) to authenticated;
revoke execute on function public.is_member(uuid) from public, anon;
grant execute on function public.is_member(uuid) to authenticated;

revoke all on public.workspaces, public.workspace_members, public.stores, public.store_secrets, public.carts
  from anon, authenticated;

grant select on public.workspaces, public.workspace_members, public.carts to authenticated;
grant select, update, delete on public.stores to authenticated;

grant all on public.workspaces, public.workspace_members, public.stores, public.store_secrets, public.carts
  to service_role;
