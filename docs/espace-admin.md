# Espace admin : messagerie de Jason

Adresse : `https://www.jrenov.com/admin` (non indexée, exclue de robots.txt, sans habillage du site ni mesure d'audience).

## Fonctionnement

- Deux onglets : **Boîte principale** (contact@jrenov.com) et **Prospection** (boîte qui reçoit les réponses aux e-mails de prospection envoyés par CODE-V OS).
- Chaque onglet lit la vraie boîte en IMAP et envoie en SMTP : rien n'est copié dans une base de données. Les messages envoyés sont rangés dans « Envoyés » de la boîte, donc visibles aussi dans l'application mail du téléphone.
- Lecture, réponse (avec citation du message d'origine et fil conservé), nouveau message, copie, pièces jointes reçues (téléchargement) et envoyées (5 fichiers, 4 Mo au total).
- Ouvrir un message de « Reçus » le marque comme lu. CODE-V OS lit la boîte de prospection en lecture seule (STOP, réponses) : les deux ne se gênent pas.
- Les e-mails sont affichés en texte brut uniquement (aucun HTML reçu n'est exécuté). Les pièces jointes sont toujours servies en téléchargement.

## Connexion (Supabase)

- Connexion par e-mail et mot de passe (Supabase Auth), « mot de passe oublié » par e-mail. Inscription publique désactivée : les comptes sont créés dans Supabase (Authentication > Users).
- Seules les adresses listées dans `ADMIN_EMAILS` ont accès, revérifiées à chaque page, action, téléchargement et notification.
- Supabase ne stocke que les abonnements aux notifications et l'anti-doublon du webhook (`supabase/migrations/20261201000000_admin_space.sql`, RLS sans politique : accès par la clé secrète côté serveur uniquement). Aucun contenu d'e-mail.
- Supabase > Authentication > URL Configuration : Site URL `https://www.jrenov.com`, Redirect URL `https://www.jrenov.com/auth/callback`.

## Application installable et notifications

- `/admin-app/manifest.webmanifest` (portée `/admin/`) : iPhone, Partager > « Sur l'écran d'accueil » ; Android, menu > « Installer l'application ».
- Bouton « Activer les notifications » en haut de l'espace (sur iPhone, depuis l'application installée). Clés VAPID dérivées de `SUPABASE_SECRET_KEY` (aucune variable de plus).
- Signal « nouveau mail » : dans Infomaniak, chaque boîte redirige une copie de ses mails vers l'adresse de réception Resend du compte Resend du site ; Resend appelle `/api/webhooks/resend/inbound` (événement `email.received`, signature vérifiée avec `RESEND_INBOUND_WEBHOOK_SECRET`). La notification ouvre l'onglet concerné (Prospection si le destinataire est la boîte de prospection). MX et DNS inchangés.

## Variables d'environnement (Vercel, projet du site Jrenov)

| Variable | Rôle |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL du projet Supabase « jrenov » |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clé publique (sb_publishable_…) |
| `SUPABASE_SECRET_KEY` | Clé secrète (sb_secret_…), serveur uniquement |
| `ADMIN_EMAILS` | Adresse(s) autorisée(s), séparées par des virgules |
| `RESEND_INBOUND_WEBHOOK_SECRET` | Secret de signature (whsec_…) du webhook Resend `email.received` |
| `ADMIN_MAILBOX_MAIN_USERNAME` | Adresse complète de la boîte principale (contact@jrenov.com) |
| `ADMIN_MAILBOX_MAIN_PASSWORD` | Mot de passe de cette boîte |
| `ADMIN_MAILBOX_PROSPECTION_USERNAME` | Adresse de la boîte de prospection |
| `ADMIN_MAILBOX_PROSPECTION_PASSWORD` | Mot de passe de cette boîte |

Facultatives, par boîte (préfixe `ADMIN_MAILBOX_MAIN_` ou `ADMIN_MAILBOX_PROSPECTION_`) : `IMAP_HOST`, `IMAP_PORT` (993), `SMTP_HOST`, `SMTP_PORT` (465), `FROM_NAME` (« Jrenov »). Hôte par défaut : `mail.infomaniak.com`. Pour une boîte encore chez Hostinger : `imap.hostinger.com` / `smtp.hostinger.com`.

Une boîte sans identifiants affiche « pas encore branchée » : on peut activer les onglets un par un.

## Sécurité

- Connexion : 8 essais par 15 minutes et par IP, messages d'erreur génériques, mot de passe de 12 caractères minimum (minuscule, majuscule, chiffre).
- `proxy.ts` (limité à `/admin` et `/auth`) rafraîchit la session et renvoie vers la connexion ; chaque page, action et route revérifie l'accès côté serveur.
- Déconnexion : les notifications de l'appareil de cette session sont supprimées.

## Modèles d'e-mails

`/admin/emails` (lien « Modèles d'e-mails » en haut de la messagerie) montre les e-mails envoyés par les formulaires du site (notifications contact et devis, confirmations contact, devis et rappel), en version ordinateur, mobile et texte, avec des données fictives. Rien n'est envoyé depuis cette page : elle appelle les mêmes fonctions que les formulaires (`lib/form-emails.ts`).

## « La boîte refuse l'identifiant ou le mot de passe »

Sous le message, l'espace affiche l'identifiant et le serveur utilisés (jamais le mot de passe). Vérifier dans Vercel :
- `..._USERNAME` = l'adresse complète de la boîte ;
- `..._PASSWORD` = le mot de passe de la boîte mail (pas celui du compte de l'hébergeur) ;
- le serveur : une boîte encore chez Hostinger demande `..._IMAP_HOST=imap.hostinger.com` et `..._SMTP_HOST=smtp.hostinger.com`, sinon c'est `mail.infomaniak.com` par défaut.

Puis redéployer.
