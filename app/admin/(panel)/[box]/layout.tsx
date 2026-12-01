import Link from "next/link";
import { notFound } from "next/navigation";
import { MAILBOX_IDS, MAILBOX_LABELS, isMailboxId } from "@/lib/admin/mailboxes";
import PushToggle from "@/components/admin/PushToggle";
import { vapidKeys } from "@/lib/admin/push";

export default async function MailboxLayout({ children, params }: { children: React.ReactNode; params: Promise<{ box: string }> }) {
  const { box } = await params;
  if (!isMailboxId(box)) notFound();
  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0F213B] sm:text-3xl">Messagerie</h1>
        <PushToggle publicKey={vapidKeys()?.publicKey ?? null} />
      </div>
      <nav aria-label="Boîtes" className="grid grid-cols-2 gap-1 rounded-xl bg-slate-200 p-1">
        {MAILBOX_IDS.map((id) => (
          <Link
            key={id}
            href={`/admin/${id}`}
            aria-current={id === box ? "page" : undefined}
            className={`rounded-lg px-3 py-2 text-center text-sm font-semibold ${id === box ? "bg-white text-[#1A365E] shadow-sm" : "text-slate-700"}`}
          >
            {MAILBOX_LABELS[id]}
          </Link>
        ))}
      </nav>
      <div className="mt-4">{children}</div>
    </div>
  );
}
