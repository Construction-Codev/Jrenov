import type { SupabaseClient } from "@supabase/supabase-js";
import { getMailboxConfig } from "@/lib/admin/mailboxes";
import { MailboxError, sendMail } from "@/lib/admin/mail-client";
import { documentFilename } from "@/lib/billing/pdf";
import { documentEmail } from "@/lib/billing/emails";
import { createSignatureLink, signUrl } from "@/lib/billing/signature";
import { BILLING_BUCKET, BillingError, documentPdf, getDocument, logEvent, sha256 } from "@/lib/billing/store";

const EMAIL = /^[^\s@<>"]{1,64}@[a-z0-9.-]{3,253}\.[a-z]{2,}$/i;

export interface SendInput { to: string; cc: string; subject: string; body: string; templateId: string; withSignature: boolean }

/** Envoie le document depuis la boîte principale (copie rangée dans « Envoyés »). */
export async function sendDocument(db: SupabaseClient, id: string, input: SendInput): Promise<{ savedToSent: boolean }> {
  const doc = await getDocument(db, id);
  if (!doc) throw new BillingError("Document introuvable.");
  if (doc.status === "draft") throw new BillingError("Finalisez le document avant de l'envoyer.");
  const to = input.to.trim().toLowerCase();
  const cc = input.cc.split(/[,;\s]+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (!EMAIL.test(to) || cc.some((a) => !EMAIL.test(a)) || cc.length > 5) throw new BillingError("Adresse e-mail invalide.");
  const subject = input.subject.replace(/[\r\n]+/g, " ").trim().slice(0, 200);
  const body = input.body.trim().slice(0, 8000);
  if (!subject || !body) throw new BillingError("Objet et message obligatoires.");
  const config = getMailboxConfig("boite");
  if (!config) throw new BillingError("La boîte principale n'est pas configurée : envoi impossible.");

  const pdf = await documentPdf(db, doc, doc.status === "signed" && doc.signedPdfPath ? "signed" : "original");
  if (!doc.pdfPath) {
    // Archive manquante (échec à l'émission) : le PDF envoyé devient l'original archivé.
    const path = `${doc.kind}/${doc.number}-${doc.id.slice(0, 8)}.pdf`;
    const upload = await db.storage.from(BILLING_BUCKET).upload(path, pdf, { contentType: "application/pdf", upsert: false });
    if (!upload.error) await db.from("billing_documents").update({ pdf_path: path, pdf_sha256: sha256(pdf) }).eq("id", doc.id);
  }
  const canSign = doc.kind === "devis" && input.withSignature && (doc.status === "issued" || doc.status === "sent");
  const token = canSign ? await createSignatureLink(db, doc, to, sha256(pdf)) : null;
  const mail = documentEmail(doc, { subject, body, signUrl: token ? signUrl(token) : null });
  let result: { savedToSent: boolean };
  try {
    result = await sendMail(config, {
      to: [to], cc, subject: mail.subject, text: mail.text, html: mail.html,
      attachments: [{ filename: documentFilename(doc).replace(".pdf", doc.status === "signed" ? "_signe.pdf" : ".pdf"), content: Buffer.from(pdf), contentType: "application/pdf" }],
    });
  } catch (error) {
    if (token) await db.from("billing_signatures").update({ revoked_at: new Date().toISOString() }).eq("token_hash", sha256(token));
    throw new BillingError(error instanceof MailboxError && error.kind === "unauthorized" ? "La boîte refuse l'identifiant : vérifiez sa configuration." : "Envoi impossible pour le moment, réessayez.");
  }
  const now = new Date().toISOString();
  await db.from("billing_documents").update({ sent_at: now, ...(doc.status === "issued" ? { status: "sent" } : {}) }).eq("id", doc.id);
  await logEvent(db, doc.id, "email_sent", { to, cc, template: input.templateId, signature: Boolean(token) });
  return result;
}
