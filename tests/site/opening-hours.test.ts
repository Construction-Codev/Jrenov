import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { businessJsonLd } from "@/lib/structured-data";

const source = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("horaires 7j/7, 24h/24", () => {
  it("publie une ouverture 24h/24 tous les jours dans les données structurées", () => {
    const [spec] = businessJsonLd().openingHoursSpecification;
    expect(spec.dayOfWeek).toEqual([
      "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
    ]);
    expect(spec.opens).toBe("00:00");
    expect(spec.closes).toBe("23:59");
  });

  it("n'affiche plus les anciens horaires lundi-samedi 8h-19h", () => {
    for (const file of [
      "app/contact/page.tsx",
      "lib/email-templates.ts",
      "lib/form-emails.ts",
      "data/local-areas.ts",
    ]) {
      const text = source(file).toLowerCase();
      expect(text, file).not.toMatch(/lundi au samedi|19h00|de 8h à 19h/);
    }
  });
});
