import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { EMAIL_PREVIEW_GROUPS, EMAIL_PREVIEW_LABELS, isEmailPreviewId, renderEmailPreview } from "@/lib/admin/email-previews";
import { PLACEHOLDERS, isTemplateId, mergeTemplates } from "@/lib/billing/emails";
import { getSettings } from "@/lib/billing/store";
import TemplateForm from "@/components/admin/billing/TemplateForm";
import { Card, PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Modèles d'e-mails" };

/** Tous les e-mails envoyés par Jrenov (formulaires, devis, factures, signature), avec des données fictives. */
export default async function EmailPreviewPage({ searchParams }: { searchParams: Promise<{ modele?: string | string[] }> }) {
  // searchParams d'abord : la page reste dynamique même sans base configurée au build.
  const { modele } = await searchParams;
  await requireAdmin();
  const id = isEmailPreviewId(modele) ? modele : "contact";
  const db = createServiceClient();
  const saved = db ? await getSettings(db).then((s) => s.emailTemplates).catch(() => ({})) : {};
  const email = renderEmailPreview(id, saved);
  const editable = isTemplateId(id) ? mergeTemplates(saved).find((t) => t.id === id) : undefined;
  // Document complet affiché dans une iframe isolée (sandbox vide : ni script, ni lien actif).
  const doc = email.html;

  return (
    <>
      <PageHeader title="Modèles d'e-mails" description="Chaque e-mail envoyé au nom de Jrenov, aux couleurs du site, avec des données fictives. Rien n'est envoyé depuis cette page." />
      <div className="mb-5 space-y-3">
        {EMAIL_PREVIEW_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="mb-1.5 text-xs font-bold tracking-wider text-slate-500 uppercase">{group.label}</p>
            <nav aria-label={group.label} className="flex flex-wrap gap-2 text-sm">
              {group.ids.map((item) => (
                <Link key={item} href={`/admin/emails?modele=${item}`} aria-current={item === id ? "page" : undefined}
                  className={`rounded-full px-3 py-1.5 font-medium ${item === id ? "bg-[#1A365E] text-white" : "bg-white text-slate-700 ring-1 ring-slate-300 hover:ring-[#1A365E]"}`}>
                  {EMAIL_PREVIEW_LABELS[item]}
                </Link>
              ))}
            </nav>
          </div>
        ))}
      </div>

      <dl className="mb-5 grid gap-x-6 gap-y-2 rounded-2xl bg-white p-4 text-sm shadow-sm ring-1 ring-slate-200 sm:grid-cols-[auto_1fr]">
        <dt className="font-semibold text-slate-500">Envoyé par</dt>
        <dd>{email.form}</dd>
        <dt className="font-semibold text-slate-500">Destinataire</dt>
        <dd>{email.recipient}</dd>
        <dt className="font-semibold text-slate-500">Répondre à</dt>
        <dd>{email.replyTo}</dd>
        <dt className="font-semibold text-slate-500">Objet</dt>
        <dd className="font-medium break-words">{email.subject}</dd>
      </dl>

      {editable && (
        <Card title={`Personnaliser : ${editable.label}`} className="mb-5">
          <TemplateForm id={editable.id} subject={editable.subject} body={editable.body} custom={editable.custom} placeholders={PLACEHOLDERS} />
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_375px]">
        <section aria-labelledby="apercu-ordinateur">
          <h2 id="apercu-ordinateur" className="mb-2 text-xs font-bold tracking-wide text-slate-500 uppercase">Ordinateur</h2>
          <iframe title={`Aperçu ordinateur : ${email.label}`} srcDoc={doc} sandbox="" className="h-[1250px] w-full rounded-xl border border-slate-200 bg-white shadow-sm" />
        </section>
        <section aria-labelledby="apercu-mobile">
          <h2 id="apercu-mobile" className="mb-2 text-xs font-bold tracking-wide text-slate-500 uppercase">Mobile (375 px)</h2>
          <iframe title={`Aperçu mobile : ${email.label}`} srcDoc={doc} sandbox="" className="mx-auto block h-[1250px] w-[375px] max-w-full rounded-[2rem] border-8 border-slate-900 bg-white shadow-sm" />
        </section>
      </div>

      {email.text && (
        <section className="mt-6 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
          <h2 className="mb-2 text-sm font-semibold text-slate-700">Version texte brut</h2>
          <pre className="text-sm leading-relaxed whitespace-pre-wrap text-slate-800">{email.text}</pre>
        </section>
      )}
    </>
  );
}
