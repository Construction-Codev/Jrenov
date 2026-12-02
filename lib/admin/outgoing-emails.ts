import { escapeMultiline } from "@/lib/form-security/sanitize";
import { BUSINESS, PHONE_HREF, SITE_URL } from "@/lib/site";
import {
  button, emailContext, eyebrow, footerText, heading, join, layout, link, messageBox, paragraph, signature, spacer,
  type EmailContext, type Safe,
} from "@/lib/email-templates";
import { formatDate, quoteOriginal } from "@/lib/admin/mail-format";

/**
 * Mise en forme des e-mails écrits dans la messagerie de l'espace admin : le
 * modèle s'adapte à ce qu'on envoie (nouveau message, réponse, réponse à une
 * demande reçue par un formulaire du site, transfert). Version HTML aux couleurs
 * de Jrenov + version texte, toujours avec le texte saisi tel quel (échappé).
 */

export type OutgoingKind = "message" | "reply" | "form-reply" | "forward";
export type FormRequestKind = "devis" | "contact" | "rappel";

export const OUTGOING_LABELS: Record<OutgoingKind, string> = {
  message: "Nouveau message",
  reply: "Réponse à un message",
  "form-reply": "Réponse à une demande du site",
  forward: "Message transféré",
};

const FORM_LABELS: Record<FormRequestKind, { eyebrow: string; heading: string; subject: string }> = {
  devis: { eyebrow: "Votre demande de devis", heading: "Suite à votre demande de devis", subject: "Votre demande de devis · Jrenov" },
  contact: { eyebrow: "Votre message", heading: "Suite à votre message", subject: "Votre demande · Jrenov" },
  rappel: { eyebrow: "Votre demande de rappel", heading: "Suite à votre demande de rappel", subject: "Votre demande de rappel · Jrenov" },
};

export interface OriginalMessage { subject: string; text: string; from: string; date: Date | null }

export interface FormRequest { kind: FormRequestKind; name: string | null; request: string | null }

/**
 * Demande arrivée par un formulaire du site (notification envoyée par le site) :
 * type, nom et texte du client, repris de la version texte de la notification.
 * Le reste de la notification (destinée à l'équipe) n'est jamais renvoyé au client.
 */
export function formRequest(original: Pick<OriginalMessage, "subject" | "text">): FormRequest | null {
  const subject = original.subject.trim();
  const text = original.text.replace(/\r\n?/g, "\n");
  let kind: FormRequestKind;
  if (/^\[Demande de Devis\]/i.test(subject)) kind = "devis";
  else if (/^\[Formulaire Site\]/i.test(subject)) kind = /^\s*DEMANDE DE RAPPEL/i.test(text) ? "rappel" : "contact";
  else return null;
  const name = /^Nom : (.{1,120})$/m.exec(text)?.[1]?.trim() || null;
  const block = /(?:^|\n)(?:Message|Projet) :\n([\s\S]*?)(?=\n\n?—\n|$)/.exec(text)?.[1]?.trim();
  return { kind, name, request: block ? block.slice(0, 4000) : null };
}

/** Type de modèle selon le formulaire d'envoi et le message d'origine. */
export function outgoingKind(mode: "new" | "reply" | "forward", original?: Pick<OriginalMessage, "subject" | "text"> | null): OutgoingKind {
  if (mode === "forward") return "forward";
  if (mode === "reply") return original && formRequest(original) ? "form-reply" : "reply";
  return "message";
}

/** Objet proposé pour répondre à une demande du site (plutôt que « Re: [Demande de Devis] … »). */
export function formReplySubject(request: FormRequest): string {
  return FORM_LABELS[request.kind].subject;
}

function blocks(body: string): Safe[] {
  return body.replace(/\r\n?/g, "\n").trim().split(/\n{2,}/).map((b) => b.trim()).filter(Boolean)
    .map((b) => paragraph({ html: escapeMultiline(b) }));
}

function plainSubject(subject: string): string {
  return subject.replace(/^((re|tr|fwd?)\s*:\s*)+/i, "").trim() || "Message de Jrenov";
}

const REPLY_HINT = (address: string) => paragraph(
  { html: `Pour nous répondre, il suffit de répondre à cet e-mail, ou de nous appeler au ${link(BUSINESS.phoneDisplay, PHONE_HREF).html}. Nous vous écrivons depuis ${link(address, `mailto:${address}`).html}.` },
  { muted: true, size: 14, spacing: 0 },
);

export interface OutgoingInput {
  kind: OutgoingKind;
  subject: string;
  body: string;
  /** Adresse d'envoi (boîte principale ou prospection), rappelée en bas du message. */
  fromAddress?: string;
  original?: OriginalMessage | null;
  /** Reprendre le message d'origine (réponse) ou la demande du client (réponse à un formulaire). */
  quote?: boolean;
}

export function outgoingEmail(input: OutgoingInput, ctx: EmailContext = emailContext()): { html: string; text: string } {
  const { kind, subject, body, original } = input;
  const address = input.fromAddress || BUSINESS.email;
  const request = kind === "form-reply" && original ? formRequest(original) : null;
  const firstBlock = body.replace(/\r\n?/g, "\n").trim().split(/\n{2,}/)[0] ?? "";
  const preheader = firstBlock.replace(/\s+/g, " ").slice(0, 110);

  let top: Safe;
  let label: string;
  let after: Safe | null = null;
  let textAfter = "";

  if (kind === "form-reply" && request) {
    const labels = FORM_LABELS[request.kind];
    label = request.kind === "devis" ? "Devis" : request.kind === "rappel" ? "Rappel" : "Réponse";
    top = join(eyebrow(labels.eyebrow), heading(labels.heading));
    if (input.quote !== false && request.request) {
      after = join(spacer(28), messageBox("Rappel de votre demande", request.request));
      textAfter = `\n\nRappel de votre demande :\n${request.request.split("\n").map((l) => `> ${l}`).join("\n")}`;
    }
    after = join(after, spacer(24), button(`Appeler Jrenov · ${BUSINESS.phoneDisplay}`, PHONE_HREF), button("Voir nos réalisations", `${SITE_URL}/realisations`, true));
  } else if (kind === "reply") {
    label = "Réponse";
    top = join(eyebrow("Réponse de l'équipe Jrenov"), heading(plainSubject(subject)));
    if (input.quote !== false && original && original.text.trim()) {
      const when = original.date ? ` du ${formatDate(original.date)}` : "";
      const quoted = original.text.replace(/\r\n?/g, "\n").trim().slice(0, 4000);
      after = join(spacer(28), messageBox(`Votre message${when}`, quoted));
      textAfter = quoteOriginal(original.text, original.from, original.date);
    }
  } else if (kind === "forward") {
    label = "Transfert";
    top = join(eyebrow("Message transféré par Jrenov"), heading(plainSubject(subject)));
  } else {
    label = "Message";
    top = join(eyebrow("Message de l'équipe Jrenov"), heading(plainSubject(subject)));
  }

  const content = join(
    top,
    ...blocks(body),
    spacer(8),
    signature(),
    after,
    spacer(24),
    REPLY_HINT(address),
  );
  const html = layout({ ctx, audience: "direct", title: subject, preheader, label, content });
  const text = [body.trim(), "", "L'équipe Jrenov", textAfter.trimStart() ? textAfter.replace(/^\n+/, "\n") : "", "", footerText("direct")]
    .join("\n").replace(/\n{4,}/g, "\n\n\n");
  return { html, text };
}
