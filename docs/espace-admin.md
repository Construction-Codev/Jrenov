# Espace admin : messagerie de Jason

Adresse : `https://www.jrenov.com/admin` (non indexée, exclue de robots.txt, sans habillage du site ni mesure d'audience).

## Fonctionnement

- Deux onglets : **Boîte principale** (contact@jrenov.com) et **Prospection** (boîte qui reçoit les réponses aux e-mails de prospection envoyés par CODE-V OS).
- Chaque onglet lit la vraie boîte en IMAP et envoie en SMTP : rien n'est copié dans une base de données. Les messages envoyés sont rangés dans « Envoyés » de la boîte, donc visibles aussi dans l'application mail du téléphone.
- Lecture, réponse (avec citation du message d'origine et fil conservé), nouveau message, copie, pièces jointes reçues (téléchargement) et envoyées (5 fichiers, 4 Mo au total).
- Ouvrir un message de « Reçus » le marque comme lu. CODE-V OS lit la boîte de prospection en lecture seule (STOP, réponses) : les deux ne se gênent pas.
- Les e-mails sont affichés en texte brut uniquement (aucun HTML reçu n'est exécuté). Les pièces jointes sont toujours servies en téléchargement.

## Variables d'environnement (Vercel, projet du site Jrenov)

| Variable | Rôle |
|---|---|
| `ADMIN_PASSWORD` | Mot de passe de l'espace (12 caractères minimum, sinon l'espace reste fermé). Le changer déconnecte toutes les sessions. |
| `ADMIN_MAILBOX_MAIN_USERNAME` | Adresse complète de la boîte principale (contact@jrenov.com) |
| `ADMIN_MAILBOX_MAIN_PASSWORD` | Mot de passe de cette boîte |
| `ADMIN_MAILBOX_PROSPECTION_USERNAME` | Adresse de la boîte de prospection |
| `ADMIN_MAILBOX_PROSPECTION_PASSWORD` | Mot de passe de cette boîte |

Facultatives, par boîte (préfixe `ADMIN_MAILBOX_MAIN_` ou `ADMIN_MAILBOX_PROSPECTION_`) : `IMAP_HOST`, `IMAP_PORT` (993), `SMTP_HOST`, `SMTP_PORT` (465), `FROM_NAME` (« Jrenov »). Hôte par défaut : `mail.infomaniak.com`. Pour une boîte encore chez Hostinger : `imap.hostinger.com` / `smtp.hostinger.com`.

Une boîte sans identifiants affiche « pas encore branchée » : on peut activer les onglets un par un.

## Sécurité

- Connexion par mot de passe unique, 5 essais par 15 minutes et par IP, cookie `httpOnly`, `Secure`, `SameSite=Strict`, limité à `/admin`, valable 30 jours.
- Chaque page, action et téléchargement revérifie la session côté serveur.
