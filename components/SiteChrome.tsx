"use client";

import { usePathname } from "next/navigation";

/** Masque l'habillage public du site (en-tête, pied, mesure d'audience…) dans l'espace admin et sur les pages de signature de devis (lien privé). */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/admin" || pathname?.startsWith("/admin/") || pathname?.startsWith("/signature-devis/")) return null;
  return <>{children}</>;
}
