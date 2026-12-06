import { getAdsConsent, subscribeAdsConsent, type AdsConsent } from "@/lib/consent";

/**
 * Origine des demandes (transmise à CODE-V OS avec chaque formulaire).
 *
 * À l'arrivée du visiteur, on retient ce que l'adresse et le navigateur indiquent déjà :
 * identifiant de clic Google Ads (gclid, gbraid, wbraid), paramètres UTM, page d'arrivée
 * (sans ses paramètres) et domaine du site d'où il vient. Aucune donnée personnelle.
 *
 * Conservation : en mémoire pendant la visite (navigation interne du site) ; dans le navigateur
 * (90 jours) UNIQUEMENT si le visiteur a accepté les cookies publicitaires. Sans ce
 * consentement, CODE-V OS classe la demande par origine mais ne l'envoie jamais à Google Ads.
 */

export type Attribution = {
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  landing_url?: string;
  referrer?: string;
};

export const ATTRIBUTION_STORAGE_KEY = "jrenov-origine";
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;
const CLICK_ID = /^[A-Za-z0-9_-]{10,200}$/;
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
const CLICK_KEYS = ["gclid", "gbraid", "wbraid"] as const;

const cleanText = (value: unknown, max: number): string | undefined => {
  if (typeof value !== "string") return undefined;
  const text = value.replace(/[\u0000-\u001F\u007F<>"]/g, "").trim().slice(0, max);
  return text || undefined;
};

/** Relevé de l'arrivée : adresse de la page et site précédent (ignoré s'il s'agit du site lui-même). */
export function readLanding(href: string, referrer: string, ownHost: string): Attribution {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return {};
  }
  const result: Attribution = { landing_url: `${url.origin}${url.pathname}`.slice(0, 500) };
  for (const key of CLICK_KEYS) {
    const value = url.searchParams.get(key);
    if (value && CLICK_ID.test(value)) result[key] = value;
  }
  for (const key of UTM_KEYS) {
    const value = cleanText(url.searchParams.get(key), 120);
    if (value) result[key] = value;
  }
  try {
    const from = referrer ? new URL(referrer).hostname.toLowerCase() : "";
    const own = ownHost.toLowerCase().replace(/^www\./, "");
    if (from && from.replace(/^www\./, "") !== own) result.referrer = from;
  } catch {
    // Site précédent illisible : ignoré
  }
  return result;
}

/** Garde uniquement les champs connus, au bon format (aussi utilisé côté serveur avant transmission). */
export function sanitizeAttribution(value: unknown): Attribution {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const input = value as Record<string, unknown>;
  const result: Attribution = {};
  for (const key of CLICK_KEYS) {
    const text = input[key];
    if (typeof text === "string" && CLICK_ID.test(text)) result[key] = text;
  }
  for (const key of UTM_KEYS) {
    const text = cleanText(input[key], 120);
    if (text) result[key] = text;
  }
  const landing = cleanText(input.landing_url, 500);
  if (landing && /^https:\/\/([a-z0-9-]+\.)*jrenov\.com\/[^\s?#]*$/i.test(landing)) result.landing_url = landing;
  const referrer = cleanText(input.referrer, 200)?.toLowerCase();
  if (referrer && /^([a-z0-9-]{1,63}\.)+[a-z]{2,63}$/.test(referrer)) result.referrer = referrer;
  return result;
}

/** Une arrivée « marquée » (clic d'annonce ou UTM) remplace la précédente ; sinon la première de la visite est gardée. */
const isTagged = (a: Attribution) => CLICK_KEYS.some((k) => a[k]) || UTM_KEYS.some((k) => a[k]);

let current: Attribution | null = null;

function stored(): Attribution | null {
  try {
    const raw = window.localStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at?: number; value?: unknown };
    if (typeof parsed.at !== "number" || Date.now() - parsed.at > MAX_AGE_MS) {
      window.localStorage.removeItem(ATTRIBUTION_STORAGE_KEY);
      return null;
    }
    return sanitizeAttribution(parsed.value);
  } catch {
    return null;
  }
}

function persist(): void {
  try {
    if (getAdsConsent() === "granted" && current) {
      window.localStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify({ at: Date.now(), value: current }));
    } else if (getAdsConsent() === "denied") {
      window.localStorage.removeItem(ATTRIBUTION_STORAGE_KEY);
    }
  } catch {
    // Stockage bloqué : la mémoire de la visite suffit
  }
}

/** À appeler une fois au chargement du site (composant AttributionCapture). Renvoie la fonction de désabonnement. */
export function captureAttribution(): () => void {
  if (typeof window === "undefined") return () => {};
  const landing = readLanding(window.location.href, document.referrer, window.location.hostname);
  const previous = current ?? (getAdsConsent() === "granted" ? stored() : null);
  current = previous && !isTagged(landing) ? previous : landing;
  persist();
  // Consentement donné (ou retiré) plus tard pendant la visite : on enregistre (ou on efface).
  return subscribeAdsConsent(persist);
}

/** Origine à joindre au formulaire, avec l'état du consentement publicitaire au moment de l'envoi. */
export function attributionPayload(): Attribution & { ad_consent: AdsConsent } {
  return { ...(current ?? {}), ad_consent: getAdsConsent() };
}

/** Pour les tests uniquement. */
export function resetAttributionForTests(): void {
  current = null;
}
