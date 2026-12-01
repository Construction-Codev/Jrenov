import { buildConfirmationEmail, buildContactEmail, buildQuoteEmail } from "@/lib/form-emails";
import type { ContactData, QuoteData } from "@/lib/form-security/validation";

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
  message: "Bonjour,\n\nJe souhaite un devis pour le remplacement des gouttières d'une maison de 120 m² à Meyzieu.\nDisponible en semaine après 17h.",
};

const FROM = "Jrenov <contact@jrenov.com>";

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

export const EMAIL_PREVIEW_IDS = ["contact", "devis", "confirmation-contact", "confirmation-devis", "confirmation-rappel"] as const;
export type EmailPreviewId = (typeof EMAIL_PREVIEW_IDS)[number];

export function isEmailPreviewId(value: unknown): value is EmailPreviewId {
  return typeof value === "string" && (EMAIL_PREVIEW_IDS as readonly string[]).includes(value);
}

const TEAM = "Jrenov (contact@jrenov.com)";
const VISITOR = "Le visiteur (adresse saisie dans le formulaire)";

export function renderEmailPreview(id: EmailPreviewId): EmailPreview {
  switch (id) {
    case "contact": {
      const email = buildContactEmail(CONTACT);
      return { id, label: "Contact : notification", form: "Formulaire de contact", recipient: TEAM, replyTo: "Adresse du visiteur", subject: email.subject, html: email.html };
    }
    case "devis": {
      const email = buildQuoteEmail(QUOTE);
      return { id, label: "Devis : notification", form: "Formulaire de devis", recipient: "Jrenov (adresse CONTACT_EMAIL_TO)", replyTo: "Adresse du visiteur", subject: email.subject, html: email.html };
    }
    case "confirmation-contact":
    case "confirmation-devis":
    case "confirmation-rappel": {
      const kind = id === "confirmation-contact" ? "contact" : id === "confirmation-devis" ? "devis" : "rappel";
      const email = buildConfirmationEmail(CONTACT.email, kind, FROM);
      const form = kind === "contact" ? "Formulaire de contact" : kind === "devis" ? "Formulaire de devis" : "Demande de rappel (formulaire de contact)";
      const label = kind === "contact" ? "Contact : confirmation" : kind === "devis" ? "Devis : confirmation" : "Rappel : confirmation";
      return { id, label, form, recipient: VISITOR, replyTo: "contact@jrenov.com", subject: email.subject, html: email.html, text: email.text };
    }
  }
}

export const EMAIL_PREVIEW_LABELS: Record<EmailPreviewId, string> = Object.fromEntries(
  EMAIL_PREVIEW_IDS.map((id) => [id, renderEmailPreview(id).label]),
) as Record<EmailPreviewId, string>;
