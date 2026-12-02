import { describe, expect, it } from "vitest";
import {
  amountDue, depositLines, displayStatus, documentTotals, lineCents, lineError, money, parseClient, parseLines, parseNumber,
  paymentConditions, unitMoney, vatBreakdown, type DocumentLine,
} from "@/lib/billing/model";
import { LINES, SETTINGS, sampleDocument } from "./fixtures";

const item = (quantity: string, price: string, tva = "10"): DocumentLine => ({ id: "x", type: "item", name: "Pose", quantity, unit: "m²", price, tva });

describe("calculs des devis et factures (règles Logifa)", () => {
  it("arrondit chaque ligne HT puis sa TVA au centime avant addition", () => {
    expect(lineCents(item("3", "33.333"))).toEqual({ ht: 10000, tva: 1000 });
    expect(lineCents(item("1", "0.105", "20"))).toEqual({ ht: 11, tva: 2 });
    const totals = documentTotals([item("1", "0.105", "20"), item("1", "0.105", "20")]);
    expect(totals).toEqual({ ht: 22, tva: 4, ttc: 26 });
  });

  it("accepte la virgule française et ignore les titres", () => {
    expect(parseNumber("95,50")).toBe(95.5);
    expect(parseNumber("1 200")).toBe(1200);
    expect(Number.isNaN(parseNumber("12abc"))).toBe(true);
    expect(documentTotals(LINES).ht).toBe(13000 + 66000 + 57000);
  });

  it("franchise en base : aucune TVA", () => {
    expect(documentTotals([item("2", "100", "20")], true)).toEqual({ ht: 20000, tva: 0, ttc: 20000 });
    expect(vatBreakdown(LINES, true)).toEqual([]);
  });

  it("ventile la TVA par taux", () => {
    expect(vatBreakdown(LINES)).toEqual([{ rate: "20", ht: 57000, tva: 11400 }, { rate: "10", ht: 79000, tva: 7900 }]);
  });

  it("signale les lignes incomplètes", () => {
    expect(lineError(item("0", "10"))).toMatch(/Quantité/);
    expect(lineError(item("1", "abc"))).toMatch(/Prix/);
    expect(lineError({ ...item("1", "10"), name: " " })).toMatch(/désignation/);
    expect(lineError(item("1", "10", "120"))).toMatch(/TVA/);
  });

  it("formate comme Logifa", () => {
    expect(money(480000)).toBe("4800.00 €");
    expect(money(-24918)).toBe("-249.18 €");
    expect(unitMoney("95.5")).toBe("95.50 €");
    expect(unitMoney("163.529556")).toBe("163.529556 €");
  });

  it("calcule un acompte par taux de TVA du devis", () => {
    const lines = depositLines({ number: "D-2026-0001", docDate: "2026-12-02", lines: LINES }, 30, false);
    expect(lines).toHaveLength(2);
    expect(documentTotals(lines).ht).toBe(Math.round(57000 * 0.3) + Math.round(79000 * 0.3));
    expect(lines[0].type === "item" && lines[0].name).toContain("Acompte de 30 % sur le devis D-2026-0001 du 02/12/2026");
  });

  it("statuts affichés : paiement, retard, expiration", () => {
    const invoice = sampleDocument({ kind: "facture", status: "sent", dueDate: "2026-12-10" });
    expect(displayStatus(invoice, "2026-12-05").key).toBe("sent");
    expect(displayStatus(invoice, "2026-12-11").key).toBe("late");
    expect(displayStatus({ ...invoice, paidCents: 100 }, "2026-12-05").key).toBe("partial");
    expect(displayStatus({ ...invoice, paidCents: amountDue(invoice) }, "2026-12-11").key).toBe("paid");
    expect(displayStatus({ ...invoice, deductedCents: invoice.totalTtcCents - 500, paidCents: 500 }, "2026-12-11").key).toBe("paid");
    expect(displayStatus(sampleDocument({ validUntil: "2026-12-01" }), "2026-12-02").key).toBe("expired");
    expect(displayStatus(sampleDocument({ status: "draft" })).key).toBe("draft");
  });

  it("mentions de paiement des factures (pro : indemnité de recouvrement)", () => {
    const lines = paymentConditions(sampleDocument({ kind: "facture", dueDate: "2027-01-01" }), SETTINGS);
    expect(lines).toContain("Échéance : 01/01/2027");
    expect(lines.some((l) => l.startsWith("Virement : IBAN"))).toBe(true);
    expect(lines).toContain("Escompte pour paiement anticipé : néant");
    expect(lines.some((l) => l.includes("recouvrement : 40 €"))).toBe(true);
    expect(paymentConditions(sampleDocument(), SETTINGS)[0]).toBe("Devis valable jusqu’au 01/01/2027");
  });

  it("nettoie les données reçues du navigateur", () => {
    expect(parseLines([{ type: "item", name: "a".repeat(5000), quantity: "1", unit: "u", price: "1", tva: "20" }])![0].name).toHaveLength(4000);
    expect(parseLines([{ type: "script" }])).toBeNull();
    expect(parseLines("x")).toBeNull();
    expect(parseClient({ name: "  SDC  ", email: "A@B.FR", professional: "yes" })).toMatchObject({ name: "SDC", email: "a@b.fr", professional: false });
  });
});
