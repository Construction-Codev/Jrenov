import { createECDH, hkdfSync } from "node:crypto";
import { after } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { adminEmails } from "@/lib/admin/admins";
import { b64url, endpointHash, sendWebPush, type VapidKeys } from "@/lib/admin/web-push";

export type AdminPush = { title: string; body: string; url: string; tag?: string };

/**
 * Clés VAPID dérivées de la clé secrète Supabase (aucune variable de plus à gérer).
 * Changer la clé secrète Supabase invalide les abonnements : il suffit alors de
 * réactiver les notifications sur le téléphone.
 */
export function vapidKeys(env: Record<string, string | undefined> = process.env): VapidKeys | null {
  const secret = env.SUPABASE_SECRET_KEY?.trim();
  if (!secret) return null;
  const privateKey = Buffer.from(hkdfSync("sha256", secret, "jrenov-admin-vapid-v1", "vapid-p256", 32));
  const ecdh = createECDH("prime256v1");
  ecdh.setPrivateKey(privateKey);
  return { publicKey: b64url(ecdh.getPublicKey()), privateKey: b64url(privateKey), subject: "mailto:contact@jrenov.com" };
}

const clip = (value: string, max: number) => {
  const flat = value.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
};

/**
 * Notifie les téléphones des comptes admin, et d'eux seuls : l'adresse du compte
 * est revérifiée dans ADMIN_EMAILS à chaque envoi. Abonnements expirés supprimés. Jamais bloquant.
 */
export async function notifyAdmins(push: AdminPush, options: { onlyUserId?: string } = {}): Promise<{ sent: number; removed: number; failed: number }> {
  const report = { sent: 0, removed: 0, failed: 0 };
  const keys = vapidKeys();
  const db = createServiceClient();
  const allowed = adminEmails();
  if (!keys || !db || allowed.length === 0) return report;
  try {
    let query = db.from("admin_push_subscriptions").select("id, endpoint, p256dh, auth, failure_count").in("email", allowed).limit(50);
    if (options.onlyUserId) query = query.eq("user_id", options.onlyUserId);
    const subs = await query;
    if (subs.error) throw subs.error;
    const payload = {
      title: clip(push.title, 80),
      body: clip(push.body, 140),
      url: push.url.startsWith("/admin") ? push.url : "/admin/boite",
      tag: push.tag ? clip(push.tag, 64) : undefined,
    };
    await Promise.all((subs.data ?? []).map(async (sub) => {
      const status = await sendWebPush({ endpoint: sub.endpoint as string, p256dh: sub.p256dh as string, auth: sub.auth as string }, payload, keys);
      if (status >= 200 && status < 300) {
        report.sent += 1;
        await db.from("admin_push_subscriptions").update({ last_success_at: new Date().toISOString(), failure_count: 0 }).eq("id", sub.id);
      } else if (status === 404 || status === 410 || status === 400 || status === 403 || Number(sub.failure_count) >= 9) {
        report.removed += 1;
        await db.from("admin_push_subscriptions").delete().eq("id", sub.id);
      } else {
        report.failed += 1;
        await db.from("admin_push_subscriptions").update({ failure_count: Number(sub.failure_count) + 1 }).eq("id", sub.id);
        console.warn("[push] envoi échoué", JSON.stringify({ status, sub: endpointHash(sub.endpoint as string) }));
      }
    }));
  } catch (error) {
    console.error("[push] notification impossible", error instanceof Error ? error.name : "Error");
  }
  return report;
}

/** Envoi après la réponse HTTP (Resend n'attend pas). */
export function notifyAdminsLater(push: AdminPush) {
  try {
    after(() => notifyAdmins(push));
  } catch {
    void notifyAdmins(push);
  }
}
