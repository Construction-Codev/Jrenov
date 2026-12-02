import { describe, expect, it } from "vitest";
import { buildContactEmail, buildQuoteEmail } from "@/lib/form-emails";
import { emailContext } from "@/lib/email-templates";
import { formReplySubject, formRequest, outgoingEmail, outgoingKind } from "@/lib/admin/outgoing-emails";

const ctx = emailContext("https://www.jrenov.com/logo.png");
const QUOTE = { nom: "Julien Durand", telephone: "07 00 00 00 00", email: "julien@example.org", message: "Devis gouttières\nMaison 120 m²" };
const CONTACT = { nom: "Camille <b>Martin</b>", telephone: "06 12 34 56 78", email: "camille@example.com", ville: "Décines", sujet: "couverture", message: "Tuiles déplacées" };
const RECEIVED = new Date("2026-11-23T14:32:00+01:00");

describe("modèles de la messagerie admin", () => {
  it("reconnaît une demande de devis du site et n'en garde que le texte du client", () => {
    const notification = buildQuoteEmail(QUOTE, ctx, RECEIVED);
    const request = formRequest(notification);
    expect(request).toEqual({ kind: "devis", name: "Julien Durand", request: "Devis gouttières\nMaison 120 m²" });
    expect(formReplySubject(request!)).toBe("Votre demande de devis · Jrenov");
    expect(outgoingKind("reply", notification)).toBe("form-reply");
  });

  it("distingue contact et rappel", () => {
    expect(formRequest(buildContactEmail(CONTACT, ctx, RECEIVED))?.kind).toBe("contact");
    expect(formRequest(buildContactEmail({ ...CONTACT, sujet: "rappel" }, ctx, RECEIVED))?.kind).toBe("rappel");
  });

  it("choisit le modèle selon l'envoi", () => {
    expect(outgoingKind("new")).toBe("message");
    expect(outgoingKind("forward")).toBe("forward");
    expect(outgoingKind("reply", { subject: "Question", text: "Bonjour" })).toBe("reply");
  });

  it("réponse à une demande du site : rappel de la demande, jamais la notification interne", () => {
    const notification = buildContactEmail(CONTACT, ctx, RECEIVED);
    const email = outgoingEmail({ kind: "form-reply", subject: "Votre demande · Jrenov", body: "Bonjour,\n\nJe passe demain.", original: { subject: notification.subject, text: notification.text, from: "Jrenov", date: RECEIVED }, quote: true }, ctx);
    expect(email.html).toContain("Suite à votre message");
    expect(email.html).toContain("Rappel de votre demande");
    expect(email.html).toContain("Tuiles déplacées");
    expect(email.html).not.toContain("NOUVELLE DEMANDE");
    expect(email.html).not.toContain("<b>Martin</b>");
    expect(email.text).toContain("> Tuiles déplacées");
    expect(email.text).not.toContain("Téléphone :");
  });

  it("réponse : texte échappé, message d'origine repris si demandé", () => {
    const original = { subject: "Gouttières", text: "Posez-vous du <zinc> ?", from: "Julien <julien@example.org>", date: RECEIVED };
    const quoted = outgoingEmail({ kind: "reply", subject: "Re: Gouttières", body: "Oui <script>x</script>", original, quote: true }, ctx);
    expect(quoted.html).toContain("Réponse de l&#39;équipe Jrenov");
    expect(quoted.html).toContain("&lt;script&gt;");
    expect(quoted.html).not.toContain("<script>");
    expect(quoted.html).toContain("Posez-vous du &lt;zinc&gt;");
    expect(quoted.text).toContain("> Posez-vous du <zinc> ?");
    const bare = outgoingEmail({ kind: "reply", subject: "Re: Gouttières", body: "Oui", original, quote: false }, ctx);
    expect(bare.html).not.toContain("zinc");
    expect(bare.text).not.toContain("zinc");
  });

  it("rappelle l'adresse d'envoi (boîte de prospection)", () => {
    const email = outgoingEmail({ kind: "message", subject: "Partenariat", body: "Bonjour", fromAddress: "prospection@jrenov.fr" }, ctx);
    expect(email.html).toContain("prospection@jrenov.fr");
    expect(email.html).toContain("Message de l");
  });
});
