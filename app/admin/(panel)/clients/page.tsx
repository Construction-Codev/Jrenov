import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { BillingError, listCustomers, type Customer } from "@/lib/billing/store";
import { Alert, EmptyState, PageHeader, btn, input } from "@/components/admin/ui";

export const metadata = { title: "Clients" };

export default async function ClientsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  await requireAdmin();
  const search = typeof query.q === "string" ? query.q.slice(0, 80) : "";
  const db = createServiceClient();
  let customers: Customer[] = [];
  let error = "";
  try {
    if (!db) throw new BillingError("Base de données non configurée.");
    customers = await listCustomers(db, search);
  } catch (e) {
    error = e instanceof BillingError ? e.message : "Lecture impossible.";
  }
  return (
    <>
      <PageHeader title="Clients" description="Particuliers, syndics, agences et entreprises : réutilisés dans les devis et factures."
        actions={<Link href="/admin/clients/nouveau" className={btn.gold}><Plus className="h-4 w-4" /> Nouveau client</Link>} />
      {query.fait === "supprime" && <div className="mb-4"><Alert tone="success">Client supprimé (ses documents sont conservés).</Alert></div>}
      {error && <div className="mb-4"><Alert tone="error">{error}</Alert></div>}
      <form className="relative mb-4 max-w-sm" role="search">
        <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" aria-hidden />
        <input className={`${input} pl-9`} name="q" defaultValue={search} placeholder="Nom, e-mail, ville, téléphone" aria-label="Rechercher un client" />
      </form>
      {customers.length === 0 ? (
        <EmptyState title={search ? "Aucun client trouvé." : "Aucun client enregistré."}>Les clients saisis dans un devis peuvent être ajoutés automatiquement.</EmptyState>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {customers.map((c) => (
            <li key={c.id}>
              <Link href={`/admin/clients/${c.id}`} className="block h-full rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 transition hover:shadow-md hover:ring-[#E0A030]">
                <p className="flex items-center gap-2 font-bold text-[#0F213B]">{c.name}{c.professional && <span className="rounded bg-[#FDF4E3] px-1.5 py-0.5 text-[0.65rem] font-bold text-[#8a5a12] uppercase">Pro</span>}</p>
                <p className="mt-1 text-sm text-slate-600">{[c.street, c.cityZip].filter(Boolean).join(", ") || "Adresse non renseignée"}</p>
                <p className="mt-1 truncate text-sm text-slate-500">{[c.phone, c.email].filter(Boolean).join(" · ")}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
