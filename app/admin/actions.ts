"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { checkAdmin, isAdmin } from "@/lib/admin/auth";
import { createServiceClient, createSessionClient } from "@/lib/supabase/server";
import { getMailboxConfig, isMailboxId, type MailboxId } from "@/lib/admin/mailboxes";
import { signalMailbox } from "@/lib/admin/signals";
import { outgoingEmail, outgoingKind, type OriginalMessage } from "@/lib/admin/outgoing-emails";
import { MailboxError, applyOperation, getAllAttachments, getMessage, sendMail, type MessageOperation } from "@/lib/admin/mail-client";
import {
  DIRECT_ATTACHMENTS_BYTES, MAX_ATTACHMENTS, MAX_ATTACHMENT_BYTES, MAX_ATTACHMENTS_BYTES,
  buildReferences, checkAttachments, folderFromParam, folderParam, parseRecipients, quoteOriginal, replySubject, uidFromParam,
} from "@/lib/admin/mail-format";
import { UPLOAD_BUCKET, cleanFilename, ensureBucket, parseUploadRefs, removeStaleUploads, storageName } from "@/lib/admin/uploads";
import { checkRateLimit, getClientIp, rateLimitKey } from "@/lib/form-security/rate-limit";
import { SITE_URL } from "@/lib/site";
import { passwordProblem } from "@/lib/admin/password";

export type FormState = { error: string } | { message: string } | null;

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,253}\.[^\s@]{2,}$/;

async function limited(form: string, limit: number, windowMs: number): Promise<number | null> {
  const ip = getClientIp(await headers());
  const result = checkRateLimit(rateLimitKey(form, ip), { limit, windowMs });
  return result.ok ? null : Math.ceil(result.retryAfterSeconds / 60);
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const supabase = await createSessionClient();
  if (!supabase) return { error: "L'espace admin n'est pas encore activé (base non configurée)." };
  const wait = await limited("admin-login", 8, 15 * 60 * 1000);
  if (wait) return { error: `Trop d'essais. Réessayez dans ${wait} min.` };
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 254);
  const password = String(formData.get("password") ?? "").slice(0, 200);
  if (!EMAIL.test(email) || !password) return { error: "E-mail ou mot de passe incorrect." };
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  // Message volontairement générique (pas d'indication sur l'existence du compte).
  if (error) return { error: "E-mail ou mot de passe incorrect." };
  const check = await checkAdmin();
  if (check.status !== "ok") {
    await supabase.auth.signOut();
    return { error: "Ce compte n'a pas accès à l'espace admin." };
  }
  redirect("/admin");
}

export async function logout(): Promise<void> {
  const supabase = await createSessionClient();
  if (supabase) {
    // Plus de notifications sur l'appareil de cette session après la déconnexion.
    try {
      const { data } = await supabase.auth.getClaims();
      const userId = data?.claims?.sub;
      const sessionId = data?.claims?.session_id;
      if (typeof userId === "string" && typeof sessionId === "string") {
        await createServiceClient()?.from("admin_push_subscriptions").delete().eq("user_id", userId).eq("session_id", sessionId);
      }
    } catch {
      // la déconnexion passe avant tout
    }
    await supabase.auth.signOut();
  }
  redirect("/admin/connexion");
}

export async function requestPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  const supabase = await createSessionClient();
  if (!supabase) return { error: "L'espace admin n'est pas encore activé." };
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 254);
  if (!EMAIL.test(email)) return { error: "Adresse e-mail invalide." };
  const wait = await limited("admin-reset", 3, 60 * 60 * 1000);
  if (wait) return { error: "Trop de demandes. Réessayez plus tard." };
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${SITE_URL}/auth/callback?next=/admin/nouveau-mot-de-passe`,
  });
  // Réponse identique que le compte existe ou non.
  return { message: "Si un compte correspond à cette adresse, un lien vient d'être envoyé par e-mail." };
}

export async function updatePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const supabase = await createSessionClient();
  if (!supabase) return { error: "L'espace admin n'est pas encore activé." };
  const password = String(formData.get("password") ?? "");
  const problem = passwordProblem(password, String(formData.get("confirm") ?? ""));
  if (problem) return { error: problem };
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "Lien expiré. Recommencez « Mot de passe oublié »." };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: "Impossible de modifier le mot de passe. Réessayez." };
  redirect("/admin/boite");
}

function text(formData: FormData, name: string, max: number): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.slice(0, max) : "";
}

const ERRORS: Record<MailboxError["kind"], string> = {
  unauthorized: "La boîte refuse l'identifiant ou le mot de passe. Vérifiez la configuration.",
  unavailable: "Le serveur mail ne répond pas. Réessayez dans un instant.",
  not_found: "Le message d'origine est introuvable.",
  too_large: "Le message d'origine est trop volumineux.",
};

type Attachment = { filename: string; content: Buffer; contentType?: string };

export type PreparedUploads = { ok: true; uploads: { path: string; token: string }[] } | { ok: false; error: string };

/** Liens d'envoi signés pour déposer les pièces jointes avant l'envoi (au-delà de la limite d'un formulaire). */
export async function prepareUploads(files: { name: string; size: number }[]): Promise<PreparedUploads> {
  if (!(await isAdmin())) return { ok: false, error: "Session expirée. Reconnectez-vous." };
  if (!Array.isArray(files) || files.length === 0) return { ok: true, uploads: [] };
  const list = files.slice(0, MAX_ATTACHMENTS + 1).map((file) => ({ name: String(file?.name ?? ""), size: Number(file?.size) || 0 }));
  const problem = checkAttachments(list);
  if (problem) return { ok: false, error: problem };
  const db = createServiceClient();
  if (!db || !(await ensureBucket(db, MAX_ATTACHMENT_BYTES).catch(() => false))) return { ok: false, error: "storage_unavailable" };
  await removeStaleUploads(db).catch(() => undefined);
  const folder = crypto.randomUUID();
  const uploads: { path: string; token: string }[] = [];
  for (const [index, file] of list.entries()) {
    const path = `out/${folder}/${index}-${storageName(file.name)}`;
    const { data, error } = await db.storage.from(UPLOAD_BUCKET).createSignedUploadUrl(path);
    if (error || !data) return { ok: false, error: "storage_unavailable" };
    uploads.push({ path, token: data.token });
  }
  return { ok: true, uploads };
}

async function loadUploads(refs: { path: string; filename: string; contentType: string }[]): Promise<Attachment[] | string> {
  if (!refs.length) return [];
  const db = createServiceClient();
  if (!db) return "Le stockage des pièces jointes est indisponible.";
  const files: Attachment[] = [];
  for (const ref of refs) {
    const { data, error } = await db.storage.from(UPLOAD_BUCKET).download(ref.path);
    if (error || !data) return `La pièce jointe « ${ref.filename} » est introuvable. Ajoutez-la à nouveau.`;
    files.push({ filename: ref.filename, content: Buffer.from(await data.arrayBuffer()), contentType: ref.contentType });
  }
  return files;
}

async function removeUploads(paths: string[]): Promise<void> {
  if (!paths.length) return;
  await createServiceClient()?.storage.from(UPLOAD_BUCKET).remove(paths).catch(() => undefined);
}

export async function sendMessage(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await isAdmin())) redirect("/admin/connexion");
  const box = text(formData, "box", 20);
  if (!isMailboxId(box)) return { error: "Boîte inconnue." };
  const config = getMailboxConfig(box);
  if (!config) return { error: "Cette boîte n'est pas encore configurée." };

  const refs = parseUploadRefs(text(formData, "uploads", 10_000), MAX_ATTACHMENTS);
  if (!refs) return { error: "Pièces jointes invalides. Ajoutez-les à nouveau." };
  try {
    return await send(box, config, formData, refs);
  } finally {
    await removeUploads(refs.map((ref) => ref.path));
  }
}

async function send(box: string, config: NonNullable<ReturnType<typeof getMailboxConfig>>, formData: FormData, refs: { path: string; filename: string; contentType: string }[]): Promise<FormState> {
  const to = parseRecipients(text(formData, "to", 2000));
  const cc = parseRecipients(text(formData, "cc", 2000));
  if (!to || to.length === 0) return { error: "Destinataire invalide." };
  if (!cc) return { error: "Adresse en copie invalide." };
  let subject = text(formData, "subject", 300).replace(/[\r\n]+/g, " ").trim();
  let body = text(formData, "text", 50_000).trim();
  if (!body) return { error: "Le message est vide." };

  // Fichiers joints directement au formulaire (repli sans stockage, 4 Mo au total).
  const direct = formData.getAll("attachments").filter((value): value is File => value instanceof File && value.size > 0);
  const directError = checkAttachments(direct, DIRECT_ATTACHMENTS_BYTES);
  if (directError) return { error: directError };

  let inReplyTo: string | undefined;
  let references: string[] | undefined;
  const replyUid = uidFromParam(text(formData, "replyUid", 12));
  const forwardUid = uidFromParam(text(formData, "forwardUid", 12));
  const folder = folderFromParam(text(formData, "folder", 20));
  try {
    const uploaded = await loadUploads(refs);
    if (typeof uploaded === "string") return { error: uploaded };
    const attachments: Attachment[] = [
      ...uploaded,
      ...(await Promise.all(direct.map(async (file) => ({
        filename: cleanFilename(file.name),
        content: Buffer.from(await file.arrayBuffer()),
        contentType: file.type || undefined,
      })))),
    ];
    const branded = formData.get("branded") === "on";
    const quote = formData.get("quote") === "on";
    let original: OriginalMessage | null = null;
    if (replyUid) {
      const message = await getMessage(config, folder, replyUid);
      inReplyTo = message.messageId;
      references = buildReferences(message.references, message.messageId);
      subject = subject || replySubject(message.subject);
      const sender = message.from[0];
      original = { subject: message.subject, text: message.text, from: sender ? `${sender.name || sender.address} <${sender.address}>` : "", date: message.date };
    }
    let html: string | undefined;
    if (branded && subject) {
      // Modèle Jrenov adapté : nouveau message, réponse, réponse à une demande du site, transfert.
      const kind = outgoingKind(replyUid ? "reply" : forwardUid ? "forward" : "new", original);
      const rendered = outgoingEmail({ kind, subject, body, fromAddress: config.address, original, quote });
      html = rendered.html;
      body = rendered.text;
    } else if (original && quote) {
      body += quoteOriginal(original.text, original.from, original.date);
    }
    if (forwardUid && formData.get("forwardAttachments") === "on") {
      const budget = MAX_ATTACHMENTS_BYTES - attachments.reduce((sum, file) => sum + file.content.length, 0);
      attachments.push(...(await getAllAttachments(config, folder, forwardUid, Math.max(0, budget))));
    }
    if (!subject) return { error: "Ajoutez un objet." };
    if (attachments.reduce((sum, file) => sum + file.content.length, 0) > MAX_ATTACHMENTS_BYTES) {
      return { error: "Les pièces jointes dépassent 20 Mo au total." };
    }
    await sendMail(config, { to, cc, subject, text: body, html, inReplyTo, references, attachments });
    await signalMailbox(box as MailboxId);
  } catch (error) {
    if (error instanceof MailboxError) return { error: error.kind === "too_large" && forwardUid ? "Les pièces jointes du message d'origine sont trop lourdes pour être transférées." : ERRORS[error.kind] };
    return { error: "L'envoi a échoué. Réessayez." };
  }
  redirect(`/admin/${box}?envoye=1`);
}

const OPERATIONS: MessageOperation[] = ["archive", "trash", "restore", "delete", "unread"];
const DONE: Record<MessageOperation, string> = { archive: "archive", trash: "corbeille", restore: "restaure", delete: "supprime", unread: "non-lu" };

/** Archiver, mettre à la corbeille, restaurer, supprimer définitivement ou marquer non lu. */
export async function messageOperation(formData: FormData): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/connexion");
  const box = text(formData, "box", 20);
  const operation = text(formData, "operation", 20) as MessageOperation;
  const folder = folderFromParam(text(formData, "folder", 20));
  const uid = uidFromParam(text(formData, "uid", 12));
  if (!isMailboxId(box) || !OPERATIONS.includes(operation) || !uid) redirect("/admin/boite");
  const config = getMailboxConfig(box);
  if (!config) redirect(`/admin/${box}`);
  let result = DONE[operation];
  try {
    await applyOperation(config, folder, uid, operation);
    await signalMailbox(box);
  } catch {
    result = "echec";
  }
  redirect(`/admin/${box}?dossier=${folderParam(folder)}&fait=${result}`);
}
