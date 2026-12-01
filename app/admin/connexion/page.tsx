import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin/auth";
import { AuthCard, LoginForm } from "@/components/admin/AuthForms";

export const metadata = { title: "Connexion" };

const ERRORS: Record<string, string> = {
  acces: "Ce compte n'a pas accès à l'espace admin.",
  configuration: "L'espace admin n'est pas encore activé.",
  lien: "Ce lien a expiré ou a déjà servi. Redemandez-en un.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  if (await isAdmin()) redirect("/admin/boite");
  const error = ERRORS[(await searchParams).erreur ?? ""];
  return (
    <AuthCard title="Espace Jrenov" subtitle="Messagerie de l'entreprise.">
      {error && <p role="alert" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{error}</p>}
      <LoginForm />
      <details className="mt-6 text-sm text-slate-600">
        <summary className="cursor-pointer font-medium text-slate-700">Installer l&apos;application sur le téléphone</summary>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>iPhone (Safari) : bouton Partager, puis « Sur l&apos;écran d&apos;accueil ».</li>
          <li>Android (Chrome) : menu ⋮, puis « Installer l&apos;application ».</li>
        </ul>
      </details>
    </AuthCard>
  );
}
