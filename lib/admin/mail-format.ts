/** Règles pures de l'espace e-mail (testées sans réseau). */

export type FolderKind = "inbox" | "sent" | "archive" | "trash";

const FOLDER_PARAMS: Record<FolderKind, string> = { inbox: "reception", sent: "envoyes", archive: "archives", trash: "corbeille" };
export const FOLDER_LABELS: Record<FolderKind, string> = { inbox: "Reçus", sent: "Envoyés", archive: "Archivés", trash: "Corbeille" };
export const FOLDER_KINDS = Object.keys(FOLDER_PARAMS) as FolderKind[];

export function folderFromParam(value: string | string[] | null | undefined): FolderKind {
  const param = Array.isArray(value) ? value[0] : value;
  return FOLDER_KINDS.find((kind) => FOLDER_PARAMS[kind] === param) ?? "inbox";
}

export function folderParam(kind: FolderKind): string {
  return FOLDER_PARAMS[kind];
}

/** Recherche saisie : une ligne, 100 caractères, sans guillemets (IMAP SEARCH). */
export function searchFromParam(value: string | string[] | null | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return (raw ?? "").replace(/[\u0000-\u001f\u007f"\\]/g, " ").replace(/\s+/g, " ").trim().slice(0, 100);
}

export function forwardSubject(subject: string): string {
  const clean = subject.replace(/[\r\n]+/g, " ").trim();
  return /^(fwd?|tr)\s*:/i.test(clean) ? clean : `Tr: ${clean || "(sans objet)"}`;
}

export function forwardHeader(original: { from: string; to: string; subject: string; date: Date | null }, text: string): string {
  const header = [
    "---------- Message transféré ----------",
    `De : ${original.from}`,
    ...(original.date ? [`Date : ${formatDate(original.date)}`] : []),
    `Objet : ${original.subject}`,
    `À : ${original.to}`,
  ];
  return `\n\n${header.join("\n")}\n\n${text.replace(/\r\n?/g, "\n").trimEnd()}`;
}

export function pageFromParam(value: string | string[] | undefined): number {
  const parsed = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(parsed) && parsed >= 1 && parsed <= 10_000 ? parsed : 1;
}

export function uidFromParam(value: string): number | null {
  if (!/^\d{1,10}$/.test(value)) return null;
  const parsed = Number(value);
  return parsed > 0 && parsed <= 4_294_967_295 ? parsed : null;
}

/** Plage de numéros de séquence pour afficher les plus récents en premier. */
export function pageRange(total: number, page: number, pageSize: number): { start: number; end: number } | null {
  const end = total - (page - 1) * pageSize;
  if (end < 1) return null;
  return { start: Math.max(1, end - pageSize + 1), end };
}

export function replySubject(subject: string): string {
  const clean = subject.replace(/[\r\n]+/g, " ").trim();
  return /^(re|rép|aw|sv)\s*:/i.test(clean) ? clean : `Re: ${clean || "(sans objet)"}`;
}

export function quoteOriginal(text: string, from: string, date: Date | null): string {
  const when = date ? formatDate(date) : "";
  const header = `Le ${when}, ${from} a écrit :`.replace("Le , ", "");
  const quoted = text.replace(/\r\n?/g, "\n").trimEnd().split("\n").slice(0, 400).map((line) => `> ${line}`).join("\n");
  return `\n\n${header}\n${quoted}`;
}

/** Chaîne References d'une réponse : celles du message d'origine + son Message-ID. */
export function buildReferences(references: string | string[] | undefined, messageId: string | undefined): string[] {
  const list = Array.isArray(references) ? references : references ? references.split(/\s+/) : [];
  const all = [...list, ...(messageId ? [messageId] : [])].filter((id) => /^<[^<>\s]{1,250}>$/.test(id));
  return [...new Set(all)].slice(-20);
}

const EMAIL = /^[^\s@<>",;]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)+$/i;

/** Liste d'adresses saisie (virgule ou point-virgule). Refuse tout le champ si une adresse est invalide. */
export function parseRecipients(value: string, max = 10): string[] | null {
  const parts = value.split(/[,;]/).map((part) => part.trim()).filter(Boolean);
  const emails = parts.map((part) => {
    const match = /<([^<>]+)>\s*$/.exec(part);
    return (match ? match[1] : part).trim().toLowerCase();
  });
  if (emails.length > max || emails.some((email) => email.length > 254 || !EMAIL.test(email))) return null;
  return [...new Set(emails)];
}

/**
 * Pièces jointes à l'envoi. Les fichiers passent par le stockage privé Supabase
 * (le corps d'une requête Vercel est limité à 4,5 Mo) ; sans stockage, ils
 * partent avec le formulaire, dans la limite de 4 Mo.
 */
export const MAX_ATTACHMENTS = 8;
export const MAX_ATTACHMENT_BYTES = 15 * 1024 * 1024;
export const MAX_ATTACHMENTS_BYTES = 20 * 1024 * 1024;
export const DIRECT_ATTACHMENTS_BYTES = 4 * 1024 * 1024;

export function checkAttachments(files: { name: string; size: number }[], maxTotal = MAX_ATTACHMENTS_BYTES): string | null {
  const real = files.filter((file) => file.size > 0);
  if (real.length > MAX_ATTACHMENTS) return `${MAX_ATTACHMENTS} pièces jointes au maximum.`;
  const big = real.find((file) => file.size > MAX_ATTACHMENT_BYTES);
  if (big) return `« ${big.name.slice(0, 80)} » dépasse ${formatSize(MAX_ATTACHMENT_BYTES)}.`;
  const total = real.reduce((sum, file) => sum + file.size, 0);
  if (total > maxTotal) return `Les pièces jointes dépassent ${formatSize(maxTotal)} au total.`;
  return null;
}

/** Types affichables dans le navigateur (aperçu) ; tout le reste est téléchargé. */
const PREVIEWABLE = new Set(["image/png", "image/jpeg", "image/gif", "image/webp", "application/pdf"]);

export function isPreviewable(contentType: string | undefined): boolean {
  return PREVIEWABLE.has((contentType ?? "").toLowerCase().split(";")[0].trim());
}

/** Nom de fichier sûr pour un en-tête Content-Disposition. */
export function contentDisposition(filename: string | undefined): string {
  const name = (filename || "piece-jointe").replace(/[\r\n"\\/]/g, "_").slice(0, 150);
  const ascii = name.replace(/[^\x20-\x7e]/g, "_");
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name)}`;
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} Mo`;
}
