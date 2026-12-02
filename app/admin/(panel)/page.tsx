import Link from "next/link";
import { Suspense } from "react";
import { ExternalLink, FileText, Inbox, Mail, PenLine, Receipt, UserPlus } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { getMailboxConfig } from "@/lib/admin/mailboxes";
import { listMessages } from "@/lib/admin/mail-client";
import { BUSINESS, SITE_URL } from "@/lib/site";
import { KIND_LABELS, displayStatus, euros, frDate } from "@/lib/billing/model";
import { billingStats, getSettings, settingsErrors, type BillingStats } from "@/lib/billing/store";
import { createDocumentAction } from "@/app/admin/billing-actions";
import { Alert, Card, PageHeader, Stat, StatusBadge, btn } from "@/components/admin/ui";
import LiveRefresh from "@/components/admin/LiveRefresh";

export const metadata = { title: "Tableau de bord" };

const SITE_LINKS = [
  { href: "/", label: "Accueil du site" },
  { href: "/realisations", label: "Réalisations" },
  { href: "/blog", label: "Blog" },
  { href: "/devis", label: "Page « Demande de devis »" },
  { href: "/contact", label: "Page contact" },
];

function MonthlyChart({ data }: { data: BillingStats["monthly"] }) {
  const max = Math.max(1, ...data.map((d) => Math.max(d.invoicedCents, d.paidCents)));
  const month = (key: string) => new Intl.DateTimeFormat("fr-FR", { month: "short", timeZone: "UTC" }).format(new Date(`${key}-15T12:00:00Z`)).replace(".", "");
  return (
    <div>
      <div className="flex h-44 items-end gap-1.5 sm:gap-2.5" role="img" aria-label="Facturé et encaissé par mois sur 12 mois">
        {data.map((d) => (
          <div key={d.month} className="flex h-full flex-1 flex-col justify-end" title={`${month(d.month)} : facturé ${euros(d.invoicedCents)}, encaissé ${euros(d.paidCents)}`}>
            <div className="flex h-full items-end justify-center gap-0.5">
              <span className="w-1/2 max-w-3 rounded-t bg-[#1A365E]" style={{ height: `${Math.max(0, (d.invoicedCents / max) * 100)}%` }} />
              <span className="w-1/2 max-w-3 rounded-t bg-[#E0A030]" style={{ height: `${(d.paidCents / max) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-1.5 text-center text-[0.65rem] text-slate-500 sm:gap-2.5">
        {data.map((d) => <span key={d.month} className="flex-1">{month(d.month)}</span>)}
      </div>
      <p className="mt-3 flex gap-4 text-xs text-slate-600">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#1A365E]" /> Facturé TTC (avoirs déduits)</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#E0A030]" /> Encaissé</span>
      </p>
    </div>
  );
}

/** Derniers messages de la boîte principale (chargés en parallèle du reste de la page). */
async function LatestMessages() {
  const config = getMailboxConfig("boite");
  if (!config) return <p className="text-sm text-slate-500">Boîte principale non configurée.</p>;
  const messages = await listMessages(config, "inbox", 1).then((list) => list.messages.slice(0, 6)).catch(() => null);
  if (!messages) return <p className="text-sm text-slate-500">Boîte momentanément injoignable.</p>;
  if (!messages.length) return <p className="text-sm text-slate-500">Aucun message.</p>;
  return (
    <ul className="divide-y divide-slate-100">
      {messages.map((m) => (
        <li key={m.uid}>
          <Link href={`/admin/boite/message/${m.uid}`} className="flex items-start gap-3 py-2.5 hover:bg-slate-50">
            <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${m.seen ? "bg-transparent" : "bg-[#E0A030]"}`} aria-label={m.seen ? undefined : "Non lu"} />
            <span className="min-w-0 flex-1">
              <span className={`block truncate text-sm ${m.seen ? "text-slate-700" : "font-bold text-[#0F213B]"}`}>{m.from}</span>
              <span className="block truncate text-sm text-slate-500">{m.subject}</span>
            </span>
            {m.date && <span className="shrink-0 text-xs text-slate-400">{new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "short" }).format(m.date)}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function DashboardPage() {
  await requireAdmin();
  const db = createServiceClient();
  const [stats, settings] = await Promise.all([
    db ? billingStats(db).catch(() => null) : null,
    db ? getSettings(db).catch(() => null) : null,
  ]);
  const firstName = BUSINESS.founder.split(" ")[0];
  const missing = settings ? settingsErrors(settings) : [];
  const newDoc = (kind: "devis" | "facture", label: string, Icon: typeof FileText, style: string) => (
    <form action={createDocumentAction}><input type="hidden" name="kind" value={kind} /><button className={style}><Icon className="h-4 w-4" /> {label}</button></form>
  );

  return (
    <>
      <LiveRefresh />
      <PageHeader title={`Bonjour ${firstName}`} description="Vue d'ensemble de l'activité de Jrenov : messages, devis, factures et encaissements."
        actions={<a href={SITE_URL} target="_blank" rel="noopener" className={btn.secondary}><ExternalLink className="h-4 w-4" /> Voir le site</a>} />

      <div className="mb-6 space-y-3">
        {!stats && <Alert tone="warning">La facturation n&apos;est pas encore installée dans la base (migration à appliquer). Messagerie et site restent disponibles.</Alert>}
        {stats && settings && missing.length > 0 && (
          <Alert tone="warning">Paramètres de facturation à compléter avant d&apos;émettre devis et factures. <Link href="/admin/parametres" className="font-semibold underline">Ouvrir les paramètres</Link></Alert>
        )}
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {newDoc("devis", "Nouveau devis", FileText, btn.gold)}
        {newDoc("facture", "Nouvelle facture", Receipt, btn.primary)}
        <Link href="/admin/clients/nouveau" className={btn.secondary}><UserPlus className="h-4 w-4" /> Nouveau client</Link>
        <Link href="/admin/boite/nouveau" className={btn.secondary}><PenLine className="h-4 w-4" /> Écrire un e-mail</Link>
      </div>

      <section aria-labelledby="kpi">
        <h2 id="kpi" className="sr-only">Indicateurs</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Devis en attente" value={stats ? euros(stats.quotesOpenCents) : "—"} hint={stats ? `${stats.quotesOpenCount} devis envoyé(s) ou finalisé(s)${stats.quotesDraftCount ? ` · ${stats.quotesDraftCount} brouillon(s)` : ""}` : undefined} href="/admin/devis?filtre=en-attente" tone="gold" />
          <Stat label="Devis signés (12 mois)" value={stats ? euros(stats.quotesSignedCents) : "—"} hint={stats ? `${stats.quotesSignedCount} devis` : undefined} href="/admin/devis?filtre=signes" tone="green" />
          <Stat label={`Facturé ${new Date().getFullYear()}`} value={stats ? euros(stats.invoicedYearCents) : "—"} hint={stats ? `Encaissé : ${euros(stats.paidYearCents)}` : undefined} href="/admin/factures" />
          <Stat label="Reste à encaisser" value={stats ? euros(stats.unpaidCents) : "—"} hint={stats ? `${stats.unpaidCount} facture(s)${stats.lateCount ? ` · ${stats.lateCount} en retard (${euros(stats.lateCents)})` : ""}` : undefined} href={stats?.lateCount ? "/admin/factures?filtre=en-retard" : "/admin/factures?filtre=a-encaisser"} tone={stats?.lateCount ? "red" : "navy"} />
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Card title="Facturé et encaissé, 12 derniers mois">
          {stats ? <MonthlyChart data={stats.monthly} /> : <p className="text-sm text-slate-500">Disponible après l&apos;installation de la facturation.</p>}
        </Card>
        <Card title="Derniers messages" actions={<Link href="/admin/boite" className="inline-flex items-center gap-1 text-sm font-semibold text-[#1A365E] underline"><Inbox className="h-4 w-4" /> Messagerie</Link>}>
          <Suspense fallback={<div className="space-y-3">{[0, 1, 2, 3].map((i) => <div key={i} className="h-9 animate-pulse rounded bg-slate-100" />)}</div>}>
            <LatestMessages />
          </Suspense>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Card title="Activité récente" actions={<Link href="/admin/devis" className="text-sm font-semibold text-[#1A365E] underline">Tout voir</Link>}>
          {stats && stats.recent.length ? (
            <ul className="divide-y divide-slate-100">
              {stats.recent.map((d) => (
                <li key={d.id}>
                  <Link href={`/admin/${d.kind === "devis" ? "devis" : "factures"}/${d.id}`} className="flex items-center justify-between gap-3 py-2.5 hover:bg-slate-50">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-[#0F213B]">{KIND_LABELS[d.kind]} {d.number ?? "(brouillon)"} · {d.client.name || "Client à saisir"}</span>
                      <span className="block text-xs text-slate-500">{frDate(d.docDate)} · {euros(d.totalTtcCents)} TTC</span>
                    </span>
                    <StatusBadge status={displayStatus(d)} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-slate-500">Aucun document pour l&apos;instant : créez votre premier devis.</p>}
        </Card>
        <Card title="Le site Jrenov">
          <ul className="space-y-1.5 text-sm">
            {SITE_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} target="_blank" rel="noopener" className="flex items-center justify-between rounded-lg px-2 py-1.5 text-slate-700 hover:bg-[#FDF4E3] hover:text-[#0F213B]">
                  {l.label} <ExternalLink className="h-3.5 w-3.5 text-slate-400" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500"><Mail className="h-3.5 w-3.5" /> Les demandes des formulaires arrivent dans la boîte principale.</p>
        </Card>
      </div>
    </>
  );
}
