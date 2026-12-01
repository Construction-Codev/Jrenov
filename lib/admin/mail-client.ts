import { ImapFlow } from "imapflow";
import { simpleParser, type AddressObject, type ParsedMail } from "mailparser";
import nodemailer from "nodemailer";
import MailComposer from "nodemailer/lib/mail-composer";
import type { MailboxConfig } from "@/lib/admin/mailboxes";
import { isPreviewable, pageRange, type FolderKind } from "@/lib/admin/mail-format";

/**
 * Accès direct à la boîte (IMAP pour lire, SMTP pour envoyer).
 * Le mot de passe ne quitte jamais le serveur et n'est jamais journalisé.
 * Les messages ne sont affichés qu'en texte brut : aucun HTML d'e-mail n'est injecté dans la page.
 */

export const PAGE_SIZE = 25;
/** Au-delà, le message n'est pas téléchargé en entier (pièces jointes énormes). */
const MAX_SOURCE_BYTES = 30 * 1024 * 1024;

export class MailboxError extends Error {
  constructor(public kind: "unauthorized" | "unavailable" | "not_found" | "too_large") {
    super(kind);
  }
}

async function withImap<T>(config: MailboxConfig, run: (client: ImapFlow) => Promise<T>): Promise<T> {
  const client = new ImapFlow({
    host: config.imap.host,
    port: config.imap.port,
    secure: config.imap.port === 993,
    auth: { user: config.address, pass: config.password },
    logger: false,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 30_000,
  });
  client.on("error", () => undefined);
  try {
    await client.connect();
  } catch (error) {
    throw new MailboxError((error as { authenticationFailed?: unknown })?.authenticationFailed ? "unauthorized" : "unavailable");
  }
  try {
    return await run(client);
  } finally {
    await client.logout().catch(() => undefined);
  }
}

/** Noms usuels des dossiers quand le serveur ne les signale pas (Infomaniak, Hostinger, Dovecot). */
const FOLDER_NAMES: Record<Exclude<FolderKind, "inbox">, { special: string; names: string[]; create: string }> = {
  sent: { special: "\\Sent", names: ["sent", "inbox.sent", "sent messages", "sent items", "envoyés", "messages envoyés", "inbox.envoyés"], create: "Sent" },
  archive: { special: "\\Archive", names: ["archive", "archives", "inbox.archive", "inbox.archives"], create: "Archives" },
  trash: { special: "\\Trash", names: ["trash", "inbox.trash", "deleted messages", "deleted items", "corbeille", "inbox.corbeille"], create: "Trash" },
};

async function folderPath(client: ImapFlow, kind: FolderKind, createIfMissing = false): Promise<string | null> {
  if (kind === "inbox") return "INBOX";
  const rule = FOLDER_NAMES[kind];
  const folders = await client.list();
  const found = folders.find((folder) => folder.specialUse === rule.special) ?? folders.find((folder) => rule.names.includes(folder.path.toLowerCase()));
  if (found) return found.path;
  if (!createIfMissing) return null;
  // Boîtes Hostinger : les dossiers sont sous INBOX avec un point comme séparateur.
  const inbox = folders.find((folder) => folder.path.toUpperCase() === "INBOX");
  const path = inbox?.delimiter === "." && folders.some((folder) => folder.path.toUpperCase().startsWith("INBOX.")) ? `INBOX.${rule.create}` : rule.create;
  const created = await client.mailboxCreate(path).catch(() => null);
  return created?.path ?? null;
}

export interface MessageSummary {
  uid: number;
  from: string;
  to: string;
  subject: string;
  date: Date | null;
  seen: boolean;
  hasAttachments: boolean;
}

function toDate(value: unknown): Date | null {
  const date = value instanceof Date ? value : typeof value === "string" ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date : null;
}

function envelopeAddress(list: { name?: string; address?: string }[] | undefined): string {
  return (list ?? []).map((item) => item.name?.trim() || item.address || "").filter(Boolean).join(", ");
}

function hasAttachment(structure: unknown): boolean {
  const node = structure as { disposition?: string; childNodes?: unknown[] } | undefined;
  if (!node) return false;
  if (node.disposition?.toLowerCase() === "attachment") return true;
  return (node.childNodes ?? []).some(hasAttachment);
}

export interface MessageList {
  total: number;
  unseen: number;
  messages: MessageSummary[];
  folderMissing: boolean;
}

function summary(msg: { uid: number; envelope?: { from?: { name?: string; address?: string }[]; to?: { name?: string; address?: string }[]; subject?: string; date?: unknown }; flags?: Set<string>; bodyStructure?: unknown; internalDate?: unknown }): MessageSummary {
  return {
    uid: msg.uid,
    from: envelopeAddress(msg.envelope?.from) || "(expéditeur inconnu)",
    to: envelopeAddress(msg.envelope?.to),
    subject: msg.envelope?.subject?.trim() || "(sans objet)",
    date: toDate(msg.envelope?.date) ?? toDate(msg.internalDate),
    seen: msg.flags?.has("\\Seen") ?? false,
    hasAttachments: hasAttachment(msg.bodyStructure),
  };
}

const SUMMARY_FIELDS = { uid: true, envelope: true, flags: true, bodyStructure: true, internalDate: true } as const;

/** Liste paginée, plus récents d'abord ; `search` filtre sur l'expéditeur, le destinataire, l'objet et le texte. */
export async function listMessages(config: MailboxConfig, kind: FolderKind, page: number, search = ""): Promise<MessageList> {
  return withImap(config, async (client) => {
    const path = await folderPath(client, kind);
    if (!path) return { total: 0, unseen: 0, messages: [], folderMissing: true };
    const lock = await client.getMailboxLock(path, { readOnly: true });
    try {
      const mailbox = client.mailbox;
      const exists = mailbox ? mailbox.exists : 0;
      const messages: MessageSummary[] = [];
      let total = exists;
      if (search) {
        const found = await client.search({ or: [{ from: search }, { to: search }, { subject: search }, { body: search }] }, { uid: true });
        const uids = (found || []).sort((a, b) => b - a);
        total = uids.length;
        const slice = uids.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
        if (slice.length) {
          for await (const msg of client.fetch(slice.join(","), SUMMARY_FIELDS, { uid: true })) messages.push(summary(msg));
        }
      } else {
        const range = pageRange(exists, page, PAGE_SIZE);
        if (range) {
          for await (const msg of client.fetch(`${range.start}:${range.end}`, SUMMARY_FIELDS)) messages.push(summary(msg));
        }
      }
      // Non lus : seulement utile pour la réception (une recherche locale, sans 2e commande STATUS).
      const unseen = kind === "inbox" && exists > 0 ? ((await client.search({ seen: false }, { uid: true })) || []).length : 0;
      messages.sort((a, b) => b.uid - a.uid);
      return { total, unseen, messages, folderMissing: false };
    } finally {
      lock.release();
    }
  });
}

/** État léger de la réception, pour savoir si la liste doit être rechargée. */
export async function inboxState(config: MailboxConfig): Promise<{ unseen: number; version: string }> {
  return withImap(config, async (client) => {
    const status = await client.status("INBOX", { messages: true, unseen: true, uidNext: true });
    if (!status) return { unseen: 0, version: "0" };
    return { unseen: status.unseen ?? 0, version: `${status.messages ?? 0}:${status.uidNext ?? 0}:${status.unseen ?? 0}` };
  });
}


function addresses(value: AddressObject | AddressObject[] | undefined): { name: string; address: string }[] {
  const list = Array.isArray(value) ? value : value ? [value] : [];
  return list.flatMap((item) => item.value).map((item) => ({ name: item.name ?? "", address: (item.address ?? "").toLowerCase() })).filter((item) => item.address);
}

export interface MessageAttachment {
  index: number;
  filename: string;
  size: number;
  contentType: string;
  previewable: boolean;
}

export interface FullMessage {
  uid: number;
  subject: string;
  from: { name: string; address: string }[];
  to: { name: string; address: string }[];
  cc: { name: string; address: string }[];
  replyTo: { name: string; address: string }[];
  date: Date | null;
  seen: boolean;
  text: string;
  /** HTML d'origine, images intégrées converties en data: ; affiché uniquement dans une iframe sandbox. */
  html: string | null;
  messageId?: string;
  references?: string | string[];
  attachments: MessageAttachment[];
}

const MAX_HTML_CHARS = 1_500_000;
const MAX_INLINE_IMAGE_BYTES = 3 * 1024 * 1024;
const MAX_INLINE_TOTAL_BYTES = 8 * 1024 * 1024;

function cidKey(value: string | undefined): string {
  return (value ?? "").replace(/^<|>$/g, "").trim().toLowerCase();
}

/** Remplace les images intégrées (cid:) par des data: URI ; renvoie aussi les index utilisés. */
export function inlineImages(html: string, attachments: { contentId?: string; contentType?: string; content: Buffer; size: number }[]): { html: string; used: Set<number> } {
  const used = new Set<number>();
  let budget = MAX_INLINE_TOTAL_BYTES;
  const replaced = html.replace(/cid:([^"'\s)>]+)/gi, (match, raw: string) => {
    let id = raw;
    try {
      id = decodeURIComponent(raw);
    } catch {
      // identifiant non encodé
    }
    const index = attachments.findIndex((item) => item.contentId && cidKey(item.contentId) === cidKey(id));
    const item = attachments[index];
    if (!item || !/^image\/(png|jpe?g|gif|webp)$/i.test(item.contentType ?? "") || item.size > MAX_INLINE_IMAGE_BYTES || item.size > budget) return match;
    budget -= item.size;
    used.add(index);
    return `data:${item.contentType!.toLowerCase()};base64,${item.content.toString("base64")}`;
  });
  return { html: replaced, used };
}

export async function getMessage(config: MailboxConfig, kind: FolderKind, uid: number): Promise<FullMessage> {
  return withImap(config, async (client) => {
    const path = await folderPath(client, kind);
    if (!path) throw new MailboxError("not_found");
    const lock = await client.getMailboxLock(path, { readOnly: kind !== "inbox" });
    let parsed: ParsedMail;
    let seen = true;
    try {
      const meta = await client.fetchOne(String(uid), { uid: true, size: true, flags: true }, { uid: true });
      if (!meta) throw new MailboxError("not_found");
      if ((meta.size ?? 0) > MAX_SOURCE_BYTES) throw new MailboxError("too_large");
      seen = meta.flags?.has("\\Seen") ?? false;
      const full = await client.fetchOne(String(uid), { uid: true, source: true }, { uid: true });
      if (!full || !full.source) throw new MailboxError("not_found");
      // Ouvrir un message reçu le marque comme lu, comme dans une messagerie.
      if (kind === "inbox" && !seen) await client.messageFlagsAdd(String(uid), ["\\Seen"], { uid: true }).catch(() => false);
      // skipImageLinks : les images cid sont intégrées par inlineImages (taille limitée, pas de SVG).
      parsed = await simpleParser(full.source, { skipHtmlToText: false, skipTextLinks: true, skipImageLinks: true });
    } finally {
      lock.release();
    }
    const rawHtml = typeof parsed.html === "string" && parsed.html.length <= MAX_HTML_CHARS ? parsed.html : null;
    const inline = rawHtml ? inlineImages(rawHtml, parsed.attachments) : { html: null, used: new Set<number>() };
    return {
      uid,
      subject: parsed.subject?.trim() || "(sans objet)",
      from: addresses(parsed.from),
      to: addresses(parsed.to),
      cc: addresses(parsed.cc),
      replyTo: addresses(parsed.replyTo),
      date: parsed.date ?? null,
      seen,
      text: (parsed.text ?? "").replace(/\r\n?/g, "\n").slice(0, 100_000),
      html: inline.html,
      messageId: parsed.messageId,
      references: parsed.references,
      // Les images affichées dans le corps du message ne sont pas répétées en pièces jointes.
      attachments: parsed.attachments.flatMap((attachment, index) => inline.used.has(index) ? [] : [{
        index,
        filename: attachment.filename || `piece-jointe-${index + 1}`,
        size: attachment.size,
        contentType: (attachment.contentType || "application/octet-stream").toLowerCase(),
        previewable: isPreviewable(attachment.contentType),
      }]),
    };
  });
}

async function loadParsed(client: ImapFlow, path: string, uid: number): Promise<ParsedMail> {
  const lock = await client.getMailboxLock(path, { readOnly: true });
  try {
    const meta = await client.fetchOne(String(uid), { uid: true, size: true }, { uid: true });
    if (!meta) throw new MailboxError("not_found");
    if ((meta.size ?? 0) > MAX_SOURCE_BYTES) throw new MailboxError("too_large");
    const full = await client.fetchOne(String(uid), { uid: true, source: true }, { uid: true });
    if (!full || !full.source) throw new MailboxError("not_found");
    return await simpleParser(full.source, { skipHtmlToText: true, skipTextLinks: true });
  } finally {
    lock.release();
  }
}

export async function getAttachment(config: MailboxConfig, kind: FolderKind, uid: number, index: number): Promise<{ filename: string; content: Buffer; contentType: string }> {
  return withImap(config, async (client) => {
    const path = await folderPath(client, kind);
    if (!path) throw new MailboxError("not_found");
    const parsed = await loadParsed(client, path, uid);
    const attachment = parsed.attachments[index];
    if (!attachment) throw new MailboxError("not_found");
    return { filename: attachment.filename || `piece-jointe-${index + 1}`, content: attachment.content, contentType: (attachment.contentType || "application/octet-stream").toLowerCase() };
  });
}

/** Toutes les pièces jointes d'un message (transfert), dans la limite indiquée. */
export async function getAllAttachments(config: MailboxConfig, kind: FolderKind, uid: number, maxBytes: number): Promise<{ filename: string; content: Buffer; contentType: string }[]> {
  return withImap(config, async (client) => {
    const path = await folderPath(client, kind);
    if (!path) throw new MailboxError("not_found");
    const parsed = await loadParsed(client, path, uid);
    const files = parsed.attachments.filter((attachment) => !attachment.related || !attachment.contentId);
    if (files.reduce((sum, file) => sum + file.size, 0) > maxBytes) throw new MailboxError("too_large");
    return files.map((attachment, index) => ({ filename: attachment.filename || `piece-jointe-${index + 1}`, content: attachment.content, contentType: attachment.contentType || "application/octet-stream" }));
  });
}

export type MessageOperation = "archive" | "trash" | "restore" | "delete" | "unread";

/**
 * Ranger un message : archiver, mettre à la corbeille, remettre en réception,
 * supprimer définitivement (depuis la corbeille seulement) ou marquer non lu.
 */
export async function applyOperation(config: MailboxConfig, kind: FolderKind, uid: number, operation: MessageOperation): Promise<void> {
  await withImap(config, async (client) => {
    const path = await folderPath(client, kind);
    if (!path) throw new MailboxError("not_found");
    const target = operation === "archive" ? await folderPath(client, "archive", true)
      : operation === "trash" ? await folderPath(client, "trash", true)
      : operation === "restore" ? "INBOX"
      : null;
    if ((operation === "archive" || operation === "trash" || operation === "restore") && !target) throw new MailboxError("unavailable");
    const lock = await client.getMailboxLock(path);
    try {
      const exists = await client.fetchOne(String(uid), { uid: true }, { uid: true });
      if (!exists) throw new MailboxError("not_found");
      if (operation === "unread") {
        await client.messageFlagsRemove(String(uid), ["\\Seen"], { uid: true });
      } else if (operation === "delete") {
        if (kind !== "trash") throw new MailboxError("not_found");
        await client.messageDelete(String(uid), { uid: true });
      } else if (target && target !== path) {
        await client.messageMove(String(uid), target, { uid: true });
      }
    } finally {
      lock.release();
    }
  });
}

export interface OutgoingMail {
  to: string[];
  cc: string[];
  subject: string;
  text: string;
  /** Version HTML (gabarit Jrenov) ; le texte reste la version de secours. */
  html?: string;
  inReplyTo?: string;
  references?: string[];
  attachments: { filename: string; content: Buffer; contentType?: string }[];
}

/** Envoie en SMTP puis range une copie dans « Envoyés » (visible aussi sur le téléphone). */
export async function sendMail(config: MailboxConfig, mail: OutgoingMail): Promise<{ savedToSent: boolean }> {
  const message = new MailComposer({
    from: { name: config.fromName, address: config.address },
    to: mail.to,
    cc: mail.cc.length ? mail.cc : undefined,
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
    inReplyTo: mail.inReplyTo,
    references: mail.references?.length ? mail.references : undefined,
    attachments: mail.attachments,
  });
  const raw = await message.compile().build();
  const transport = nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.port === 465,
    requireTLS: config.smtp.port !== 465,
    auth: { user: config.address, pass: config.password },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 30_000,
    logger: false,
    debug: false,
  });
  try {
    await transport.sendMail({ envelope: { from: config.address, to: [...mail.to, ...mail.cc] }, raw });
  } catch (error) {
    throw new MailboxError((error as { code?: unknown })?.code === "EAUTH" ? "unauthorized" : "unavailable");
  }
  try {
    const saved = await withImap(config, async (client) => {
      const path = await folderPath(client, "sent");
      if (!path) return false;
      return Boolean(await client.append(path, raw, ["\\Seen"]));
    });
    return { savedToSent: saved };
  } catch {
    return { savedToSent: false };
  }
}
