import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  DEFAULT_ISSUER, addDays, depositLines, documentTotals, emptyClient, isInvoice, lineError, parisToday, parseClient, parseLines,
  type BankDetails, type BillingDocument, type BillingSettings, type ClientInfo, type DocumentKind, type DocumentLine, type Issuer, type TaxRegime,
} from "@/lib/billing/model";
import { buildDocumentPdf, type ElectronicAcceptance, type PdfContext } from "@/lib/billing/pdf";

/**
 * Accès aux données de facturation (clé secrète, côté serveur uniquement,
 * appelé après requireAdmin ou après vérification d'un lien de signature).
 */

export const BILLING_BUCKET = "billing-documents";

export class BillingError extends Error {}

type Row = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown) => (v === null || v === undefined ? 0 : Number(v));
const optStr = (v: unknown) => (typeof v === "string" && v ? v : null);

function issuerFrom(value: unknown): Issuer {
  const r = (value && typeof value === "object" ? value : {}) as Row;
  const out = { ...DEFAULT_ISSUER };
  for (const key of Object.keys(out) as (keyof Issuer)[]) if (typeof r[key] === "string") out[key] = (r[key] as string).slice(0, 300);
  return out;
}

export function settingsFromRow(row: Row | null): BillingSettings {
  const r = row ?? {};
  const bank = (r.bank && typeof r.bank === "object" ? r.bank : {}) as Row;
  const issuerRaw = r.issuer && typeof r.issuer === "object" && Object.keys(r.issuer as object).length ? r.issuer : null;
  const templates = (r.email_templates && typeof r.email_templates === "object" ? r.email_templates : {}) as Record<string, { subject: string; body: string }>;
  return {
    issuer: issuerRaw ? issuerFrom(issuerRaw) : { ...DEFAULT_ISSUER },
    taxRegime: r.tax_regime === "vat" || r.tax_regime === "franchise" ? (r.tax_regime as TaxRegime) : null,
    quoteValidityDays: num(r.quote_validity_days) || 30,
    invoiceDueDays: r.invoice_due_days === undefined || r.invoice_due_days === null ? 30 : num(r.invoice_due_days),
    paymentTerms: str(r.payment_terms),
    latePenalty: str(r.late_penalty),
    recoveryFee: str(r.recovery_fee),
    discountTerms: str(r.discount_terms),
    bank: { holder: str(bank.holder), iban: str(bank.iban), bic: str(bank.bic) },
    insuranceText: str(r.insurance_text),
    emailTemplates: templates,
    validated: r.validated === true,
  };
}

export function settingsErrors(s: BillingSettings): string[] {
  const errors: string[] = [];
  if (!s.taxRegime) errors.push("Choisissez le régime de TVA (TVA collectée ou franchise en base).");
  if (!s.issuer.name.trim() || !s.issuer.address.trim() || !s.issuer.cityZip.trim()) errors.push("Complétez le nom et l'adresse de l'entreprise.");
  if (!s.issuer.siret.trim()) errors.push("Renseignez le SIRET.");
  if (s.taxRegime === "vat" && !s.issuer.vatNumber.trim()) errors.push("Renseignez le numéro de TVA intracommunautaire.");
  if (!s.latePenalty.trim()) errors.push("Indiquez le taux des pénalités de retard (mention obligatoire sur les factures).");
  return errors;
}

export async function getSettings(db: SupabaseClient): Promise<BillingSettings> {
  const { data, error } = await db.from("billing_settings").select("*").eq("id", 1).maybeSingle();
  if (error) throw new BillingError(missingTable(`${error.code ?? ""} ${error.message} ${error.details ?? ""}`));
  return settingsFromRow(data as Row | null);
}

export async function saveSettings(db: SupabaseClient, s: Omit<BillingSettings, "validated" | "emailTemplates">): Promise<BillingSettings> {
  const full = { ...s, emailTemplates: {}, validated: false } as BillingSettings;
  const validated = settingsErrors(full).length === 0;
  const { error } = await db.from("billing_settings").upsert({
    id: 1, issuer: s.issuer, tax_regime: s.taxRegime, quote_validity_days: s.quoteValidityDays, invoice_due_days: s.invoiceDueDays,
    payment_terms: s.paymentTerms, late_penalty: s.latePenalty, recovery_fee: s.recoveryFee, discount_terms: s.discountTerms,
    bank: s.bank satisfies BankDetails, insurance_text: s.insuranceText, validated, updated_at: new Date().toISOString(),
  });
  if (error) throw new BillingError("Enregistrement des paramètres impossible.");
  return getSettings(db);
}

export async function saveEmailTemplates(db: SupabaseClient, templates: Record<string, { subject: string; body: string }>): Promise<void> {
  const { error } = await db.from("billing_settings").update({ email_templates: templates, updated_at: new Date().toISOString() }).eq("id", 1);
  if (error) throw new BillingError("Enregistrement des modèles impossible.");
}

/**
 * Message affiché dans l'espace admin (réservé à Jason) : on garde la cause
 * technique renvoyée par Supabase pour pouvoir corriger sans deviner.
 */
function missingTable(message: string): string {
  console.error("[facturation] Supabase :", message);
  if (/relation .* does not exist|Could not find the table/i.test(message)) {
    return "La base de facturation n'est pas encore installée (migration à appliquer dans Supabase).";
  }
  const detail = message.replace(/\s+/g, " ").trim().slice(0, 300);
  return detail ? `Lecture de la facturation impossible (Supabase : ${detail}).` : "Lecture de la facturation impossible.";
}

export function documentFromRow(r: Row): BillingDocument {
  return {
    id: str(r.id),
    kind: r.kind as DocumentKind,
    status: r.status as BillingDocument["status"],
    number: optStr(r.number),
    docDate: str(r.doc_date),
    validUntil: optStr(r.valid_until),
    dueDate: optStr(r.due_date),
    serviceDate: optStr(r.service_date),
    customerId: optStr(r.customer_id),
    client: { ...emptyClient(), ...parseClient(r.client) },
    issuer: r.issuer ? issuerFrom(r.issuer) : null,
    lines: parseLines(r.lines) ?? [],
    observations: str(r.observations),
    paymentTerms: str(r.payment_terms),
    totalHtCents: num(r.total_ht_cents),
    totalTvaCents: num(r.total_tva_cents),
    totalTtcCents: num(r.total_ttc_cents),
    depositPercent: r.deposit_percent === null || r.deposit_percent === undefined ? null : Number(r.deposit_percent),
    sourceDocumentId: optStr(r.source_document_id),
    deductedCents: num(r.deducted_cents),
    paidCents: num(r.paid_cents),
    pdfPath: optStr(r.pdf_path),
    pdfSha256: optStr(r.pdf_sha256),
    signedPdfPath: optStr(r.signed_pdf_path),
    proofPdfPath: optStr(r.proof_pdf_path),
    issuedAt: optStr(r.issued_at),
    sentAt: optStr(r.sent_at),
    signedAt: optStr(r.signed_at),
    cancelledAt: optStr(r.cancelled_at),
    createdAt: str(r.created_at),
    updatedAt: str(r.updated_at),
  };
}

export async function listDocuments(db: SupabaseClient, kinds: DocumentKind[], opts: { search?: string; customerId?: string; limit?: number } = {}): Promise<BillingDocument[]> {
  let query = db.from("billing_documents").select("*").in("kind", kinds).order("created_at", { ascending: false }).limit(opts.limit ?? 300);
  if (opts.customerId) query = query.eq("customer_id", opts.customerId);
  const search = opts.search?.trim().replace(/[%,()*]/g, " ").slice(0, 80);
  if (search) query = query.or(`number.ilike.%${search}%,client->>name.ilike.%${search}%`);
  const { data, error } = await query;
  if (error) throw new BillingError(missingTable(`${error.code ?? ""} ${error.message} ${error.details ?? ""}`));
  return (data ?? []).map((r) => documentFromRow(r as Row));
}

export async function getDocument(db: SupabaseClient, id: string): Promise<BillingDocument | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data, error } = await db.from("billing_documents").select("*").eq("id", id).maybeSingle();
  if (error) throw new BillingError(missingTable(`${error.code ?? ""} ${error.message} ${error.details ?? ""}`));
  return data ? documentFromRow(data as Row) : null;
}

export interface BillingEvent { id: number; type: string; detail: Record<string, unknown>; at: string }
export interface BillingPayment { id: string; amountCents: number; paidOn: string; method: string; note: string }

export async function getHistory(db: SupabaseClient, id: string): Promise<{ events: BillingEvent[]; payments: BillingPayment[]; related: BillingDocument[] }> {
  const [events, payments, related] = await Promise.all([
    db.from("billing_events").select("id, type, detail, at").eq("document_id", id).order("at", { ascending: false }).limit(100),
    db.from("billing_payments").select("id, amount_cents, paid_on, method, note").eq("document_id", id).order("paid_on"),
    db.from("billing_documents").select("*").eq("source_document_id", id).order("created_at"),
  ]);
  return {
    events: (events.data ?? []).map((e) => ({ id: Number(e.id), type: str(e.type), detail: (e.detail ?? {}) as Record<string, unknown>, at: str(e.at) })),
    payments: (payments.data ?? []).map((p) => ({ id: str(p.id), amountCents: num(p.amount_cents), paidOn: str(p.paid_on), method: str(p.method), note: str(p.note) })),
    related: (related.data ?? []).map((r) => documentFromRow(r as Row)),
  };
}

export async function logEvent(db: SupabaseClient, documentId: string, type: string, detail: Record<string, unknown> = {}): Promise<void> {
  await db.from("billing_events").insert({ document_id: documentId, type, detail });
}

export interface DraftInput {
  customerId: string | null;
  client: ClientInfo;
  lines: DocumentLine[];
  docDate: string;
  validUntil: string | null;
  dueDate: string | null;
  serviceDate: string | null;
  observations: string;
  paymentTerms: string;
}

function draftRow(input: DraftInput, settings: BillingSettings) {
  const totals = documentTotals(input.lines, settings.taxRegime === "franchise");
  return {
    customer_id: input.customerId, client: input.client, lines: input.lines, doc_date: input.docDate, valid_until: input.validUntil,
    due_date: input.dueDate, service_date: input.serviceDate, observations: input.observations.slice(0, 4000), payment_terms: input.paymentTerms.slice(0, 2000),
    total_ht_cents: totals.ht, total_tva_cents: totals.tva, total_ttc_cents: totals.ttc,
  };
}

export async function createDraft(db: SupabaseClient, kind: DocumentKind, input: DraftInput, extra: { sourceDocumentId?: string | null; depositPercent?: number | null } = {}): Promise<string> {
  const settings = await getSettings(db);
  const { data, error } = await db.from("billing_documents").insert({
    kind, ...draftRow(input, settings), source_document_id: extra.sourceDocumentId ?? null, deposit_percent: extra.depositPercent ?? null,
  }).select("id").single();
  if (error || !data) throw new BillingError(missingTable(error ? `${error.code ?? ""} ${error.message} ${error.details ?? ""} ${error.hint ?? ""}` : "aucune ligne renvoyée"));
  await logEvent(db, str(data.id), "created", { kind });
  return str(data.id);
}

export async function updateDraft(db: SupabaseClient, id: string, input: DraftInput): Promise<void> {
  const settings = await getSettings(db);
  const { error, count } = await db.from("billing_documents").update(draftRow(input, settings), { count: "exact" }).eq("id", id).eq("status", "draft");
  if (error || !count) throw new BillingError("Seul un brouillon peut être modifié.");
}

export async function deleteDraft(db: SupabaseClient, id: string): Promise<void> {
  const { error } = await db.from("billing_documents").delete().eq("id", id).eq("status", "draft");
  if (error) throw new BillingError("Suppression impossible.");
}

/** Erreurs bloquant l'émission d'un document. */
export function issueErrors(doc: BillingDocument, settings: BillingSettings): string[] {
  const errors = settingsErrors(settings).map((e) => `Paramètres : ${e}`);
  if (!doc.client.name.trim()) errors.push("Renseignez le nom du client.");
  if (!doc.client.street.trim() || !doc.client.cityZip.trim()) errors.push("Renseignez l'adresse du client.");
  if (!doc.lines.some((l) => l.type === "item")) errors.push("Ajoutez au moins une prestation.");
  doc.lines.forEach((line, i) => {
    const e = lineError(line);
    if (e) errors.push(`Ligne ${i + 1} : ${e}`);
  });
  if (doc.kind === "devis" && !doc.validUntil) errors.push("Indiquez la date de validité du devis.");
  if (isInvoice(doc.kind) && !doc.dueDate) errors.push("Indiquez la date d'échéance.");
  return errors;
}

async function sourceContext(db: SupabaseClient, doc: BillingDocument): Promise<Pick<PdfContext, "source" | "deductions">> {
  if (!doc.sourceDocumentId) return {};
  const source = await getDocument(db, doc.sourceDocumentId);
  if (!source?.number) return {};
  let deductions: PdfContext["deductions"] = [];
  if (doc.kind === "facture" && source.kind === "devis") {
    const { data } = await db.from("billing_documents").select("number, doc_date, total_ttc_cents, status, id")
      .eq("source_document_id", source.id).eq("kind", "acompte").neq("status", "draft").neq("status", "cancelled");
    deductions = (data ?? []).filter((d) => d.id !== doc.id).map((d) => ({ number: str(d.number), docDate: str(d.doc_date), ttcCents: num(d.total_ttc_cents) }));
  }
  return { source: { kind: source.kind, number: source.number, docDate: source.docDate, totalTtcCents: source.totalTtcCents }, deductions };
}

export async function renderPdf(db: SupabaseClient, doc: BillingDocument, extra: { acceptance?: ElectronicAcceptance } = {}): Promise<Uint8Array> {
  const settings = await getSettings(db);
  return buildDocumentPdf(doc, { settings, ...(await sourceContext(db, doc)), acceptance: extra.acceptance, preview: doc.status === "draft" });
}

export const sha256 = (value: string | Uint8Array) => createHash("sha256").update(value).digest("hex");

/** Émission : numéro, identité figée, PDF archivé (empreinte conservée). */
export async function issueDocument(db: SupabaseClient, id: string): Promise<BillingDocument> {
  const [doc, settings] = await Promise.all([getDocument(db, id), getSettings(db)]);
  if (!doc) throw new BillingError("Document introuvable.");
  if (doc.status !== "draft") throw new BillingError("Document déjà émis.");
  const totals = documentTotals(doc.lines, settings.taxRegime === "franchise");
  if (totals.ht !== doc.totalHtCents || totals.tva !== doc.totalTvaCents) {
    await db.from("billing_documents").update({ total_ht_cents: totals.ht, total_tva_cents: totals.tva, total_ttc_cents: totals.ttc }).eq("id", id).eq("status", "draft");
    doc.totalHtCents = totals.ht;
    doc.totalTvaCents = totals.tva;
    doc.totalTtcCents = totals.ttc;
  }
  const errors = issueErrors(doc, settings);
  if (errors.length) throw new BillingError(errors.join("\n"));
  if (doc.kind === "facture") {
    const { deductions } = await sourceContext(db, doc);
    const deducted = (deductions ?? []).reduce((sum, d) => sum + d.ttcCents, 0);
    if (deducted > doc.totalTtcCents) throw new BillingError("Les acomptes facturés dépassent le total de la facture.");
    await db.from("billing_documents").update({ deducted_cents: deducted }).eq("id", id).eq("status", "draft");
  }
  const docDate = isInvoice(doc.kind) || doc.kind === "avoir" ? parisToday() : doc.docDate;
  const { data, error } = await db.rpc("billing_issue", { p_id: id, p_issuer: settings.issuer, p_doc_date: docDate });
  if (error || !data) throw new BillingError(error?.message || "Émission impossible.");
  const issued = documentFromRow(data as Row);
  // Les échéances suivent la date d'émission retenue.
  const pdf = await renderPdf(db, issued);
  const path = `${issued.kind}/${issued.number}-${issued.id.slice(0, 8)}.pdf`;
  const upload = await db.storage.from(BILLING_BUCKET).upload(path, pdf, { contentType: "application/pdf", upsert: false });
  if (!upload.error) {
    await db.from("billing_documents").update({ pdf_path: path, pdf_sha256: sha256(pdf) }).eq("id", id);
    issued.pdfPath = path;
    issued.pdfSha256 = sha256(pdf);
  }
  return issued;
}

/** PDF officiel archivé (sinon rendu à la volée, ex. archive indisponible). */
export async function documentPdf(db: SupabaseClient, doc: BillingDocument, variant: "original" | "signed" | "proof" = "original"): Promise<Uint8Array> {
  const path = variant === "signed" ? doc.signedPdfPath : variant === "proof" ? doc.proofPdfPath : doc.pdfPath;
  if (path) {
    const { data } = await db.storage.from(BILLING_BUCKET).download(path);
    if (data) return new Uint8Array(await data.arrayBuffer());
  }
  if (variant !== "original") throw new BillingError("Fichier introuvable.");
  return renderPdf(db, doc);
}

export async function uploadFile(db: SupabaseClient, path: string, content: Uint8Array): Promise<boolean> {
  const { error } = await db.storage.from(BILLING_BUCKET).upload(path, content, { contentType: "application/pdf", upsert: false });
  return !error;
}

export async function setStatus(db: SupabaseClient, id: string, status: BillingDocument["status"], patch: Record<string, unknown> = {}): Promise<void> {
  const { error } = await db.from("billing_documents").update({ status, ...patch }).eq("id", id).neq("status", "draft");
  if (error) throw new BillingError("Mise à jour impossible.");
}

/** Facture (ou acompte) préparée depuis un devis finalisé. */
export async function draftFromQuote(db: SupabaseClient, quoteId: string, kind: "facture" | "acompte", percent?: number): Promise<string> {
  const [quote, settings] = await Promise.all([getDocument(db, quoteId), getSettings(db)]);
  if (!quote || quote.kind !== "devis" || quote.status === "draft") throw new BillingError("Devis finalisé introuvable.");
  const today = parisToday();
  const lines = kind === "acompte" ? depositLines(quote, percent ?? 30, settings.taxRegime === "franchise") : quote.lines.map((l) => ({ ...l }));
  return createDraft(db, kind, {
    customerId: quote.customerId, client: quote.client, lines, docDate: today, validUntil: null,
    dueDate: addDays(today, kind === "acompte" ? 0 : settings.invoiceDueDays), serviceDate: kind === "facture" ? today : null,
    observations: kind === "facture" ? quote.observations : "", paymentTerms: "",
  }, { sourceDocumentId: quote.id, depositPercent: kind === "acompte" ? (percent ?? 30) : null });
}

/** Avoir total d'une facture émise (annule la facture à son émission). */
export async function draftCreditNote(db: SupabaseClient, invoiceId: string): Promise<string> {
  const invoice = await getDocument(db, invoiceId);
  if (!invoice || !isInvoice(invoice.kind) || invoice.status === "draft" || invoice.status === "cancelled") throw new BillingError("Facture émise introuvable.");
  const { data } = await db.from("billing_documents").select("id").eq("source_document_id", invoice.id).eq("kind", "avoir").limit(1);
  if (data?.length) return str(data[0].id);
  return createDraft(db, "avoir", {
    customerId: invoice.customerId, client: invoice.client, lines: invoice.lines.map((l) => ({ ...l })), docDate: parisToday(), validUntil: null,
    dueDate: null, serviceDate: null, observations: "", paymentTerms: "",
  }, { sourceDocumentId: invoice.id });
}

/** Copie d'un document en nouveau brouillon (même type). */
export async function duplicateDocument(db: SupabaseClient, id: string): Promise<string> {
  const [doc, settings] = await Promise.all([getDocument(db, id), getSettings(db)]);
  if (!doc) throw new BillingError("Document introuvable.");
  const today = parisToday();
  const kind = doc.kind === "avoir" || doc.kind === "acompte" ? "facture" : doc.kind;
  return createDraft(db, kind, {
    customerId: doc.customerId, client: doc.client, lines: doc.lines.map((l) => ({ ...l })), docDate: today,
    validUntil: kind === "devis" ? addDays(today, settings.quoteValidityDays) : null,
    dueDate: kind === "devis" ? null : addDays(today, settings.invoiceDueDays), serviceDate: null, observations: doc.observations, paymentTerms: doc.paymentTerms,
  });
}

export async function addPayment(db: SupabaseClient, id: string, p: { amountCents: number; paidOn: string; method: string; note: string }): Promise<void> {
  const { error } = await db.from("billing_payments").insert({ document_id: id, amount_cents: p.amountCents, paid_on: p.paidOn, method: p.method, note: p.note });
  if (error) throw new BillingError(error.message.includes("Encaissement") ? "Encaissement possible uniquement sur une facture émise." : "Enregistrement du paiement impossible.");
  await logEvent(db, id, "payment", { amount_cents: p.amountCents, method: p.method, paid_on: p.paidOn });
}

export async function removePayment(db: SupabaseClient, documentId: string, paymentId: string): Promise<void> {
  const { error } = await db.from("billing_payments").delete().eq("id", paymentId).eq("document_id", documentId);
  if (error) throw new BillingError("Suppression du paiement impossible.");
  await logEvent(db, documentId, "payment_removed", {});
}

/* Clients */

export interface Customer extends ClientInfo { id: string; notes: string; createdAt: string }

function customerFromRow(r: Row): Customer {
  return {
    id: str(r.id), name: str(r.name), street: str(r.street), cityZip: str(r.city_zip), phone: str(r.phone), email: str(r.email),
    workAddress: str(r.work_address), contact: str(r.contact), siren: str(r.siren), vatNumber: str(r.vat_number), professional: r.professional === true,
    notes: str(r.notes), createdAt: str(r.created_at),
  };
}

const customerRow = (c: ClientInfo & { notes?: string }) => ({
  name: c.name, street: c.street, city_zip: c.cityZip, phone: c.phone, email: c.email, work_address: c.workAddress, contact: c.contact,
  siren: c.siren, vat_number: c.vatNumber, professional: c.professional, notes: (c.notes ?? "").slice(0, 4000), updated_at: new Date().toISOString(),
});

export async function listCustomers(db: SupabaseClient, search = ""): Promise<Customer[]> {
  let query = db.from("billing_customers").select("*").order("name").limit(500);
  const s = search.trim().replace(/[%,()*]/g, " ").slice(0, 80);
  if (s) query = query.or(`name.ilike.%${s}%,email.ilike.%${s}%,city_zip.ilike.%${s}%,phone.ilike.%${s}%`);
  const { data, error } = await query;
  if (error) throw new BillingError(missingTable(`${error.code ?? ""} ${error.message} ${error.details ?? ""}`));
  return (data ?? []).map((r) => customerFromRow(r as Row));
}

export async function getCustomer(db: SupabaseClient, id: string): Promise<Customer | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await db.from("billing_customers").select("*").eq("id", id).maybeSingle();
  return data ? customerFromRow(data as Row) : null;
}

export async function saveCustomer(db: SupabaseClient, id: string | null, c: ClientInfo & { notes?: string }): Promise<string> {
  if (!c.name.trim()) throw new BillingError("Renseignez le nom du client.");
  if (id) {
    const { error } = await db.from("billing_customers").update(customerRow(c)).eq("id", id);
    if (error) throw new BillingError("Enregistrement du client impossible.");
    return id;
  }
  const { data, error } = await db.from("billing_customers").insert(customerRow(c)).select("id").single();
  if (error || !data) throw new BillingError(missingTable(error ? `${error.code ?? ""} ${error.message} ${error.details ?? ""} ${error.hint ?? ""}` : "aucune ligne renvoyée"));
  return str(data.id);
}

export async function deleteCustomer(db: SupabaseClient, id: string): Promise<void> {
  const { error } = await db.from("billing_customers").delete().eq("id", id);
  if (error) throw new BillingError("Suppression impossible.");
}

/* Tableau de bord */

export interface BillingStats {
  quotesOpenCount: number; quotesOpenCents: number; quotesSignedCount: number; quotesSignedCents: number; quotesDraftCount: number;
  invoicedYearCents: number; paidYearCents: number; unpaidCents: number; unpaidCount: number; lateCount: number; lateCents: number;
  monthly: { month: string; invoicedCents: number; paidCents: number }[];
  recent: BillingDocument[];
}

export async function billingStats(db: SupabaseClient): Promise<BillingStats | null> {
  const year = parisToday().slice(0, 4);
  const since = `${Number(year) - 1}-${parisToday().slice(5, 7)}-01`;
  const [docs, payments, recent] = await Promise.all([
    db.from("billing_documents").select("kind, status, doc_date, valid_until, due_date, total_ttc_cents, deducted_cents, paid_cents").gte("doc_date", since).limit(5000),
    db.from("billing_payments").select("amount_cents, paid_on").gte("paid_on", since).limit(5000),
    db.from("billing_documents").select("*").order("updated_at", { ascending: false }).limit(6),
  ]);
  if (docs.error) return null;
  const today = parisToday();
  const s: BillingStats = { quotesOpenCount: 0, quotesOpenCents: 0, quotesSignedCount: 0, quotesSignedCents: 0, quotesDraftCount: 0, invoicedYearCents: 0, paidYearCents: 0, unpaidCents: 0, unpaidCount: 0, lateCount: 0, lateCents: 0, monthly: [], recent: (recent.data ?? []).map((r) => documentFromRow(r as Row)) };
  const months = new Map<string, { invoicedCents: number; paidCents: number }>();
  const d = new Date(`${today.slice(0, 7)}-15T12:00:00Z`);
  for (let i = 11; i >= 0; i--) {
    const m = new Date(d);
    m.setUTCMonth(d.getUTCMonth() - i);
    months.set(m.toISOString().slice(0, 7), { invoicedCents: 0, paidCents: 0 });
  }
  for (const r of docs.data ?? []) {
    const ttc = num(r.total_ttc_cents);
    if (r.kind === "devis") {
      if (r.status === "draft") s.quotesDraftCount++;
      else if (r.status === "signed") { s.quotesSignedCount++; s.quotesSignedCents += ttc; }
      else if ((r.status === "issued" || r.status === "sent") && (!r.valid_until || r.valid_until >= today)) { s.quotesOpenCount++; s.quotesOpenCents += ttc; }
      continue;
    }
    if (r.status === "draft") continue;
    const month = months.get(str(r.doc_date).slice(0, 7));
    const signed = r.kind === "avoir" ? -ttc : ttc;
    if (month) month.invoicedCents += signed;
    if (str(r.doc_date).startsWith(year)) s.invoicedYearCents += signed;
    if (r.kind === "avoir" || r.status === "cancelled") continue;
    const due = ttc - num(r.deducted_cents) - num(r.paid_cents);
    if (due > 0) {
      s.unpaidCount++;
      s.unpaidCents += due;
      if (r.due_date && r.due_date < today) { s.lateCount++; s.lateCents += due; }
    }
  }
  for (const p of payments.data ?? []) {
    const month = months.get(str(p.paid_on).slice(0, 7));
    if (month) month.paidCents += num(p.amount_cents);
    if (str(p.paid_on).startsWith(year)) s.paidYearCents += num(p.amount_cents);
  }
  s.monthly = [...months.entries()].map(([month, v]) => ({ month, ...v }));
  return s;
}
