/**
 * Boîtes e-mail affichées dans l'espace admin. Chaque boîte est une vraie
 * boîte IMAP/SMTP (Infomaniak par défaut) : rien n'est copié dans une base,
 * l'espace lit et écrit directement dans la boîte, comme un logiciel de mail.
 *
 * Variables par boîte (préfixe ADMIN_MAILBOX_MAIN_ ou ADMIN_MAILBOX_PROSPECTION_) :
 *   USERNAME (adresse complète), PASSWORD — obligatoires
 *   IMAP_HOST, IMAP_PORT, SMTP_HOST, SMTP_PORT, FROM_NAME — facultatives
 */

export const MAILBOX_IDS = ["boite", "prospection"] as const;
export type MailboxId = (typeof MAILBOX_IDS)[number];

export interface MailboxConfig {
  id: MailboxId;
  label: string;
  address: string;
  password: string;
  fromName: string;
  imap: { host: string; port: number };
  smtp: { host: string; port: number };
}

const PREFIX: Record<MailboxId, string> = {
  boite: "ADMIN_MAILBOX_MAIN_",
  prospection: "ADMIN_MAILBOX_PROSPECTION_",
};

export const MAILBOX_LABELS: Record<MailboxId, string> = {
  boite: "Boîte principale",
  prospection: "Prospection",
};

const DEFAULT_HOST = "mail.infomaniak.com";
const HOST_PATTERN = /^[a-z0-9.-]{3,253}$/i;
const EMAIL_PATTERN = /^[^\s@<>"]{1,64}@[a-z0-9.-]{3,253}$/i;

export function isMailboxId(value: string): value is MailboxId {
  return (MAILBOX_IDS as readonly string[]).includes(value);
}

function port(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 && parsed < 65536 ? parsed : fallback;
}

function host(value: string | undefined): string {
  const trimmed = value?.trim();
  return trimmed && HOST_PATTERN.test(trimmed) ? trimmed : DEFAULT_HOST;
}

export function getMailboxConfig(id: MailboxId, env: Record<string, string | undefined> = process.env): MailboxConfig | null {
  const prefix = PREFIX[id];
  const address = env[`${prefix}USERNAME`]?.trim().toLowerCase();
  const password = env[`${prefix}PASSWORD`];
  if (!address || !EMAIL_PATTERN.test(address) || !password) return null;
  const fromName = env[`${prefix}FROM_NAME`]?.replace(/[\r\n"<>]/g, "").trim().slice(0, 80) || "Jrenov";
  return {
    id,
    label: MAILBOX_LABELS[id],
    address,
    password,
    fromName,
    imap: { host: host(env[`${prefix}IMAP_HOST`]), port: port(env[`${prefix}IMAP_PORT`], 993) },
    smtp: { host: host(env[`${prefix}SMTP_HOST`]), port: port(env[`${prefix}SMTP_PORT`], 465) },
  };
}
