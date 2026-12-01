import { MailboxError } from "@/lib/admin/mail-client";

const TEXT: Record<MailboxError["kind"], string> = {
  unauthorized: "La boîte refuse l'identifiant ou le mot de passe enregistrés. Il faut vérifier la configuration.",
  unavailable: "Le serveur mail ne répond pas pour le moment. Réessayez dans un instant.",
  not_found: "Ce message est introuvable (il a peut-être été supprimé ou déplacé).",
  too_large: "Ce message est trop volumineux pour être affiché ici. Ouvrez-le dans votre application mail.",
};

export function mailboxErrorText(error: unknown): string {
  return error instanceof MailboxError ? TEXT[error.kind] : "Une erreur est survenue en lisant la boîte.";
}

export function Notice({ children, tone = "warning" }: { children: React.ReactNode; tone?: "warning" | "success" }) {
  const style = tone === "success" ? "bg-emerald-50 text-emerald-900 ring-emerald-200" : "bg-amber-50 text-amber-900 ring-amber-200";
  return <p role="status" className={`rounded-xl p-4 text-sm ring-1 ${style}`}>{children}</p>;
}
