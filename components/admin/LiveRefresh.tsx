"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { onMailSignal } from "@/lib/admin/live-client";

/** Rafraîchit la page (sans perdre la saisie) dès qu'un signal arrive : nouveau mail, devis signé… */
export default function LiveRefresh({ boxes }: { boxes?: string[] }) {
  const router = useRouter();
  useEffect(() => {
    let debounce: ReturnType<typeof setTimeout> | null = null;
    const unsubscribe = onMailSignal((box) => {
      if (boxes && box && !boxes.includes(box)) return;
      if (debounce) clearTimeout(debounce);
      debounce = setTimeout(() => router.refresh(), 800);
    });
    return () => {
      if (debounce) clearTimeout(debounce);
      unsubscribe();
    };
  }, [boxes, router]);
  return null;
}
