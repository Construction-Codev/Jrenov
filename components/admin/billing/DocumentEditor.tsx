"use client";

import { useActionState, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Copy, Heading, Plus, Trash2 } from "lucide-react";
import { saveDraftAction, type ActionState } from "@/app/admin/billing-actions";
import {
  UNITS, VAT_RATES, documentTotals, euros, lineCents, lineError, newLineId,
  type BillingDocument, type ClientInfo, type DocumentLine, type TaxRegime,
} from "@/lib/billing/model";
import { Alert, Card, Field, btn, input } from "@/components/admin/ui";
import { submitWithoutReset } from "@/components/admin/submitWithoutReset";

export interface CustomerOption extends ClientInfo { id: string }

const CLIENT_FIELDS: { key: keyof ClientInfo; label: string; type?: string; wide?: boolean }[] = [
  { key: "name", label: "Nom / raison sociale *", wide: true },
  { key: "street", label: "Adresse *" },
  { key: "cityZip", label: "Code postal et ville *" },
  { key: "phone", label: "Téléphone", type: "tel" },
  { key: "email", label: "E-mail", type: "email" },
  { key: "workAddress", label: "Lieu de l'intervention", wide: true },
  { key: "contact", label: "Contact (syndic, gestionnaire…)" },
  { key: "siren", label: "SIREN (client pro)" },
];

/** Éditeur de brouillon (devis, facture, acompte, avoir) : client, lignes, totaux en direct. */
export default function DocumentEditor({ doc, customers, taxRegime, defaultTerms }: {
  doc: BillingDocument; customers: CustomerOption[]; taxRegime: TaxRegime | null; defaultTerms: string;
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveDraftAction, null);
  const franchise = taxRegime === "franchise";
  const [customerId, setCustomerId] = useState<string>(doc.customerId ?? "");
  const [client, setClient] = useState<ClientInfo>(doc.client);
  const [saveCustomer, setSaveCustomer] = useState(!doc.customerId);
  const [lines, setLines] = useState<DocumentLine[]>(doc.lines.length ? doc.lines : [{ id: newLineId(), type: "item", name: "", quantity: "1", unit: "forfait", price: "", tva: franchise ? "0" : "10" }]);
  const [dates, setDates] = useState({ docDate: doc.docDate, validUntil: doc.validUntil ?? "", dueDate: doc.dueDate ?? "", serviceDate: doc.serviceDate ?? "" });
  const [observations, setObservations] = useState(doc.observations);
  const [paymentTerms, setPaymentTerms] = useState(doc.paymentTerms);
  const totals = useMemo(() => documentTotals(lines, franchise), [lines, franchise]);
  const locked = doc.kind === "avoir";

  const payload = JSON.stringify({
    customerId: customerId || null, saveCustomer: !customerId && saveCustomer, client, lines,
    docDate: dates.docDate, validUntil: dates.validUntil || null, dueDate: dates.dueDate || null, serviceDate: dates.serviceDate || null,
    observations, paymentTerms,
  });

  const update = (index: number, patch: Partial<DocumentLine>) => setLines((all) => all.map((l, i) => (i === index ? ({ ...l, ...patch } as DocumentLine) : l)));
  const move = (index: number, delta: number) => setLines((all) => {
    const next = [...all];
    const target = index + delta;
    if (target < 0 || target >= next.length) return all;
    [next[index], next[target]] = [next[target], next[index]];
    return next;
  });
  const lastTva = [...lines].reverse().find((l) => l.type === "item")?.tva ?? (franchise ? "0" : "10");
  const addItem = () => setLines((all) => [...all, { id: newLineId(), type: "item", name: "", quantity: "1", unit: "forfait", price: "", tva: lastTva }]);
  const addTitle = () => setLines((all) => [...all, { id: newLineId(), type: "title", name: "" }]);

  const pickCustomer = (value: string) => {
    setCustomerId(value);
    const found = customers.find((c) => c.id === value);
    if (found) {
      const { id: _id, ...info } = found;
      void _id;
      setClient(info);
    }
  };

  return (
    <form onSubmit={submitWithoutReset(action)} className="space-y-5">
      <input type="hidden" name="id" value={doc.id} />
      <input type="hidden" name="payload" value={payload} />

      <Card title="Client">
        <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <Field label="Client enregistré">
            <select className={input} value={customerId} onChange={(e) => pickCustomer(e.target.value)} disabled={locked}>
              <option value="">— Nouveau client / saisie libre —</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name}{c.cityZip ? ` · ${c.cityZip}` : ""}</option>)}
            </select>
          </Field>
          {!customerId && !locked && (
            <label className="flex items-center gap-2 pb-2 text-sm text-slate-700">
              <input type="checkbox" checked={saveCustomer} onChange={(e) => setSaveCustomer(e.target.checked)} className="h-4 w-4 accent-[#1A365E]" />
              Ajouter à mes clients
            </label>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {CLIENT_FIELDS.map((f) => (
            <Field key={f.key} label={f.label} className={f.wide ? "sm:col-span-2" : ""}>
              <input className={input} type={f.type ?? "text"} value={String(client[f.key] ?? "")} disabled={locked}
                onChange={(e) => setClient((c) => ({ ...c, [f.key]: e.target.value }))} />
            </Field>
          ))}
          <label className="flex items-center gap-2 text-sm text-slate-700 sm:col-span-2">
            <input type="checkbox" checked={client.professional} disabled={locked} onChange={(e) => setClient((c) => ({ ...c, professional: e.target.checked }))} className="h-4 w-4 accent-[#1A365E]" />
            Client professionnel (syndic, entreprise, agence…) : mentions de recouvrement sur les factures
          </label>
        </div>
      </Card>

      <Card title="Dates">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label={doc.kind === "devis" ? "Date du devis" : "Date (fixée à l'émission)"}>
            <input className={input} type="date" value={dates.docDate} onChange={(e) => setDates((d) => ({ ...d, docDate: e.target.value }))} disabled={doc.kind !== "devis"} />
          </Field>
          {doc.kind === "devis" && (
            <Field label="Valable jusqu'au *">
              <input className={input} type="date" value={dates.validUntil} onChange={(e) => setDates((d) => ({ ...d, validUntil: e.target.value }))} />
            </Field>
          )}
          {(doc.kind === "facture" || doc.kind === "acompte") && (
            <>
              <Field label="Échéance *">
                <input className={input} type="date" value={dates.dueDate} onChange={(e) => setDates((d) => ({ ...d, dueDate: e.target.value }))} />
              </Field>
              <Field label="Date des travaux / prestation">
                <input className={input} type="date" value={dates.serviceDate} onChange={(e) => setDates((d) => ({ ...d, serviceDate: e.target.value }))} />
              </Field>
            </>
          )}
        </div>
      </Card>

      <Card title="Prestations" actions={!locked && (
        <div className="flex gap-2">
          <button type="button" onClick={addTitle} className={btn.secondary}><Heading className="h-4 w-4" /> Titre</button>
          <button type="button" onClick={addItem} className={btn.primary}><Plus className="h-4 w-4" /> Prestation</button>
        </div>
      )}>
        <ol className="space-y-3">
          {lines.map((line, index) => {
            const error = line.name || line.type === "item" && line.price ? lineError(line) : "";
            return (
              <li key={line.id} className={`rounded-xl p-3 ring-1 ${line.type === "title" ? "bg-slate-50 ring-slate-200" : "bg-white ring-slate-200"}`}>
                <div className="flex items-start gap-2">
                  <span className="mt-2 w-6 shrink-0 text-right text-xs font-semibold text-slate-400">{index + 1}</span>
                  <div className="min-w-0 flex-1 space-y-2">
                    {line.type === "title" ? (
                      <input className={`${input} font-bold text-[#102377]`} placeholder="Titre de section (ex. COUVERTURE N° 1 – SURFACE DE 6 M²)" value={line.name} disabled={locked}
                        onChange={(e) => update(index, { name: e.target.value })} aria-label="Titre de section" />
                    ) : (
                      <>
                        <textarea className={`${input} min-h-[72px]`} placeholder="Désignation de la prestation" value={line.name} disabled={locked}
                          onChange={(e) => update(index, { name: e.target.value })} aria-label="Désignation" />
                        <div className={`grid gap-2 ${franchise ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2 sm:grid-cols-5"}`}>
                          <Field label="Quantité">
                            <input className={input} inputMode="decimal" value={line.quantity} disabled={locked} onChange={(e) => update(index, { quantity: e.target.value })} />
                          </Field>
                          <Field label="Unité">
                            <input className={input} list="units" value={line.unit} disabled={locked} onChange={(e) => update(index, { unit: e.target.value })} />
                          </Field>
                          <Field label="PU HT (€)">
                            <input className={input} inputMode="decimal" value={line.price} disabled={locked} onChange={(e) => update(index, { price: e.target.value })} />
                          </Field>
                          {!franchise && (
                            <Field label="TVA">
                              <select className={input} value={line.tva} disabled={locked} onChange={(e) => update(index, { tva: e.target.value })}>
                                {VAT_RATES.map((r) => <option key={r} value={r}>{r.replace(".", ",")} %</option>)}
                              </select>
                            </Field>
                          )}
                          <div className="col-span-2 flex items-end justify-end sm:col-span-1">
                            <p className="pb-2 text-sm font-bold text-[#0F213B]">{euros(lineCents(line, franchise).ht)} HT</p>
                          </div>
                        </div>
                      </>
                    )}
                    {error && <p className="text-xs font-medium text-red-700">{error}</p>}
                  </div>
                  {!locked && (
                    <div className="flex shrink-0 flex-col gap-1">
                      <button type="button" onClick={() => move(index, -1)} disabled={index === 0} className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30" aria-label="Monter"><ArrowUp className="h-4 w-4" /></button>
                      <button type="button" onClick={() => move(index, 1)} disabled={index === lines.length - 1} className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30" aria-label="Descendre"><ArrowDown className="h-4 w-4" /></button>
                      <button type="button" onClick={() => setLines((all) => [...all.slice(0, index + 1), { ...line, id: newLineId() }, ...all.slice(index + 1)])} className="rounded p-1 text-slate-500 hover:bg-slate-100" aria-label="Dupliquer la ligne"><Copy className="h-4 w-4" /></button>
                      <button type="button" onClick={() => setLines((all) => all.filter((_, i) => i !== index))} className="rounded p-1 text-red-600 hover:bg-red-50" aria-label="Supprimer la ligne"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
        <datalist id="units">{UNITS.map((u) => <option key={u} value={u} />)}</datalist>
        <dl className="mt-5 ml-auto max-w-xs space-y-1 rounded-xl bg-[#F8FAFC] p-4 text-sm ring-1 ring-slate-200">
          <div className="flex justify-between"><dt>Total HT</dt><dd className="font-semibold">{euros(totals.ht)}</dd></div>
          {franchise ? <div className="text-xs text-slate-500">TVA non applicable, art. 293 B du CGI</div> : <div className="flex justify-between"><dt>TVA</dt><dd className="font-semibold">{euros(totals.tva)}</dd></div>}
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-extrabold text-[#102377]"><dt>Total TTC</dt><dd>{euros(totals.ttc)}</dd></div>
        </dl>
      </Card>

      <Card title="Conditions et observations">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Conditions de paiement" hint={defaultTerms ? `Vide = conditions par défaut : ${defaultTerms.replace(/\n/g, " · ")}` : "Vide = conditions par défaut (Paramètres)"}>
            <textarea className={`${input} min-h-[96px]`} value={paymentTerms} onChange={(e) => setPaymentTerms(e.target.value)} placeholder={defaultTerms} />
          </Field>
          <Field label="Observations (imprimées sur le document)">
            <textarea className={`${input} min-h-[96px]`} value={observations} onChange={(e) => setObservations(e.target.value)} />
          </Field>
        </div>
      </Card>

      {state && "error" in state && <Alert tone="error"><span className="whitespace-pre-line">{state.error}</span></Alert>}
      {state && "message" in state && <Alert tone="success">{state.message}</Alert>}

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 bg-slate-100/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:bg-white/95">
        <span className="mr-auto text-sm font-bold text-[#102377]">{euros(totals.ttc)} TTC</span>
        <button type="submit" name="intent" value="save" disabled={pending} className={btn.secondary}>Enregistrer</button>
        <button type="submit" name="intent" value="preview" disabled={pending} className={btn.secondary}>Aperçu PDF</button>
        <button type="submit" name="intent" value="issue" disabled={pending} className={btn.gold}
          onClick={(e) => { if (!confirm(doc.kind === "devis" ? "Finaliser le devis ? Il sera numéroté et ne pourra plus être modifié." : "Émettre ce document ? Il sera numéroté définitivement et ne pourra plus être modifié (correction par avoir).")) e.preventDefault(); }}>
          {doc.kind === "devis" ? "Finaliser le devis" : "Émettre"}
        </button>
      </div>
    </form>
  );
}
