-- Messagerie en direct : un signal par boîte (« quelque chose a changé »), sans
-- aucun contenu d'e-mail. Le serveur le met à jour (clé secrète) à chaque mail
-- reçu (webhook), envoyé ou rangé, et à chaque devis signé par le client ; l'espace admin l'écoute via Supabase Realtime
-- et se rafraîchit aussitôt. Lecture réservée aux comptes connectés (l'inscription
-- publique est désactivée : seuls les comptes admin existent), écriture serveur.

create table if not exists public.admin_mail_signals (
  box text primary key check (box in ('boite', 'prospection', 'facturation')),
  changed_at timestamptz not null default now()
);
alter table public.admin_mail_signals enable row level security;

revoke all on public.admin_mail_signals from anon, authenticated;
grant select on public.admin_mail_signals to authenticated;

drop policy if exists "admin_mail_signals_read" on public.admin_mail_signals;
create policy "admin_mail_signals_read" on public.admin_mail_signals
  for select to authenticated using (true);

insert into public.admin_mail_signals (box) values ('boite'), ('prospection'), ('facturation')
  on conflict (box) do nothing;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'admin_mail_signals'
     ) then
    alter publication supabase_realtime add table public.admin_mail_signals;
  end if;
end $$;
