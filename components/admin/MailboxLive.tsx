"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { onMailSignal } from "@/lib/admin/live-client";

/** Secours sans connexion en direct, et contrôle de sécurité avec. */
const FALLBACK_MS = 15_000;
const SAFETY_MS = 60_000;
const DEBOUNCE_MS = 600;

/**
 * Tient la liste à jour sans recharger la page :
 * - en direct : un mail reçu (webhook), envoyé ou rangé sur un autre écran
 *   rafraîchit la liste en une seconde (Supabase Realtime) ;
 * - à défaut, vérification légère de la boîte toutes les 15 s (onglet visible) ;
 * - vérification au retour sur l'application.
 * La liste n'est recalculée que si quelque chose a changé ; le nombre de non
 * lus s'affiche dans le titre, comme une messagerie.
 */
export default function MailboxLive({ box, unseen }: { box: string; unseen: number }) {
  const router = useRouter();
  const version = useRef<string | null>(null);
  const [live, setLive] = useState(false);

  const check = useCallback(async () => {
    if (document.visibilityState !== "visible") return;
    try {
      const response = await fetch(`/admin/${box}/etat`, { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as { version?: string };
      if (typeof data.version !== "string") return;
      const changed = version.current !== null && version.current !== data.version;
      version.current = data.version;
      if (changed) router.refresh();
    } catch {
      // réseau indisponible : nouvel essai au prochain passage
    }
  }, [box, router]);

  useEffect(() => {
    let debounce: ReturnType<typeof setTimeout> | null = null;
    void check();
    const unsubscribe = onMailSignal((signalBox) => {
      if (signalBox && signalBox !== box) return;
      if (debounce) clearTimeout(debounce);
      debounce = setTimeout(() => void check(), DEBOUNCE_MS);
    }, setLive);
    document.addEventListener("visibilitychange", check);
    return () => {
      if (debounce) clearTimeout(debounce);
      unsubscribe();
      document.removeEventListener("visibilitychange", check);
    };
  }, [box, check]);

  useEffect(() => {
    const timer = setInterval(() => void check(), live ? SAFETY_MS : FALLBACK_MS);
    return () => clearInterval(timer);
  }, [live, check]);

  useEffect(() => {
    const base = document.title.replace(/^\(\d+\)\s*/, "");
    document.title = unseen > 0 ? `(${unseen}) ${base}` : base;
  }, [unseen]);

  return (
    <p className="inline-flex items-center gap-2 text-xs text-slate-500" aria-live="polite">
      <span aria-hidden className={`h-2 w-2 rounded-full ${live ? "bg-emerald-500" : "bg-amber-400"}`} />
      {live ? "Mise à jour en direct" : "Vérification automatique toutes les 15 secondes"}
    </p>
  );
}
