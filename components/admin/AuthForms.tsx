"use client";

import Link from "next/link";
import { useActionState } from "react";
import { keepFormOnSubmit } from "@/components/admin/useKeptForm";
import { login, requestPasswordReset, updatePassword, type FormState } from "@/app/admin/actions";

const field = "mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-base";
const button = "w-full rounded-lg bg-amber-700 px-4 py-2.5 font-semibold text-white disabled:opacity-60";

function Feedback({ state }: { state: FormState }) {
  if (!state) return null;
  if ("error" in state) return <p role="alert" className="text-sm text-red-700">{state.error}</p>;
  return <p role="status" className="text-sm text-emerald-700">{state.message}</p>;
}

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(login, null);
  return (
    <form onSubmit={keepFormOnSubmit(action)} className="mt-6 space-y-4">
      <label className="block text-sm font-medium text-slate-700">
        E-mail
        <input type="email" name="email" required autoComplete="username" className={field} />
      </label>
      <label className="block text-sm font-medium text-slate-700">
        Mot de passe
        <input type="password" name="password" required autoComplete="current-password" className={field} />
      </label>
      <Feedback state={state} />
      <button type="submit" disabled={pending} className={button}>{pending ? "Connexion…" : "Se connecter"}</button>
      <p className="text-center text-sm"><Link href="/admin/mot-de-passe-oublie" className="underline">Mot de passe oublié ?</Link></p>
    </form>
  );
}

export function ResetRequestForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(requestPasswordReset, null);
  return (
    <form onSubmit={keepFormOnSubmit(action)} className="mt-6 space-y-4">
      <label className="block text-sm font-medium text-slate-700">
        E-mail du compte
        <input type="email" name="email" required autoComplete="username" className={field} />
      </label>
      <Feedback state={state} />
      <button type="submit" disabled={pending} className={button}>{pending ? "Envoi…" : "Recevoir un lien"}</button>
      <p className="text-center text-sm"><Link href="/admin/connexion" className="underline">Retour à la connexion</Link></p>
    </form>
  );
}

export function NewPasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(updatePassword, null);
  return (
    <form onSubmit={keepFormOnSubmit(action)} className="mt-6 space-y-4">
      <label className="block text-sm font-medium text-slate-700">
        Nouveau mot de passe
        <input type="password" name="password" required minLength={12} autoComplete="new-password" className={field} />
      </label>
      <label className="block text-sm font-medium text-slate-700">
        Confirmer
        <input type="password" name="confirm" required minLength={12} autoComplete="new-password" className={field} />
      </label>
      <p className="text-xs text-slate-500">12 caractères minimum, avec une minuscule, une majuscule et un chiffre.</p>
      <Feedback state={state} />
      <button type="submit" disabled={pending} className={button}>{pending ? "Enregistrement…" : "Enregistrer"}</button>
    </form>
  );
}

export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h1 className="text-xl font-bold text-slate-900">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
        {children}
      </div>
    </div>
  );
}
