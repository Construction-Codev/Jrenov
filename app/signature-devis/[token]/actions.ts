"use server";

import { headers } from "next/headers";
import { createServiceClient } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp, rateLimitKey } from "@/lib/form-security/rate-limit";
import { confirmSignature, sendCode, validToken } from "@/lib/billing/signature";

export type SignState = { error: string } | { message: string } | { signed: true } | null;

async function tooMany(form: string, limit: number): Promise<boolean> {
  const ip = getClientIp(await headers());
  return !checkRateLimit(rateLimitKey(form, ip), { limit, windowMs: 15 * 60 * 1000 }).ok;
}

export async function requestCodeAction(_prev: SignState, formData: FormData): Promise<SignState> {
  const token = String(formData.get("token") ?? "");
  if (!validToken(token)) return { error: "Lien invalide." };
  if (await tooMany("signature-code", 10)) return { error: "Trop de demandes. Réessayez dans quelques minutes." };
  const db = createServiceClient();
  if (!db) return { error: "Service momentanément indisponible." };
  const result = await sendCode(db, token);
  return result.ok ? { message: "Code envoyé. Consultez votre boîte e-mail (pensez aux indésirables)." } : { error: result.error };
}

export async function signAction(_prev: SignState, formData: FormData): Promise<SignState> {
  const token = String(formData.get("token") ?? "");
  if (!validToken(token)) return { error: "Lien invalide." };
  if (await tooMany("signature-confirm", 20)) return { error: "Trop d'essais. Réessayez dans quelques minutes." };
  const db = createServiceClient();
  if (!db) return { error: "Service momentanément indisponible." };
  const h = await headers();
  const result = await confirmSignature(db, token, {
    code: String(formData.get("code") ?? ""), name: String(formData.get("name") ?? ""), mention: String(formData.get("mention") ?? ""),
    place: String(formData.get("place") ?? ""), consent: formData.get("consent") === "on", ip: getClientIp(h), userAgent: h.get("user-agent"),
  });
  return result.ok ? { signed: true } : { error: result.error };
}
