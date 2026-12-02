import { createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getMailboxConfig } from "@/lib/admin/mailboxes";
import { sendMail } from "@/lib/admin/mail-client";
import { notifyAdminsLater } from "@/lib/admin/push";
import { signalMailbox } from "@/lib/admin/signals";
import { SITE_URL } from "@/lib/site";
import { euros, money, parisToday, type BillingDocument } from "@/lib/billing/model";
import { buildSignatureProof } from "@/lib/billing/pdf";
import { BillingError, documentPdf, getDocument, logEvent, renderPdf, sha256, uploadFile } from "@/lib/billing/store";
import { signatureCodeEmail, signedCustomerEmail, signedTeamEmail } from "@/lib/billing/emails";

/**
 * Signature électronique simple des devis (modèle Logifa / YMA Racing) :
 * lien individuel (seule son empreinte est stockée) → code à 6 chiffres envoyé à
 * l'adresse du destinataire → mention « Bon pour accord, lu et approuvé », lieu,
 * nom et consentement → copie signée + attestation archivées.
 */

export const CONSENT = "Bon pour accord. Je confirme avoir lu ce devis et en accepter les conditions ; je le signe électroniquement.";
export const MENTION = "Bon pour accord, lu et approuvé";
const LINK_DAYS = 30;
const CODE_MINUTES = 15;
export const MAX_CODES = 5;
export const MAX_ATTEMPTS = 5;

const plain = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z]/g, "");
/** Mention recopiée par le client (majuscules, accents et ponctuation indifférents). */
export const validMention = (text: string) => plain(text) === plain(MENTION);
export const validToken = (token: string) => /^[a-f0-9]{64}$/.test(token);
const codeHash = (token: string, code: string) => createHmac("sha256", token).update(`code:${code}`).digest("hex");

export function signUrl(token: string): string {
  return `${SITE_URL}/signature-devis/${token}`;
}

/** Nouveau lien pour le PDF envoyé ; les liens précédents de ce devis sont révoqués. */
export async function createSignatureLink(db: SupabaseClient, doc: BillingDocument, recipient: string, pdfSha256: string): Promise<string> {
  const token = randomBytes(32).toString("hex");
  await db.from("billing_signatures").update({ revoked_at: new Date().toISOString() }).eq("document_id", doc.id).is("signed_at", null).is("revoked_at", null);
  const { error } = await db.from("billing_signatures").insert({
    document_id: doc.id, token_hash: sha256(token), recipient, pdf_sha256: pdfSha256,
    expires_at: new Date(Date.now() + LINK_DAYS * 86_400_000).toISOString(),
  });
  if (error) throw new BillingError("Création du lien de signature impossible.");
  return token;
}

export interface SignatureRequest {
  id: string; recipient: string; expiresAt: string; codesSent: number; attempts: number; codeExpiresAt: string | null;
  signedAt: string | null; signerName: string | null; revoked: boolean; pdfSha256: string; codeHash: string | null;
}

export type SignatureState =
  | { status: "invalid" }
  | { status: "expired" | "revoked" | "unavailable"; doc: BillingDocument }
  | { status: "signed" | "open"; doc: BillingDocument; request: SignatureRequest };

export async function loadSignature(db: SupabaseClient, token: string): Promise<SignatureState> {
  if (!validToken(token)) return { status: "invalid" };
  const { data } = await db.from("billing_signatures").select("*").eq("token_hash", sha256(token)).maybeSingle();
  if (!data) return { status: "invalid" };
  const doc = await getDocument(db, String(data.document_id));
  if (!doc || doc.kind !== "devis") return { status: "invalid" };
  const request: SignatureRequest = {
    id: String(data.id), recipient: String(data.recipient), expiresAt: String(data.expires_at), codesSent: Number(data.codes_sent),
    attempts: Number(data.attempts), codeExpiresAt: data.code_expires_at ? String(data.code_expires_at) : null,
    signedAt: data.signed_at ? String(data.signed_at) : null, signerName: data.signer_name ? String(data.signer_name) : null,
    revoked: Boolean(data.revoked_at), pdfSha256: String(data.pdf_sha256), codeHash: data.code_hash ? String(data.code_hash) : null,
  };
  if (request.signedAt) return { status: "signed", doc, request };
  if (request.revoked) return { status: "revoked", doc };
  if (Date.parse(request.expiresAt) < Date.now() || (doc.validUntil && doc.validUntil < parisToday())) return { status: "expired", doc };
  if (doc.status === "cancelled" || doc.status === "refused" || doc.status === "signed" || doc.status === "draft") return { status: "unavailable", doc };
  return { status: "open", doc, request };
}

export function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  if (!domain) return email;
  return `${user.slice(0, 2)}${"•".repeat(Math.max(1, user.length - 2))}@${domain}`;
}

async function sendFromMainBox(to: string, mail: { subject: string; html: string; text: string }, attachments: { filename: string; content: Buffer; contentType: string }[] = []) {
  const config = getMailboxConfig("boite");
  if (!config) throw new BillingError("La boîte principale n'est pas configurée : envoi impossible.");
  await sendMail(config, { to: [to], cc: [], subject: mail.subject, text: mail.text, html: mail.html, attachments });
}

export async function sendCode(db: SupabaseClient, token: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const state = await loadSignature(db, token);
  if (state.status !== "open") return { ok: false, error: "Ce lien de signature n'est plus valable." };
  const { request, doc } = state;
  if (request.codesSent >= MAX_CODES) return { ok: false, error: "Nombre maximal de codes atteint. Contactez Jrenov pour recevoir un nouveau lien." };
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const { error, count } = await db.from("billing_signatures").update({
    code_hash: codeHash(token, code), code_expires_at: new Date(Date.now() + CODE_MINUTES * 60_000).toISOString(),
    codes_sent: request.codesSent + 1, attempts: 0,
  }, { count: "exact" }).eq("id", request.id).eq("codes_sent", request.codesSent).is("signed_at", null);
  if (error || !count) return { ok: false, error: "Envoi du code impossible, réessayez." };
  try {
    await sendFromMainBox(request.recipient, signatureCodeEmail(doc.number ?? "", code));
  } catch {
    return { ok: false, error: "L'e-mail du code n'a pas pu être envoyé. Réessayez dans un instant." };
  }
  await logEvent(db, doc.id, "signature_code_sent", {});
  return { ok: true };
}

export interface SignInput { code: string; name: string; mention: string; place: string; consent: boolean; ip: string | null; userAgent: string | null }

export async function confirmSignature(db: SupabaseClient, token: string, input: SignInput): Promise<{ ok: true } | { ok: false; error: string }> {
  const state = await loadSignature(db, token);
  if (state.status !== "open") return { ok: false, error: "Ce lien de signature n'est plus valable." };
  const { request, doc } = state;
  const name = input.name.replace(/\s+/g, " ").trim().slice(0, 120);
  const place = input.place.replace(/\s+/g, " ").trim().slice(0, 120);
  const mention = input.mention.replace(/\s+/g, " ").trim().slice(0, 120);
  if (name.length < 3) return { ok: false, error: "Indiquez vos nom et prénom." };
  if (!validMention(mention)) return { ok: false, error: `Recopiez la mention « ${MENTION} ».` };
  if (place.length < 2) return { ok: false, error: "Indiquez le lieu de signature (ville)." };
  if (!input.consent) return { ok: false, error: "Cochez la case de consentement." };
  if (!request.codeHash || !request.codeExpiresAt) return { ok: false, error: "Demandez d'abord un code." };
  if (request.attempts >= MAX_ATTEMPTS) return { ok: false, error: "Trop d'essais : demandez un nouveau code." };
  if (Date.parse(request.codeExpiresAt) < Date.now()) return { ok: false, error: "Code expiré : demandez un nouveau code." };
  await db.from("billing_signatures").update({ attempts: request.attempts + 1 }).eq("id", request.id);
  const expected = Buffer.from(request.codeHash, "hex");
  const given = Buffer.from(codeHash(token, input.code.replace(/\D/g, "").slice(0, 6)), "hex");
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
    return { ok: false, error: `Code incorrect (${MAX_ATTEMPTS - request.attempts - 1} essai(s) restant(s)).` };
  }

  const signedAt = new Date().toISOString();
  const date = parisToday();
  const proofId = request.id;
  // Le lien porte sur le PDF exact envoyé : son empreinte doit être celle de l'original archivé.
  const original = await documentPdf(db, doc, "original");
  const originalSha = sha256(original);
  if (originalSha !== request.pdfSha256) return { ok: false, error: "Le devis a changé depuis l'envoi : contactez Jrenov." };
  const signedPdf = await renderPdf(db, doc, { acceptance: { mention, place, date, signer: name, signedAt, proofId } });
  const ipHash = input.ip ? sha256(`${request.id}:${input.ip}`) : "non disponible";
  const proof = buildSignatureProof({
    id: proofId, issuer: doc.issuer ?? { name: "Jrenov", manager: "", legalName: "", address: "", cityZip: "", phone: "", email: "", siret: "", siren: "", vatNumber: "", insurance: "", color: "#102377" },
    number: doc.number ?? "", amount: money(doc.totalTtcCents), name, recipient: request.recipient, at: signedAt,
    originalSha256: originalSha, signedSha256: sha256(signedPdf), ipHash, mention, place, date, consent: CONSENT,
  });

  const { count } = await db.from("billing_signatures").update({
    signed_at: signedAt, signer_name: name, mention, place, sign_date: date, ip_hash: ipHash, user_agent: input.userAgent?.slice(0, 300) ?? null, code_hash: null,
  }, { count: "exact" }).eq("id", request.id).is("signed_at", null);
  if (!count) return { ok: false, error: "Signature déjà enregistrée." };

  const base = `devis/${doc.number}-${doc.id.slice(0, 8)}`;
  const signedPath = `${base}-signe.pdf`;
  const proofPath = `${base}-attestation.pdf`;
  const [signedOk, proofOk] = await Promise.all([uploadFile(db, signedPath, signedPdf), uploadFile(db, proofPath, proof)]);
  await db.from("billing_documents").update({
    status: "signed", signed_at: signedAt, signed_pdf_path: signedOk ? signedPath : null, proof_pdf_path: proofOk ? proofPath : null,
  }).eq("id", doc.id);
  await logEvent(db, doc.id, "signed", { signer: name, place, proof: proofId });

  const attachments = [
    { filename: `Devis_${doc.number}_signe.pdf`, content: Buffer.from(signedPdf), contentType: "application/pdf" },
    { filename: `Attestation_signature_${doc.number}.pdf`, content: Buffer.from(proof), contentType: "application/pdf" },
  ];
  const adminUrl = `${SITE_URL}/admin/devis/${doc.id}`;
  await Promise.allSettled([
    sendFromMainBox(request.recipient, signedCustomerEmail(doc, name), attachments),
    (async () => {
      const team = getMailboxConfig("boite");
      if (team) await sendFromMainBox(team.address, signedTeamEmail(doc, name, adminUrl), attachments);
    })(),
  ]);
  await signalMailbox("facturation");
  notifyAdminsLater({ title: `Devis ${doc.number} signé`, body: `${doc.client.name} · ${euros(doc.totalTtcCents)} TTC`, url: `/admin/devis/${doc.id}`, tag: `devis-${doc.id}` });
  return { ok: true };
}
