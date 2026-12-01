/**
 * Modèle des devis et factures Jrenov (repris de Logifa) : lignes de titre et
 * lignes de prestation, montants en centimes, chaque ligne arrondie (HT puis TVA)
 * avant addition. Aucune dépendance serveur : utilisable dans l'éditeur.
 */

export type DocumentKind = "devis" | "facture" | "acompte" | "avoir";
export type DocumentStatus = "draft" | "issued" | "sent" | "signed" | "refused" | "cancelled";
export type TaxRegime = "vat" | "franchise";

export interface TitleLine { id: string; type: "title"; name: string }
export interface ServiceLine { id: string; type: "item"; name: string; quantity: string; unit: string; price: string; tva: string }
export type DocumentLine = TitleLine | ServiceLine;

export interface ClientInfo {
  name: string; street: string; cityZip: string; phone: string; email: string;
  workAddress: string; contact: string; siren: string; vatNumber: string; professional: boolean;
}

export interface Issuer {
  name: string; manager: string; legalName: string; address: string; cityZip: string;
  phone: string; email: string; siret: string; siren: string; vatNumber: string; insurance: string; color: string;
}

export interface BankDetails { holder: string; iban: string; bic: string }

export interface BillingSettings {
  issuer: Issuer;
  taxRegime: TaxRegime | null;
  quoteValidityDays: number;
  invoiceDueDays: number;
  paymentTerms: string;
  latePenalty: string;
  recoveryFee: string;
  discountTerms: string;
  bank: BankDetails;
  insuranceText: string;
  emailTemplates: Record<string, { subject: string; body: string }>;
  validated: boolean;
}

export interface BillingDocument {
  id: string;
  kind: DocumentKind;
  status: DocumentStatus;
  number: string | null;
  docDate: string;
  validUntil: string | null;
  dueDate: string | null;
  serviceDate: string | null;
  customerId: string | null;
  client: ClientInfo;
  issuer: Issuer | null;
  lines: DocumentLine[];
  observations: string;
  paymentTerms: string;
  totalHtCents: number;
  totalTvaCents: number;
  totalTtcCents: number;
  depositPercent: number | null;
  sourceDocumentId: string | null;
  /** Acomptes déduits (facture finale), figés à l'émission. */
  deductedCents: number;
  paidCents: number;
  pdfPath: string | null;
  pdfSha256: string | null;
  signedPdfPath: string | null;
  proofPdfPath: string | null;
  issuedAt: string | null;
  sentAt: string | null;
  signedAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Identité Jrenov reprise de la fiche Logifa (modifiable dans Paramètres). */
export const DEFAULT_ISSUER: Issuer = {
  name: "Jrenov",
  manager: "Robba Jason",
  legalName: "",
  address: "48 Ancien Chemin des Marais",
  cityZip: "69150 Décines-Charpieu",
  phone: "+33 7 61 24 27 93",
  email: "contact@jrenov.com",
  siret: "841 721 236 00013",
  siren: "841721236",
  vatNumber: "",
  insurance: "H144-2568 HOKEN",
  color: "#102377",
};

export const VAT_RATES = ["20", "10", "5.5", "0"] as const;
export const UNITS = ["forfait", "m²", "ml", "m³", "u", "h", "jour", "lot", "kg", "t"] as const;

export const KIND_LABELS: Record<DocumentKind, string> = {
  devis: "Devis",
  facture: "Facture",
  acompte: "Facture d'acompte",
  avoir: "Avoir",
};

export const PDF_TITLES: Record<DocumentKind, string> = {
  devis: "DEVIS",
  facture: "FACTURE",
  acompte: "FACTURE D’ACOMPTE",
  avoir: "AVOIR",
};

export const emptyClient = (): ClientInfo => ({
  name: "", street: "", cityZip: "", phone: "", email: "", workAddress: "", contact: "", siren: "", vatNumber: "", professional: false,
});

export const newLineId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

/** Nombre saisi à la française (« 12,5 ») ou non : NaN si invalide. */
export function parseNumber(value: string | number): number {
  if (typeof value === "number") return value;
  const text = value.replace(/\s| /g, "").replace(",", ".");
  if (!/^-?\d+(\.\d+)?$/.test(text)) return Number.NaN;
  return Number(text);
}

export function lineError(line: DocumentLine): string {
  if (!line.name.trim()) return "Renseignez la désignation.";
  if (line.type === "title") return "";
  const quantity = parseNumber(line.quantity);
  const price = parseNumber(line.price);
  const tva = parseNumber(line.tva);
  if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 1_000_000) return "Quantité invalide.";
  if (!Number.isFinite(price) || Math.abs(price) > 10_000_000) return "Prix unitaire invalide.";
  if (!Number.isFinite(tva) || tva < 0 || tva > 100) return "Taux de TVA invalide.";
  if (!line.unit.trim()) return "Renseignez l'unité.";
  return "";
}

/** HT de la ligne arrondi au centime, puis TVA de la ligne arrondie au centime. */
export function lineCents(line: DocumentLine, franchise = false): { ht: number; tva: number } {
  if (line.type === "title" || lineError(line)) return { ht: 0, tva: 0 };
  const ht = Math.round(Number((parseNumber(line.quantity) * parseNumber(line.price) * 100).toFixed(6)));
  const tva = franchise ? 0 : Math.round((ht * parseNumber(line.tva)) / 100);
  return { ht, tva };
}

export function documentTotals(lines: DocumentLine[], franchise = false): { ht: number; tva: number; ttc: number } {
  let ht = 0;
  let tva = 0;
  for (const line of lines) {
    const c = lineCents(line, franchise);
    ht += c.ht;
    tva += c.tva;
  }
  return { ht, tva, ttc: ht + tva };
}

/** Détail de TVA par taux (factures). */
export function vatBreakdown(lines: DocumentLine[], franchise = false): { rate: string; ht: number; tva: number }[] {
  if (franchise) return [];
  const map = new Map<string, { rate: string; ht: number; tva: number }>();
  for (const line of lines) {
    if (line.type !== "item" || lineError(line)) continue;
    const rate = String(parseNumber(line.tva));
    const c = lineCents(line);
    const entry = map.get(rate) ?? { rate, ht: 0, tva: 0 };
    entry.ht += c.ht;
    entry.tva += c.tva;
    map.set(rate, entry);
  }
  return [...map.values()].sort((a, b) => Number(b.rate) - Number(a.rate));
}

/** Montant au format Logifa : « 4800.00 € ». */
export function money(cents: number): string {
  if (!Number.isFinite(cents)) return "—";
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(Math.round(cents));
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")} €`;
}

/** Prix unitaire au format Logifa (jusqu'à 6 décimales, au moins 2). */
export function unitMoney(value: string): string {
  const n = parseNumber(value);
  if (!Number.isFinite(n)) return "—";
  return `${n.toFixed(6).replace(/0{1,4}$/, "")} €`;
}

/** Montant affiché dans l'interface : « 4 800,00 € ». */
export function euros(cents: number): string {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(cents / 100);
}

/** Date AAAA-MM-JJ → JJ-MM-AAAA (en-tête Logifa). */
export function pdfDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}-${m}-${y}`;
}

/** Date AAAA-MM-JJ → JJ/MM/AAAA. */
export function frDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

/** Date du jour à Paris (AAAA-MM-JJ). */
export function parisToday(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

export function addDays(iso: string, days: number): string {
  const date = new Date(`${iso}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function isValidIsoDate(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && new Date(`${value}T12:00:00Z`).toISOString().slice(0, 10) === value;
}

/** Montant à encaisser sur la facture (TTC moins les acomptes déduits). */
export const amountDue = (doc: Pick<BillingDocument, "totalTtcCents" | "deductedCents">) => Math.max(0, doc.totalTtcCents - doc.deductedCents);

export const isInvoice = (kind: DocumentKind) => kind === "facture" || kind === "acompte";

export type DisplayStatus = { key: string; label: string; tone: "slate" | "blue" | "amber" | "green" | "red" | "violet" };

/** Statut affiché (inclut paiement et expiration). */
export function displayStatus(doc: Pick<BillingDocument, "kind" | "status" | "paidCents" | "deductedCents" | "totalTtcCents" | "validUntil" | "dueDate">, today = parisToday()): DisplayStatus {
  if (doc.status === "draft") return { key: "draft", label: "Brouillon", tone: "slate" };
  if (doc.status === "cancelled") return { key: "cancelled", label: "Annulée par avoir", tone: "red" };
  if (doc.kind === "devis") {
    if (doc.status === "signed") return { key: "signed", label: "Signé", tone: "green" };
    if (doc.status === "refused") return { key: "refused", label: "Refusé", tone: "red" };
    if (doc.validUntil && doc.validUntil < today) return { key: "expired", label: "Expiré", tone: "amber" };
    return doc.status === "sent" ? { key: "sent", label: "Envoyé", tone: "blue" } : { key: "issued", label: "Finalisé", tone: "violet" };
  }
  if (doc.kind === "avoir") return { key: "issued", label: doc.status === "sent" ? "Envoyé" : "Émis", tone: "violet" };
  if (doc.paidCents >= amountDue(doc)) return { key: "paid", label: "Payée", tone: "green" };
  if (doc.dueDate && doc.dueDate < today) return { key: "late", label: "En retard", tone: "red" };
  if (doc.paidCents > 0) return { key: "partial", label: "Partiellement payée", tone: "amber" };
  return doc.status === "sent" ? { key: "sent", label: "Envoyée", tone: "blue" } : { key: "issued", label: "Émise", tone: "violet" };
}

/** Lignes d'un acompte : pourcentage de chaque taux de TVA du devis (une ligne par taux). */
export function depositLines(quote: Pick<BillingDocument, "number" | "docDate" | "lines">, percent: number, franchise: boolean): DocumentLine[] {
  const rates = new Map<string, number>();
  for (const line of quote.lines) {
    if (line.type !== "item" || lineError(line)) continue;
    const rate = franchise ? "0" : String(parseNumber(line.tva));
    rates.set(rate, (rates.get(rate) ?? 0) + lineCents(line, franchise).ht);
  }
  return [...rates.entries()].map(([rate, ht]) => ({
    id: newLineId(),
    type: "item" as const,
    name: `Acompte de ${String(percent).replace(".", ",")} % sur le devis ${quote.number ?? ""} du ${frDate(quote.docDate)}${rates.size > 1 ? ` (prestations à ${rate.replace(".", ",")} %)` : ""}`,
    quantity: "1",
    unit: "forfait",
    price: (Math.round((ht * percent) / 100) / 100).toFixed(2),
    tva: rate,
  }));
}

/** Parse et nettoie des lignes reçues du navigateur. */
export function parseLines(value: unknown): DocumentLine[] | null {
  if (!Array.isArray(value) || value.length > 300) return null;
  const lines: DocumentLine[] = [];
  const text = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
  for (const raw of value) {
    if (!raw || typeof raw !== "object") return null;
    const r = raw as Record<string, unknown>;
    const id = text(r.id, 40) || newLineId();
    if (r.type === "title") lines.push({ id, type: "title", name: text(r.name, 300).trim() });
    else if (r.type === "item") {
      lines.push({ id, type: "item", name: text(r.name, 4000).trim(), quantity: text(r.quantity, 20).trim(), unit: text(r.unit, 30).trim(), price: text(r.price, 20).trim(), tva: text(r.tva, 6).trim() });
    } else return null;
  }
  return lines;
}

export function parseClient(value: unknown): ClientInfo {
  const r = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const t = (k: string, max = 300) => (typeof r[k] === "string" ? (r[k] as string).trim().slice(0, max) : "");
  return {
    name: t("name", 200), street: t("street"), cityZip: t("cityZip"), phone: t("phone", 40), email: t("email", 200).toLowerCase(),
    workAddress: t("workAddress", 500), contact: t("contact", 200), siren: t("siren", 20), vatNumber: t("vatNumber", 30), professional: r.professional === true,
  };
}

/** Conditions imprimées dans l'encadré « Conditions de paiement ». */
export function paymentConditions(doc: Pick<BillingDocument, "kind" | "validUntil" | "dueDate" | "paymentTerms" | "client">, settings: Pick<BillingSettings, "paymentTerms" | "latePenalty" | "recoveryFee" | "discountTerms" | "bank">): string[] {
  const terms = (doc.paymentTerms || settings.paymentTerms).split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const lines: string[] = [];
  if (doc.kind === "devis") {
    if (doc.validUntil) lines.push(`Devis valable jusqu’au ${frDate(doc.validUntil)}`);
    lines.push(...terms);
    return lines;
  }
  if (doc.kind === "avoir") return terms.length ? terms : ["Avoir à déduire ou à rembourser"];
  lines.push(doc.dueDate ? `Échéance : ${frDate(doc.dueDate)}` : "Paiement à réception");
  lines.push(...terms);
  if (settings.bank.iban.trim()) lines.push(`Virement : IBAN ${settings.bank.iban.trim()}${settings.bank.bic.trim() ? ` — BIC ${settings.bank.bic.trim()}` : ""}`);
  lines.push(`Escompte pour paiement anticipé : ${settings.discountTerms.trim() || "néant"}`);
  if (settings.latePenalty.trim()) lines.push(`Pénalités de retard : ${settings.latePenalty.trim()}`);
  if (doc.client.professional) lines.push(`Indemnité forfaitaire pour frais de recouvrement : ${settings.recoveryFee.trim() || "40 €"}`);
  return lines;
}
