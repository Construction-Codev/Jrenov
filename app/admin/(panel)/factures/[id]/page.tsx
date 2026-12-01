import { requireAdmin } from "@/lib/admin/auth";
import DocumentPage from "@/components/admin/billing/DocumentPage";

export const metadata = { title: "Factures" };

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  await requireAdmin();
  return <DocumentPage id={id} section="factures" query={query} />;
}
