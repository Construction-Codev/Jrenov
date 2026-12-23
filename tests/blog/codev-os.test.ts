import { describe, expect, it } from "vitest";
import { isoToFrenchDate, leadPayload, markdownToContent } from "@/lib/codev-os";
import { frenchDateToIso } from "@/lib/content";

describe("articles de l'Agent Blog", () => {
  it("convertit le Markdown en lignes du rendu des articles", () => {
    const markdown = [
      "# Titre principal",
      "",
      "Premier paragraphe",
      "sur deux lignes.",
      "",
      "## Les étapes",
      "- **Diagnostic** de la toiture",
      "1. Devis détaillé",
      "",
      "![photo](https://exemple.fr/a.jpg)",
      "<script>alert(1)</script>",
      "> Conseil : [demandez un devis](/devis).",
    ].join("\n");
    expect(markdownToContent(markdown)).toEqual([
      "Premier paragraphe sur deux lignes.",
      "### Les étapes",
      "- **Diagnostic** de la toiture",
      "- Devis détaillé",
      "Conseil : [demandez un devis](/devis).",
    ]);
  });

  it("date les articles au format des données du site (heure de Paris)", () => {
    expect(isoToFrenchDate("2026-12-03T08:00:00Z")).toBe("3 Décembre 2026");
    expect(isoToFrenchDate("2026-02-28T23:30:00Z")).toBe("1 Mars 2026");
    expect(frenchDateToIso(isoToFrenchDate("2026-12-03T08:00:00Z"))).toBe("2026-12-03");
    expect(isoToFrenchDate("pas une date")).toBe("");
  });
});

describe("transmission des demandes à l'Agent Leads", () => {
  it("utilise les noms de champs reconnus par CODE-V OS", () => {
    expect(
      leadPayload("devis", { nom: "Jean Dupont", telephone: "06 12 34 56 78", email: "", message: "Fuite sur la toiture" }, null)
    ).toEqual({ name: "Jean Dupont", phone: "06 12 34 56 78", subject: "Demande de devis", message: "Fuite sur la toiture" });

    expect(
      leadPayload("devis", { nom: "Jean Dupont", telephone: "06 12 34 56 78", email: "", ville: "Meyzieu", travaux: "fuite", message: "Fuite sur la toiture" }, null)
    ).toEqual({ name: "Jean Dupont", phone: "06 12 34 56 78", city: "Meyzieu", subject: "Demande de devis : Fuite ou urgence", message: "Fuite sur la toiture" });

    expect(
      leadPayload(
        "contact",
        { nom: "Marie", telephone: "0612345678", email: "marie@exemple.fr", ville: "Meyzieu", sujet: "demoussage", message: "Démoussage svp" },
        "https://www.jrenov.com/contact"
      )
    ).toEqual({
      name: "Marie", phone: "0612345678", email: "marie@exemple.fr", city: "Meyzieu",
      subject: "Contact : Démoussage", message: "Démoussage svp", page_url: "https://www.jrenov.com/contact",
    });
  });
});
