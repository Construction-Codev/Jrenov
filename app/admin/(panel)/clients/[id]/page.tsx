import Link from "next/link";
import { notFound } from "next/navigation";
import { FileText, Mail, Phone, Receipt } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { KIND_LABELS, displayStatus, euros, frDate } from "@/lib/billing/model";
import { getCustomer, listDocuments } from "@/lib/billing/store";
import { createDocumentAction, deleteCustomerAction } from "@/app/admin/billing-actions";
import CustomerForm from "@/components/admin/billing/CustomerForm";
import { ConfirmButton } from "@/components/admin/billing/DocumentForms";
import { Alert, Card, PageHeader, StatusBadge, btn } from "@/components/admin/ui";

export const metadata = { title: "Client" };

export default async function CustomerPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  await requireAdmin();
  const db = createServiceClient();
  if (!db) return <Alert tone="error">Base de données non configurée.</Alert>;
  const customer = await getCustomer(db, id);
  if (!customer) notFound();
  const docs = await listDocuments(db, ["devis", "facture", "acompte", "avoir"], { customerId: id });
  const newDoc = (kind: "devis" | "facture", label: string, Icon: typeof FileText) => (
    <form action={createDocumentAction}>
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="customer" value={customer.id} />
      <button className={kind === "devis" ? btn.gold : btn.secondary}><Icon className="h-4 w-4" /> {label}</button>
    </form>
  );
  return (
    <>
      <PageHeader title={customer.name} back={{ href: "/admin/clients", label: "Clients" }}
        description={[customer.street, customer.cityZip].filter(Boolean).join(", ")}
        actions={<>{newDoc("devis", "Nouveau devis", FileText)}{newDoc("facture", "Nouvelle facture", Receipt)}</>} />
      {query.fait === "cree" && <div className="mb-4"><Alert tone="success">Client créé.</Alert></div>}
      <div className="mb-5 flex flex-wrap gap-2">
        {customer.phone && <a href={`tel:${customer.phone.replace(/[^\d+]/g, "")}`} className={btn.secondary}><Phone className="h-4 w-4" /> {customer.phone}</a>}
        {customer.email && <Link href={`/admin/boite/nouveau?a=${encodeURIComponent(customer.email)}`} className={btn.secondary}><Mail className="h-4 w-4" /> Écrire</Link>}
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
        <Card title="Fiche client"><CustomerForm customer={customer} /></Card>
        <div className="space-y-5">
          <Card title={`Documents (${docs.length})`}>
            {docs.length === 0 ? <p className="text-sm text-slate-500">Aucun devis ni facture.</p> : (
              <ul className="divide-y divide-slate-100 text-sm">
                {docs.map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-2 py-2">
                    <Link href={`/admin/${d.kind === "devis" ? "devis" : "factures"}/${d.id}`} className="min-w-0">
                      <span className="font-semibold text-[#1A365E] underline">{KIND_LABELS[d.kind]} {d.number ?? "(brouillon)"}</span>
                      <span className="block text-xs text-slate-500">{frDate(d.docDate)} · {euros(d.totalTtcCents)}</span>
                    </Link>
                    <StatusBadge status={displayStatus(d)} />
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <form action={deleteCustomerAction}>
            <input type="hidden" name="id" value={customer.id} />
            <ConfirmButton className={btn.danger} message="Supprimer ce client ? Ses devis et factures sont conservés.">Supprimer le client</ConfirmButton>
          </form>
        </div>
      </div>
    </>
  );
}
