"use client";

import { useActionState } from "react";
import { saveSettingsAction, setCounterAction, type ActionState } from "@/app/admin/billing-actions";
import { Alert, Card, Field, btn, input } from "@/components/admin/ui";
import type { BillingSettings } from "@/lib/billing/model";
import { submitWithoutReset } from "@/components/admin/submitWithoutReset";

function Result({ state }: { state: ActionState }) {
  if (!state) return null;
  return "error" in state ? <Alert tone="error">{state.error}</Alert> : <Alert tone="success">{state.message}</Alert>;
}

export function SettingsForm({ settings }: { settings: BillingSettings }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveSettingsAction, null);
  const i = settings.issuer;
  return (
    <form onSubmit={submitWithoutReset(action)} className="space-y-5">
      <Card title="Entreprise (en-tête des documents)">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nom commercial *"><input className={input} name="name" defaultValue={i.name} required /></Field>
          <Field label="Dirigeant"><input className={input} name="manager" defaultValue={i.manager} /></Field>
          <Field label="Dénomination légale (ex. Jason ROBBA EI)" className="sm:col-span-2"><input className={input} name="legalName" defaultValue={i.legalName} /></Field>
          <Field label="Adresse *"><input className={input} name="address" defaultValue={i.address} /></Field>
          <Field label="Code postal et ville *"><input className={input} name="cityZip" defaultValue={i.cityZip} /></Field>
          <Field label="Téléphone"><input className={input} name="phone" defaultValue={i.phone} /></Field>
          <Field label="E-mail"><input className={input} name="email" defaultValue={i.email} /></Field>
          <Field label="SIRET *"><input className={input} name="siret" defaultValue={i.siret} /></Field>
          <Field label="SIREN"><input className={input} name="siren" defaultValue={i.siren} /></Field>
          <Field label="N° TVA intracommunautaire"><input className={input} name="vatNumber" defaultValue={i.vatNumber} /></Field>
          <Field label="Police d'assurance (en-tête)"><input className={input} name="insurance" defaultValue={i.insurance} /></Field>
          <Field label="Couleur des documents" hint="Bleu Logifa de Jrenov : #102377"><input className={`${input} h-10 p-1`} type="color" name="color" defaultValue={i.color} /></Field>
        </div>
      </Card>
      <Card title="TVA et conditions">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Régime de TVA *" className="sm:col-span-2">
            <select className={input} name="taxRegime" defaultValue={settings.taxRegime ?? ""}>
              <option value="">— À confirmer avec le comptable —</option>
              <option value="vat">TVA collectée (taux par ligne : 20 %, 10 %, 5,5 %)</option>
              <option value="franchise">Franchise en base (TVA non applicable, art. 293 B du CGI)</option>
            </select>
          </Field>
          <Field label="Validité des devis (jours)"><input className={input} type="number" min={1} max={365} name="quoteValidityDays" defaultValue={settings.quoteValidityDays} /></Field>
          <Field label="Échéance des factures (jours)"><input className={input} type="number" min={0} max={120} name="invoiceDueDays" defaultValue={settings.invoiceDueDays} /></Field>
          <Field label="Conditions de paiement par défaut (une par ligne)" className="sm:col-span-2" hint="Ex. « 30 % d'acompte à la signature » puis « Solde à la fin des travaux ».">
            <textarea className={`${input} min-h-[80px]`} name="paymentTerms" defaultValue={settings.paymentTerms} />
          </Field>
          <Field label="Pénalités de retard *" hint="Ex. « 3 fois le taux d'intérêt légal »"><input className={input} name="latePenalty" defaultValue={settings.latePenalty} /></Field>
          <Field label="Escompte pour paiement anticipé" hint="Vide = « néant »"><input className={input} name="discountTerms" defaultValue={settings.discountTerms} /></Field>
          <Field label="Indemnité de recouvrement (clients pros)" hint="40 € (minimum légal)"><input className={input} name="recoveryFee" defaultValue={settings.recoveryFee} placeholder="40 €" /></Field>
        </div>
      </Card>
      <Card title="Banque (imprimée sur les factures)">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Titulaire"><input className={input} name="bankHolder" defaultValue={settings.bank.holder} /></Field>
          <Field label="IBAN"><input className={input} name="iban" defaultValue={settings.bank.iban} /></Field>
          <Field label="BIC"><input className={input} name="bic" defaultValue={settings.bank.bic} /></Field>
        </div>
      </Card>
      <Card title="Assurance décennale">
        <Field label="Mention imprimée sous les totaux (devis et factures)" hint="Assureur, adresse, n° de contrat, couverture géographique : mention obligatoire pour les travaux de couverture.">
          <textarea className={`${input} min-h-[90px]`} name="insuranceText" defaultValue={settings.insuranceText} />
        </Field>
      </Card>
      <Result state={state} />
      <button type="submit" disabled={pending} className={btn.gold}>Enregistrer les paramètres</button>
    </form>
  );
}

export function CounterForm({ series, label, year, last }: { series: string; label: string; year: number; last: number }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(setCounterAction, null);
  return (
    <form onSubmit={submitWithoutReset(action)} className="space-y-2 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
      <input type="hidden" name="series" value={series} />
      <input type="hidden" name="year" value={year} />
      <p className="text-sm font-semibold text-slate-800">{label}</p>
      <p className="text-xs text-slate-500">Prochain numéro : <strong>{series}-{year}-{String(last + 1).padStart(4, "0")}</strong></p>
      <div className="flex items-end gap-2">
        <Field label="Dernier numéro déjà utilisé"><input className={input} type="number" min={last} name="last" defaultValue={last} /></Field>
        <button type="submit" disabled={pending} className={btn.secondary}>Appliquer</button>
      </div>
      <Result state={state} />
    </form>
  );
}
