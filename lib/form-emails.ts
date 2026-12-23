import { Resend } from "resend";
import { toHeaderSafe } from "@/lib/form-security/sanitize";
import { quoteWorkLabel, type ContactData, type QuoteData } from "@/lib/form-security/validation";
import { BUSINESS, PHONE_HREF, SITE_URL } from "@/lib/site";
import {
  alert, button, emailContext, eyebrow, footerText, heading, highlight, infoCard, join, layout, link, messageBox,
  paragraph, signature, spacer, steps, strong, type EmailContext,
} from "@/lib/email-templates";

/**
 * Construction et envoi des emails des formulaires.
 * Toutes les valeurs saisies sont échappées avant insertion dans le HTML ;
 * le sujet et le Reply-To ne contiennent que des valeurs mono-ligne validées.
 */

let client: Resend | undefined;
function getResend(): Resend {
  client ??= new Resend(process.env.RESEND_API_KEY);
  return client;
}

type ConfirmationKind = "contact" | "devis" | "rappel";

const CONFIRMATIONS: Record<ConfirmationKind, { subject: string; label: string; title: string; message: string; steps: { title: string; text: string }[] }> = {
  contact: {
    subject: "Jrenov : votre message a bien été reçu",
    label: "Message reçu",
    title: "Merci, votre message est bien arrivé",
    message: "Nous avons bien reçu votre message. Notre équipe vous recontactera pour répondre à votre demande.",
    steps: [
      { title: "Lecture de votre message", text: "Jason prend connaissance de votre demande." },
      { title: "Prise de contact", text: "Nous vous recontactons par téléphone ou par e-mail pour en parler." },
      { title: "Diagnostic et devis gratuits", text: "Si besoin, nous passons voir votre toiture et vous remettons un devis détaillé." },
    ],
  },
  devis: {
    subject: "Jrenov : votre demande de devis a bien été reçue",
    label: "Demande de devis",
    title: "Votre demande de devis est bien reçue",
    message: "Nous avons bien reçu votre demande de devis. Notre équipe vous recontactera pour préciser votre projet et préparer un devis adapté.",
    steps: [
      { title: "Étude de votre projet", text: "Nous lisons votre demande et préparons nos questions." },
      { title: "Visite sur place", text: "Nous convenons d'un rendez-vous pour examiner votre toiture." },
      { title: "Devis gratuit et détaillé", text: "Vous recevez un devis clair, sans engagement." },
    ],
  },
  rappel: {
    subject: "Jrenov : votre demande de rappel a bien été reçue",
    label: "Rappel demandé",
    title: "Nous vous rappelons très vite",
    message: "Nous avons bien reçu votre demande de rappel. Notre équipe vous rappellera dès que possible : nous sommes joignables 7j/7, 24h/24.",
    steps: [
      { title: "Demande transmise", text: "Votre demande de rappel est arrivée directement chez Jason." },
      { title: "Appel", text: "Nous vous rappelons dès que possible, 7j/7, 24h/24." },
    ],
  },
};

/** Contenu fixe : le message libre du visiteur n'est pas retransmis à une adresse tierce. */
export function buildConfirmationEmail(email: string, kind: ConfirmationKind, from: string, ctx: EmailContext = emailContext()) {
  const content = CONFIRMATIONS[kind];
  const body = join(
    eyebrow(content.label),
    heading(content.title),
    paragraph("Bonjour,"),
    paragraph(content.message),
    spacer(6),
    highlight("Besoin d'aller plus vite ?", link(BUSINESS.phoneDisplay, PHONE_HREF), "Appelez-nous directement, ou répondez simplement à cet e-mail."),
    spacer(28),
    paragraph(strong("Et ensuite ?"), { spacing: 12 }),
    steps(content.steps),
    spacer(28),
    button(`Appeler le ${BUSINESS.phoneDisplay}`, PHONE_HREF),
    button("Voir nos réalisations", `${SITE_URL}/realisations`, true),
    spacer(20),
    signature(),
  );
  return {
    from,
    to: [email],
    replyTo: BUSINESS.email,
    subject: content.subject,
    text: `Bonjour,\n\n${content.message}\n\nVous pouvez répondre à cet email ou nous appeler au ${BUSINESS.phoneDisplay}.\n\nL’équipe Jrenov\n${SITE_URL}\n\n${footerText("visitor")}`,
    html: layout({ ctx, audience: "visitor", title: content.subject, preheader: content.message, label: content.label, content: body }),
  };
}

async function sendWithConfirmation(notification: ReturnType<typeof buildContactEmail>, email: string, kind: ConfirmationKind): Promise<void> {
  const { error } = await getResend().emails.send(notification);
  if (error) throw new Error(error.name ?? "resend_error");
  if (!email) return;

  // La demande est déjà reçue : un échec de confirmation ne doit pas provoquer un nouvel envoi du formulaire.
  try {
    const confirmation = await getResend().emails.send(buildConfirmationEmail(email, kind, notification.from));
    if (confirmation.error) throw new Error("confirmation_failed");
  } catch {
    // Aucune adresse ni contenu saisi dans les logs.
    console.warn(`[form] ${kind} confirmation_failed`);
  }
}

// ─── Contact ────────────────────────────────────────────────────────────────

const CONTACT_SUBJECT_LABELS: Record<string, string> = {
  urgence: "Urgence fuite / Dépannage",
  couverture: "Rénovation de toiture / Tuiles",
  zinguerie: "Zinguerie & Gouttières",
  isolation: "Isolation de toiture",
  demoussage: "Nettoyage & Démoussage",
  autre: "Autre demande",
  rappel: "RAPPEL IMMÉDIAT – demande de rappel",
};

const URGENT_SUBJECTS = new Set(["urgence", "rappel"]);

function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

function receivedAt(date: Date): string {
  const text = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", dateStyle: "full", timeStyle: "short" }).format(date);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Boutons d'action d'une notification : appeler, répondre par e-mail. */
function teamActions(data: { nom: string; telephone: string; email: string }) {
  return join(
    button(`Appeler ${data.nom.split(" ")[0] || "le client"}`, telHref(data.telephone)),
    data.email ? button("Répondre par e-mail", `mailto:${data.email}`, true) : null,
  );
}

export function buildContactEmail(data: ContactData, ctx: EmailContext = emailContext(), now = new Date()) {
  const subjectLabel = CONTACT_SUBJECT_LABELS[data.sujet] ?? data.sujet;
  const urgent = URGENT_SUBJECTS.has(data.sujet);
  const callback = data.sujet === "rappel";
  const subject = toHeaderSafe(`[Formulaire Site] Nouvelle demande : ${subjectLabel} - ${data.nom}`, 150);
  const received = receivedAt(now);
  const body = join(
    urgent ? alert(callback ? "Rappel immédiat demandé : rappelez ce client dès que possible." : "Urgence signalée : fuite ou dépannage.") : null,
    urgent ? spacer(18) : null,
    eyebrow(callback ? "Demande de rappel" : "Formulaire de contact"),
    heading(callback ? "Un client souhaite être rappelé" : "Nouvelle demande de contact"),
    paragraph({ html: `${strong(data.nom).html} ${callback ? "demande à être rappelé" : "vient d'écrire depuis le site"}. Répondez directement à cet e-mail pour lui répondre.` }),
    spacer(4),
    infoCard([
      { label: "Nom", value: data.nom },
      { label: "Téléphone", value: link(data.telephone, telHref(data.telephone)) },
      { label: "E-mail", value: data.email ? link(data.email, `mailto:${data.email}`) : "Non renseigné" },
      { label: "Ville / CP", value: data.ville || "Non renseignée" },
      { label: "Intervention", value: subjectLabel },
      { label: "Reçue le", value: received },
    ]),
    spacer(24),
    messageBox("Message / description", data.message),
    spacer(28),
    teamActions(data),
  );
  return {
    from: "Jrenov Site <contact@jrenov.com>",
    to: ["contact@jrenov.com"],
    replyTo: data.email || undefined,
    subject,
    text: [
      callback ? "DEMANDE DE RAPPEL IMMÉDIAT" : "NOUVELLE DEMANDE DE CONTACT",
      "",
      `Nom : ${data.nom}`,
      `Téléphone : ${data.telephone}`,
      `E-mail : ${data.email || "Non renseigné"}`,
      `Ville / CP : ${data.ville || "Non renseignée"}`,
      `Intervention : ${subjectLabel}`,
      `Reçue le : ${received}`,
      "",
      "Message :",
      data.message,
      "",
      footerText("team"),
    ].join("\n"),
    html: layout({ ctx, audience: "team", title: subject, preheader: `${data.nom} · ${subjectLabel} · ${data.telephone}`, label: callback ? "Rappel" : urgent ? "Urgence" : "Contact", content: body }),
  };
}

export async function sendContactEmail(data: ContactData): Promise<void> {
  await sendWithConfirmation(buildContactEmail(data), data.email, data.sujet === "rappel" ? "rappel" : "contact");
}

// ─── Devis ──────────────────────────────────────────────────────────────────

export function buildQuoteEmail(data: QuoteData, ctx: EmailContext = emailContext(), now = new Date()) {
  const subject = toHeaderSafe(`[Demande de Devis] ${data.nom}`, 150);
  const received = receivedAt(now);
  const body = join(
    eyebrow("Formulaire de devis"),
    heading("Nouvelle demande de devis"),
    paragraph({ html: `${strong(data.nom).html} souhaite un devis. Répondez directement à cet e-mail pour lui répondre.` }),
    spacer(4),
    infoCard([
      { label: "Nom", value: data.nom },
      { label: "Téléphone", value: link(data.telephone, telHref(data.telephone)) },
      { label: "E-mail", value: data.email ? link(data.email, `mailto:${data.email}`) : "Non renseigné" },
      { label: "Commune", value: data.ville || "Non renseignée" },
      { label: "Travaux", value: quoteWorkLabel(data.travaux) || "Non précisés" },
      { label: "Reçue le", value: received },
    ]),
    spacer(24),
    messageBox("Projet décrit par le client", data.message),
    spacer(28),
    teamActions(data),
  );
  return {
    from: process.env.CONTACT_EMAIL_FROM as string,
    to: [process.env.CONTACT_EMAIL_TO as string],
    replyTo: data.email || undefined,
    subject,
    text: [
      "NOUVELLE DEMANDE DE DEVIS",
      "",
      `Nom : ${data.nom}`,
      `Téléphone : ${data.telephone}`,
      `E-mail : ${data.email || "Non renseigné"}`,
      `Commune : ${data.ville || "Non renseignée"}`,
      `Travaux : ${quoteWorkLabel(data.travaux) || "Non précisés"}`,
      `Reçue le : ${received}`,
      "",
      "Projet :",
      data.message,
      "",
      footerText("team"),
    ].join("\n"),
    html: layout({ ctx, audience: "team", title: subject, preheader: `${data.nom} · ${data.telephone}`, label: "Devis", content: body }),
  };
}

export async function sendQuoteEmail(data: QuoteData): Promise<void> {
  await sendWithConfirmation(buildQuoteEmail(data), data.email, "devis");
}
