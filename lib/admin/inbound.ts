import { createHmac, timingSafeEqual } from "node:crypto";
import type { MailboxId } from "@/lib/admin/mailboxes";

/** Vérification Svix sur le corps brut et horodatage anti-rejeu (5 minutes). */
export function verifyResendSignature(
  rawBody: string,
  headers: { id: string | null; timestamp: string | null; signature: string | null },
  secret: string,
  now = Date.now(),
): boolean {
  if (!secret.startsWith("whsec_") || !headers.id || !headers.timestamp || !headers.signature) return false;
  if (!/^\d{10}$/.test(headers.timestamp)) return false;
  const timestampMs = Number(headers.timestamp) * 1000;
  if (!Number.isFinite(timestampMs) || Math.abs(now - timestampMs) > 300_000) return false;
  const key = Buffer.from(secret.slice(6), "base64");
  if (key.length < 16) return false;
  const expected = createHmac("sha256", key)
    .update(`${headers.id}.${headers.timestamp}.${rawBody}`, "utf8")
    .digest();
  return headers.signature.split(" ").some((version) => {
    if (!version.startsWith("v1,")) return false;
    try {
      const signature = Buffer.from(version.slice(3), "base64");
      return signature.length === expected.length && timingSafeEqual(signature, expected);
    } catch {
      return false;
    }
  });
}

/** Adresse e-mail d'un champ « Nom <adresse> » ou « adresse ». */
export function addressOf(raw: string): string {
  const match = /<([^<>]+)>\s*$/.exec(raw.trim());
  return (match ? match[1] : raw).trim().toLowerCase();
}

/** Nom affichable de l'expéditeur, sans jamais l'utiliser comme adresse. */
export function senderLabel(raw: string): string {
  const match = /^\s*"?([^"<]{1,120}?)"?\s*<[^<>]+>\s*$/.exec(raw);
  return (match ? match[1].trim() : addressOf(raw)).slice(0, 120) || "Expéditeur inconnu";
}

/** Onglet concerné : la boîte de prospection si elle figure parmi les destinataires, sinon la boîte principale. */
export function mailboxForRecipients(recipients: string[], prospectionAddress: string | null): MailboxId {
  const list = recipients.map(addressOf);
  return prospectionAddress && list.includes(prospectionAddress.toLowerCase()) ? "prospection" : "boite";
}
