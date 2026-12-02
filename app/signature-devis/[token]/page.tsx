import type { Metadata } from "next";
import Image from "next/image";
import { createServiceClient } from "@/lib/supabase/server";
import { CONSENT, MENTION, loadSignature, maskEmail } from "@/lib/billing/signature";
import { euros, frDate } from "@/lib/billing/model";
import { BUSINESS, PHONE_HREF } from "@/lib/site";
import SignForms from "./SignForms";

export const metadata: Metadata = {
  title: "Signature du devis",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  referrer: "no-referrer",
};

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b-4 border-[#E0A030] bg-[#0F213B]">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-4">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-white"><Image src="/email/logo-jrenov-144.png" alt="" width={36} height={36} /></span>
          <span className="text-xl font-black text-white">JRENOV<span className="text-[#E0A030]">.</span></span>
          <span className="ml-auto text-xs font-semibold tracking-widest text-white/60 uppercase">Signature sécurisée</span>
        </div>
      </header>
      <div className="mx-auto max-w-3xl px-4 py-8">{children}</div>
      <footer className="pb-10 text-center text-xs text-slate-500">
        {BUSINESS.name} · {BUSINESS.address.streetAddress}, {BUSINESS.address.postalCode} {BUSINESS.address.addressLocality} · <a className="underline" href={PHONE_HREF}>{BUSINESS.phoneDisplay}</a>
      </footer>
    </div>
  );
}

const CLOSED: Record<string, string> = {
  invalid: "Ce lien de signature n'existe pas.",
  expired: "Ce lien de signature a expiré.",
  revoked: "Ce lien a été remplacé par un envoi plus récent : utilisez le dernier e-mail reçu.",
  unavailable: "Ce devis n'est plus ouvert à la signature.",
};

export default async function SignaturePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const db = createServiceClient();
  const state = db ? await loadSignature(db, token) : ({ status: "invalid" } as const);
  if (state.status !== "open" && state.status !== "signed") {
    return (
      <Shell>
        <div className="rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200">
          <p className="text-lg font-bold text-[#0F213B]">{CLOSED[state.status]}</p>
          <p className="mt-2 text-sm text-slate-600">Contactez Jrenov au <a className="font-semibold underline" href={PHONE_HREF}>{BUSINESS.phoneDisplay}</a> ou à {BUSINESS.email}.</p>
        </div>
      </Shell>
    );
  }
  const { doc, request } = state;
  return (
    <Shell>
      <p className="text-xs font-bold tracking-[0.2em] text-[#B7791F] uppercase">Devis {doc.number}</p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#0F213B]">{state.status === "signed" ? "Devis signé" : "Signature de votre devis"}</h1>
      <dl className="mt-5 grid gap-3 rounded-2xl bg-white p-5 text-sm shadow-sm ring-1 ring-slate-200 sm:grid-cols-2">
        <div><dt className="text-slate-500">Client</dt><dd className="font-semibold">{doc.client.name}</dd></div>
        <div><dt className="text-slate-500">Montant</dt><dd className="text-lg font-extrabold text-[#102377]">{euros(doc.totalTtcCents)} TTC</dd></div>
        <div><dt className="text-slate-500">Date du devis</dt><dd>{frDate(doc.docDate)}</dd></div>
        <div><dt className="text-slate-500">Valable jusqu&apos;au</dt><dd>{frDate(doc.validUntil)}</dd></div>
        {doc.client.workAddress && <div className="sm:col-span-2"><dt className="text-slate-500">Chantier</dt><dd>{doc.client.workAddress}</dd></div>}
      </dl>
      <div className="mt-5 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <iframe title={`Devis ${doc.number}`} src={`/signature-devis/${token}/pdf`} className="h-[70vh] w-full" />
        <a href={`/signature-devis/${token}/pdf?telecharger=1`} className="block border-t border-slate-200 px-5 py-3 text-sm font-semibold text-[#1A365E] underline">Télécharger le devis (PDF)</a>
      </div>
      <div className="mt-6">
        {state.status === "signed" ? (
          <div className="rounded-2xl bg-emerald-50 p-5 text-sm text-emerald-900 ring-1 ring-emerald-200">
            Signé électroniquement par {request.signerName} le {new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", dateStyle: "long", timeStyle: "short" }).format(new Date(request.signedAt!))}. La copie signée vous a été envoyée par e-mail.
          </div>
        ) : (
          <SignForms token={token} recipient={maskEmail(request.recipient)} mention={MENTION} consent={CONSENT} />
        )}
      </div>
    </Shell>
  );
}
