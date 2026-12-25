create table public.workspaces (
    id uuid primary key default gen_random_uuid(),
    name text not null check (char_length(name) between 1 and 100),
    created_at timestamptz not null default now()
);

create table public.workspace_members (
    workspace_id uuid not null references public.workspaces(id) on delete cascade,
    user_id uuid not null references auth.users(id) on delete cascade,
    role text not null default 'owner' check (role in ('owner', 'member')),
    created_at timestamptz not null default now(),
    primary key (workspace_id, user_id)
);

create table public.stores (
    id uuid primary key default gen_random_uuid(),
    workspace_id uuid not null references public.workspaces(id) on delete cascade,
    name text not null check (char_length(name) between 1 and 100),
    site_url text not null check (site_url ~ '^https?://'),
    currency text not null default 'USD',
    brand_voice text,
    max_discount_pct int not null default 0 check (max_discount_pct between 0 and 50),
    created_at timestamptz not null default now()
);

create index stores_workspace on public.stores(workspace_id);

create table public.store_secrets (
    store_id uuid primary key references public.stores(id) on delete cascade,
    webhook_secret text not null,
    created_at timestamptz not null default now()
);

create table public.carts (
    id uuid primary key default gen_random_uuid(),
    store_id uuid not null references public.stores(id) on delete cascade,
    external_cart_id text not null,
    email text,
    consent boolean not null default false,
    items jsonb not null default '[]',
    total numeric(12,2) not null default 0,
    utm jsonb,
    status text not null default 'active' check (status in ('active', 'abandoned', 'recovered', 'lost')),
    abandoned_at timestamptz,
    recovered_order_id text,
    recovered_total numeric(12,2),
    created_at timestamptz not null default now(),
    unique (store_id, external_cart_id)
);

create index carts_store_status on public.carts (store_id, status);