import { describe, expect, it } from "vitest";
import { buildDocumentPdf, buildSignatureProof, documentFilename } from "@/lib/billing/pdf";
import { BASE_TEMPLATES, documentEmail, fillTemplate, mergeTemplates, suggestedTemplate, templateValues } from "@/lib/billing/emails";
import { validMention } from "@/lib/billing/signature";
import { settingsErrors, settingsFromRow } from "@/lib/billing/store";
import { DEFAULT_ISSUER } from "@/lib/billing/model";
import { SETTINGS, sampleDocument } from "./fixtures";

const text = (pdf: Uint8Array) => Buffer.from(pdf).toString("latin1");

describe("PDF au modèle Logifa", () => {
  it("produit un PDF A4 avec titre et numéro", () => {
    const pdf = buildDocumentPdf(sampleDocument(), { settings: SETTINGS });
    expect(text(pdf).startsWith("%PDF-")).toBe(true);
    expect(text(pdf)).toContain("/Title (DEVIS D-2026-0001)");
    expect(pdf.length).toBeGreaterThan(20_000);
  });

  it("rend toutes les variantes sans erreur", () => {
    for (const kind of ["facture", "acompte", "avoir"] as const) {
      expect(() => buildDocumentPdf(sampleDocument({ kind, number: "F-2026-0002", dueDate: "2027-01-01", paidCents: 1000 }), {
        settings: SETTINGS, source: { kind: "devis", number: "D-2026-0001", docDate: "2026-11-20", totalTtcCents: 100000 }, deductions: [{ number: "F-2026-0001", docDate: "2026-11-25", ttcCents: 30000 }],
      })).not.toThrow();
    }
    expect(() => buildDocumentPdf(sampleDocument({ status: "draft", number: null }), { settings: { ...SETTINGS, taxRegime: "franchise" }, preview: true })).not.toThrow();
    expect(() => buildDocumentPdf(sampleDocument({ status: "signed" }), { settings: SETTINGS, acceptance: { mention: "Bon pour accord, lu et approuvé", place: "Lyon", date: "2026-12-03", signer: "Marie Dupont", signedAt: "2026-12-03T10:00:00Z", proofId: "p" } })).not.toThrow();
  });

  it("nomme les fichiers comme Logifa", () => {
    expect(documentFilename({ kind: "devis", number: "D-2026-0001" })).toBe("Devis_D-2026-0001.pdf");
    expect(documentFilename({ kind: "acompte", number: "F-2026-0003" })).toBe("Facture_acompte_F-2026-0003.pdf");
    expect(documentFilename({ kind: "facture", number: null })).toBe("Facture_apercu.pdf");
  });

  it("produit l'attestation de signature", () => {
    const pdf = buildSignatureProof({ id: "p1", issuer: DEFAULT_ISSUER, number: "D-2026-0001", amount: "830.60 €", name: "Marie", recipient: "m@example.com", at: "2026-12-03T10:00:00Z", originalSha256: "a".repeat(64), signedSha256: "b".repeat(64), ipHash: "c".repeat(64), mention: "Bon pour accord", place: "Lyon", date: "2026-12-03", consent: "OK" });
    expect(text(pdf).startsWith("%PDF-")).toBe(true);
  });
});

describe("e-mails des documents", () => {
  it("remplit les champs et garde visibles les champs inconnus", () => {
    const doc = sampleDocument({ kind: "facture", number: "F-2026-0002", dueDate: "2027-01-01", docDate: "2026-12-02", paidCents: 10000 });
    const values = templateValues(doc, { today: "2026-12-02" });
    expect(fillTemplate("{client} {numero} {reste} {echeance} {inconnu}", values)).toBe(`SDC Résidence Les Allées F-2026-0002 ${values.reste} le 01/01/2027 {inconnu}`);
  });

  it("choisit le modèle selon la situation", () => {
    expect(suggestedTemplate(sampleDocument({ sentAt: null }), "2026-12-02")).toBe("devis_envoi");
    expect(suggestedTemplate(sampleDocument({ sentAt: "2026-12-01T10:00:00Z" }), "2026-12-02")).toBe("devis_relance");
    const invoice = sampleDocument({ kind: "facture", dueDate: "2026-12-10", sentAt: "2026-12-01T10:00:00Z" });
    expect(suggestedTemplate(invoice, "2026-12-11")).toBe("facture_relance");
    expect(suggestedTemplate({ ...invoice, paidCents: invoice.totalTtcCents }, "2026-12-11")).toBe("paiement_merci");
    expect(suggestedTemplate(sampleDocument({ kind: "avoir" }), "2026-12-11")).toBe("avoir_envoi");
  });

  it("modèles personnalisés prioritaires, modèles d'origine sinon", () => {
    const merged = mergeTemplates({ devis_envoi: { subject: "S", body: "B" }, facture_envoi: { subject: 1 } as never });
    expect(merged.find((t) => t.id === "devis_envoi")).toMatchObject({ subject: "S", custom: true });
    expect(merged.find((t) => t.id === "facture_envoi")).toMatchObject({ subject: BASE_TEMPLATES.facture_envoi.subject, custom: false });
  });

  it("échappe le texte saisi et ajoute le bouton de signature", () => {
    const mail = documentEmail(sampleDocument(), { subject: "Votre devis", body: "Bonjour <script>x</script>", signUrl: "https://www.jrenov.com/signature-devis/abc" });
    expect(mail.html).not.toContain("<script>x");
    expect(mail.html).toContain("&lt;script&gt;");
    expect(mail.html).toContain("Signer le devis en ligne");
    expect(mail.text).toContain("https://www.jrenov.com/signature-devis/abc");
  });
});

describe("signature et paramètres", () => {
  it("accepte la mention sans tenir compte des accents ni de la ponctuation", () => {
    expect(validMention("bon pour accord lu et approuve")).toBe(true);
    expect(validMention("« Bon pour accord, lu et approuvé »")).toBe(true);
    expect(validMention("bon pour accord")).toBe(false);
  });

  it("bloque l'émission tant que les paramètres obligatoires manquent", () => {
    const empty = settingsFromRow(null);
    expect(empty.issuer.name).toBe("Jrenov");
    expect(settingsErrors(empty).join(" ")).toMatch(/régime de TVA/);
    expect(settingsErrors(SETTINGS.taxRegime === "vat" ? { ...SETTINGS, issuer: { ...SETTINGS.issuer, vatNumber: "FR00" } } : SETTINGS)).toEqual([]);
    expect(settingsErrors({ ...SETTINGS, latePenalty: "" }).join(" ")).toMatch(/pénalités/);
  });
});
