"use client";

import { useActionState } from "react";
import { requestCodeAction, signAction, type SignState } from "./actions";
import { submitWithoutReset } from "@/components/admin/submitWithoutReset";

const field = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 focus:border-[#1A365E] focus:ring-2 focus:ring-[#1A365E]/20 focus:outline-none";

function Message({ state }: { state: SignState }) {
  if (!state || "signed" in state) return null;
  return "error" in state
    ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 ring-1 ring-red-200">{state.error}</p>
    : <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900 ring-1 ring-emerald-200">{state.message}</p>;
}

export default function SignForms({ token, recipient, mention, consent }: { token: string; recipient: string; mention: string; consent: string }) {
  const [codeState, codeAction, codePending] = useActionState<SignState, FormData>(requestCodeAction, null);
  const [signState, sign, signPending] = useActionState<SignState, FormData>(signAction, null);
  if (signState && "signed" in signState) {
    return (
      <div className="rounded-2xl bg-emerald-50 p-6 text-center ring-1 ring-emerald-200">
        <p className="text-xl font-extrabold text-emerald-900">Devis signé, merci !</p>
        <p className="mt-2 text-sm text-emerald-900">La copie signée et l&apos;attestation de signature vous ont été envoyées par e-mail. Jrenov vous recontacte rapidement.</p>
      </div>
    );
  }
  return (
    <div className="space-y-6">
      <form onSubmit={submitWithoutReset(codeAction)} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <input type="hidden" name="token" value={token} />
        <p className="text-sm font-bold text-[#0F213B]">1. Recevoir votre code de vérification</p>
        <p className="mt-1 text-sm text-slate-600">Un code à 6 chiffres est envoyé à {recipient}.</p>
        <div className="mt-3 space-y-3">
          <Message state={codeState} />
          <button type="submit" disabled={codePending} className="rounded-lg bg-[#1A365E] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
            {codePending ? "Envoi…" : codeState && "message" in codeState ? "Renvoyer un code" : "Recevoir le code"}
          </button>
        </div>
      </form>

      <form onSubmit={submitWithoutReset(sign)} className="space-y-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <input type="hidden" name="token" value={token} />
        <p className="text-sm font-bold text-[#0F213B]">2. Signer le devis</p>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-slate-700">Code reçu par e-mail</span>
          <input className={`${field} tracking-[0.4em]`} name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-slate-700">Nom et prénom du signataire</span>
          <input className={field} name="name" autoComplete="name" required />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-slate-700">Recopiez la mention « {mention} »</span>
          <input className={field} name="mention" required autoComplete="off" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-slate-700">Fait à (ville)</span>
          <input className={field} name="place" autoComplete="address-level2" required />
        </label>
        <label className="flex items-start gap-2 text-sm text-slate-700">
          <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 accent-[#1A365E]" />
          <span>{consent}</span>
        </label>
        <Message state={signState} />
        <button type="submit" disabled={signPending} className="w-full rounded-lg bg-[#E0A030] px-4 py-3 text-base font-extrabold text-[#0F213B] disabled:opacity-60">
          {signPending ? "Signature en cours…" : "Signer le devis"}
        </button>
      </form>
    </div>
  );
}
