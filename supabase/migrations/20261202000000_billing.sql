-- Facturation Jrenov : clients, devis, factures, acomptes, avoirs, paiements,
-- signature électronique des devis. Modèle des documents : celui de Logifa.
-- Accès uniquement par la clé secrète côté serveur (RLS activé, aucune politique),
-- après contrôle d'accès de l'espace admin ou vérification d'un lien de signature.
-- Un document émis (numéroté) n'est plus modifiable : seuls son statut, ses
-- encaissements et ses fichiers de preuve évoluent ; on l'annule par un avoir.

create table if not exists public.billing_settings (
  id smallint primary key default 1 check (id = 1),
  issuer jsonb not null default '{}'::jsonb,
  tax_regime text check (tax_regime in ('vat', 'franchise')),
  quote_validity_days integer not null default 30 check (quote_validity_days between 1 and 365),
  invoice_due_days integer not null default 30 check (invoice_due_days between 0 and 120),
  payment_terms text not null default '',
  late_penalty text not null default '',
  recovery_fee text not null default '',
  discount_terms text not null default '',
  bank jsonb not null default '{}'::jsonb,
  insurance_text text not null default '',
  email_templates jsonb not null default '{}'::jsonb,
  validated boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into public.billing_settings (id) values (1) on conflict (id) do nothing;

create table if not exists public.billing_customers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 200),
  street text not null default '',
  city_zip text not null default '',
  phone text not null default '',
  email text not null default '',
  work_address text not null default '',
  contact text not null default '',
  siren text not null default '',
  vat_number text not null default '',
  professional boolean not null default false,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists billing_customers_name_idx on public.billing_customers (lower(name));

create table if not exists public.billing_documents (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('devis', 'facture', 'acompte', 'avoir')),
  status text not null default 'draft' check (status in ('draft', 'issued', 'sent', 'signed', 'refused', 'cancelled')),
  number text unique,
  doc_date date not null default current_date,
  valid_until date,
  due_date date,
  service_date date,
  customer_id uuid references public.billing_customers (id) on delete set null,
  client jsonb not null default '{}'::jsonb,
  issuer jsonb,
  lines jsonb not null default '[]'::jsonb,
  observations text not null default '',
  payment_terms text not null default '',
  total_ht_cents bigint not null default 0,
  total_tva_cents bigint not null default 0,
  total_ttc_cents bigint not null default 0,
  deposit_percent numeric(6, 2),
  source_document_id uuid references public.billing_documents (id) on delete restrict,
  deducted_cents bigint not null default 0 check (deducted_cents >= 0),
  paid_cents bigint not null default 0,
  pdf_path text,
  pdf_sha256 text,
  signed_pdf_path text,
  proof_pdf_path text,
  issued_at timestamptz,
  sent_at timestamptz,
  signed_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((status = 'draft') = (number is null))
);
create index if not exists billing_documents_kind_idx on public.billing_documents (kind, status, doc_date desc);
create index if not exists billing_documents_customer_idx on public.billing_documents (customer_id);
create index if not exists billing_documents_source_idx on public.billing_documents (source_document_id);

create table if not exists public.billing_payments (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.billing_documents (id) on delete restrict,
  amount_cents bigint not null check (amount_cents > 0),
  paid_on date not null,
  method text not null check (char_length(method) between 1 and 80),
  note text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists billing_payments_document_idx on public.billing_payments (document_id);

create table if not exists public.billing_events (
  id bigint generated always as identity primary key,
  document_id uuid not null references public.billing_documents (id) on delete cascade,
  type text not null,
  detail jsonb not null default '{}'::jsonb,
  at timestamptz not null default now()
);
create index if not exists billing_events_document_idx on public.billing_events (document_id, at);

create table if not exists public.billing_counters (
  series text not null check (series in ('D', 'F', 'AV')),
  year integer not null,
  last integer not null default 0 check (last >= 0),
  primary key (series, year)
);

create table if not exists public.billing_signatures (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.billing_documents (id) on delete cascade,
  token_hash text not null unique,
  recipient text not null,
  pdf_sha256 text not null,
  expires_at timestamptz not null,
  code_hash text,
  code_expires_at timestamptz,
  codes_sent integer not null default 0,
  attempts integer not null default 0,
  signed_at timestamptz,
  signer_name text,
  mention text,
  place text,
  sign_date date,
  ip_hash text,
  user_agent text,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists billing_signatures_document_idx on public.billing_signatures (document_id);

alter table public.billing_settings enable row level security;
alter table public.billing_customers enable row level security;
alter table public.billing_documents enable row level security;
alter table public.billing_payments enable row level security;
alter table public.billing_events enable row level security;
alter table public.billing_counters enable row level security;
alter table public.billing_signatures enable row level security;
revoke all on public.billing_settings, public.billing_customers, public.billing_documents, public.billing_payments,
  public.billing_events, public.billing_counters, public.billing_signatures from anon, authenticated;

-- Document émis : contenu figé, suppression interdite. Le numéro n'est attribué que par billing_issue.
create or replace function public.billing_documents_guard() returns trigger
language plpgsql set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    if old.status <> 'draft' then raise exception 'Document émis : suppression impossible (annuler par un avoir).'; end if;
    return old;
  end if;
  if tg_op = 'INSERT' then
    if new.status <> 'draft' or new.number is not null then raise exception 'Un document est créé en brouillon.'; end if;
    return new;
  end if;
  if old.status = 'draft' then
    if new.status <> 'draft' and coalesce(current_setting('app.billing_issue', true), '') <> 'on' then
      raise exception 'Émission uniquement par billing_issue.';
    end if;
  else
    if new.status = 'draft' then raise exception 'Un document émis ne redevient pas brouillon.'; end if;
    if row(new.kind, new.number, new.doc_date, new.valid_until, new.due_date, new.service_date, new.client, new.issuer, new.lines,
           new.observations, new.payment_terms, new.total_ht_cents, new.total_tva_cents, new.total_ttc_cents,
           new.deposit_percent, new.source_document_id, new.issued_at, new.deducted_cents)
       is distinct from
       row(old.kind, old.number, old.doc_date, old.valid_until, old.due_date, old.service_date, old.client, old.issuer, old.lines,
           old.observations, old.payment_terms, old.total_ht_cents, old.total_tva_cents, old.total_ttc_cents,
           old.deposit_percent, old.source_document_id, old.issued_at, old.deducted_cents)
       and coalesce(current_setting('app.billing_issue', true), '') <> 'on' then
      raise exception 'Document émis : contenu non modifiable.';
    end if;
    if (old.pdf_path is not null and new.pdf_path is distinct from old.pdf_path)
       or (old.pdf_sha256 is not null and new.pdf_sha256 is distinct from old.pdf_sha256) then
      raise exception 'PDF archivé non modifiable.';
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists billing_documents_guard on public.billing_documents;
create trigger billing_documents_guard before insert or update or delete on public.billing_documents
  for each row execute function public.billing_documents_guard();

-- Numérotation continue par série et par année (D devis, F factures et acomptes, AV avoirs),
-- factures dans l'ordre chronologique. Verrou par série : deux émissions simultanées attendent.
create or replace function public.billing_issue(p_id uuid, p_issuer jsonb, p_doc_date date)
returns public.billing_documents
language plpgsql set search_path = public as $$
declare
  doc public.billing_documents;
  v_series text;
  v_year integer;
  v_next integer;
  v_last_date date;
begin
  select * into doc from public.billing_documents where id = p_id for update;
  if not found then raise exception 'Document introuvable.'; end if;
  if doc.status <> 'draft' then raise exception 'Document déjà émis.'; end if;
  if jsonb_array_length(doc.lines) = 0 or doc.total_ttc_cents < 0 then raise exception 'Document vide.'; end if;
  v_series := case doc.kind when 'devis' then 'D' when 'avoir' then 'AV' else 'F' end;
  v_year := extract(year from p_doc_date)::integer;
  perform pg_advisory_xact_lock(hashtext('billing_issue_' || v_series));
  if v_series <> 'D' then
    select max(doc_date) into v_last_date from public.billing_documents
      where status <> 'draft' and (case kind when 'devis' then 'D' when 'avoir' then 'AV' else 'F' end) = v_series;
    if v_last_date is not null and p_doc_date < v_last_date then
      raise exception 'Date antérieure à la dernière pièce émise (%).', to_char(v_last_date, 'DD/MM/YYYY');
    end if;
  end if;
  insert into public.billing_counters (series, year, last) values (v_series, v_year, 1)
    on conflict (series, year) do update set last = public.billing_counters.last + 1
    returning last into v_next;
  perform set_config('app.billing_issue', 'on', true);
  update public.billing_documents set
    status = 'issued',
    number = v_series || '-' || v_year || '-' || lpad(v_next::text, 4, '0'),
    doc_date = p_doc_date,
    issuer = p_issuer,
    issued_at = now()
  where id = p_id returning * into doc;
  -- Avoir total : la facture d'origine est annulée.
  if doc.kind = 'avoir' and doc.source_document_id is not null then
    update public.billing_documents set status = 'cancelled', cancelled_at = now()
      where id = doc.source_document_id and kind in ('facture', 'acompte') and status <> 'draft';
  end if;
  perform set_config('app.billing_issue', 'off', true);
  insert into public.billing_events (document_id, type, detail) values (p_id, 'issued', jsonb_build_object('number', doc.number));
  return doc;
end $$;

-- Reprise d'une numérotation existante (ex. Logifa) : le compteur ne peut qu'avancer.
create or replace function public.billing_set_counter(p_series text, p_year integer, p_last integer)
returns integer
language plpgsql set search_path = public as $$
declare v_current integer;
begin
  if p_series not in ('D', 'F', 'AV') or p_last < 0 or p_last > 99999 then raise exception 'Compteur invalide.'; end if;
  perform pg_advisory_xact_lock(hashtext('billing_issue_' || p_series));
  select last into v_current from public.billing_counters where series = p_series and year = p_year;
  if v_current is not null and p_last < v_current then raise exception 'Le compteur ne peut pas reculer (dernier numéro : %).', v_current; end if;
  insert into public.billing_counters (series, year, last) values (p_series, p_year, p_last)
    on conflict (series, year) do update set last = excluded.last;
  return p_last;
end $$;

-- Encaissements : total recalculé à chaque changement.
create or replace function public.billing_payments_sync() returns trigger
language plpgsql set search_path = public as $$
declare v_doc uuid := coalesce(new.document_id, old.document_id);
begin
  update public.billing_documents set paid_cents = coalesce((select sum(amount_cents) from public.billing_payments where document_id = v_doc), 0)
    where id = v_doc;
  return null;
end $$;
drop trigger if exists billing_payments_sync on public.billing_payments;
create trigger billing_payments_sync after insert or update or delete on public.billing_payments
  for each row execute function public.billing_payments_sync();

create or replace function public.billing_payments_guard() returns trigger
language plpgsql set search_path = public as $$
declare v_status text; v_kind text;
begin
  select status, kind into v_status, v_kind from public.billing_documents where id = new.document_id;
  if v_kind not in ('facture', 'acompte') or v_status in ('draft', 'cancelled') then
    raise exception 'Encaissement possible uniquement sur une facture émise.';
  end if;
  return new;
end $$;
drop trigger if exists billing_payments_guard on public.billing_payments;
create trigger billing_payments_guard before insert on public.billing_payments
  for each row execute function public.billing_payments_guard();

revoke all on function public.billing_issue(uuid, jsonb, date), public.billing_set_counter(text, integer, integer) from public, anon, authenticated;
grant execute on function public.billing_issue(uuid, jsonb, date), public.billing_set_counter(text, integer, integer) to service_role;

-- PDF émis, copies signées et attestations : stockage privé.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('billing-documents', 'billing-documents', false, 10485760, array['application/pdf'])
on conflict (id) do nothing;
