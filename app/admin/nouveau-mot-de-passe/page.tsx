import { redirect } from "next/navigation";
import { createSessionClient } from "@/lib/supabase/server";
import { AuthCard, NewPasswordForm } from "@/components/admin/AuthForms";

export const metadata = { title: "Nouveau mot de passe" };

export default async function NewPasswordPage() {
  const supabase = await createSessionClient();
  const { data } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  if (!data.user) redirect("/admin/connexion?erreur=lien");
  return (
    <AuthCard title="Nouveau mot de passe" subtitle={data.user.email ?? undefined}>
      <NewPasswordForm />
    </AuthCard>
  );
}
