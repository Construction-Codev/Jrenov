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

`/admin/emails` (lien « Modèles d'e-mails » en haut de la messagerie) montre les e-mails envoyés par les formulaires du site (notifications contact, rappel et devis, confirmations contact, devis et rappel), en version ordinateur, mobile et texte, avec des données fictives. Rien n'est envoyé depuis cette page : elle appelle les mêmes fonctions que les formulaires (`lib/form-emails.ts`).

## « La boîte refuse l'identifiant ou le mot de passe »

Sous le message, l'espace affiche l'identifiant et le serveur utilisés (jamais le mot de passe). Vérifier dans Vercel :
- `..._USERNAME` = l'adresse complète de la boîte ;
- `..._PASSWORD` = le mot de passe de la boîte mail (pas celui du compte de l'hébergeur) ;
- le serveur : une boîte encore chez Hostinger demande `..._IMAP_HOST=imap.hostinger.com` et `..._SMTP_HOST=smtp.hostinger.com`, sinon c'est `mail.infomaniak.com` par défaut.

Puis redéployer.

## Messagerie : fonctions

- Dossiers Reçus, Envoyés, Archivés, Corbeille (les dossiers Archives et Corbeille sont créés dans la boîte au premier rangement s'ils n'existent pas).
- Recherche (expéditeur, destinataire, objet, texte) dans le dossier affiché.
- Message affiché avec sa mise en forme d'origine dans un cadre isolé (aucun script, images distantes masquées jusqu'au clic « Afficher les images »), ou en texte simple.
- Pièces jointes reçues : aperçu des images et PDF, téléchargement des autres.
- Répondre, Transférer (avec les pièces jointes d'origine), Archiver, Marquer non lu, Corbeille, Remettre en réception, Supprimer définitivement (depuis la corbeille).
- Pièces jointes à l'envoi : 8 fichiers, 15 Mo chacun, 20 Mo au total. Elles passent par un stockage privé Supabase (`admin-mail-uploads`, créé automatiquement avec la clé secrète) puis sont supprimées après l'envoi. Si ce stockage est indisponible, l'envoi direct reste possible jusqu'à 4 Mo.
- **En direct** : chaque mail reçu (webhook Resend), envoyé ou rangé depuis un autre écran, et chaque devis signé par un client, met à jour un signal dans Supabase (`admin_mail_signals`, migration `20261203000000_admin_live.sql`, aucun contenu d'e-mail). L'espace ouvert l'écoute par Supabase Realtime : liste, compteurs du menu, tableau de bord et page du devis se rafraîchissent en une seconde (pastille verte « Mise à jour en direct »). Sans Realtime, vérification légère toutes les 15 s (pastille orange) et au retour dans l'application ; le nombre de non lus s'affiche dans le titre.

## Modèles des e-mails écrits dans la messagerie

Case « Mettre en forme avec le modèle Jrenov » (cochée par défaut) : le texte saisi est envoyé dans le gabarit Jrenov (logo, couleurs, signature « L'équipe Jrenov », version texte jointe). Le modèle s'adapte à l'envoi :
- **Nouveau message** : « Message de l'équipe Jrenov » ;
- **Réponse** : « Réponse de l'équipe Jrenov », avec le message d'origine en encadré si « Inclure le message d'origine » est coché ;
- **Réponse à une demande du site** (notification `[Demande de Devis]` ou `[Formulaire Site]`) : objet proposé « Votre demande de devis · Jrenov », titre « Suite à votre demande de devis / de rappel / à votre message », rappel du texte du client (jamais la notification interne), boutons « Appeler Jrenov » et « Voir nos réalisations » ;
- **Transfert** : « Message transféré par Jrenov ».
Décocher la case envoie le texte brut, comme avant. Aperçus dans Modèles d'e-mails > Messagerie.

## Vitesse

- Les fonctions du site tournent à Paris (`vercel.json`, région `cdg1`), près des serveurs mail.
- L'accès admin est vérifié localement à partir du jeton de session (pas d'appel à Supabase à chaque page).
- Un écran de chargement s'affiche aussitôt pendant la lecture de la boîte.

## Installation de l'application

Le manifeste et le service worker ne sont déclarés que dans `/admin` (portée `/admin/`). Les pages publiques n'ont ni manifeste ni service worker : aucun visiteur ne se voit proposer d'installer l'application.

## Modèles des e-mails des formulaires

`lib/email-templates.ts` : gabarit aux couleurs du site (bleu marine et or du logo), logo `public/email/logo-jrenov-144.png` chargé depuis www.jrenov.com, compatible Gmail, Outlook, Apple Mail et mobiles, mode sombre pris en charge, version texte jointe. Les notifications (contact, rappel, devis) mettent en avant les coordonnées, un bandeau rouge pour une urgence ou un rappel, et des boutons « Appeler » et « Répondre par e-mail ». Les confirmations au visiteur restent à contenu fixe (aucune saisie du visiteur n'y est reprise) et ajoutent le numéro à appeler, les étapes suivantes et un lien vers les réalisations. Les objets des e-mails ne changent pas.

## Tableau de bord et menu

Menu latéral (comme YMA Racing, sans partenaires, sponsoring ni dons) : Tableau de bord, Messagerie (boîte principale, prospection, non lus actualisés toutes les 20 s), Clients, Devis, Factures, Modèles d'e-mails, Paramètres, « Voir le site » et « Quitter ». Sur téléphone, le menu s'ouvre par le bouton ☰.

Le tableau de bord affiche : devis en attente et signés, facturé et encaissé de l'année, reste à encaisser (dont retards), graphique 12 mois, derniers messages de la boîte principale, activité récente et liens vers les pages du site.

## Facturation (devis, factures, acomptes, avoirs)

- **Modèle des documents : celui de Logifa** (`AdrienW86/logifa`, `utils/buildDocumentPdf.ts`) : logo J bleu et or, identité de l'entreprise, cadre CLIENT, tableau Désignation / Quantité / PU / TVA / Montant HT avec lignes de titre, encadrés « Conditions de paiement » et totaux, « Bon pour accord, lu et approuvé » sur les devis, pagination. Rendu côté serveur (`lib/billing/pdf.ts`, jsPDF).
- **Base** : `supabase/migrations/20261202000000_billing.sql` (à appliquer dans le Supabase Jrenov). Tables `billing_*`, RLS sans politique (clé secrète côté serveur uniquement), bucket privé `billing-documents` pour les PDF.
- **Règles** : brouillon modifiable ; à l'émission, numéro continu par série et par année (`D-2026-0001`, `F-2026-0001` pour factures et acomptes, `AV-2026-0001`), identité de l'entreprise figée, PDF archivé avec son empreinte SHA-256. Un document émis n'est plus modifiable ni supprimable (garde en base) : une facture se corrige par un avoir, qui l'annule. Les factures sont émises dans l'ordre chronologique.
- **Calculs** : chaque ligne HT arrondie au centime, puis sa TVA (taux 20 %, 10 %, 5,5 %, 0 %), comme Logifa. Franchise en base possible (« TVA non applicable, art. 293 B du CGI »).
- **Parcours** : devis → envoi par e-mail (depuis la boîte principale, copie dans « Envoyés ») → signature en ligne ou marquage manuel → facture d'acompte (pourcentage par taux de TVA) → facture finale (acomptes déduits) → paiements (partiels possibles) → relance ou remerciement.
- **Reprise d'une numérotation existante** (Logifa…) : Paramètres → Numérotation → « Dernier numéro déjà utilisé » (le compteur ne peut qu'avancer).
- **Paramètres obligatoires avant d'émettre** : régime de TVA, adresse, SIRET, n° de TVA (si TVA collectée), pénalités de retard.

## Signature électronique des devis

Lien individuel `https://www.jrenov.com/signature-devis/<jeton>` envoyé avec le devis (seule l'empreinte du jeton est stockée, lien valable 30 jours, remplacé à chaque nouvel envoi). Le client reçoit un code à 6 chiffres à l'adresse du devis (15 min, 5 codes, 5 essais), recopie « Bon pour accord, lu et approuvé », indique la ville et son nom, coche le consentement. Sont alors archivés : la copie signée (PDF Logifa avec cadre de signature rempli) et une attestation (empreintes du PDF envoyé et de la copie signée, horodatage, e-mail vérifié, empreinte de connexion). Le client et Jrenov reçoivent les deux PDF par e-mail, Jason une notification. Page non indexée, sans mesure d'audience.

## Modèles d'e-mails des devis et factures

Textes de base repris de Logifa : envoi d'un devis, relance de devis, envoi d'acompte, envoi de facture, relance d'impayé, remerciement après paiement, envoi d'avoir. Personnalisables dans « Modèles d'e-mails » (champs `{client}`, `{numero}`, `{montant}`, `{reste}`, `{echeance}`…). Le modèle adapté à la situation est présélectionné à l'envoi. Mise en forme dans le gabarit Jrenov avec récapitulatif, PDF joint et bouton de signature pour les devis.

## Articles du blog et médias

- **Articles du blog** (`/admin/articles`) : Jason écrit un article (titre, adresse, résumé, ville du chantier, texte au format des articles existants : « ### » intertitre, « - » liste, **gras**, [lien](/devis)), choisit une photo de couverture et une galerie, puis « Publier dans le blog ». L'article rejoint la page /blog existante, triée par date avec les articles déjà en ligne, avec sa page /blog/adresse et son entrée dans le sitemap. « Retirer du site » le repasse en brouillon.
- Un article déjà en ligne dans `data/post.json` garde toujours son adresse : l'espace admin refuse une adresse déjà prise.
- **Médias** (`/admin/medias`) : photos JPEG, PNG, WebP ou AVIF de 4 Mo maximum (format vérifié sur le contenu), stockage public `site-media`, description modifiable. Une photo utilisée par un article ne peut pas être supprimée.
- Tables `site_posts` et `site_media` (migration `20261204000000_site_posts.sql`, accès par la clé secrète uniquement). Le site relit les articles à chaque publication et au plus tard toutes les heures.
