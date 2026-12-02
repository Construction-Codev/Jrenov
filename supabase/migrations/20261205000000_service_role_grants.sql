-- Droits explicites de la clé secrète (rôle service_role) sur les tables de l'espace admin.
-- Les projets Supabase récents n'accordent plus automatiquement les droits aux rôles
-- de l'API sur les tables créées en SQL : sans ce bloc, le serveur reçoit
-- « permission denied » (facturation, articles, notifications, signal en direct).
-- Les clés publiques (anon, authenticated) restent sans accès, sauf la lecture du
-- signal en direct par un compte connecté (prévue dans 20261203000000_admin_live.sql).
-- Sans effet si les droits existent déjà : peut être exécuté plusieurs fois.

grant usage on schema public to service_role;

grant select, insert, update, delete on
  public.admin_push_subscriptions,
  public.inbound_webhook_events,
  public.billing_settings,
  public.billing_customers,
  public.billing_documents,
  public.billing_payments,
  public.billing_events,
  public.billing_counters,
  public.billing_signatures,
  public.admin_mail_signals,
  public.site_media,
  public.site_posts
to service_role;

grant usage, select on all sequences in schema public to service_role;

grant execute on function public.billing_issue(uuid, jsonb, date), public.billing_set_counter(text, integer, integer) to service_role;

grant usage on schema public to authenticated;
grant select on public.admin_mail_signals to authenticated;

-- PostgREST relit le schéma (nouveaux droits pris en compte immédiatement).
notify pgrst, 'reload schema';
