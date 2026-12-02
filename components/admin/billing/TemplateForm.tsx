"use client";

import { useActionState } from "react";
import { saveEmailTemplateAction, type ActionState } from "@/app/admin/billing-actions";
import { Alert, Field, btn, input } from "@/components/admin/ui";
import { submitWithoutReset } from "@/components/admin/submitWithoutReset";

export default function TemplateForm({ id, subject, body, custom, placeholders }: { id: string; subject: string; body: string; custom: boolean; placeholders: { key: string; label: string }[] }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveEmailTemplateAction, null);
  return (
    <form onSubmit={submitWithoutReset(action)} className="space-y-3" key={`${id}-${subject}-${body}`}>
      <input type="hidden" name="template" value={id} />
      <Field label="Objet"><input className={input} name="subject" defaultValue={subject} /></Field>
      <Field label="Texte" hint="La signature « L'équipe Jrenov », le récapitulatif du document, le PDF joint et le bouton de signature (devis) sont ajoutés automatiquement.">
        <textarea className={`${input} min-h-[220px] font-mono text-[13px]`} name="body" defaultValue={body} />
      </Field>
      <details className="text-sm text-slate-600">
        <summary className="cursor-pointer font-semibold">Champs disponibles</summary>
        <ul className="mt-2 grid gap-1 sm:grid-cols-2">{placeholders.map((p) => <li key={p.key}><code className="rounded bg-slate-100 px-1">{`{${p.key}}`}</code> {p.label}</li>)}</ul>
      </details>
      {state && "error" in state && <Alert tone="error">{state.error}</Alert>}
      {state && "message" in state && <Alert tone="success">{state.message}</Alert>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={pending} className={btn.primary}>Enregistrer le modèle</button>
        {custom && <button type="submit" name="reset" value="1" disabled={pending} className={btn.secondary}>Rétablir le texte d&apos;origine</button>}
      </div>
    </form>
  );
}
