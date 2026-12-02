import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

/**
 * Supabase de l'espace admin uniquement (connexion de Jason, abonnements aux
 * notifications). Le site public n'utilise pas Supabase. Les e-mails restent
 * dans les boîtes Infomaniak : rien de leur contenu n'est stocké ici.
 */

export function supabasePublicEnv(env: Record<string, string | undefined> = process.env): { url: string; key: string } | null {
  const url = env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = (env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? env.NEXT_PUBLIC_SUPABASE_ANON_KEY)?.trim();
  return url && key ? { url, key } : null;
}

/** Client lié à la session de l'utilisateur (cookies). */
export async function createSessionClient(): Promise<SupabaseClient | null> {
  // Lecture des cookies en premier : les pages admin restent rendues à chaque requête,
  // même lors d'un build sans variables Supabase.
  const cookieStore = await cookies();
  const env = supabasePublicEnv();
  if (!env) return null;
  return createServerClient(env.url, env.key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) cookieStore.set(name, value, options);
        } catch {
          // Appel depuis un Server Component : le proxy rafraîchit la session.
        }
      },
    },
  });
}

/** Clé secrète (contourne RLS) : uniquement côté serveur, après contrôle d'accès ou signature vérifiée. */
export function createServiceClient(): SupabaseClient | null {
  const env = supabasePublicEnv();
  const secret = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!env || !secret) return null;
  return createClient(env.url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
}
