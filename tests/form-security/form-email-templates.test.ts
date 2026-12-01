import { describe, expect, it } from "vitest";
import { buildConfirmationEmail, buildContactEmail, buildQuoteEmail } from "@/lib/form-emails";
import { emailContext } from "@/lib/email-templates";

const ctx = emailContext("https://www.jrenov.com/email/logo-jrenov-144.png");

describe("e-mails des formulaires", () => {
  it("échappe tout ce que saisit le visiteur", () => {
    const mail = buildContactEmail({
      nom: "Jean <b>Martin</b>",
      telephone: "06 12 34 56 78",
      email: "jean@example.com",
      ville: "<script>alert(1)</script>",
      sujet: "couverture",
      message: "Bonjour <img src=x onerror=alert(1)>\nMerci",
    }, ctx);
    expect(mail.html).not.toContain("<script>alert");
    expect(mail.html).not.toContain("<img src=x");
    expect(mail.html).toContain("&lt;b&gt;Martin&lt;/b&gt;");
    expect(mail.html).toContain('href="tel:0612345678"');
    expect(mail.text).toContain("Bonjour <img src=x onerror=alert(1)>");
  });

  it("met en avant une urgence et garde les objets d'origine", () => {
    const mail = buildContactEmail({ nom: "Jean", telephone: "0612345678", email: "", ville: "", sujet: "urgence", message: "Fuite" }, ctx);
    expect(mail.subject).toBe("[Formulaire Site] Nouvelle demande : Urgence fuite / Dépannage - Jean");
    expect(mail.html).toContain("Urgence signalée");
    expect(mail.html).not.toContain("Répondre par e-mail");
    expect(buildQuoteEmail({ nom: "Julie", telephone: "0700000000", email: "j@example.org", message: "Gouttières" }, ctx).subject).toBe("[Demande de Devis] Julie");
  });

  it("envoie une confirmation au contenu fixe, avec le logo et les coordonnées", () => {
    const mail = buildConfirmationEmail("v@example.com", "devis", "Jrenov <contact@jrenov.com>", ctx);
    expect(mail.subject).toBe("Jrenov : votre demande de devis a bien été reçue");
    expect(mail.html).toContain('src="https://www.jrenov.com/email/logo-jrenov-144.png"');
    expect(mail.html).toContain("07 61 24 27 93");
    expect(mail.html).not.toContain("v@example.com");
    expect(mail.text).toContain("07 61 24 27 93");
  });
});
