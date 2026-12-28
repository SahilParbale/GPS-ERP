-- =============================================================================
-- Migration 025: Microsoft Outlook / Graph OAuth Token Storage
-- Stores Delegated OAuth2 access & refresh tokens strictly server-side.
-- RLS is enabled with NO anon/authenticated policies — accessible ONLY via
-- service_role inside Supabase Edge Functions (`outlook-oauth`, `outlook-sync`,
-- `send-email`). Tokens NEVER reach browser or mobile client code.
-- =============================================================================

create table if not exists public.outlook_oauth_states (
  state text primary key,
  user_id uuid references auth.users(id) on delete set null,
  return_url text,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '15 minutes')
);

alter table public.outlook_oauth_states enable row level security;
revoke all on table public.outlook_oauth_states from anon, authenticated;

create table if not exists public.outlook_connections (
  id text primary key default 'primary',
  mailbox_email text not null,
  display_name text,
  tenant_id text,
  access_token text not null,
  refresh_token text not null,
  scope text,
  token_expires_at timestamptz not null,
  status text not null default 'connected',
  connected_by uuid references auth.users(id) on delete set null,
  last_synced_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.outlook_connections enable row level security;
revoke all on table public.outlook_connections from anon, authenticated;

create index if not exists idx_outlook_oauth_states_expires
  on public.outlook_oauth_states (expires_at);
