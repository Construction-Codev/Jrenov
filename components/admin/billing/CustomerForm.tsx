"use client";

import { useActionState } from "react";
import { saveCustomerAction, type ActionState } from "@/app/admin/billing-actions";
import { Alert, Field, btn, input } from "@/components/admin/ui";
import type { ClientInfo } from "@/lib/billing/model";
import { submitWithoutReset } from "@/components/admin/submitWithoutReset";

export default function CustomerForm({ customer }: { customer: (ClientInfo & { id: string; notes: string }) | null }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveCustomerAction, null);
  const c = customer;
  return (
    <form onSubmit={submitWithoutReset(action)} className="space-y-4">
      {c && <input type="hidden" name="id" value={c.id} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Nom / raison sociale *" className="sm:col-span-2"><input className={input} name="name" defaultValue={c?.name} required /></Field>
        <Field label="Adresse"><input className={input} name="street" defaultValue={c?.street} /></Field>
        <Field label="Code postal et ville"><input className={input} name="cityZip" defaultValue={c?.cityZip} /></Field>
        <Field label="Téléphone"><input className={input} type="tel" name="phone" defaultValue={c?.phone} /></Field>
        <Field label="E-mail"><input className={input} type="email" name="email" defaultValue={c?.email} /></Field>
        <Field label="Lieu d'intervention habituel" className="sm:col-span-2"><input className={input} name="workAddress" defaultValue={c?.workAddress} /></Field>
        <Field label="Contact (syndic, gestionnaire…)"><input className={input} name="contact" defaultValue={c?.contact} /></Field>
        <Field label="SIREN"><input className={input} name="siren" defaultValue={c?.siren} /></Field>
        <Field label="N° TVA intracommunautaire"><input className={input} name="vatNumber" defaultValue={c?.vatNumber} /></Field>
        <label className="flex items-center gap-2 self-end pb-2 text-sm text-slate-700">
          <input type="checkbox" name="professional" defaultChecked={c?.professional} className="h-4 w-4 accent-[#1A365E]" /> Client professionnel
        </label>
        <Field label="Notes internes (jamais imprimées)" className="sm:col-span-2"><textarea className={`${input} min-h-[90px]`} name="notes" defaultValue={c?.notes} /></Field>
      </div>
      {state && "error" in state && <Alert tone="error">{state.error}</Alert>}
      {state && "message" in state && <Alert tone="success">{state.message}</Alert>}
      <button type="submit" disabled={pending} className={btn.primary}>{c ? "Enregistrer" : "Créer le client"}</button>
    </form>
  );
}
