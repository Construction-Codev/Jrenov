import { BUSINESS } from "@/lib/site";
import {
  button, emailContext, esc, eyebrow, footerText, heading, highlight, infoCard, join, layout, paragraph, signature, spacer,
  type EmailContext, type Safe,
} from "@/lib/email-templates";
import { KIND_LABELS, amountDue, euros, frDate, type BillingDocument, type DocumentKind } from "@/lib/billing/model";

/**
 * E-mails des devis et factures (textes de base repris de Logifa, modifiables dans
 * Paramètres), mis en forme dans le gabarit Jrenov. Les champs entre accolades
 * sont remplacés à l'envoi ; un champ inconnu reste visible tel quel.
 */

export type EmailTemplateId = "devis_envoi" | "devis_relance" | "acompte_envoi" | "facture_envoi" | "facture_relance" | "paiement_merci" | "avoir_envoi";
export interface EmailTemplate { subject: string; body: string }
export interface EmailTemplateInfo extends EmailTemplate { id: EmailTemplateId; label: string; kinds: DocumentKind[]; custom: boolean }

export const EMAIL_TEMPLATE_IDS: EmailTemplateId[] = ["devis_envoi", "devis_relance", "acompte_envoi", "facture_envoi", "facture_relance", "paiement_merci", "avoir_envoi"];

export const BASE_TEMPLATES: Record<EmailTemplateId, EmailTemplate & { label: string; kinds: DocumentKind[] }> = {
  devis_envoi: {
    label: "Envoi d'un devis", kinds: ["devis"],
    subject: "Votre devis {numero} — {entreprise}",
    body: "Bonjour {client},\n\nSuite à notre échange, vous trouverez ci-joint votre devis n° {numero} d’un montant de {montant} TTC.\n\nPour l’accepter, vous pouvez le signer directement en ligne grâce au bouton ci-dessous, ou nous le retourner daté et signé, précédé de la mention « Bon pour accord, lu et approuvé ». Nous restons à votre disposition pour toute question ou adaptation.\n\nEn vous souhaitant bonne réception.",
  },
  devis_relance: {
    label: "Relance d'un devis sans réponse", kinds: ["devis"],
    subject: "Votre devis {numero} — {entreprise}",
    body: "Bonjour {client},\n\nNous revenons vers vous au sujet du devis n° {numero} d’un montant de {montant} TTC, que nous vous avons adressé le {date_envoi}.\n\nAvez-vous pu en prendre connaissance ? Nous restons à votre disposition pour en discuter ou l’adapter à vos besoins. Vous le trouverez à nouveau en pièce jointe.",
  },
  acompte_envoi: {
    label: "Envoi d'une facture d'acompte", kinds: ["acompte"],
    subject: "Votre facture d’acompte {numero} — {entreprise}",
    body: "Bonjour {client},\n\nNous vous remercions pour votre confiance. Vous trouverez ci-joint la facture d’acompte n° {numero} d’un montant de {montant} TTC, à régler {echeance}.\n\nEn vous souhaitant bonne réception.",
  },
  facture_envoi: {
    label: "Envoi de la facture", kinds: ["facture"],
    subject: "Votre facture {numero} — {entreprise}",
    body: "Bonjour {client},\n\nNous vous remercions pour votre confiance. Vous trouverez ci-joint la facture n° {numero} d’un montant de {montant} TTC. Le montant restant à régler s’élève à {reste}, à payer {echeance}.\n\nEn vous souhaitant bonne réception.",
  },
  facture_relance: {
    label: "Relance d'une facture impayée", kinds: ["facture", "acompte"],
    subject: "Rappel — facture {numero} — {entreprise}",
    body: "Bonjour {client},\n\nSauf erreur de notre part, la facture n° {numero} du {date}, dont l’échéance était fixée au {date_echeance}, n’a pas encore été réglée. Le montant restant dû s’élève à {reste}.\n\nNous vous remercions de bien vouloir procéder à son règlement dans les meilleurs délais. Si le paiement a été effectué entre-temps, merci de ne pas tenir compte de ce message. Vous trouverez à nouveau la facture en pièce jointe.",
  },
  paiement_merci: {
    label: "Remerciement après paiement", kinds: ["facture", "acompte"],
    subject: "Merci pour votre règlement — facture {numero}",
    body: "Bonjour {client},\n\nNous avons bien reçu votre règlement pour la facture n° {numero} et vous en remercions.\n\nVous trouverez ci-joint la facture pour vos archives. Ce fut un plaisir de travailler pour vous : n’hésitez pas à nous recommander autour de vous.",
  },
  avoir_envoi: {
    label: "Envoi d'un avoir", kinds: ["avoir"],
    subject: "Votre avoir {numero} — {entreprise}",
    body: "Bonjour {client},\n\nVous trouverez ci-joint l’avoir n° {numero} d’un montant de {montant} TTC, qui annule la facture {facture_origine}.\n\nNous restons à votre disposition pour toute question.",
  },
};

export const PLACEHOLDERS: { key: string; label: string }[] = [
  { key: "client", label: "Nom du client" },
  { key: "numero", label: "Numéro du document" },
  { key: "type", label: "Type de document" },
  { key: "montant", label: "Montant TTC" },
  { key: "reste", label: "Montant restant à régler" },
  { key: "date", label: "Date du document" },
  { key: "echeance", label: "« le 20/12/2026 » ou « dès réception »" },
  { key: "date_echeance", label: "Date d'échéance seule" },
  { key: "date_envoi", label: "Date du dernier envoi" },
  { key: "validite", label: "Date de validité du devis" },
  { key: "facture_origine", label: "Facture annulée (avoir)" },
  { key: "entreprise", label: "Nom de l'entreprise" },
  { key: "dirigeant", label: "Nom du dirigeant" },
  { key: "telephone", label: "Téléphone de l'entreprise" },
  { key: "email", label: "E-mail de l'entreprise" },
];

export const isTemplateId = (value: unknown): value is EmailTemplateId => typeof value === "string" && (EMAIL_TEMPLATE_IDS as string[]).includes(value);

export function mergeTemplates(saved: Record<string, { subject: string; body: string }>): EmailTemplateInfo[] {
  return EMAIL_TEMPLATE_IDS.map((id) => {
    const base = BASE_TEMPLATES[id];
    const custom = saved[id];
    const valid = custom && typeof custom.subject === "string" && typeof custom.body === "string";
    return { id, label: base.label, kinds: base.kinds, subject: valid ? custom.subject : base.subject, body: valid ? custom.body : base.body, custom: Boolean(valid) };
  });
}

export function templateValues(doc: BillingDocument, opts: { lastSentAt?: string | null; sourceNumber?: string | null; today: string }): Record<string, string> {
  const issuer = doc.issuer;
  const due = doc.dueDate;
  const remaining = doc.kind === "devis" || doc.kind === "avoir" ? doc.totalTtcCents : amountDue(doc) - doc.paidCents;
  return {
    client: doc.client.contact || doc.client.name,
    numero: doc.number ?? "",
    type: KIND_LABELS[doc.kind].toLowerCase(),
    montant: euros(doc.totalTtcCents),
    reste: euros(Math.max(0, remaining)),
    date: frDate(doc.docDate),
    echeance: due && due > doc.docDate ? `le ${frDate(due)}` : "dès réception",
    date_echeance: due ? frDate(due) : "réception de la facture",
    date_envoi: frDate((opts.lastSentAt ?? opts.today).slice(0, 10)),
    validite: frDate(doc.validUntil),
    facture_origine: opts.sourceNumber ?? "",
    entreprise: issuer?.name ?? BUSINESS.name,
    dirigeant: issuer?.manager ?? BUSINESS.founder,
    telephone: issuer?.phone ?? BUSINESS.phoneDisplay,
    email: issuer?.email ?? BUSINESS.email,
  };
}

export function fillTemplate(text: string, values: Record<string, string>): string {
  return text.replace(/\{([a-z_]+)\}/g, (match, key: string) => (key in values ? values[key] : match));
}

/** Modèle adapté à la situation du document. */
export function suggestedTemplate(doc: BillingDocument, today: string): EmailTemplateId {
  if (doc.kind === "devis") return doc.sentAt ? "devis_relance" : "devis_envoi";
  if (doc.kind === "avoir") return "avoir_envoi";
  if (doc.paidCents > 0 && doc.paidCents >= amountDue(doc)) return "paiement_merci";
  if (doc.sentAt && doc.dueDate && doc.dueDate < today) return "facture_relance";
  return doc.kind === "acompte" ? "acompte_envoi" : "facture_envoi";
}

const SIGN_OFF = "Cordialement,\nL’équipe Jrenov";

function paragraphs(text: string): Safe {
  return join(...text.split(/\n{2,}/).map((block) => block.trim()).filter(Boolean).map((block) => paragraph(join(...block.split("\n").flatMap((line, i) => (i ? [{ html: "<br>" }, esc(line)] : [esc(line)]))))));
}

/** E-mail d'envoi d'un document : texte saisi + carte récapitulative + bouton de signature (devis). */
export function documentEmail(doc: BillingDocument, input: { subject: string; body: string; signUrl?: string | null }, ctx: EmailContext = emailContext()) {
  const label = KIND_LABELS[doc.kind];
  const remaining = doc.kind === "facture" || doc.kind === "acompte" ? Math.max(0, amountDue(doc) - doc.paidCents) : null;
  const rows = [
    { label: label, value: doc.number ?? "" },
    { label: "Date", value: frDate(doc.docDate) },
    doc.kind === "devis" ? { label: "Valable jusqu'au", value: frDate(doc.validUntil) } : { label: "Échéance", value: doc.kind === "avoir" ? null : frDate(doc.dueDate) },
    { label: "Lieu", value: doc.client.workAddress || null },
  ];
  const html = layout({
    ctx, audience: "customer", title: input.subject, preheader: `${label} ${doc.number ?? ""} · ${euros(doc.totalTtcCents)} TTC`, label,
    content: join(
      eyebrow(`${label} ${doc.number ?? ""}`),
      heading(doc.kind === "devis" ? "Votre devis Jrenov" : doc.kind === "avoir" ? "Votre avoir Jrenov" : "Votre facture Jrenov"),
      paragraphs(input.body),
      highlight(remaining !== null && remaining !== doc.totalTtcCents ? "Reste à régler" : "Montant TTC", euros(remaining ?? doc.totalTtcCents), "Le document complet est joint à cet e-mail (PDF)."),
      spacer(8),
      infoCard(rows),
      input.signUrl ? join(spacer(8), button("Signer le devis en ligne", input.signUrl), paragraph("Signature sécurisée par un code envoyé à votre adresse e-mail, en moins de deux minutes.", { muted: true, size: 13 })) : null,
      spacer(8),
      signature(),
    ),
  });
  const text = [input.body, ...(input.signUrl ? ["", `Signer le devis en ligne : ${input.signUrl}`] : []), "", SIGN_OFF, "", footerText("customer")].join("\n");
  return { subject: input.subject, html, text };
}

export function signatureCodeEmail(number: string, code: string, ctx: EmailContext = emailContext()) {
  const subject = `Code de signature du devis ${number}`;
  const html = layout({
    ctx, audience: "customer", title: subject, preheader: `Votre code : ${code}`, label: "Signature",
    content: join(
      eyebrow(`Devis ${number}`),
      heading("Votre code de signature"),
      paragraph("Saisissez ce code sur la page de signature pour confirmer votre accord. Il est valable 15 minutes."),
      highlight("Code à usage unique", code, "Ne le communiquez à personne. Si vous n'êtes pas à l'origine de cette demande, ignorez ce message."),
      spacer(8),
      signature(),
    ),
  });
  const text = [`Votre code de signature du devis ${number} : ${code}`, "", "Il est valable 15 minutes. Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.", "", SIGN_OFF, "", footerText("customer")].join("\n");
  return { subject, html, text };
}

export function signedCustomerEmail(doc: BillingDocument, signer: string, ctx: EmailContext = emailContext()) {
  const subject = `Devis ${doc.number} signé — merci !`;
  const html = layout({
    ctx, audience: "customer", title: subject, preheader: "Votre devis signé et l'attestation sont joints.", label: "Devis signé",
    content: join(
      eyebrow(`Devis ${doc.number}`),
      heading("Merci pour votre confiance"),
      paragraph(join(esc(`Bonjour ${signer}, votre signature du devis ${doc.number} (${euros(doc.totalTtcCents)} TTC) a bien été enregistrée.`))),
      paragraph("Vous trouverez en pièces jointes la copie signée du devis et l'attestation de signature électronique. Jason vous recontacte rapidement pour planifier le chantier."),
      spacer(8),
      signature(),
    ),
  });
  const text = [`Bonjour ${signer},`, "", `Votre signature du devis ${doc.number} (${euros(doc.totalTtcCents)} TTC) a bien été enregistrée.`, "Vous trouverez en pièces jointes la copie signée et l'attestation de signature électronique.", "", SIGN_OFF, "", footerText("customer")].join("\n");
  return { subject, html, text };
}

export function signedTeamEmail(doc: BillingDocument, signer: string, adminUrl: string, ctx: EmailContext = emailContext()) {
  const subject = `Devis ${doc.number} signé par ${doc.client.name}`;
  const html = layout({
    ctx, audience: "team", title: subject, preheader: `${euros(doc.totalTtcCents)} TTC · ${doc.client.name}`, label: "Devis signé",
    content: join(
      eyebrow("Bonne nouvelle"),
      heading("Un devis vient d'être signé"),
      infoCard([
        { label: "Devis", value: doc.number ?? "" },
        { label: "Client", value: doc.client.name },
        { label: "Signataire", value: signer },
        { label: "Montant", value: `${euros(doc.totalTtcCents)} TTC` },
        { label: "Chantier", value: doc.client.workAddress || null },
      ]),
      spacer(8),
      button("Ouvrir le devis", adminUrl),
    ),
  });
  const text = [`Devis ${doc.number} signé par ${signer} (${doc.client.name}) : ${euros(doc.totalTtcCents)} TTC.`, adminUrl].join("\n");
  return { subject, html, text };
}

export { SIGN_OFF };
