"use client";

import { useActionState, useState } from "react";
import { Send } from "lucide-react";
import { addPaymentAction, sendDocumentAction, type ActionState } from "@/app/admin/billing-actions";
import { Alert, Field, btn, input } from "@/components/admin/ui";
import { submitWithoutReset } from "@/components/admin/submitWithoutReset";

export interface FilledTemplate { id: string; label: string; subject: string; body: string }

/** Envoi par e-mail : le modèle adapté à la situation est présélectionné, texte modifiable. */
export function SendForm({ docId, to, templates, suggested, isQuote, canSign }: {
  docId: string; to: string; templates: FilledTemplate[]; suggested: string; isQuote: boolean; canSign: boolean;
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(sendDocumentAction, null);
  const initial = templates.find((t) => t.id === suggested) ?? templates[0];
  const [template, setTemplate] = useState(initial?.id ?? "");
  const [subject, setSubject] = useState(initial?.subject ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const choose = (id: string) => {
    const t = templates.find((x) => x.id === id);
    setTemplate(id);
    if (t) {
      setSubject(t.subject);
      setBody(t.body);
    }
  };
  return (
    <form onSubmit={submitWithoutReset(action)} className="space-y-3">
      <input type="hidden" name="id" value={docId} />
      <input type="hidden" name="template" value={template} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Destinataire *"><input className={input} type="email" name="to" defaultValue={to} required /></Field>
        <Field label="Copie (facultatif)"><input className={input} name="cc" placeholder="syndic@exemple.fr" /></Field>
      </div>
      <Field label="Modèle">
        <select className={input} value={template} onChange={(e) => choose(e.target.value)}>
          {templates.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
        </select>
      </Field>
      <Field label="Objet *"><input className={input} name="subject" value={subject} onChange={(e) => setSubject(e.target.value)} required /></Field>
      <Field label="Message *" hint="Mis en forme dans le gabarit Jrenov, avec le PDF en pièce jointe et la signature « L'équipe Jrenov ».">
        <textarea className={`${input} min-h-[180px]`} name="body" value={body} onChange={(e) => setBody(e.target.value)} required />
      </Field>
      {isQuote && (
        <label className="flex items-start gap-2 text-sm text-slate-700">
          <input type="checkbox" name="signature" defaultChecked={canSign} disabled={!canSign} className="mt-0.5 h-4 w-4 accent-[#1A365E]" />
          <span>Inclure le bouton « Signer le devis en ligne » (code de vérification envoyé au client, copie signée et attestation archivées).</span>
        </label>
      )}
      {state && "error" in state && <Alert tone="error">{state.error}</Alert>}
      {state && "message" in state && <Alert tone="success">{state.message}</Alert>}
      <button type="submit" disabled={pending} className={btn.gold}><Send className="h-4 w-4" /> {pending ? "Envoi…" : "Envoyer depuis contact@"}</button>
    </form>
  );
}

export function PaymentForm({ docId, remaining, today }: { docId: string; remaining: string; today: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(addPaymentAction, null);
  return (
    <form onSubmit={submitWithoutReset(action)} className="space-y-3">
      <input type="hidden" name="id" value={docId} />
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Montant (€) *"><input className={input} name="amount" inputMode="decimal" defaultValue={remaining} required /></Field>
        <Field label="Date *"><input className={input} type="date" name="paidOn" defaultValue={today} max={today} required /></Field>
        <Field label="Moyen *">
          <select className={input} name="method" defaultValue="Virement">
            {["Virement", "Chèque", "Espèces", "Carte bancaire", "Prélèvement"].map((m) => <option key={m}>{m}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Note"><input className={input} name="note" placeholder="Référence, banque…" /></Field>
      {state && "error" in state && <Alert tone="error">{state.error}</Alert>}
      {state && "message" in state && <Alert tone="success">{state.message}</Alert>}
      <button type="submit" disabled={pending} className={btn.primary}>Enregistrer le paiement</button>
    </form>
  );
}

/** Bouton de formulaire avec confirmation (actions irréversibles). */
export function ConfirmButton({ children, message, className }: { children: React.ReactNode; message: string; className: string }) {
  return (
    <button type="submit" className={className} onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}>
      {children}
    </button>
  );
}
