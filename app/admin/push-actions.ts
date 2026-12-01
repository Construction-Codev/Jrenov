"use server";

import { getAdminOrNull } from "@/lib/admin/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { fromB64url, isAllowedPushEndpoint } from "@/lib/admin/web-push";
import { notifyAdmins } from "@/lib/admin/push";

type Result = { ok: true; sent?: number } | { ok: false; error: string };

const B64 = /^[A-Za-z0-9_-]+$/;

export async function subscribePush(input: { endpoint?: unknown; p256dh?: unknown; auth?: unknown; label?: unknown }): Promise<Result> {
  const ctx = await getAdminOrNull();
  if (!ctx) return { ok: false, error: "Session expirée, reconnectez-vous." };
  const endpoint = typeof input.endpoint === "string" ? input.endpoint : "";
  const p256dh = typeof input.p256dh === "string" ? input.p256dh : "";
  const auth = typeof input.auth === "string" ? input.auth : "";
  if (!isAllowedPushEndpoint(endpoint)) return { ok: false, error: "Service de notifications non reconnu." };
  if (!B64.test(p256dh) || !B64.test(auth) || p256dh.length > 200 || auth.length > 100) return { ok: false, error: "Clé de notification invalide." };
  const key = fromB64url(p256dh);
  if (key.length !== 65 || key[0] !== 4 || fromB64url(auth).length < 16) return { ok: false, error: "Clé de notification invalide." };
  const db = createServiceClient();
  if (!db) return { ok: false, error: "Base non configurée." };
  const { data } = await ctx.supabase.auth.getClaims();
  const sessionId = typeof data?.claims?.session_id === "string" ? data.claims.session_id.slice(0, 100) : null;
  const label = typeof input.label === "string" ? input.label.slice(0, 120) : "";
  const removed = await db.from("admin_push_subscriptions").delete().eq("endpoint", endpoint);
  const inserted = removed.error ? removed : await db.from("admin_push_subscriptions").insert({
    user_id: ctx.user.id,
    email: (ctx.user.email ?? "").toLowerCase(),
    session_id: sessionId,
    endpoint,
    p256dh,
    auth,
    device_label: label,
  });
  return inserted.error ? { ok: false, error: "Enregistrement impossible, réessayez." } : { ok: true };
}

export async function unsubscribePush(endpoint: unknown): Promise<Result> {
  const ctx = await getAdminOrNull();
  if (!ctx) return { ok: false, error: "Session expirée, reconnectez-vous." };
  if (typeof endpoint !== "string" || endpoint.length > 1000) return { ok: false, error: "Requête invalide." };
  const db = createServiceClient();
  if (!db) return { ok: false, error: "Base non configurée." };
  await db.from("admin_push_subscriptions").delete().eq("endpoint", endpoint).eq("user_id", ctx.user.id);
  return { ok: true };
}

export async function sendTestPush(): Promise<Result> {
  const ctx = await getAdminOrNull();
  if (!ctx) return { ok: false, error: "Session expirée, reconnectez-vous." };
  const report = await notifyAdmins(
    { title: "Notifications activées", body: "Vous serez prévenu ici des nouveaux e-mails Jrenov.", url: "/admin/boite", tag: "test" },
    { onlyUserId: ctx.user.id },
  );
  return { ok: true, sent: report.sent };
}
