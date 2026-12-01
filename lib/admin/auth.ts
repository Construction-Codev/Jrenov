import { redirect } from "next/navigation";
import { cache } from "react";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createSessionClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/admin/admins";

export type AdminContext = { supabase: SupabaseClient; user: User };
export type AdminCheck =
  | { status: "ok"; ctx: AdminContext }
  | { status: "unauthenticated" }
  | { status: "forbidden" }
  | { status: "not_configured" };

/**
 * Contrôle d'accès serveur, appelé par chaque page, action et route de l'espace admin :
 * utilisateur authentifié auprès de Supabase Auth ET adresse listée dans ADMIN_EMAILS.
 */
export const checkAdmin = cache(async (): Promise<AdminCheck> => {
  const supabase = await createSessionClient();
  if (!supabase) return { status: "not_configured" };
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return { status: "unauthenticated" };
  if (!isAdminEmail(data.user.email)) return { status: "forbidden" };
  return { status: "ok", ctx: { supabase, user: data.user } };
});

export async function getAdminOrNull(): Promise<AdminContext | null> {
  const check = await checkAdmin();
  return check.status === "ok" ? check.ctx : null;
}

export async function isAdmin(): Promise<boolean> {
  return (await getAdminOrNull()) !== null;
}

export async function requireAdmin(): Promise<AdminContext> {
  const check = await checkAdmin();
  if (check.status === "ok") return check.ctx;
  if (check.status === "forbidden") redirect("/admin/connexion?erreur=acces");
  if (check.status === "not_configured") redirect("/admin/connexion?erreur=configuration");
  redirect("/admin/connexion");
}
