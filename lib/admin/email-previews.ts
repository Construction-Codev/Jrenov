import { readFileSync } from "node:fs";
import path from "node:path";
import { EMAIL_LOGO_PATH, emailContext, type EmailContext } from "@/lib/email-templates";
import { buildConfirmationEmail, buildContactEmail, buildQuoteEmail } from "@/lib/form-emails";
import type { ContactData, QuoteData } from "@/lib/form-security/validation";
import { DEFAULT_ISSUER, documentTotals, type BillingDocument, type DocumentLine } from "@/lib/billing/model";
import {
  BASE_TEMPLATES, documentEmail, fillTemplate, mergeTemplates, signatureCodeEmail, signedCustomerEmail, signedTeamEmail, templateValues,
  type EmailTemplateId,
} from "@/lib/billing/emails";
import { outgoingEmail } from "@/lib/admin/outgoing-emails";
import { replySubject } from "@/lib/admin/mail-format";

/**
 * Aperçu des e-mails envoyés par les formulaires du site, avec des données fictives
 * (domaines réservés example.com). Rien n'est envoyé : on appelle seulement les
 * fonctions qui construisent les e-mails réels.
 */

const CONTACT: ContactData = {
  nom: "Camille Martin",
  telephone: "06 12 34 56 78",
  email: "camille.martin@example.com",
  ville: "Décines-Charpieu 69150",
  sujet: "couverture",
  message: "Bonjour,\n\nPlusieurs tuiles ont glissé après le dernier coup de vent et une tache apparaît au plafond de la chambre.\nPourriez-vous passer pour un diagnostic ?\n\nMerci,\nCamille",
};

const QUOTE: QuoteData = {
  nom: "Julien Durand",
  telephone: "07 00 00 00 00",
  email: "julien.durand@example.org",
  ville: "Meyzieu",
  travaux: "zinguerie",
  message: "Bonjour,\n\nJe souhaite un devis pour le remplacement des gouttières d'une maison de 120 m² à Meyzieu.\nDisponible en semaine après 17h.",
};

const FROM = "Jrenov <contact@jrenov.com>";
const RECEIVED = new Date("2026-11-23T14:32:00+01:00");

/** Logo intégré (data:) : l'aperçu isolé ne dépend d'aucune ressource en ligne. */
function previewContext(): EmailContext {
  try {
    const logo = readFileSync(path.join(process.cwd(), "public", EMAIL_LOGO_PATH));
    return emailContext(`data:image/png;base64,${logo.toString("base64")}`);
  } catch {
    return emailContext();
  }
}

export interface EmailPreview {
  id: string;
  label: string;
  form: string;
  recipient: string;
  replyTo: string;
  subject: string;
  html: string;
  text?: string;
}

export const EMAIL_PREVIEW_IDS = [
  "contact", "rappel", "devis", "confirmation-contact", "confirmation-devis", "confirmation-rappel",
  "devis_envoi", "devis_relance", "acompte_envoi", "facture_envoi", "facture_relance", "paiement_merci", "avoir_envoi",
  "signature-code", "devis-signe-client", "devis-signe-equipe",
  "messagerie-nouveau", "messagerie-reponse", "messagerie-reponse-devis", "messagerie-reponse-contact", "messagerie-transfert",
] as const;

export const EMAIL_PREVIEW_GROUPS: { label: string; ids: readonly EmailPreviewId[] }[] = [
  { label: "Formulaires du site", ids: ["contact", "rappel", "devis", "confirmation-contact", "confirmation-devis", "confirmation-rappel"] },
  { label: "Devis et factures", ids: ["devis_envoi", "devis_relance", "acompte_envoi", "facture_envoi", "facture_relance", "paiement_merci", "avoir_envoi"] },
  { label: "Signature électronique", ids: ["signature-code", "devis-signe-client", "devis-signe-equipe"] },
  { label: "Messagerie (envoyés depuis l'espace admin)", ids: ["messagerie-nouveau", "messagerie-reponse", "messagerie-reponse-devis", "messagerie-reponse-contact", "messagerie-transfert"] },
];

const DOC_KIND: Record<EmailTemplateId, BillingDocument["kind"]> = {
  devis_envoi: "devis", devis_relance: "devis", acompte_envoi: "acompte", facture_envoi: "facture", facture_relance: "facture", paiement_merci: "facture", avoir_envoi: "avoir",
};

const SAMPLE_LINES: DocumentLine[] = [
  { id: "t1", type: "title", name: "Réfection de la couverture" },
  { id: "l1", type: "item", name: "Dépose des tuiles existantes et évacuation en déchetterie", quantity: "85", unit: "m²", price: "18", tva: "10" },
  { id: "l2", type: "item", name: "Fourniture et pose de tuiles terre cuite", quantity: "85", unit: "m²", price: "62", tva: "10" },
];

/** Document fictif (client example.com) pour l'aperçu des e-mails de devis et factures. */
export function sampleBillingDocument(kind: BillingDocument["kind"]): BillingDocument {
  const t = documentTotals(SAMPLE_LINES);
  const prefix = kind === "devis" ? "D" : kind === "avoir" ? "AV" : "F";
  return {
    id: "00000000-0000-4000-8000-000000000000", kind, status: "sent", number: `${prefix}-2026-0042`, docDate: "2026-11-23",
    validUntil: kind === "devis" ? "2026-12-23" : null, dueDate: kind === "devis" || kind === "avoir" ? null : "2026-12-23", serviceDate: null,
    customerId: null, client: { ...CLIENT_SAMPLE }, issuer: DEFAULT_ISSUER, lines: SAMPLE_LINES, observations: "", paymentTerms: "",
    totalHtCents: t.ht, totalTvaCents: t.tva, totalTtcCents: t.ttc, depositPercent: null, sourceDocumentId: null, deductedCents: 0, paidCents: 0,
    pdfPath: null, pdfSha256: null, signedPdfPath: null, proofPdfPath: null, issuedAt: null, sentAt: "2026-11-23T10:00:00Z", signedAt: null, cancelledAt: null,
    createdAt: "2026-11-23T10:00:00Z", updatedAt: "2026-11-23T10:00:00Z",
  };
}

const CLIENT_SAMPLE = {
  name: "Camille Martin", street: "12 rue des Lilas", cityZip: "69150 Décines-Charpieu", phone: "06 12 34 56 78", email: "camille.martin@example.com",
  workAddress: "12 rue des Lilas, 69150 Décines-Charpieu", contact: "", siren: "", vatNumber: "", professional: false,
};
export type EmailPreviewId = (typeof EMAIL_PREVIEW_IDS)[number];

export function isEmailPreviewId(value: unknown): value is EmailPreviewId {
  return typeof value === "string" && (EMAIL_PREVIEW_IDS as readonly string[]).includes(value);
}

const TEAM = "Jrenov (contact@jrenov.com)";
const VISITOR = "Le visiteur (adresse saisie dans le formulaire)";

export function renderEmailPreview(id: EmailPreviewId, savedTemplates: Record<string, { subject: string; body: string }> = {}): EmailPreview {
  const ctx = previewContext();
  if (id in BASE_TEMPLATES) {
    const templateId = id as EmailTemplateId;
    const template = mergeTemplates(savedTemplates).find((t) => t.id === templateId)!;
    const doc = sampleBillingDocument(DOC_KIND[templateId]);
    const values = templateValues(doc, { today: "2026-11-30", sourceNumber: "F-2026-0041" });
    const email = documentEmail(doc, {
      subject: fillTemplate(template.subject, values), body: fillTemplate(template.body, values),
      signUrl: templateId === "devis_envoi" || templateId === "devis_relance" ? "https://www.jrenov.com/signature-devis/exemple" : null,
    }, ctx);
    return { id, label: template.label, form: "Envoi depuis Devis / Factures (PDF joint)", recipient: "Le client (adresse du document)", replyTo: "contact@jrenov.com", subject: email.subject, html: email.html, text: email.text };
  }
  switch (id) {
    case "contact":
    case "rappel": {
      const callback = id === "rappel";
      const email = buildContactEmail(callback ? { ...CONTACT, sujet: "rappel", message: "Demande de rappel depuis le site JRENOV." } : CONTACT, ctx, RECEIVED);
      return { id, label: callback ? "Rappel : notification" : "Contact : notification", form: callback ? "Demande de rappel" : "Formulaire de contact", recipient: TEAM, replyTo: "Adresse du visiteur", subject: email.subject, html: email.html, text: email.text };
    }
    case "devis": {
      const email = buildQuoteEmail(QUOTE, ctx, RECEIVED);
      return { id, label: "Devis : notification", form: "Formulaire de devis", recipient: "Jrenov (adresse CONTACT_EMAIL_TO)", replyTo: "Adresse du visiteur", subject: email.subject, html: email.html, text: email.text };
    }
    case "confirmation-contact":
    case "confirmation-devis":
    case "confirmation-rappel": {
      const kind = id === "confirmation-contact" ? "contact" : id === "confirmation-devis" ? "devis" : "rappel";
      const email = buildConfirmationEmail(CONTACT.email, kind, FROM, ctx);
      const form = kind === "contact" ? "Formulaire de contact" : kind === "devis" ? "Formulaire de devis" : "Demande de rappel (formulaire de contact)";
      const label = kind === "contact" ? "Contact : confirmation" : kind === "devis" ? "Devis : confirmation" : "Rappel : confirmation";
      return { id, label, form, recipient: VISITOR, replyTo: "contact@jrenov.com", subject: email.subject, html: email.html, text: email.text };
    }
    case "signature-code": {
      const email = signatureCodeEmail("D-2026-0042", "482913", ctx);
      return { id, label: "Signature : code", form: "Page de signature du devis", recipient: "Le client (adresse du lien)", replyTo: "contact@jrenov.com", subject: email.subject, html: email.html, text: email.text };
    }
    case "devis-signe-client": {
      const email = signedCustomerEmail(sampleBillingDocument("devis"), "Camille Martin", ctx);
      return { id, label: "Devis signé : client", form: "Signature électronique (copie signée + attestation jointes)", recipient: "Le client", replyTo: "contact@jrenov.com", subject: email.subject, html: email.html, text: email.text };
    }
    case "devis-signe-equipe": {
      const email = signedTeamEmail(sampleBillingDocument("devis"), "Camille Martin", "https://www.jrenov.com/admin/devis/exemple", ctx);
      return { id, label: "Devis signé : Jrenov", form: "Signature électronique", recipient: TEAM, replyTo: "—", subject: email.subject, html: email.html, text: email.text };
    }
    case "messagerie-nouveau": {
      const subject = "Passage pour le diagnostic de votre toiture";
      const email = outgoingEmail({ kind: "message", subject, body: "Bonjour Madame Martin,\n\nComme convenu au téléphone, je passerai jeudi 4 décembre vers 9 h pour le diagnostic de votre toiture.\n\nPrévoyez un accès aux combles si possible.", fromAddress: "contact@jrenov.com" }, ctx);
      return { id, label: "Nouveau message", form: "Messagerie : « Nouveau message »", recipient: "Le destinataire saisi", replyTo: "contact@jrenov.com", subject, html: email.html, text: email.text };
    }
    case "messagerie-reponse": {
      const original = { subject: "Question sur les gouttières", text: "Bonjour,\n\nPosez-vous aussi des gouttières en zinc ? J'habite à Meyzieu.\n\nMerci,\nJulien", from: "Julien Durand <julien.durand@example.org>", date: RECEIVED };
      const subject = replySubject(original.subject);
      const email = outgoingEmail({ kind: "reply", subject, body: "Bonjour Julien,\n\nOui, nous posons des gouttières en zinc et intervenons à Meyzieu. Je peux passer prendre les mesures la semaine prochaine pour vous établir un devis gratuit.", fromAddress: "contact@jrenov.com", original, quote: true }, ctx);
      return { id, label: "Réponse à un message", form: "Messagerie : « Répondre »", recipient: "L'expéditeur du message", replyTo: "contact@jrenov.com", subject, html: email.html, text: email.text };
    }
    case "messagerie-reponse-devis":
    case "messagerie-reponse-contact": {
      const devis = id === "messagerie-reponse-devis";
      const notification = devis ? buildQuoteEmail(QUOTE, ctx, RECEIVED) : buildContactEmail(CONTACT, ctx, RECEIVED);
      const original = { subject: notification.subject, text: notification.text, from: FROM, date: RECEIVED };
      const subject = devis ? "Votre demande de devis · Jrenov" : "Votre demande · Jrenov";
      const body = devis
        ? "Bonjour Monsieur Durand,\n\nMerci pour votre demande. Je vous propose de passer mardi en fin de journée pour prendre les mesures de vos gouttières ; le devis vous sera envoyé dans la foulée."
        : "Bonjour Camille,\n\nMerci pour votre message. Je peux passer demain matin pour vérifier les tuiles et poser une bâche si besoin.";
      const email = outgoingEmail({ kind: "form-reply", subject, body, fromAddress: "contact@jrenov.com", original, quote: true }, ctx);
      return { id, label: devis ? "Réponse à une demande de devis" : "Réponse à une demande de contact", form: "Messagerie : « Répondre » à une demande reçue par le site", recipient: "Le visiteur (adresse saisie dans le formulaire)", replyTo: "contact@jrenov.com", subject, html: email.html, text: email.text };
    }
    case "messagerie-transfert": {
      const subject = "Tr: Facture fournisseur tuiles";
      const body = "Bonjour,\n\nJe vous transfère la facture ci-dessous pour la comptabilité.\n\n---------- Message transféré ----------\nDe : Négoce Matériaux <factures@example.com>\nObjet : Facture fournisseur tuiles\n\nVeuillez trouver ci-joint notre facture n° 2026-118.";
      const email = outgoingEmail({ kind: "forward", subject, body, fromAddress: "contact@jrenov.com" }, ctx);
      return { id, label: "Message transféré", form: "Messagerie : « Transférer »", recipient: "Le destinataire saisi", replyTo: "contact@jrenov.com", subject, html: email.html, text: email.text };
    }
    default:
      throw new Error("Modèle inconnu");
  }
}

export const EMAIL_PREVIEW_LABELS: Record<EmailPreviewId, string> = Object.fromEntries(
  EMAIL_PREVIEW_IDS.map((id) => [id, renderEmailPreview(id).label]),
) as Record<EmailPreviewId, string>;
