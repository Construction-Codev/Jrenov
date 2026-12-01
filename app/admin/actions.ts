"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin/auth";
import { ADMIN_COOKIE, SESSION_DURATION_MS, configuredPassword, createSessionToken, passwordMatches } from "@/lib/admin/session";
import { getMailboxConfig, isMailboxId } from "@/lib/admin/mailboxes";
import { MailboxError, getMessage, sendMail } from "@/lib/admin/mail-client";
import { buildReferences, checkAttachments, folderFromParam, parseRecipients, quoteOriginal, replySubject, uidFromParam } from "@/lib/admin/mail-format";
import { checkRateLimit, getClientIp, rateLimitKey } from "@/lib/form-security/rate-limit";

export type FormState = { error: string } | null;

const LOGIN_LIMIT = { limit: 5, windowMs: 15 * 60 * 1000 };

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const password = configuredPassword();
  if (!password) return { error: "L'espace admin n'est pas encore activé (mot de passe non configuré)." };
  const ip = getClientIp(await headers());
  const limit = checkRateLimit(rateLimitKey("admin-login", ip), LOGIN_LIMIT);
  if (!limit.ok) return { error: `Trop d'essais. Réessayez dans ${Math.ceil(limit.retryAfterSeconds / 60)} min.` };
  const input = formData.get("password");
  if (typeof input !== "string" || input.length > 200 || !passwordMatches(input, password)) {
    return { error: "Mot de passe incorrect." };
  }
  (await cookies()).set(ADMIN_COOKIE, createSessionToken(password), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: Math.floor(SESSION_DURATION_MS / 1000),
  });
  redirect("/admin/boite");
}

export async function logout(): Promise<void> {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: "/admin" });
  redirect("/admin/connexion");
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

export async function sendMessage(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await isAdmin())) redirect("/admin/connexion");
  const box = text(formData, "box", 20);
  if (!isMailboxId(box)) return { error: "Boîte inconnue." };
  const config = getMailboxConfig(box);
  if (!config) return { error: "Cette boîte n'est pas encore configurée." };

  const to = parseRecipients(text(formData, "to", 2000));
  const cc = parseRecipients(text(formData, "cc", 2000));
  if (!to || to.length === 0) return { error: "Destinataire invalide." };
  if (!cc) return { error: "Adresse en copie invalide." };
  let subject = text(formData, "subject", 300).replace(/[\r\n]+/g, " ").trim();
  let body = text(formData, "text", 50_000).trim();
  if (!body) return { error: "Le message est vide." };

  const files = formData.getAll("attachments").filter((value): value is File => value instanceof File && value.size > 0);
  const attachmentError = checkAttachments(files);
  if (attachmentError) return { error: attachmentError };

  let inReplyTo: string | undefined;
  let references: string[] | undefined;
  const replyUid = uidFromParam(text(formData, "replyUid", 12));
  try {
    if (replyUid) {
      const original = await getMessage(config, folderFromParam(text(formData, "folder", 20)), replyUid);
      inReplyTo = original.messageId;
      references = buildReferences(original.references, original.messageId);
      subject = subject || replySubject(original.subject);
      if (formData.get("quote") === "on") {
        const sender = original.from[0];
        body += quoteOriginal(original.text, sender ? `${sender.name || sender.address} <${sender.address}>` : "", original.date);
      }
    }
    if (!subject) return { error: "Ajoutez un objet." };
    await sendMail(config, {
      to,
      cc,
      subject,
      text: body,
      inReplyTo,
      references,
      attachments: await Promise.all(files.map(async (file) => ({
        filename: file.name.replace(/[\r\n"\\/]/g, "_").slice(0, 150) || "piece-jointe",
        content: Buffer.from(await file.arrayBuffer()),
        contentType: file.type || undefined,
      }))),
    });
  } catch (error) {
    if (error instanceof MailboxError) return { error: ERRORS[error.kind] };
    return { error: "L'envoi a échoué. Réessayez." };
  }
  redirect(`/admin/${box}?envoye=1`);
}
