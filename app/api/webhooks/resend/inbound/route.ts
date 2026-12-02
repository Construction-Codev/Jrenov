import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { getMailboxConfig, MAILBOX_LABELS } from "@/lib/admin/mailboxes";
import { mailboxForRecipients, senderLabel, verifyResendSignature } from "@/lib/admin/inbound";
import { notifyAdminsLater } from "@/lib/admin/push";
import { signalMailbox } from "@/lib/admin/signals";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Signal « nouveau mail » : Infomaniak redirige une copie de chaque mail reçu vers
 * l'adresse de réception Resend ; Resend appelle ce webhook (signature Svix vérifiée)
 * et on notifie le téléphone de Jason (et l'espace admin ouvert, en direct). Le mail lui-même reste dans la boîte Infomaniak :
 * rien n'est stocké ici, à part l'identifiant de l'événement (anti-doublon).
 */
export async function POST(request: Request) {
  const secret = process.env.RESEND_INBOUND_WEBHOOK_SECRET?.trim();
  if (!secret) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  const raw = await request.text();
  if (raw.length > 512_000) return NextResponse.json({ error: "too_large" }, { status: 413 });
  const headers = {
    id: request.headers.get("svix-id"),
    timestamp: request.headers.get("svix-timestamp"),
    signature: request.headers.get("svix-signature"),
  };
  if (!verifyResendSignature(raw, headers, secret)) return NextResponse.json({ error: "invalid_signature" }, { status: 401 });

  let event: { type?: unknown; data?: { from?: unknown; to?: unknown; subject?: unknown } };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  if (event.type !== "email.received") return NextResponse.json({ ignored: true });

  // Anti-doublon : Resend peut renvoyer le même événement.
  const db = createServiceClient();
  if (db) {
    const insert = await db.from("inbound_webhook_events").insert({ id: String(headers.id).slice(0, 200) });
    if (insert.error?.code === "23505") return NextResponse.json({ duplicate: true });
  }

  const from = typeof event.data?.from === "string" ? event.data.from : "";
  const to = Array.isArray(event.data?.to) ? event.data.to.filter((v): v is string => typeof v === "string") : [];
  const subject = typeof event.data?.subject === "string" && event.data.subject.trim() ? event.data.subject : "(sans objet)";
  const box = mailboxForRecipients(to, getMailboxConfig("prospection")?.address ?? null);
  notifyAdminsLater({
    title: box === "prospection" ? `Réponse de prospection · ${senderLabel(from)}` : `Nouveau mail · ${senderLabel(from)}`,
    body: subject,
    url: `/admin/${box}`,
    tag: `${box}-${MAILBOX_LABELS[box]}`,
  });
  // Espace admin ouvert : la liste se met à jour aussitôt.
  await signalMailbox(box);
  return NextResponse.json({ ok: true });
}
