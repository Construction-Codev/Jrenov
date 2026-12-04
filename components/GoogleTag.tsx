"use client";

import Script from "next/script";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import {
  getAdsConsent, subscribeAdsConsent,
  getAnalyticsConsent, subscribeAnalyticsConsent,
} from "@/lib/consent";
import { GOOGLE_ADS_ID } from "@/lib/google-ads";
import { GA4_MEASUREMENT_ID } from "@/lib/google-analytics";
import { queueGoogleTagCommand } from "@/lib/google-tag-queue";

/**
 * Google Ads et GA4 partagent UNE SEULE bibliothèque gtag.js.
 *
 * Mode de consentement avancé pour Google Ads : la balise est chargée dès l'arrivée,
 * avec tous les consentements à « refusé ». Tant que le visiteur n'a pas accepté la
 * publicité, Google ne dépose ni ne lit aucun cookie (ad_storage refusé), masque les
 * données publicitaires (ads_data_redaction) et ne reçoit que des signaux sans cookie,
 * qui lui servent à modéliser les conversions. Le gclid est conservé dans les liens
 * internes (url_passthrough) plutôt que dans un cookie.
 *
 * GA4 reste en mode de base : configuré uniquement après accord à la mesure d'audience.
 * Chaque finalité reste indépendante (publicitaire vs. mesure d'audience).
 */
export default function GoogleTag() {
  const ads = useSyncExternalStore(subscribeAdsConsent, getAdsConsent, () => "unknown");
  const analytics = useSyncExternalStore(subscribeAnalyticsConsent, getAnalyticsConsent, () => "unknown");
  const pathname = usePathname();

  const allowAds = ads === "granted";
  const allowAnalytics = analytics === "granted" && GA4_MEASUREMENT_ID !== null;
  const initialized = useRef(false);
  const configured = useRef({ analytics: false });
  const lastPage = useRef<string | null>(null);

  useEffect(() => {
    window.dataLayer ??= [];
    window.gtag ??= queueGoogleTagCommand;

    if (!initialized.current) {
      // Baseline « refus » avant toute configuration du tag.
      window.gtag("consent", "default", {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
      window.gtag("set", "ads_data_redaction", true);
      window.gtag("set", "url_passthrough", true);
      window.gtag("js", new Date());
    }

    // Valeurs lues dans le navigateur : à l'hydratation, l'état React vaut encore « inconnu ».
    const adsNow = getAdsConsent() === "granted";
    const analyticsNow = getAnalyticsConsent() === "granted" && GA4_MEASUREMENT_ID !== null;
    window.gtag("consent", "update", {
      analytics_storage: analyticsNow ? "granted" : "denied",
      ad_storage: adsNow ? "granted" : "denied",
      ad_user_data: adsNow ? "granted" : "denied",
      ad_personalization: adsNow ? "granted" : "denied",
    });

    if (!initialized.current) {
      // Après le choix déjà enregistré : signaux sans cookie tant que la publicité
      // n'est pas acceptée (mode avancé), suivi complet sinon.
      window.gtag("config", GOOGLE_ADS_ID);
      initialized.current = true;
    }

    if (allowAnalytics && GA4_MEASUREMENT_ID && !configured.current.analytics) {
      window.gtag("config", GA4_MEASUREMENT_ID, { send_page_view: false });
      configured.current.analytics = true;
    }

    if (allowAnalytics && GA4_MEASUREMENT_ID) {
      // Ne jamais transmettre de paramètres libres susceptibles de contenir des données personnelles.
      const url = new URL(window.location.href);
      const allowedParams = new Set(["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "gbraid", "wbraid"]);
      for (const key of [...url.searchParams.keys()]) {
        if (!allowedParams.has(key)) url.searchParams.delete(key);
      }
      url.hash = "";
      const location = url.toString();
      // Page vue initiale et changements de routes Next.js, sans doublon.
      if (lastPage.current !== location) {
        window.gtag("event", "page_view", {
          send_to: GA4_MEASUREMENT_ID,
          page_location: location,
          page_path: pathname,
        });
        lastPage.current = location;
      }
    } else {
      lastPage.current = null;
    }
  }, [allowAds, allowAnalytics, pathname]);

  return (
    <Script
      id="google-shared-gtag"
      src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`}
      strategy="afterInteractive"
    />
  );
}
