import { requireAdmin } from "@/lib/admin/auth";
import DocumentList from "@/components/admin/billing/DocumentList";

export const metadata = { title: "Factures" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  await requireAdmin();
  return <DocumentList section="factures" query={query} />;
}
