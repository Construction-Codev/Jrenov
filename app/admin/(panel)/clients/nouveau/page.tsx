import { requireAdmin } from "@/lib/admin/auth";
import CustomerForm from "@/components/admin/billing/CustomerForm";
import { Card, PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Nouveau client" };

export default async function NewCustomerPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="Nouveau client" back={{ href: "/admin/clients", label: "Clients" }} />
      <Card><CustomerForm customer={null} /></Card>
    </>
  );
}
