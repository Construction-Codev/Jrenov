"use client";

import { usePathname } from "next/navigation";

/** Masque l'habillage public du site (en-tête, pied, mesure d'audience…) dans l'espace admin. */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/admin" || pathname?.startsWith("/admin/")) return null;
  return <>{children}</>;
}
