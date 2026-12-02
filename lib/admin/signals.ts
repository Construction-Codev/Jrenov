import { createServiceClient } from "@/lib/supabase/server";
import type { MailboxId } from "@/lib/admin/mailboxes";

/**
 * Signale qu'une boîte a changé (mail reçu, envoyé, rangé) ou que la facturation
 * a bougé (devis signé par le client) : l'espace admin ouvert
 * sur un autre écran se rafraîchit aussitôt (Supabase Realtime). Aucun contenu
 * d'e-mail n'est écrit. Sans la table (migration non appliquée), rien ne casse :
 * la vérification automatique prend le relais.
 */
export async function signalMailbox(box: MailboxId | "facturation"): Promise<void> {
  const db = createServiceClient();
  if (!db) return;
  try {
    await db.from("admin_mail_signals").upsert({ box, changed_at: new Date().toISOString() }, { onConflict: "box" });
  } catch {
    // signal facultatif
  }
}
