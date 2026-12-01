import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Espace admin", template: "%s | Espace admin Jrenov" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-slate-100">{children}</div>;
}
