import Link from "next/link";
import { notFound } from "next/navigation";
import { Copy, Download, FileCheck2, FileSignature, ReceiptText, Undo2 } from "lucide-react";
import { createServiceClient } from "@/lib/supabase/server";
import {
  KIND_LABELS, amountDue, displayStatus, euros, frDate, isInvoice, parisToday, type BillingDocument,
} from "@/lib/billing/model";
import { BillingError, getDocument, getHistory, getSettings, listCustomers, settingsErrors } from "@/lib/billing/store";
import { fillTemplate, mergeTemplates, suggestedTemplate, templateValues } from "@/lib/billing/emails";
import {
  creditNoteAction, deleteDraftAction, duplicateAction, invoiceFromQuoteAction, markQuoteAction, removePaymentAction,
} from "@/app/admin/billing-actions";
import DocumentEditor from "@/components/admin/billing/DocumentEditor";
import { ConfirmButton, PaymentForm, SendForm } from "@/components/admin/billing/DocumentForms";
import { Alert, Card, PageHeader, StatusBadge, btn, input } from "@/components/admin/ui";
import LiveRefresh from "@/components/admin/LiveRefresh";

const DONE: Record<string, { tone: "success" | "warning"; text: string }> = {
  emis: { tone: "success", text: "Document numéroté et archivé. Vous pouvez maintenant l'envoyer au client." },
  pourcentage: { tone: "warning", text: "Pourcentage d'acompte invalide (entre 1 et 99)." },
};

const EVENT_LABELS: Record<string, string> = {
  created: "Brouillon créé", issued: "Numéroté et archivé", email_sent: "Envoyé par e-mail", payment: "Paiement enregistré",
  payment_removed: "Paiement supprimé", signed: "Signé en ligne", signed_manual: "Marqué signé", refused: "Marqué refusé",
  reopened: "Remis en attente", signature_code_sent: "Code de signature envoyé au client",
};

function eventDetail(type: string, detail: Record<string, unknown>): string {
  if (type === "issued") return String(detail.number ?? "");
  if (type === "email_sent") return `à ${String(detail.to ?? "")}${detail.signature ? " · avec lien de signature" : ""}`;
  if (type === "payment") return `${euros(Number(detail.amount_cents ?? 0))} · ${String(detail.method ?? "")}`;
  if (type === "signed") return `par ${String(detail.signer ?? "")} à ${String(detail.place ?? "")}`;
  return "";
}

const at = (iso: string) => new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", dateStyle: "short", timeStyle: "short" }).format(new Date(iso));

const LIVE_BOXES = ["facturation"];

export default async function DocumentPage({ id, section, query }: { id: string; section: "devis" | "factures"; query: Record<string, string | string[] | undefined> }) {
  const db = createServiceClient();
  if (!db) return <Alert tone="error">Base de données non configurée.</Alert>;
  let doc: BillingDocument | null;
  try {
    doc = await getDocument(db, id);
  } catch (error) {
    return <Alert tone="error">{error instanceof BillingError ? error.message : "Lecture impossible."}</Alert>;
  }
  if (!doc || (section === "devis") !== (doc.kind === "devis")) notFound();
  const [settings, history] = await Promise.all([getSettings(db), getHistory(db, doc.id)]);
  const source = doc.sourceDocumentId ? await getDocument(db, doc.sourceDocumentId) : null;
  const status = displayStatus(doc);
  const today = parisToday();
  const label = KIND_LABELS[doc.kind];
  const done = typeof query.fait === "string" ? DONE[query.fait] : undefined;
  const pdfUrl = `/admin/documents/${doc.id}/pdf`;
  const back = { href: `/admin/${section}`, label: section === "devis" ? "Devis" : "Factures" };

  if (doc.status === "draft") {
    const customers = await listCustomers(db);
    const missing = settingsErrors(settings);
    return (
      <>
        <PageHeader back={back} title={`${label} · brouillon`} description={source ? `Établi à partir de ${KIND_LABELS[source.kind].toLowerCase()} ${source.number}` : "Modifiable jusqu'à la finalisation. Le numéro est attribué à ce moment-là."}
          actions={<form action={deleteDraftAction}><input type="hidden" name="id" value={doc.id} /><ConfirmButton className={btn.danger} message="Supprimer ce brouillon ?">Supprimer le brouillon</ConfirmButton></form>} />
        {missing.length > 0 && (
          <div className="mb-4"><Alert tone="warning">Avant d&apos;émettre : {missing.join(" ")} <Link href="/admin/parametres" className="font-semibold underline">Ouvrir les paramètres</Link></Alert></div>
        )}
        {query.apercu === "1" && (
          <Card title="Aperçu du PDF (brouillon)" className="mb-5">
            <iframe title="Aperçu du document" src={pdfUrl} className="h-[75vh] w-full rounded-lg border border-slate-200" />
          </Card>
        )}
        <DocumentEditor doc={doc} taxRegime={settings.taxRegime} defaultTerms={settings.paymentTerms}
          customers={customers.map((c) => ({ id: c.id, name: c.name, street: c.street, cityZip: c.cityZip, phone: c.phone, email: c.email, workAddress: c.workAddress, contact: c.contact, siren: c.siren, vatNumber: c.vatNumber, professional: c.professional }))} />
      </>
    );
  }

  const templates = mergeTemplates(settings.emailTemplates).filter((t) => t.kinds.includes(doc.kind));
  const lastSent = history.events.find((e) => e.type === "email_sent")?.at ?? null;
  const values = templateValues(doc, { lastSentAt: lastSent, sourceNumber: source?.number ?? null, today });
  const filled = templates.map((t) => ({ id: t.id, label: t.label, subject: fillTemplate(t.subject, values), body: `${fillTemplate(t.body, values)}` }));
  const due = isInvoice(doc.kind) ? Math.max(0, amountDue(doc) - doc.paidCents) : 0;
  const quoteOpen = doc.kind === "devis" && (doc.status === "issued" || doc.status === "sent");
  const hasFinalInvoice = history.related.some((r) => r.kind === "facture" && r.status !== "cancelled");
  const creditNote = history.related.find((r) => r.kind === "avoir");

  return (
    <>
      {doc.kind === "devis" && <LiveRefresh boxes={LIVE_BOXES} />}
      <PageHeader back={back} title={`${label} ${doc.number}`}
        description={`${doc.client.name} · ${frDate(doc.docDate)} · ${euros(doc.totalTtcCents)} TTC`}
        actions={
          <>
            <a href={`${pdfUrl}?telecharger=1`} className={btn.secondary}><Download className="h-4 w-4" /> PDF</a>
            {doc.signedPdfPath && <a href={`${pdfUrl}?version=signe&telecharger=1`} className={btn.secondary}><FileSignature className="h-4 w-4" /> Copie signée</a>}
            {doc.proofPdfPath && <a href={`${pdfUrl}?version=attestation&telecharger=1`} className={btn.secondary}><FileCheck2 className="h-4 w-4" /> Attestation</a>}
            <form action={duplicateAction}><input type="hidden" name="id" value={doc.id} /><button className={btn.secondary}><Copy className="h-4 w-4" /> Dupliquer</button></form>
          </>
        } />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <StatusBadge status={status} />
        {source && <span className="text-sm text-slate-600">Sur {KIND_LABELS[source.kind].toLowerCase()} <Link className="font-semibold text-[#1A365E] underline" href={`/admin/${source.kind === "devis" ? "devis" : "factures"}/${source.id}`}>{source.number}</Link></span>}
        {doc.sentAt && <span className="text-sm text-slate-500">Dernier envoi : {at(doc.sentAt)}</span>}
      </div>
      {done && <div className="mb-4"><Alert tone={done.tone}>{done.text}</Alert></div>}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-5">
          <Card title="Document">
            <iframe title={`${label} ${doc.number}`} src={doc.signedPdfPath ? `${pdfUrl}?version=signe` : pdfUrl} className="h-[70vh] w-full rounded-lg border border-slate-200" />
          </Card>
          <Card title={doc.kind === "devis" && doc.status !== "signed" ? "Envoyer le devis" : "Envoyer par e-mail"}>
            {doc.status === "cancelled" ? <p className="text-sm text-slate-600">Facture annulée par l&apos;avoir {creditNote?.number}.</p> : (
              <SendForm docId={doc.id} to={doc.client.email} templates={filled} suggested={suggestedTemplate(doc, today)} isQuote={doc.kind === "devis"} canSign={quoteOpen} />
            )}
          </Card>
        </div>

        <div className="space-y-5">
          {doc.kind === "devis" && (
            <Card title="Suite du devis">
              <div className="space-y-3">
                {quoteOpen && (
                  <div className="flex flex-wrap gap-2">
                    <form action={markQuoteAction}><input type="hidden" name="id" value={doc.id} /><input type="hidden" name="status" value="signed" /><ConfirmButton className={btn.secondary} message="Marquer ce devis comme signé (signature papier) ?">Signé (papier)</ConfirmButton></form>
                    <form action={markQuoteAction}><input type="hidden" name="id" value={doc.id} /><input type="hidden" name="status" value="refused" /><ConfirmButton className={btn.danger} message="Marquer ce devis comme refusé ?">Refusé</ConfirmButton></form>
                  </div>
                )}
                {(doc.status === "refused" || (doc.status === "signed" && !doc.signedPdfPath)) && (
                  <form action={markQuoteAction}><input type="hidden" name="id" value={doc.id} /><input type="hidden" name="status" value="reopen" /><button className={btn.secondary}><Undo2 className="h-4 w-4" /> Remettre en attente</button></form>
                )}
                {doc.status !== "refused" && doc.status !== "cancelled" && (
                  <>
                    <form action={invoiceFromQuoteAction} className="flex items-end gap-2">
                      <input type="hidden" name="id" value={doc.id} />
                      <input type="hidden" name="kind" value="acompte" />
                      <label className="w-24"><span className="mb-1 block text-xs font-semibold text-slate-600">Acompte %</span><input className={input} name="percent" defaultValue="30" inputMode="decimal" /></label>
                      <button className={btn.secondary}><ReceiptText className="h-4 w-4" /> Facture d&apos;acompte</button>
                    </form>
                    <form action={invoiceFromQuoteAction}>
                      <input type="hidden" name="id" value={doc.id} />
                      <input type="hidden" name="kind" value="facture" />
                      <button className={btn.primary} disabled={hasFinalInvoice}><ReceiptText className="h-4 w-4" /> {hasFinalInvoice ? "Facture finale déjà créée" : "Créer la facture finale"}</button>
                    </form>
                    <p className="text-xs text-slate-500">La facture finale reprend les lignes du devis et déduit les acomptes déjà facturés.</p>
                  </>
                )}
              </div>
            </Card>
          )}

          {isInvoice(doc.kind) && (
            <Card title="Paiements">
              <dl className="mb-4 space-y-1 text-sm">
                <div className="flex justify-between"><dt>Total TTC</dt><dd className="font-semibold">{euros(doc.totalTtcCents)}</dd></div>
                {doc.deductedCents > 0 && <div className="flex justify-between"><dt>Acomptes déduits</dt><dd>-{euros(doc.deductedCents)}</dd></div>}
                <div className="flex justify-between"><dt>Encaissé</dt><dd>{euros(doc.paidCents)}</dd></div>
                <div className="flex justify-between border-t border-slate-200 pt-1 text-base font-bold text-[#102377]"><dt>Reste à payer</dt><dd>{euros(due)}</dd></div>
                {doc.dueDate && <div className="flex justify-between text-slate-500"><dt>Échéance</dt><dd>{frDate(doc.dueDate)}</dd></div>}
              </dl>
              {history.payments.length > 0 && (
                <ul className="mb-4 divide-y divide-slate-100 text-sm">
                  {history.payments.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-2 py-2">
                      <span>{frDate(p.paidOn)} · {p.method}{p.note ? ` · ${p.note}` : ""}</span>
                      <span className="flex items-center gap-2 font-semibold">{euros(p.amountCents)}
                        <form action={removePaymentAction}><input type="hidden" name="id" value={doc.id} /><input type="hidden" name="payment" value={p.id} /><ConfirmButton className="text-xs text-red-700 underline" message="Supprimer ce paiement ?">Suppr.</ConfirmButton></form>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {doc.status !== "cancelled" && due > 0 && <PaymentForm docId={doc.id} remaining={(due / 100).toFixed(2)} today={today} />}
            </Card>
          )}

          {isInvoice(doc.kind) && doc.status !== "cancelled" && (
            <Card title="Corriger la facture">
              <p className="mb-3 text-sm text-slate-600">Une facture émise ne se modifie pas : on l&apos;annule par un avoir, puis on émet une nouvelle facture.</p>
              {creditNote ? (
                <Link href={`/admin/factures/${creditNote.id}`} className={btn.secondary}>Voir l&apos;avoir {creditNote.number ?? "(brouillon)"}</Link>
              ) : (
                <form action={creditNoteAction}><input type="hidden" name="id" value={doc.id} /><ConfirmButton className={btn.danger} message="Préparer un avoir annulant toute cette facture ?">Créer un avoir</ConfirmButton></form>
              )}
            </Card>
          )}

          {history.related.length > 0 && (
            <Card title="Documents liés">
              <ul className="space-y-2 text-sm">
                {history.related.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-2">
                    <Link href={`/admin/${r.kind === "devis" ? "devis" : "factures"}/${r.id}`} className="font-semibold text-[#1A365E] underline">{KIND_LABELS[r.kind]} {r.number ?? "(brouillon)"}</Link>
                    <StatusBadge status={displayStatus(r)} />
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card title="Historique">
            <ol className="space-y-2 text-sm">
              {history.events.map((e) => (
                <li key={e.id} className="border-l-2 border-[#E0A030] pl-3">
                  <p className="font-medium text-slate-800">{EVENT_LABELS[e.type] ?? e.type} <span className="font-normal text-slate-500">{eventDetail(e.type, e.detail)}</span></p>
                  <p className="text-xs text-slate-500">{at(e.at)}</p>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </>
  );
}
