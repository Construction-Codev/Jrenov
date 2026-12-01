import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: { default: "Espace admin", template: "%s | Espace admin Jrenov" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  // Application installable (écran d'accueil du téléphone) : uniquement l'espace admin.
  manifest: "/admin-app/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Jrenov", statusBarStyle: "default" },
  icons: { apple: [{ url: "/admin-app/apple-touch-icon.png", sizes: "180x180" }] },
};

export const viewport: Viewport = {
  themeColor: "#b45309",
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-slate-100">{children}</div>;
}
