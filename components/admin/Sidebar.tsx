"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { onMailSignal } from "@/lib/admin/live-client";
import {
  ExternalLink, FileText, Gauge, Images, Inbox, LogOut, MailCheck, Menu, Newspaper, Receipt, Send, Settings, Users, X,
} from "lucide-react";
import { logout } from "@/app/admin/actions";

type Item = { href: string; label: string; icon: typeof Gauge; exact?: boolean; badge?: "boite" | "prospection" };
type Group = { group: string };

const NAV: (Item | Group)[] = [
  { href: "/admin", label: "Tableau de bord", icon: Gauge, exact: true },
  { group: "Messagerie" },
  { href: "/admin/boite", label: "Boîte principale", icon: Inbox, badge: "boite" },
  { href: "/admin/prospection", label: "Prospection", icon: Send, badge: "prospection" },
  { group: "Gestion" },
  { href: "/admin/clients", label: "Clients", icon: Users },
  { href: "/admin/devis", label: "Devis", icon: FileText },
  { href: "/admin/factures", label: "Factures", icon: Receipt },
  { group: "Site" },
  { href: "/admin/articles", label: "Articles du blog", icon: Newspaper },
  { href: "/admin/medias", label: "Médias", icon: Images },
  { group: "Réglages" },
  { href: "/admin/emails", label: "Modèles d'e-mails", icon: MailCheck },
  { href: "/admin/parametres", label: "Paramètres", icon: Settings },
];

const POLL_MS = 20_000;
const LIVE_POLL_MS = 60_000;

/** Non lus des deux boîtes : en direct (signal Realtime), sinon toutes les 20 s (onglet visible). */
function useUnread(): Record<"boite" | "prospection", number> {
  const [counts, setCounts] = useState({ boite: 0, prospection: 0 });
  const [live, setLive] = useState(false);
  const check = useCallback(async () => {
    if (document.visibilityState !== "visible") return;
    const next = { boite: 0, prospection: 0 };
    await Promise.all((["boite", "prospection"] as const).map(async (box) => {
      try {
        const response = await fetch(`/admin/${box}/etat`, { cache: "no-store" });
        if (!response.ok) return;
        const data = (await response.json()) as { unseen?: number };
        next[box] = typeof data.unseen === "number" ? data.unseen : 0;
      } catch {
        // hors ligne : nouvel essai au prochain passage
      }
    }));
    setCounts(next);
  }, []);
  useEffect(() => {
    let debounce: ReturnType<typeof setTimeout> | null = null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- premier relevé (asynchrone) des non lus
    void check();
    const unsubscribe = onMailSignal(() => {
      if (debounce) clearTimeout(debounce);
      debounce = setTimeout(() => void check(), 700);
    }, setLive);
    document.addEventListener("visibilitychange", check);
    return () => {
      if (debounce) clearTimeout(debounce);
      unsubscribe();
      document.removeEventListener("visibilitychange", check);
    };
  }, [check]);
  useEffect(() => {
    const timer = setInterval(() => void check(), live ? LIVE_POLL_MS : POLL_MS);
    return () => clearInterval(timer);
  }, [live, check]);
  return counts;
}

export default function Sidebar({ email }: { email: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const unread = useUnread();
  // eslint-disable-next-line react-hooks/set-state-in-effect -- fermeture du menu après navigation
  useEffect(() => setOpen(false), [pathname]);

  const brand = (
    <Link href="/admin" className="flex items-center gap-2.5">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-white">
        <Image src="/email/logo-jrenov-144.png" alt="" width={32} height={32} className="h-8 w-8" />
      </span>
      <span className="leading-none">
        <span className="block text-lg font-black tracking-tight text-white">JRENOV<span className="text-[#E0A030]">.</span></span>
        <span className="mt-1 block text-[0.62rem] font-bold tracking-[0.2em] text-white/50 uppercase">Espace admin</span>
      </span>
    </Link>
  );

  return (
    <>
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b-2 border-[#E0A030] bg-[#0F213B] px-4 lg:hidden">
        {brand}
        <button type="button" onClick={() => setOpen((v) => !v)} className="rounded-lg p-2 text-white" aria-expanded={open} aria-controls="admin-nav" aria-label="Menu">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      <aside
        id="admin-nav"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#0F213B] transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex h-20 items-center border-b border-white/10 px-5">{brand}</div>
        <nav aria-label="Administration" className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-0.5">
            {NAV.map((item, i) => {
              if ("group" in item) {
                return <li key={i} className="px-3 pt-5 pb-1 text-[0.68rem] font-bold tracking-[0.18em] text-[#E0A030]/70 uppercase">{item.group}</li>;
              }
              const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
              const count = item.badge ? unread[item.badge] : 0;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? "bg-[#E0A030] font-semibold text-[#0F213B]" : "text-white/75 hover:bg-white/5 hover:text-white"}`}
                  >
                    <item.icon className="h-[18px] w-[18px] shrink-0" aria-hidden />
                    <span className="flex-1">{item.label}</span>
                    {count > 0 && (
                      <span className={`rounded-full px-2 text-xs font-bold ${active ? "bg-[#0F213B] text-white" : "bg-[#E0A030] text-[#0F213B]"}`} aria-label={`${count} non lu${count > 1 ? "s" : ""}`}>
                        {count}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="border-t border-white/10 p-4 text-sm">
          <p className="truncate text-white/60">Connecté : {email}</p>
          <div className="mt-3 flex gap-2">
            <a href="/" target="_blank" rel="noopener" className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-white/80 hover:border-[#E0A030] hover:text-white">
              <ExternalLink className="h-4 w-4" aria-hidden /> Voir le site
            </a>
            <form action={logout}>
              <button className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-white/80 hover:text-white" type="submit">
                <LogOut className="h-4 w-4" aria-hidden /> Quitter
              </button>
            </form>
          </div>
        </div>
      </aside>
      {open && <button type="button" aria-label="Fermer le menu" className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}
    </>
  );
}
