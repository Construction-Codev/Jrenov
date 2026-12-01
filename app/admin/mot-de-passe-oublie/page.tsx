import { AuthCard, ResetRequestForm } from "@/components/admin/AuthForms";

export const metadata = { title: "Mot de passe oublié" };

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Mot de passe oublié" subtitle="Vous recevrez un lien pour choisir un nouveau mot de passe.">
      <ResetRequestForm />
    </AuthCard>
  );
}
