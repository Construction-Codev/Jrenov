import { createHash, createHmac, scryptSync, timingSafeEqual } from "node:crypto";

/**
 * Session de l'espace admin : un seul compte (Jason), mot de passe dans la
 * variable d'environnement ADMIN_PASSWORD. Le cookie contient seulement une
 * date d'expiration signée par une clé dérivée du mot de passe : changer le
 * mot de passe dans Vercel déconnecte donc toutes les sessions ouvertes.
 */

export const ADMIN_COOKIE = "jrenov_admin";
export const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000;
/** En dessous, l'espace reste fermé (mot de passe trop faible ou absent). */
export const MIN_PASSWORD_LENGTH = 12;

const keyCache = new Map<string, Buffer>();

function sessionKey(password: string): Buffer {
  const cacheKey = createHash("sha256").update(password).digest("hex");
  let key = keyCache.get(cacheKey);
  if (!key) {
    key = scryptSync(password, "jrenov-admin-session-v1", 32);
    keyCache.clear();
    keyCache.set(cacheKey, key);
  }
  return key;
}

export function configuredPassword(env: Record<string, string | undefined> = process.env): string | null {
  const value = env.ADMIN_PASSWORD;
  return value && value.length >= MIN_PASSWORD_LENGTH ? value : null;
}

/** Comparaison à temps constant, quelle que soit la longueur saisie. */
export function passwordMatches(input: string, expected: string): boolean {
  const a = createHash("sha256").update(input, "utf8").digest();
  const b = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(a, b) && input.length === expected.length;
}

function sign(payload: string, password: string): string {
  return createHmac("sha256", sessionKey(password)).update(payload).digest("base64url");
}

export function createSessionToken(password: string, now = Date.now()): string {
  const payload = `v1.${now + SESSION_DURATION_MS}`;
  return `${payload}.${sign(payload, password)}`;
}

export function verifySessionToken(token: string | undefined, password: string | null, now = Date.now()): boolean {
  if (!token || !password || token.length > 200) return false;
  const match = /^(v1\.(\d{13}))\.([A-Za-z0-9_-]{43})$/.exec(token);
  if (!match) return false;
  const [, payload, expiry, signature] = match;
  if (Number(expiry) <= now) return false;
  const expected = Buffer.from(sign(payload, password));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
