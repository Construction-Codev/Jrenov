"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

const INTERVAL_MS = 30_000;

/**
 * Tient la liste à jour sans recharger la page : vérification légère de la
 * réception toutes les 30 s (onglet visible) et au retour sur l'application ;
 * la liste n'est recalculée que si quelque chose a changé. Affiche aussi le
 * nombre de non lus dans le titre, comme une messagerie.
 */
export default function MailboxLive({ box, unseen }: { box: string; unseen: number }) {
  const router = useRouter();
  const version = useRef<string | null>(null);

  useEffect(() => {
    let stopped = false;
    const check = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const response = await fetch(`/admin/${box}/etat`, { cache: "no-store" });
        if (!response.ok || stopped) return;
        const data = (await response.json()) as { version?: string };
        if (typeof data.version !== "string") return;
        const changed = version.current !== null && version.current !== data.version;
        version.current = data.version;
        if (changed) router.refresh();
      } catch {
        // réseau indisponible : nouvel essai au prochain passage
      }
    };
    void check();
    const timer = setInterval(check, INTERVAL_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [box, router]);

  useEffect(() => {
    const base = document.title.replace(/^\(\d+\)\s*/, "");
    document.title = unseen > 0 ? `(${unseen}) ${base}` : base;
  }, [unseen]);

  return null;
}
