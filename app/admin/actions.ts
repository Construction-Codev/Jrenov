"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { checkAdmin, isAdmin } from "@/lib/admin/auth";
import { createServiceClient, createSessionClient } from "@/lib/supabase/server";
import { getMailboxConfig, isMailboxId } from "@/lib/admin/mailboxes";
import { MailboxError, getMessage, sendMail } from "@/lib/admin/mail-client";
import { buildReferences, checkAttachments, folderFromParam, parseRecipients, quoteOriginal, replySubject, uidFromParam } from "@/lib/admin/mail-format";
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
  redirect("/admin/boite");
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
