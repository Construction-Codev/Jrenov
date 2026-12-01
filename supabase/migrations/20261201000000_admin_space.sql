-- Espace admin Jrenov : abonnements aux notifications et anti-doublon du webhook.
-- Les e-mails restent dans les boîtes Infomaniak : aucun contenu de message ici.
-- Accès uniquement par la clé secrète côté serveur (RLS activé, aucune politique :
-- les clés publiques ne peuvent ni lire ni écrire ces tables).

create table if not exists public.admin_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  email text not null,
  session_id text,
  endpoint text not null unique check (char_length(endpoint) <= 1000),
  p256dh text not null,
  auth text not null,
  device_label text not null default '',
  failure_count integer not null default 0,
  last_success_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists admin_push_subscriptions_email_idx on public.admin_push_subscriptions (email);
alter table public.admin_push_subscriptions enable row level security;

create table if not exists public.inbound_webhook_events (
  id text primary key check (char_length(id) <= 200),
  received_at timestamptz not null default now()
);
alter table public.inbound_webhook_events enable row level security;

revoke all on public.admin_push_subscriptions, public.inbound_webhook_events from anon, authenticated;
