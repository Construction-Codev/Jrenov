import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, configuredPassword, verifySessionToken } from "@/lib/admin/session";

/** Contrôle d'accès serveur : appelé par chaque page, action et route de l'espace admin. */
export async function isAdmin(): Promise<boolean> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  return verifySessionToken(token, configuredPassword());
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/connexion");
}
