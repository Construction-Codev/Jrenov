import { ImapFlow } from "imapflow";
import { simpleParser, type AddressObject, type ParsedMail } from "mailparser";
import nodemailer from "nodemailer";
import MailComposer from "nodemailer/lib/mail-composer";
import type { MailboxConfig } from "@/lib/admin/mailboxes";
import { pageRange, type FolderKind } from "@/lib/admin/mail-format";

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

const SENT_NAMES = ["sent", "inbox.sent", "sent messages", "sent items", "envoyés", "messages envoyés", "inbox.envoyés"];

async function folderPath(client: ImapFlow, kind: FolderKind): Promise<string | null> {
  if (kind === "inbox") return "INBOX";
  const folders = await client.list();
  const special = folders.find((folder) => folder.specialUse === "\\Sent");
  if (special) return special.path;
  const named = folders.find((folder) => SENT_NAMES.includes(folder.path.toLowerCase()));
  return named?.path ?? null;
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

export async function listMessages(config: MailboxConfig, kind: FolderKind, page: number): Promise<{ total: number; unseen: number; messages: MessageSummary[]; folderMissing: boolean }> {
  return withImap(config, async (client) => {
    const path = await folderPath(client, kind);
    if (!path) return { total: 0, unseen: 0, messages: [], folderMissing: true };
    const lock = await client.getMailboxLock(path, { readOnly: true });
    try {
      const status = await client.status(path, { messages: true, unseen: true });
      const total = status ? status.messages ?? 0 : 0;
      const range = pageRange(total, page, PAGE_SIZE);
      const messages: MessageSummary[] = [];
      if (range) {
        for await (const msg of client.fetch(`${range.start}:${range.end}`, { uid: true, envelope: true, flags: true, bodyStructure: true, internalDate: true })) {
          messages.push({
            uid: msg.uid,
            from: envelopeAddress(msg.envelope?.from) || "(expéditeur inconnu)",
            to: envelopeAddress(msg.envelope?.to),
            subject: msg.envelope?.subject?.trim() || "(sans objet)",
            date: toDate(msg.envelope?.date) ?? toDate(msg.internalDate),
            seen: msg.flags?.has("\\Seen") ?? false,
            hasAttachments: hasAttachment(msg.bodyStructure),
          });
        }
      }
      messages.sort((a, b) => b.uid - a.uid);
      return { total, unseen: status ? status.unseen ?? 0 : 0, messages, folderMissing: false };
    } finally {
      lock.release();
    }
  });
}

export async function unseenCount(config: MailboxConfig): Promise<number | null> {
  try {
    return await withImap(config, async (client) => {
      const status = await client.status("INBOX", { unseen: true });
      return status ? status.unseen ?? 0 : 0;
    });
  } catch {
    return null;
  }
}

async function loadParsed(client: ImapFlow, path: string, uid: number, markSeen: boolean): Promise<ParsedMail> {
  const lock = await client.getMailboxLock(path, { readOnly: !markSeen });
  try {
    const meta = await client.fetchOne(String(uid), { uid: true, size: true }, { uid: true });
    if (!meta) throw new MailboxError("not_found");
    if ((meta.size ?? 0) > MAX_SOURCE_BYTES) throw new MailboxError("too_large");
    const full = await client.fetchOne(String(uid), { uid: true, source: true }, { uid: true });
    if (!full || !full.source) throw new MailboxError("not_found");
    if (markSeen) await client.messageFlagsAdd(String(uid), ["\\Seen"], { uid: true }).catch(() => false);
    return await simpleParser(full.source, { skipHtmlToText: false, skipTextLinks: true });
  } finally {
    lock.release();
  }
}

function addresses(value: AddressObject | AddressObject[] | undefined): { name: string; address: string }[] {
  const list = Array.isArray(value) ? value : value ? [value] : [];
  return list.flatMap((item) => item.value).map((item) => ({ name: item.name ?? "", address: (item.address ?? "").toLowerCase() })).filter((item) => item.address);
}

export interface FullMessage {
  uid: number;
  subject: string;
  from: { name: string; address: string }[];
  to: { name: string; address: string }[];
  cc: { name: string; address: string }[];
  replyTo: { name: string; address: string }[];
  date: Date | null;
  text: string;
  messageId?: string;
  references?: string | string[];
  attachments: { index: number; filename: string; size: number }[];
}

export async function getMessage(config: MailboxConfig, kind: FolderKind, uid: number): Promise<FullMessage> {
  return withImap(config, async (client) => {
    const path = await folderPath(client, kind);
    if (!path) throw new MailboxError("not_found");
    const parsed = await loadParsed(client, path, uid, kind === "inbox");
    return {
      uid,
      subject: parsed.subject?.trim() || "(sans objet)",
      from: addresses(parsed.from),
      to: addresses(parsed.to),
      cc: addresses(parsed.cc),
      replyTo: addresses(parsed.replyTo),
      date: parsed.date ?? null,
      text: (parsed.text ?? "").replace(/\r\n?/g, "\n").slice(0, 100_000),
      messageId: parsed.messageId,
      references: parsed.references,
      attachments: parsed.attachments.map((attachment, index) => ({ index, filename: attachment.filename || `piece-jointe-${index + 1}`, size: attachment.size })),
    };
  });
}

export async function getAttachment(config: MailboxConfig, kind: FolderKind, uid: number, index: number): Promise<{ filename: string; content: Buffer }> {
  return withImap(config, async (client) => {
    const path = await folderPath(client, kind);
    if (!path) throw new MailboxError("not_found");
    const parsed = await loadParsed(client, path, uid, false);
    const attachment = parsed.attachments[index];
    if (!attachment) throw new MailboxError("not_found");
    return { filename: attachment.filename || `piece-jointe-${index + 1}`, content: attachment.content };
  });
}

export interface OutgoingMail {
  to: string[];
  cc: string[];
  subject: string;
  text: string;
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
