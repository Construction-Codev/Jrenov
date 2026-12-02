import { describe, expect, it } from "vitest";
import { EMAIL_PREVIEW_IDS, isEmailPreviewId, renderEmailPreview } from "@/lib/admin/email-previews";

describe("aperçu des e-mails des formulaires", () => {
  it("rend chaque modèle avec un objet et du HTML", () => {
    for (const id of EMAIL_PREVIEW_IDS) {
      const email = renderEmailPreview(id);
      expect(email.subject.length).toBeGreaterThan(5);
      expect(email.html).toContain("<");
    }
  });

  it("utilise uniquement des adresses fictives pour les visiteurs", () => {
    expect(renderEmailPreview("contact").html).toContain("camille.martin@example.com");
    expect(renderEmailPreview("devis").html).toContain("julien.durand@example.org");
  });

  it("refuse un modèle inconnu", () => {
    expect(isEmailPreviewId("contact")).toBe(true);
    expect(isEmailPreviewId("../x")).toBe(false);
    expect(isEmailPreviewId(["contact"])).toBe(false);
  });
});
