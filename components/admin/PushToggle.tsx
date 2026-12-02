"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { Bell, BellOff, BellRing } from "lucide-react";
import { sendTestPush, subscribePush, unsubscribePush } from "@/app/admin/push-actions";

type State = "loading" | "unavailable" | "unsupported" | "ios-install" | "denied" | "off" | "on";

const SW_URL = "/admin-app/sw.js";
const SCOPE = "/admin/";

function keyBytes(base64url: string): Uint8Array {
  const pad = "=".repeat((4 - (base64url.length % 4)) % 4);
  const raw = atob((base64url + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

function isIos() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches
    || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

/** Libellé de l'appareil (iPhone · Safari, Android · Chrome…). */
function deviceLabel() {
  const ua = navigator.userAgent;
  const device = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) || isIos() ? "iPad" : /Android/.test(ua) ? "Android"
    : /Mac/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows" : "Appareil";
  const browser = /Edg\//.test(ua) ? "Edge" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "";
  return `${device}${browser ? ` · ${browser}` : ""}`;
}

/**
 * Notifications sur cet appareil (PWA). N'apparaît que dans l'administration :
 * l'abonnement est enregistré par une action réservée aux comptes admin, et
 * le serveur ne notifie que les adresses encore autorisées.
 */
export default function PushToggle({ publicKey }: { publicKey: string | null }) {
  const [state, setState] = useState<State>("loading");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const registration = useCallback(
    () => navigator.serviceWorker.register(SW_URL, { scope: SCOPE }),
    [],
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!publicKey) return setState("unavailable");
      const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
      if (!supported) return setState(isIos() && !isStandalone() ? "ios-install" : "unsupported");
      if (Notification.permission === "denied") return setState("denied");
      try {
        const reg = await registration();
        const sub = await reg.pushManager.getSubscription();
        if (cancelled) return;
        if (sub) {
          // Resynchronise l'abonnement (clés, session) sans bruit.
          const json = sub.toJSON();
          void subscribePush({ endpoint: sub.endpoint, p256dh: json.keys?.p256dh, auth: json.keys?.auth, label: deviceLabel() });
        }
        setState(sub ? "on" : "off");
      } catch {
        if (!cancelled) setState("unsupported");
      }
    })();
    return () => { cancelled = true; };
  }, [publicKey, registration]);

  const enable = () => start(async () => {
    setMessage(null);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setState(permission === "denied" ? "denied" : "off");
        return;
      }
      const reg = await registration();
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(publicKey!) as BufferSource });
      const json = sub.toJSON();
      const result = await subscribePush({ endpoint: sub.endpoint, p256dh: json.keys?.p256dh, auth: json.keys?.auth, label: deviceLabel() });
      if (!result.ok) {
        await sub.unsubscribe();
        setMessage(result.error);
        return;
      }
      setState("on");
      setMessage("Notifications activées sur cet appareil.");
    } catch {
      setMessage("Activation impossible sur cet appareil.");
    }
  });

  const disable = () => start(async () => {
    setMessage(null);
    try {
      const reg = await registration();
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await unsubscribePush(sub.endpoint);
        await sub.unsubscribe();
      }
      setState("off");
    } catch {
      setMessage("Désactivation impossible, réessayez.");
    }
  });

  const test = () => start(async () => {
    const result = await sendTestPush();
    setMessage(!result.ok ? result.error : (result.sent ?? 0) > 0
      ? "Notification de test envoyée."
      : "Aucun appareil n'a reçu la notification : désactivez puis réactivez.");
  });

  if (state === "loading" || state === "unavailable") return null;

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
      {state === "on" && (
        <>
          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700"><BellRing className="h-4 w-4" aria-hidden /> Notifications activées</span>
          <button type="button" className="rounded-md px-2 py-1 font-medium text-slate-700 underline disabled:opacity-50" disabled={pending} onClick={test}>Tester</button>
          <button type="button" className="rounded-md px-2 py-1 font-medium text-slate-700 underline disabled:opacity-50" disabled={pending} onClick={disable}>Désactiver</button>
        </>
      )}
      {state === "off" && (
        <button type="button" className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 font-semibold text-slate-800 ring-1 ring-slate-300 disabled:opacity-50" disabled={pending} onClick={enable}>
          <Bell className="h-4 w-4" aria-hidden /> Activer les notifications
        </button>
      )}
      {state === "denied" && (
        <span className="inline-flex items-center gap-1"><BellOff className="h-4 w-4" aria-hidden />
          Notifications bloquées : autorisez-les dans les réglages du navigateur.</span>
      )}
      {state === "ios-install" && (
        <span className="inline-flex items-center gap-1"><Bell className="h-4 w-4" aria-hidden />
          Pour les notifications sur iPhone : Partager → « Sur l&apos;écran d&apos;accueil », puis ouvrez l&apos;application.</span>
      )}
      {state === "unsupported" && <span>Notifications non prises en charge par ce navigateur.</span>}
      {message && <span role="status" className="basis-full">{message}</span>}
    </div>
  );
}
