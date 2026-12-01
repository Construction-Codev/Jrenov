import { describe, expect, it } from "vitest";
import { inlineImages } from "@/lib/admin/mail-client";
import { buildEmailSrcdoc, hasRemoteImages } from "@/lib/admin/email-frame";
import { parseUploadRefs, storageName } from "@/lib/admin/uploads";

describe("affichage des e-mails", () => {
  it("intègre les images cid en data: et les retire des pièces jointes", () => {
    const png = Buffer.from("89504e47", "hex");
    const result = inlineImages('<img src="cid:logo@x"><img src="cid:absent">', [
      { contentId: "<logo@x>", contentType: "image/png", content: png, size: png.length },
      { contentType: "application/pdf", content: Buffer.from("x"), size: 1 },
    ]);
    expect(result.html).toContain(`src="data:image/png;base64,${png.toString("base64")}"`);
    expect(result.html).toContain('src="cid:absent"');
    expect([...result.used]).toEqual([0]);
  });

  it("n'intègre pas un SVG (scripts possibles)", () => {
    const result = inlineImages('<img src="cid:a">', [{ contentId: "a", contentType: "image/svg+xml", content: Buffer.from("<svg/>"), size: 6 }]);
    expect(result.used.size).toBe(0);
  });

  it("bloque les images distantes tant qu'on ne les demande pas", () => {
    const html = '<p>Bonjour</p><img src="https://tracker.example/p.gif">';
    expect(hasRemoteImages(html)).toBe(true);
    expect(buildEmailSrcdoc(html)).toContain("img-src data:;");
    expect(buildEmailSrcdoc(html, { allowRemoteImages: true })).toContain("img-src data: https:;");
    expect(buildEmailSrcdoc(html)).toContain("default-src 'none'");
  });
});

describe("pièces jointes déposées", () => {
  it("n'accepte que des chemins créés par le serveur", () => {
    const path = "out/0f8fad5b-d9cb-469f-a165-70867728950e/0-devis.pdf";
    expect(parseUploadRefs(JSON.stringify([{ path, filename: "Devis.pdf", contentType: "application/pdf" }]), 8)).toEqual([{ path, filename: "Devis.pdf", contentType: "application/pdf" }]);
    expect(parseUploadRefs(JSON.stringify([{ path: "../secret", filename: "x" }]), 8)).toBeNull();
    expect(parseUploadRefs(JSON.stringify([{ path: "in/0f8fad5b-d9cb-469f-a165-70867728950e/0-a", filename: "x" }]), 8)).toBeNull();
    expect(parseUploadRefs("pas du json", 8)).toBeNull();
    expect(parseUploadRefs("", 8)).toEqual([]);
  });

  it("nettoie le nom de stockage", () => {
    expect(storageName("Facture été (1).pdf")).toBe("Facture-ete-1-.pdf");
    expect(storageName("../../x.pdf")).toBe("x.pdf");
  });
});
