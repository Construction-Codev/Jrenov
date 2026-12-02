"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { createServiceClient } from "@/lib/supabase/server";
import {
  addDays, isValidIsoDate, parseClient, parseLines, parseNumber, parisToday, type DocumentKind, type TaxRegime,
} from "@/lib/billing/model";
import {
  BillingError, addPayment, createDraft, deleteCustomer, deleteDraft, draftCreditNote, draftFromQuote, duplicateDocument, getDocument,
  getSettings, issueDocument, logEvent, removePayment, saveCustomer, saveEmailTemplates, saveSettings, setStatus, updateDraft,
} from "@/lib/billing/store";
import { sendDocument } from "@/lib/billing/send";
import { isTemplateId } from "@/lib/billing/emails";

export type ActionState = { error: string } | { message: string } | null;

async function db() {
  await requireAdmin();
  const client = createServiceClient();
  if (!client) throw new BillingError("Base de données non configurée (SUPABASE_SECRET_KEY).");
  return client;
}

const href = (kind: DocumentKind, id: string) => (kind === "devis" ? `/admin/devis/${id}` : `/admin/factures/${id}`);

function failure(error: unknown): ActionState {
  if (error instanceof BillingError) return { error: error.message };
  console.error("[facturation]", error instanceof Error ? error.message : "erreur");
  return { error: "L'opération n'a pas abouti. Réessayez." };
}

const text = (formData: FormData, key: string, max = 2000) => String(formData.get(key) ?? "").trim().slice(0, max);
const id = (formData: FormData) => {
  const value = text(formData, "id", 40);
  return /^[0-9a-f-]{36}$/i.test(value) ? value : "";
};

/** Nouveau brouillon (devis ou facture), prérempli avec un client si fourni. */
export async function createDocumentAction(formData: FormData): Promise<void> {
  const kind = text(formData, "kind") === "facture" ? "facture" : "devis";
  const client = await db();
  let newId: string;
  try {
    const settings = await getSettings(client);
    const today = parisToday();
    const customerId = text(formData, "customer", 40);
    let customer = null;
    if (/^[0-9a-f-]{36}$/i.test(customerId)) {
      const { data } = await client.from("billing_customers").select("*").eq("id", customerId).maybeSingle();
      customer = data;
    }
    newId = await createDraft(client, kind, {
      customerId: customer ? String(customer.id) : null,
      client: parseClient(customer ? {
        name: customer.name, street: customer.street, cityZip: customer.city_zip, phone: customer.phone, email: customer.email,
        workAddress: customer.work_address, contact: customer.contact, siren: customer.siren, vatNumber: customer.vat_number, professional: customer.professional,
      } : {}),
      lines: [{ id: "l1", type: "item", name: "", quantity: "1", unit: "forfait", price: "", tva: settings.taxRegime === "franchise" ? "0" : "10" }],
      docDate: today,
      validUntil: kind === "devis" ? addDays(today, settings.quoteValidityDays) : null,
      dueDate: kind === "facture" ? addDays(today, settings.invoiceDueDays) : null,
      serviceDate: null, observations: "", paymentTerms: "",
    });
  } catch {
    redirect(`/admin/${kind === "devis" ? "devis" : "factures"}?fait=erreur`);
  }
  redirect(href(kind, newId));
}

/** Enregistre le brouillon ; intent = save | preview | issue. */
export async function saveDraftAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const docId = id(formData);
  const intent = text(formData, "intent");
  let target: string | null = null;
  try {
    const client = await db();
    const doc = await getDocument(client, docId);
    if (!doc || doc.status !== "draft") return { error: "Ce document n'est plus un brouillon." };
    let payload: Record<string, unknown>;
    try {
      payload = JSON.parse(String(formData.get("payload") ?? "{}"));
    } catch {
      return { error: "Données invalides." };
    }
    const lines = parseLines(payload.lines);
    if (!lines) return { error: "Lignes invalides." };
    const dates = ["docDate", "validUntil", "dueDate", "serviceDate"].map((k) => (isValidIsoDate(payload[k]) ? (payload[k] as string) : null));
    if (!dates[0]) return { error: "Date du document invalide." };
    let customerId = typeof payload.customerId === "string" && /^[0-9a-f-]{36}$/i.test(payload.customerId) ? payload.customerId : null;
    const clientInfo = parseClient(payload.client);
    if (!customerId && payload.saveCustomer === true && clientInfo.name) customerId = await saveCustomer(client, null, clientInfo);
    await updateDraft(client, docId, {
      customerId, client: clientInfo, lines, docDate: dates[0], validUntil: dates[1], dueDate: dates[2], serviceDate: dates[3],
      observations: typeof payload.observations === "string" ? payload.observations : "",
      paymentTerms: typeof payload.paymentTerms === "string" ? payload.paymentTerms : "",
    });
    if (intent === "issue") {
      const issued = await issueDocument(client, docId);
      target = `${href(issued.kind, docId)}?fait=emis`;
    } else if (intent === "preview") {
      target = `${href(doc.kind, docId)}?apercu=1`;
    }
  } catch (error) {
    return failure(error);
  }
  revalidatePath("/admin");
  if (target) redirect(target);
  return { message: "Brouillon enregistré." };
}

export async function deleteDraftAction(formData: FormData): Promise<void> {
  const docId = id(formData);
  const client = await db();
  const doc = await getDocument(client, docId);
  if (doc?.status === "draft") await deleteDraft(client, docId);
  redirect(doc?.kind === "devis" ? "/admin/devis?fait=supprime" : "/admin/factures?fait=supprime");
}

export async function sendDocumentAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const docId = id(formData);
  try {
    const client = await db();
    const result = await sendDocument(client, docId, {
      to: text(formData, "to", 254), cc: text(formData, "cc", 600), subject: text(formData, "subject", 300), body: text(formData, "body", 8000),
      templateId: isTemplateId(text(formData, "template")) ? text(formData, "template") : "libre", withSignature: formData.get("signature") === "on",
    });
    revalidatePath(`/admin/devis/${docId}`);
    revalidatePath(`/admin/factures/${docId}`);
    return { message: result.savedToSent ? "E-mail envoyé (copie dans « Envoyés »)." : "E-mail envoyé." };
  } catch (error) {
    return failure(error);
  }
}

/** Suivi manuel d'un devis : signé (papier), refusé, ou remis en attente. */
export async function markQuoteAction(formData: FormData): Promise<void> {
  const docId = id(formData);
  const status = text(formData, "status");
  const client = await db();
  const doc = await getDocument(client, docId);
  if (!doc || doc.kind !== "devis" || doc.status === "draft") redirect("/admin/devis");
  if (status === "signed" && doc.status !== "signed") {
    await setStatus(client, docId, "signed", { signed_at: new Date().toISOString() });
    await logEvent(client, docId, "signed_manual", {});
  } else if (status === "refused") {
    await setStatus(client, docId, "refused");
    await logEvent(client, docId, "refused", {});
  } else if (status === "reopen" && (doc.status === "refused" || (doc.status === "signed" && !doc.signedPdfPath))) {
    await setStatus(client, docId, doc.sentAt ? "sent" : "issued", { signed_at: null });
    await logEvent(client, docId, "reopened", {});
  }
  revalidatePath("/admin");
  redirect(`/admin/devis/${docId}`);
}

export async function invoiceFromQuoteAction(formData: FormData): Promise<void> {
  const docId = id(formData);
  const kind = text(formData, "kind") === "acompte" ? "acompte" : "facture";
  const percent = parseNumber(text(formData, "percent", 10) || "30");
  const client = await db();
  if (kind === "acompte" && (!Number.isFinite(percent) || percent <= 0 || percent >= 100)) redirect(`/admin/devis/${docId}?fait=pourcentage`);
  const newId = await draftFromQuote(client, docId, kind, percent);
  redirect(`/admin/factures/${newId}`);
}

export async function creditNoteAction(formData: FormData): Promise<void> {
  const client = await db();
  const newId = await draftCreditNote(client, id(formData));
  redirect(`/admin/factures/${newId}`);
}

export async function duplicateAction(formData: FormData): Promise<void> {
  const client = await db();
  const newId = await duplicateDocument(client, id(formData));
  const doc = await getDocument(client, newId);
  redirect(href(doc?.kind ?? "devis", newId));
}

export async function addPaymentAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const docId = id(formData);
  try {
    const amount = parseNumber(text(formData, "amount", 20));
    const paidOn = text(formData, "paidOn", 10);
    const method = text(formData, "method", 80);
    if (!Number.isFinite(amount) || amount <= 0) return { error: "Montant invalide." };
    if (!isValidIsoDate(paidOn) || paidOn > parisToday()) return { error: "Date de paiement invalide." };
    if (!method) return { error: "Indiquez le moyen de paiement." };
    const client = await db();
    await addPayment(client, docId, { amountCents: Math.round(amount * 100), paidOn, method, note: text(formData, "note", 300) });
    revalidatePath(`/admin/factures/${docId}`);
    revalidatePath("/admin");
    return { message: "Paiement enregistré." };
  } catch (error) {
    return failure(error);
  }
}

export async function removePaymentAction(formData: FormData): Promise<void> {
  const docId = id(formData);
  const client = await db();
  const paymentId = text(formData, "payment", 40);
  if (/^[0-9a-f-]{36}$/i.test(paymentId)) await removePayment(client, docId, paymentId);
  revalidatePath(`/admin/factures/${docId}`);
  redirect(`/admin/factures/${docId}`);
}

export async function saveCustomerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const customerId = id(formData) || null;
  let saved: string;
  try {
    const client = await db();
    const info = parseClient({
      name: text(formData, "name"), street: text(formData, "street"), cityZip: text(formData, "cityZip"), phone: text(formData, "phone"),
      email: text(formData, "email"), workAddress: text(formData, "workAddress"), contact: text(formData, "contact"), siren: text(formData, "siren"),
      vatNumber: text(formData, "vatNumber"), professional: formData.get("professional") === "on",
    });
    if (info.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.email)) return { error: "Adresse e-mail invalide." };
    saved = await saveCustomer(client, customerId, { ...info, notes: text(formData, "notes", 4000) });
  } catch (error) {
    return failure(error);
  }
  revalidatePath("/admin/clients");
  if (!customerId) redirect(`/admin/clients/${saved}?fait=cree`);
  return { message: "Client enregistré." };
}

export async function deleteCustomerAction(formData: FormData): Promise<void> {
  const client = await db();
  await deleteCustomer(client, id(formData));
  redirect("/admin/clients?fait=supprime");
}

export async function saveSettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const client = await db();
    const current = await getSettings(client);
    const regime = text(formData, "taxRegime");
    const days = (key: string, fallback: number, max: number) => {
      const n = Number(text(formData, key, 4));
      return Number.isInteger(n) && n >= 0 && n <= max ? n : fallback;
    };
    const color = text(formData, "color", 7);
    const saved = await saveSettings(client, {
      issuer: {
        name: text(formData, "name", 120) || current.issuer.name, manager: text(formData, "manager", 120), legalName: text(formData, "legalName", 200),
        address: text(formData, "address", 200), cityZip: text(formData, "cityZip", 120), phone: text(formData, "phone", 40), email: text(formData, "email", 200),
        siret: text(formData, "siret", 30), siren: text(formData, "siren", 20), vatNumber: text(formData, "vatNumber", 30), insurance: text(formData, "insurance", 200),
        color: /^#[0-9a-f]{6}$/i.test(color) ? color : current.issuer.color,
      },
      taxRegime: (regime === "vat" || regime === "franchise" ? regime : null) as TaxRegime | null,
      quoteValidityDays: Math.max(1, days("quoteValidityDays", 30, 365)),
      invoiceDueDays: days("invoiceDueDays", 30, 120),
      paymentTerms: text(formData, "paymentTerms"), latePenalty: text(formData, "latePenalty", 300), recoveryFee: text(formData, "recoveryFee", 100),
      discountTerms: text(formData, "discountTerms", 300),
      bank: { holder: text(formData, "bankHolder", 120), iban: text(formData, "iban", 50).toUpperCase(), bic: text(formData, "bic", 20).toUpperCase() },
      insuranceText: text(formData, "insuranceText", 1500),
    });
    revalidatePath("/admin", "layout");
    return { message: saved.validated ? "Paramètres enregistrés : devis et factures peuvent être émis." : "Paramètres enregistrés. Il reste des informations à compléter avant d'émettre." };
  } catch (error) {
    return failure(error);
  }
}

export async function setCounterAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const client = await db();
    const series = text(formData, "series");
    const year = Number(text(formData, "year", 4));
    const last = Number(text(formData, "last", 6));
    if (!["D", "F", "AV"].includes(series) || !Number.isInteger(year) || year < 2020 || year > 2100 || !Number.isInteger(last) || last < 0) return { error: "Valeurs invalides." };
    const { error } = await client.rpc("billing_set_counter", { p_series: series, p_year: year, p_last: last });
    if (error) return { error: error.message || "Mise à jour impossible." };
    revalidatePath("/admin/parametres");
    return { message: `Prochain numéro : ${series}-${year}-${String(last + 1).padStart(4, "0")}.` };
  } catch (error) {
    return failure(error);
  }
}

export async function saveEmailTemplateAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const template = text(formData, "template");
  if (!isTemplateId(template)) return { error: "Modèle inconnu." };
  try {
    const client = await db();
    const settings = await getSettings(client);
    const next = { ...settings.emailTemplates };
    if (formData.get("reset") === "1") delete next[template];
    else {
      const subject = text(formData, "subject", 200).replace(/[\r\n]+/g, " ");
      const body = text(formData, "body", 6000);
      if (!subject || !body) return { error: "Objet et texte obligatoires." };
      next[template] = { subject, body };
    }
    await saveEmailTemplates(client, next);
    revalidatePath("/admin/emails");
    return { message: formData.get("reset") === "1" ? "Modèle d'origine rétabli." : "Modèle enregistré." };
  } catch (error) {
    return failure(error);
  }
}
