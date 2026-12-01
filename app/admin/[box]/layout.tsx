import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { MAILBOX_IDS, MAILBOX_LABELS, isMailboxId } from "@/lib/admin/mailboxes";
import { logout } from "@/app/admin/actions";
import PushToggle from "@/components/admin/PushToggle";
import { vapidKeys } from "@/lib/admin/push";

export default async function MailboxLayout({ children, params }: { children: React.ReactNode; params: Promise<{ box: string }> }) {
  await requireAdmin();
  const { box } = await params;
  if (!isMailboxId(box)) notFound();
  return (
    <div className="mx-auto max-w-4xl px-3 pb-12 sm:px-6">
      <header className="flex items-center justify-between gap-3 py-4">
        <p className="text-lg font-bold text-slate-900">Jrenov</p>
        <div className="flex items-center gap-4">
          <Link href="/admin/emails" className="text-sm text-slate-600 underline">Modèles d&apos;e-mails</Link>
          <form action={logout}>
            <button type="submit" className="text-sm text-slate-600 underline">Se déconnecter</button>
          </form>
        </div>
      </header>
      <div className="mb-3"><PushToggle publicKey={vapidKeys()?.publicKey ?? null} /></div>
      <nav aria-label="Boîtes" className="grid grid-cols-2 gap-1 rounded-xl bg-slate-200 p-1">
        {MAILBOX_IDS.map((id) => (
          <Link
            key={id}
            href={`/admin/${id}`}
            aria-current={id === box ? "page" : undefined}
            className={`rounded-lg px-3 py-2 text-center text-sm font-semibold ${id === box ? "bg-white text-amber-800 shadow-sm" : "text-slate-700"}`}
          >
            {MAILBOX_LABELS[id]}
          </Link>
        ))}
      </nav>
      <div className="mt-4">{children}</div>
    </div>
  );
}
