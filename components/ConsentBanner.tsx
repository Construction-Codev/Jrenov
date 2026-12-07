"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  CONSENT_OPEN_EVENT,
  getAdsConsent,
  setAdsConsent,
  subscribeAdsConsent,
  getAnalyticsConsent,
  setAnalyticsConsent,
  subscribeAnalyticsConsent,
  type AdsConsent,
} from "@/lib/consent";
import { GA4_MEASUREMENT_ID } from "@/lib/google-analytics";

/**
 * Préférences de consentement par finalité. L'ancien choix Google Ads reste
 * inchangé ; il n'autorise pas automatiquement Google Analytics 4.
 * Rien de Google ne se charge si les deux finalités sont refusées/inconnues.
 */
export default function ConsentBanner() {
  const ads = useSyncExternalStore<AdsConsent | "ssr">(subscribeAdsConsent, getAdsConsent, () => "ssr");
  const analytics = useSyncExternalStore<AdsConsent | "ssr">(subscribeAnalyticsConsent, getAnalyticsConsent, () => "ssr");
  const ga4Active = GA4_MEASUREMENT_ID !== null;
  const [reopened, setReopened] = useState(false);
  // Sur mobile, le détail par finalité est replié : le bandeau reste court et ne masque
  // pas les boutons d'appel de la page. Il est toujours affiché à partir de « sm ».
  const [details, setDetails] = useState(false);
  const [selection, setSelection] = useState<{ ads: boolean; analytics: boolean } | null>(null);
  const allowAds = selection?.ads ?? ads === "granted";
  const allowAnalytics = selection?.analytics ?? analytics === "granted";

  useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener(CONSENT_OPEN_EVENT, open);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, open);
  }, []);

  if (ads === "ssr" || analytics === "ssr") return null;
  if (ads !== "unknown" && (!ga4Active || analytics !== "unknown") && !reopened) return null;

  const choose = (adValue: boolean, analyticsValue: boolean) => {
    setAdsConsent(adValue);
    if (ga4Active) setAnalyticsConsent(analyticsValue);
    setSelection(null);
    setReopened(false);
    setDetails(false);
  };
  const actionClass =
    "min-h-11 rounded-lg bg-slate-100 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-white focus-visible:ring-2 focus-visible:ring-amber-400";

  return (
    <div role="region" aria-label="Préférences de cookies" className="border-t-4 border-amber-500 bg-slate-900 text-slate-100">
      <div className="mx-auto max-w-7xl space-y-2 px-4 py-2 sm:space-y-3 sm:px-6 sm:py-4">
        <div className="flex flex-wrap items-center justify-between gap-2 sm:items-start sm:gap-3">
          <div className="max-w-3xl space-y-1">
            <p className="hidden text-base font-bold text-white sm:block">Choisissez les cookies autorisés</p>
            <p className="text-xs leading-snug text-slate-200 sm:text-sm sm:leading-relaxed">
              Cookies Google uniquement avec votre accord.{" "}
              <span className="hidden sm:inline">
                {ga4Active
                  ? "Vous pouvez autoriser la mesure d’audience sans autoriser la publicité, ou l’inverse."
                  : "Vous pouvez refuser ou accepter la mesure des conversions publicitaires."}{" "}
              </span>
              <Link href="/mentions-legales#cookies" className="underline hover:text-amber-400">En savoir plus</Link>
            </p>
          </div>
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <button type="button" onClick={() => choose(false, false)} className={`${actionClass} flex-1 sm:flex-none`}>Tout refuser</button>
            <button
              type="button"
              onClick={() => setDetails(true)}
              aria-expanded={details}
              className={`${details ? "hidden" : ""} min-h-11 rounded-lg px-2 py-2 text-sm font-semibold text-slate-200 underline underline-offset-2 hover:text-white sm:hidden`}
            >
              Choisir
            </button>
            <button type="button" onClick={() => choose(allowAds, allowAnalytics)} className={`${actionClass} ${details ? "flex-1" : "hidden"} sm:block sm:flex-none`}>Enregistrer</button>
            <button type="button" onClick={() => choose(true, true)} className={`${actionClass} flex-1 sm:flex-none`}>Tout accepter</button>
          </div>
        </div>
        <div className={`${details ? "flex" : "hidden"} flex-wrap gap-x-6 gap-y-2 text-sm sm:flex`}>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              aria-label="Autoriser les cookies publicitaires Google Ads"
              type="checkbox"
              checked={allowAds}
              onChange={(e) => setSelection({ ads: e.currentTarget.checked, analytics: allowAnalytics })}
              className="h-4 w-4 accent-amber-500"
            />
            Publicité Google Ads (mesure des conversions)
          </label>
          {ga4Active && (
            <label className="flex cursor-pointer items-center gap-2">
              <input
                aria-label="Autoriser les cookies Google Analytics 4"
                type="checkbox"
                checked={allowAnalytics}
                onChange={(e) => setSelection({ ads: allowAds, analytics: e.currentTarget.checked })}
                className="h-4 w-4 accent-amber-500"
              />
              Mesure d&apos;audience Google Analytics 4
            </label>
          )}
        </div>
      </div>
    </div>
  );
}
