import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { EMAIL_PREVIEW_IDS, EMAIL_PREVIEW_LABELS, isEmailPreviewId, renderEmailPreview } from "@/lib/admin/email-previews";

export const metadata = { title: "Modèles d'e-mails" };

/** Aperçu des e-mails des formulaires (données fictives). Aucun envoi depuis cette page. */
export default async function EmailPreviewPage({ searchParams }: { searchParams: Promise<{ modele?: string | string[] }> }) {
  // searchParams d'abord : la page reste dynamique même sans base configurée au build.
  const { modele } = await searchParams;
  await requireAdmin();
  const id = isEmailPreviewId(modele) ? modele : "contact";
  const email = renderEmailPreview(id);
  // Document complet pour l'iframe isolée (sandbox vide : ni script, ni lien actif).
  const doc = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;background:#fff">${email.html}</body></html>`;

  return (
    <div className="mx-auto max-w-6xl px-3 pb-12 sm:px-6">
      <header className="flex items-center justify-between gap-3 py-4">
        <p className="text-lg font-bold text-slate-900">Modèles d&apos;e-mails</p>
        <Link href="/admin/boite" className="text-sm text-slate-600 underline">Retour à la messagerie</Link>
      </header>
      <p className="mb-4 text-sm text-slate-600">
        Les e-mails envoyés après un formulaire du site, avec des données fictives. Rien n&apos;est envoyé depuis cette page.
      </p>

      <nav aria-label="Modèles" className="mb-4 flex flex-wrap gap-2 text-sm">
        {EMAIL_PREVIEW_IDS.map((item) => (
          <Link
            key={item}
            href={`/admin/emails?modele=${item}`}
            aria-current={item === id ? "page" : undefined}
            className={`rounded-full px-3 py-1.5 font-medium ${item === id ? "bg-slate-900 text-white" : "bg-white text-slate-700 ring-1 ring-slate-300"}`}
          >
            {EMAIL_PREVIEW_LABELS[item]}
          </Link>
        ))}
      </nav>

      <dl className="mb-6 grid gap-x-6 gap-y-2 rounded-xl bg-white p-4 text-sm ring-1 ring-slate-200 sm:grid-cols-[auto_1fr]">
        <dt className="font-semibold text-slate-500">Formulaire</dt>
        <dd>{email.form}</dd>
        <dt className="font-semibold text-slate-500">Destinataire</dt>
        <dd>{email.recipient}</dd>
        <dt className="font-semibold text-slate-500">Répondre à</dt>
        <dd>{email.replyTo}</dd>
        <dt className="font-semibold text-slate-500">Objet</dt>
        <dd className="font-medium break-words">{email.subject}</dd>
      </dl>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_375px]">
        <section aria-labelledby="apercu-ordinateur">
          <h2 id="apercu-ordinateur" className="mb-2 text-xs font-bold tracking-wide text-slate-500 uppercase">Ordinateur</h2>
          <iframe title={`Aperçu ordinateur : ${email.label}`} srcDoc={doc} sandbox="" className="h-[760px] w-full rounded-xl border border-slate-200 bg-white shadow-sm" />
        </section>
        <section aria-labelledby="apercu-mobile">
          <h2 id="apercu-mobile" className="mb-2 text-xs font-bold tracking-wide text-slate-500 uppercase">Mobile (375 px)</h2>
          <iframe title={`Aperçu mobile : ${email.label}`} srcDoc={doc} sandbox="" className="mx-auto block h-[760px] w-[375px] max-w-full rounded-[2rem] border-8 border-slate-900 bg-white shadow-sm" />
        </section>
      </div>

      {email.text && (
        <section className="mt-6 rounded-xl bg-white p-4 ring-1 ring-slate-200">
          <h2 className="mb-2 text-sm font-semibold text-slate-700">Version texte brut</h2>
          <pre className="text-sm leading-relaxed whitespace-pre-wrap text-slate-800">{email.text}</pre>
        </section>
      )}
    </div>
  );
}
