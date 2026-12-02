import { DEFAULT_ISSUER, documentTotals, type BillingDocument, type BillingSettings, type DocumentLine } from "@/lib/billing/model";

export const SETTINGS: BillingSettings = {
  issuer: DEFAULT_ISSUER, taxRegime: "vat", quoteValidityDays: 30, invoiceDueDays: 30,
  paymentTerms: "30 % à la signature\nSolde à la fin des travaux", latePenalty: "3 fois le taux d'intérêt légal", recoveryFee: "40 €", discountTerms: "",
  bank: { holder: "JRENOV", iban: "FR76 0000 0000 0000 0000 0000 000", bic: "AGRIFRPP" }, insuranceText: "", emailTemplates: {}, validated: true,
};

const item = (name: string, quantity: string, unit: string, price: string, tva = "10"): DocumentLine => ({ id: Math.random().toString(36).slice(2), type: "item", name, quantity, unit, price, tva });
const title = (name: string): DocumentLine => ({ id: Math.random().toString(36).slice(2), type: "title", name });

export const LINES: DocumentLine[] = [
  title("COUVERTURE N° 1 – SURFACE DE 6 M²"),
  title("Prise de cotes et préparation de l'ouvrage"),
  item("Relevé des dimensions de la cour anglaise existante, contrôle visuel des supports maçonnés, détermination de l'implantation de la future couverture.", "1", "forfait", "130"),
  title("Fabrication et pose de l'ossature porteuse en bois"),
  item("Fourniture et fabrication sur mesure d'une ossature en bois destinée à supporter la couverture de 6 m². Débit, découpe, ajustement et assemblage des pièces de charpente.", "6", "m²", "110"),
  title("Fourniture et pose de la couverture en bac acier"),
  item("Fourniture de plaques de couverture en bac acier, découpe aux dimensions de la structure, ajustement des éléments, pose sur l'ossature en bois.", "6", "m²", "95", "20"),
];

export function sampleDocument(over: Partial<BillingDocument> = {}): BillingDocument {
  const lines = over.lines ?? LINES;
  const t = documentTotals(lines);
  return {
    id: "00000000-0000-4000-8000-000000000001", kind: "devis", status: "issued", number: "D-2026-0001", docDate: "2026-12-02",
    validUntil: "2027-01-01", dueDate: null, serviceDate: null, customerId: null,
    client: { name: "SDC Résidence Les Allées", street: "8 Cité Paradis", cityZip: "75010 Paris", phone: "", email: "client@example.com", workAddress: "88 rue Commandant Charcot 69005 Lyon", contact: "", siren: "", vatNumber: "", professional: true },
    issuer: DEFAULT_ISSUER, lines, observations: "", paymentTerms: "", totalHtCents: t.ht, totalTvaCents: t.tva, totalTtcCents: t.ttc,
    depositPercent: null, sourceDocumentId: null, deductedCents: 0, paidCents: 0, pdfPath: null, pdfSha256: null, signedPdfPath: null, proofPdfPath: null,
    issuedAt: null, sentAt: null, signedAt: null, cancelledAt: null, createdAt: "2026-12-02T10:00:00Z", updatedAt: "2026-12-02T10:00:00Z",
    ...over,
  };
}
