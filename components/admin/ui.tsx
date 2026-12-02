import Link from "next/link";
import type { DisplayStatus } from "@/lib/billing/model";

/** Briques d'interface de l'espace admin (couleurs Jrenov : marine #1A365E, or #E0A030). */

export function PageHeader({ title, description, actions, back }: { title: string; description?: string; actions?: React.ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-6">
      {back && <Link href={back.href} className="mb-2 inline-block text-sm font-medium text-slate-500 hover:text-[#1A365E]">← {back.label}</Link>}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0F213B] sm:text-3xl">{title}</h1>
          {description && <p className="mt-1 text-sm text-slate-600">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  );
}

export function Card({ title, children, className = "", actions }: { title?: string; children: React.ReactNode; className?: string; actions?: React.ReactNode }) {
  return (
    <section className={`min-w-0 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 ${className}`}>
      {(title || actions) && (
        <div className="mb-4 flex items-center justify-between gap-2">
          {title && <h2 className="text-base font-bold text-[#0F213B]">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, hint, href, tone = "navy" }: { label: string; value: React.ReactNode; hint?: string; href?: string; tone?: "navy" | "gold" | "red" | "green" }) {
  const accent = { navy: "bg-[#1A365E]", gold: "bg-[#E0A030]", red: "bg-red-600", green: "bg-emerald-600" }[tone];
  const content = (
    <div className="relative h-full overflow-hidden rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:shadow-md">
      <span className={`absolute inset-y-0 left-0 w-1 ${accent}`} aria-hidden />
      <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">{label}</p>
      <p className="mt-2 text-2xl font-extrabold text-[#0F213B]">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
  return href ? <Link href={href} className="block h-full">{content}</Link> : content;
}

const TONES: Record<DisplayStatus["tone"], string> = {
  slate: "bg-slate-100 text-slate-700 ring-slate-300",
  blue: "bg-sky-50 text-sky-800 ring-sky-200",
  amber: "bg-amber-50 text-amber-800 ring-amber-200",
  green: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  red: "bg-red-50 text-red-700 ring-red-200",
  violet: "bg-indigo-50 text-indigo-800 ring-indigo-200",
};

export function StatusBadge({ status }: { status: DisplayStatus }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ${TONES[status.tone]}`}>{status.label}</span>;
}

export function Alert({ tone = "info", children }: { tone?: "info" | "warning" | "error" | "success"; children: React.ReactNode }) {
  const styles = {
    info: "bg-sky-50 text-sky-900 ring-sky-200",
    warning: "bg-amber-50 text-amber-900 ring-amber-200",
    error: "bg-red-50 text-red-800 ring-red-200",
    success: "bg-emerald-50 text-emerald-900 ring-emerald-200",
  }[tone];
  return <div role={tone === "error" ? "alert" : "status"} className={`rounded-xl px-4 py-3 text-sm ring-1 ${styles}`}>{children}</div>;
}

export const btn = {
  primary: "inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1A365E] px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#0F213B] disabled:opacity-60",
  gold: "inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#E0A030] px-3.5 py-2 text-sm font-bold text-[#0F213B] shadow-sm hover:bg-[#c98b1f] disabled:opacity-60",
  secondary: "inline-flex items-center justify-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-sm font-semibold text-[#1A365E] ring-1 ring-slate-300 hover:bg-slate-50 disabled:opacity-60",
  danger: "inline-flex items-center justify-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-sm font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-50 disabled:opacity-60",
};

export const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-[#1A365E] focus:ring-2 focus:ring-[#1A365E]/20 focus:outline-none";
export const label = "mb-1 block text-xs font-semibold text-slate-600";

export function Field({ label: text, children, hint, className = "" }: { label: string; children: React.ReactNode; hint?: string; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className={label}>{text}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white/60 px-6 py-10 text-center">
      <p className="font-semibold text-slate-700">{title}</p>
      {children && <div className="mt-2 text-sm text-slate-500">{children}</div>}
    </div>
  );
}

export function Tabs({ items, current }: { items: { href: string; label: string; key: string; count?: number }[]; current: string }) {
  return (
    <nav className="mb-4 flex flex-wrap gap-2 text-sm" aria-label="Filtres">
      {items.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          aria-current={item.key === current ? "page" : undefined}
          className={`rounded-full px-3 py-1.5 font-medium ${item.key === current ? "bg-[#1A365E] text-white" : "bg-white text-slate-700 ring-1 ring-slate-300 hover:ring-[#1A365E]"}`}
        >
          {item.label}{item.count !== undefined && <span className="ml-1 opacity-70">({item.count})</span>}
        </Link>
      ))}
    </nav>
  );
}
