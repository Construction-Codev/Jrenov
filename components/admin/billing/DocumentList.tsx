import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { createServiceClient } from "@/lib/supabase/server";
import { KIND_LABELS, amountDue, displayStatus, euros, frDate, parisToday, type BillingDocument, type DocumentKind } from "@/lib/billing/model";
import { BillingError, listDocuments } from "@/lib/billing/store";
import { createDocumentAction } from "@/app/admin/billing-actions";
import { Alert, EmptyState, PageHeader, StatusBadge, Tabs, btn, input } from "@/components/admin/ui";

type Filter = { key: string; label: string; test: (doc: BillingDocument, status: string) => boolean };

const QUOTE_FILTERS: Filter[] = [
  { key: "tous", label: "Tous", test: () => true },
  { key: "brouillons", label: "Brouillons", test: (_d, s) => s === "draft" },
  { key: "en-attente", label: "En attente", test: (_d, s) => s === "issued" || s === "sent" },
  { key: "signes", label: "Signés", test: (_d, s) => s === "signed" },
  { key: "refuses", label: "Refusés / expirés", test: (_d, s) => s === "refused" || s === "expired" },
];

const INVOICE_FILTERS: Filter[] = [
  { key: "toutes", label: "Toutes", test: () => true },
  { key: "brouillons", label: "Brouillons", test: (_d, s) => s === "draft" },
  { key: "a-encaisser", label: "À encaisser", test: (d, s) => d.kind !== "avoir" && ["issued", "sent", "partial", "late"].includes(s) },
  { key: "en-retard", label: "En retard", test: (_d, s) => s === "late" },
  { key: "payees", label: "Payées", test: (_d, s) => s === "paid" },
  { key: "avoirs", label: "Avoirs", test: (d) => d.kind === "avoir" },
];

const DONE: Record<string, { tone: "success" | "error"; text: string }> = {
  supprime: { tone: "success", text: "Brouillon supprimé." },
  erreur: { tone: "error", text: "Création impossible : la base de facturation n'est peut-être pas encore installée." },
};

export default async function DocumentList({ section, query }: { section: "devis" | "factures"; query: Record<string, string | string[] | undefined> }) {
  const kinds: DocumentKind[] = section === "devis" ? ["devis"] : ["facture", "acompte", "avoir"];
  const filters = section === "devis" ? QUOTE_FILTERS : INVOICE_FILTERS;
  const filterKey = typeof query.filtre === "string" ? query.filtre : filters[0].key;
  const filter = filters.find((f) => f.key === filterKey) ?? filters[0];
  const search = typeof query.q === "string" ? query.q.slice(0, 80) : "";
  const done = typeof query.fait === "string" ? DONE[query.fait] : undefined;
  const db = createServiceClient();
  let docs: BillingDocument[] = [];
  let error = "";
  try {
    if (!db) throw new BillingError("Base de données non configurée.");
    docs = await listDocuments(db, kinds, { search });
  } catch (e) {
    error = e instanceof BillingError ? e.message : "Lecture impossible.";
  }
  const today = parisToday();
  const rows = docs.map((d) => ({ doc: d, status: displayStatus(d, today) }));
  const visible = rows.filter((r) => filter.test(r.doc, r.status.key));
  const totalVisible = visible.reduce((s, r) => s + (r.doc.kind === "avoir" ? -r.doc.totalTtcCents : r.doc.totalTtcCents), 0);
  const title = section === "devis" ? "Devis" : "Factures";

  return (
    <>
      <PageHeader title={title} description={section === "devis" ? "Devis au modèle Jrenov, envoi par e-mail et signature électronique." : "Factures, acomptes et avoirs. Numérotation continue, documents émis non modifiables."}
        actions={
          <form action={createDocumentAction}>
            <input type="hidden" name="kind" value={section === "devis" ? "devis" : "facture"} />
            <button className={btn.gold}><Plus className="h-4 w-4" /> {section === "devis" ? "Nouveau devis" : "Nouvelle facture"}</button>
          </form>
        } />
      {done && <div className="mb-4"><Alert tone={done.tone}>{done.text}</Alert></div>}
      {error && <div className="mb-4"><Alert tone="error">{error}</Alert></div>}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <Tabs current={filter.key} items={filters.map((f) => ({ key: f.key, label: f.label, href: `/admin/${section}?filtre=${f.key}${search ? `&q=${encodeURIComponent(search)}` : ""}`, count: rows.filter((r) => f.test(r.doc, r.status.key)).length }))} />
        <form className="relative mb-4 w-full sm:w-64" role="search">
          <input type="hidden" name="filtre" value={filter.key} />
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" aria-hidden />
          <input className={`${input} pl-9`} name="q" defaultValue={search} placeholder="N° ou client" aria-label="Rechercher" />
        </form>
      </div>
      {visible.length === 0 ? (
        <EmptyState title={search ? "Aucun résultat." : section === "devis" ? "Aucun devis pour l'instant." : "Aucune facture pour l'instant."}>
          {section === "devis" ? "Créez votre premier devis : il reprend le modèle Logifa de Jrenov." : "Les factures se créent depuis un devis signé ou directement."}
        </EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-[#1A365E] text-left text-xs tracking-wider text-white uppercase">
              <tr>
                <th className="px-4 py-3">N°</th>
                <th className="px-4 py-3">Client</th>
                <th className="hidden px-4 py-3 md:table-cell">Date</th>
                <th className="px-4 py-3 text-right">Montant TTC</th>
                <th className="hidden px-4 py-3 sm:table-cell">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map(({ doc, status }) => (
                <tr key={doc.id} className="hover:bg-[#FDF4E3]/60">
                  <td className="px-4 py-3">
                    <Link href={`/admin/${section}/${doc.id}`} className="font-semibold text-[#1A365E] underline-offset-2 hover:underline">
                      {doc.number ?? "Brouillon"}
                    </Link>
                    {doc.kind !== "devis" && doc.kind !== "facture" && <span className="block text-xs text-slate-500">{KIND_LABELS[doc.kind]}</span>}
                    <span className="mt-1 block sm:hidden"><StatusBadge status={status} /></span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-medium text-slate-800">{doc.client.name || "—"}</span>
                    {doc.client.workAddress && <span className="block max-w-[260px] truncate text-xs text-slate-500">{doc.client.workAddress}</span>}
                  </td>
                  <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{frDate(doc.docDate)}</td>
                  <td className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                    {doc.kind === "avoir" ? "-" : ""}{euros(doc.totalTtcCents)}
                    {(doc.kind === "facture" || doc.kind === "acompte") && doc.status !== "draft" && doc.status !== "cancelled" && doc.paidCents > 0 && doc.paidCents < amountDue(doc) && (
                      <span className="block text-xs font-normal text-slate-500">reste {euros(amountDue(doc) - doc.paidCents)}</span>
                    )}
                  </td>
                  <td className="hidden px-4 py-3 sm:table-cell"><StatusBadge status={status} /></td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-slate-50 text-sm">
              <tr><td className="px-4 py-3 font-semibold" colSpan={3}>{visible.length} document{visible.length > 1 ? "s" : ""}</td><td className="px-4 py-3 text-right font-bold text-[#102377]">{euros(totalVisible)}</td><td className="hidden sm:table-cell" /></tr>
            </tfoot>
          </table>
        </div>
      )}
    </>
  );
}
