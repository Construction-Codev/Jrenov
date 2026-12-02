import { requireAdmin } from "@/lib/admin/auth";
import Sidebar from "@/components/admin/Sidebar";

/** Toutes les pages de l'espace admin connecté : contrôle d'accès serveur, menu latéral. */
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();
  return (
    <div className="lg:flex">
      <Sidebar email={user.email} />
      <main id="contenu" className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
