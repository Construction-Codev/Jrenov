import { describe, expect, it } from "vitest";
import { getMailboxConfig, isMailboxId } from "@/lib/admin/mailboxes";
import { DIRECT_ATTACHMENTS_BYTES, buildReferences, checkAttachments, contentDisposition, folderFromParam, folderParam, forwardHeader, forwardSubject, isPreviewable, searchFromParam, pageFromParam, pageRange, parseRecipients, quoteOriginal, replySubject, uidFromParam } from "@/lib/admin/mail-format";

describe("configuration des boîtes", () => {
  it("ne branche une boîte que si l'adresse et le mot de passe sont présents", () => {
    expect(getMailboxConfig("boite", {})).toBeNull();
    expect(getMailboxConfig("boite", { ADMIN_MAILBOX_MAIN_USERNAME: "pas-une-adresse", ADMIN_MAILBOX_MAIN_PASSWORD: "x" })).toBeNull();
    const config = getMailboxConfig("boite", { ADMIN_MAILBOX_MAIN_USERNAME: " Contact@Jrenov.com ", ADMIN_MAILBOX_MAIN_PASSWORD: "secret" });
    expect(config).toMatchObject({ address: "contact@jrenov.com", imap: { host: "mail.infomaniak.com", port: 993 }, smtp: { host: "mail.infomaniak.com", port: 465 }, fromName: "Jrenov" });
  });

  it("accepte un autre hébergeur et garde les boîtes séparées", () => {
    const env = {
      ADMIN_MAILBOX_PROSPECTION_USERNAME: "contact@jrenov-pro.fr",
      ADMIN_MAILBOX_PROSPECTION_PASSWORD: "secret",
      ADMIN_MAILBOX_PROSPECTION_IMAP_HOST: "imap.hostinger.com",
      ADMIN_MAILBOX_PROSPECTION_SMTP_PORT: "587",
      ADMIN_MAILBOX_PROSPECTION_FROM_NAME: "Jason\r\nBcc: x",
    };
    expect(getMailboxConfig("boite", env)).toBeNull();
    expect(getMailboxConfig("prospection", env)).toMatchObject({ imap: { host: "imap.hostinger.com" }, smtp: { port: 587 }, fromName: "JasonBcc: x" });
    expect(isMailboxId("prospection")).toBe(true);
    expect(isMailboxId("../x")).toBe(false);
  });
});

describe("règles de la messagerie", () => {
  it("lit les paramètres d'URL de façon sûre", () => {
    expect(folderFromParam("envoyes")).toBe("sent");
    expect(folderFromParam("INBOX.Trash")).toBe("inbox");
    expect(folderFromParam("corbeille")).toBe("trash");
    expect(folderFromParam(["archives"])).toBe("archive");
    for (const kind of ["inbox", "sent", "archive", "trash"] as const) expect(folderFromParam(folderParam(kind))).toBe(kind);
    expect(pageFromParam("3")).toBe(3);
    expect(pageFromParam("-1")).toBe(1);
    expect(uidFromParam("42")).toBe(42);
    expect(uidFromParam("1:*")).toBeNull();
    expect(uidFromParam("0")).toBeNull();
  });

  it("affiche les plus récents en premier", () => {
    expect(pageRange(60, 1, 25)).toEqual({ start: 36, end: 60 });
    expect(pageRange(60, 3, 25)).toEqual({ start: 1, end: 10 });
    expect(pageRange(60, 4, 25)).toBeNull();
    expect(pageRange(0, 1, 25)).toBeNull();
  });

  it("prépare une réponse", () => {
    expect(replySubject("Demande de devis")).toBe("Re: Demande de devis");
    expect(replySubject("RE: Demande")).toBe("RE: Demande");
    expect(replySubject("")).toBe("Re: (sans objet)");
    expect(quoteOriginal("Bonjour\nMerci", "Paul <paul@x.fr>", null)).toBe("\n\nPaul <paul@x.fr> a écrit :\n> Bonjour\n> Merci");
    expect(buildReferences("<a@x> <b@x>", "<c@x>")).toEqual(["<a@x>", "<b@x>", "<c@x>"]);
    expect(buildReferences(undefined, "pas-un-id")).toEqual([]);
  });

  it("valide les destinataires", () => {
    expect(parseRecipients("Paul <Paul@Exemple.fr>; marie@exemple.fr")).toEqual(["paul@exemple.fr", "marie@exemple.fr"]);
    expect(parseRecipients("")).toEqual([]);
    expect(parseRecipients("paul@exemple.fr, nimporte quoi")).toBeNull();
    expect(parseRecipients("a@b.fr\r\nBcc: c@d.fr")).toBeNull();
  });

  it("limite les pièces jointes", () => {
    expect(checkAttachments([{ name: "a.pdf", size: 1000 }])).toBeNull();
    expect(checkAttachments(Array.from({ length: 9 }, (_, i) => ({ name: `${i}`, size: 10 })))).toMatch(/8 pièces/);
    expect(checkAttachments([{ name: "enorme.pdf", size: 16 * 1024 * 1024 }])).toMatch(/enorme\.pdf.*15,0 Mo/);
    expect(checkAttachments([{ name: "a.pdf", size: 12 * 1024 * 1024 }, { name: "b.pdf", size: 12 * 1024 * 1024 }])).toMatch(/20,0 Mo/);
    // Repli sans stockage : 4 Mo au total.
    expect(checkAttachments([{ name: "gros.pdf", size: 5 * 1024 * 1024 }], DIRECT_ATTACHMENTS_BYTES)).toMatch(/4,0 Mo/);
  });

  it("produit un nom de fichier sûr pour le téléchargement", () => {
    expect(contentDisposition('devis "final"\r\n.pdf')).toBe(`attachment; filename="devis _final___.pdf"; filename*=UTF-8''${encodeURIComponent("devis _final___.pdf")}`);
    expect(contentDisposition("Facture été.pdf")).toContain('filename="Facture _t_.pdf"');
  });

  it("nettoie la recherche", () => {
    expect(searchFromParam('  devis "toit"\r\n ')).toBe("devis toit");
    expect(searchFromParam(undefined)).toBe("");
    expect(searchFromParam("x".repeat(300))).toHaveLength(100);
  });

  it("prépare un transfert", () => {
    expect(forwardSubject("Devis toiture")).toBe("Tr: Devis toiture");
    expect(forwardSubject("Fwd: Devis")).toBe("Fwd: Devis");
    const body = forwardHeader({ from: "Camille <c@example.com>", to: "contact@jrenov.com", subject: "Devis", date: null }, "Bonjour\r\nMerci");
    expect(body).toContain("---------- Message transféré ----------\nDe : Camille <c@example.com>\nObjet : Devis");
    expect(body.endsWith("Bonjour\nMerci")).toBe(true);
  });

  it("n'affiche que les images et les PDF", () => {
    expect(isPreviewable("image/png")).toBe(true);
    expect(isPreviewable("application/pdf; name=x.pdf")).toBe(true);
    expect(isPreviewable("image/svg+xml")).toBe(false);
    expect(isPreviewable("text/html")).toBe(false);
    expect(isPreviewable(undefined)).toBe(false);
  });
});
