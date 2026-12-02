create extension if not exists pgcrypto;

create table if not exists public.kyven_wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  user_email text,
  user_name text,
  asset text not null check (asset in ('BTC','ETH','USDT','SOL')),
  network text not null check (network in ('BTC','ETH','USDT-ERC20','USDT-TRC20','SOL')),
  address text not null,
  encrypted_private_key text not null,
  encryption_iv text not null,
  key_format text not null,
  status text not null default 'active' check (status in ('active','rotated','revoked')),
  created_at timestamptz not null default now(),
  rotated_at timestamptz,
  last_key_accessed_at timestamptz
);

create unique index if not exists kyven_wallets_one_active_per_user_network
  on public.kyven_wallets(user_id, network)
  where status = 'active';

create unique index if not exists kyven_wallets_unique_address
  on public.kyven_wallets(address);

alter table public.kyven_wallets enable row level security;

create table if not exists public.kyven_wallet_audit_logs (
  id uuid primary key default gen_random_uuid(),
  wallet_id uuid references public.kyven_wallets(id) on delete set null,
  actor_user_id uuid not null,
  action text not null,
  network text,
  address text,
  created_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb
);

alter table public.kyven_wallet_audit_logs enable row level security;

create index if not exists kyven_wallet_audit_logs_wallet_idx
  on public.kyven_wallet_audit_logs(wallet_id, created_at desc);

create index if not exists kyven_wallet_audit_logs_actor_idx
  on public.kyven_wallet_audit_logs(actor_user_id, created_at desc);

revoke all on public.kyven_wallets from anon, authenticated;
revoke all on public.kyven_wallet_audit_logs from anon, authenticated;
