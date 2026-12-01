import Link from "next/link";
import { getMailboxConfig, type MailboxId } from "@/lib/admin/mailboxes";
import ComposeForm from "@/components/admin/ComposeForm";
import { Notice } from "@/components/admin/MailboxError";

export const metadata = { title: "Nouveau message" };

export default async function NewMessagePage({ params }: { params: Promise<{ box: string }> }) {
  const box = (await params).box as MailboxId;
  const config = getMailboxConfig(box);
  return (
    <div className="space-y-4">
      <Link href={`/admin/${box}`} className="text-sm underline">← Retour</Link>
      <h1 className="text-lg font-bold">Nouveau message</h1>
      {config ? (
        <div className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
          <p className="mb-3 text-sm text-slate-600">Envoyé depuis {config.address}</p>
          <ComposeForm box={box} />
        </div>
      ) : (
        <Notice>Cette boîte n&apos;est pas encore branchée.</Notice>
      )}
    </div>
  );
}
