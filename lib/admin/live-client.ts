import { createBrowserClient } from "@supabase/ssr";
import type { RealtimeChannel, SupabaseClient } from "@supabase/supabase-js";

/**
 * Écoute partagée des signaux de la messagerie (une seule connexion Realtime pour
 * toute la page : menu, liste des messages, tableau de bord).
 */

type Listener = (box: string) => void;
type StatusListener = (live: boolean) => void;

const listeners = new Set<Listener>();
const statusListeners = new Set<StatusListener>();
let client: SupabaseClient | null = null;
let channel: RealtimeChannel | null = null;
let live = false;
let stopTimer: ReturnType<typeof setTimeout> | null = null;

function setLive(next: boolean) {
  if (live === next) return;
  live = next;
  for (const fn of statusListeners) fn(next);
}

function start() {
  if (channel) return;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return;
  client ??= createBrowserClient(url, key);
  channel = client
    .channel("admin-mail-signals")
    .on("postgres_changes", { event: "*", schema: "public", table: "admin_mail_signals" }, (payload) => {
      const row = (payload.new ?? {}) as { box?: unknown };
      const box = typeof row.box === "string" ? row.box : "";
      for (const fn of listeners) fn(box);
    })
    .subscribe((status) => setLive(status === "SUBSCRIBED"));
}

function stop() {
  if (!channel || !client) return;
  void client.removeChannel(channel);
  channel = null;
  setLive(false);
}

/** Abonnement aux changements ; renvoie la fonction de désabonnement. */
export function onMailSignal(listener: Listener, onStatus?: StatusListener): () => void {
  if (stopTimer) {
    clearTimeout(stopTimer);
    stopTimer = null;
  }
  listeners.add(listener);
  if (onStatus) {
    statusListeners.add(onStatus);
    onStatus(live);
  }
  start();
  return () => {
    listeners.delete(listener);
    if (onStatus) statusListeners.delete(onStatus);
    // Navigation entre pages : la connexion est gardée un instant pour être réutilisée.
    if (listeners.size === 0) stopTimer = setTimeout(stop, 5_000);
  };
}
