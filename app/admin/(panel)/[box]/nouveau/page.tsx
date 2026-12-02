import Link from "next/link";
import { getMailboxConfig, type MailboxId } from "@/lib/admin/mailboxes";
import { getMessage, type FullMessage } from "@/lib/admin/mail-client";
import { folderFromParam, folderParam, forwardHeader, forwardSubject, uidFromParam } from "@/lib/admin/mail-format";
import ComposeForm from "@/components/admin/ComposeForm";
import { OUTGOING_LABELS } from "@/lib/admin/outgoing-emails";
import { Notice, mailboxErrorText } from "@/components/admin/MailboxError";

export const metadata = { title: "Nouveau message" };

type Props = { params: Promise<{ box: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

function people(list: { name: string; address: string }[]): string {
  return list.map((p) => (p.name ? `${p.name} <${p.address}>` : p.address)).join(", ");
}

export default async function NewMessagePage({ params, searchParams }: Props) {
  const box = (await params).box as MailboxId;
  const query = await searchParams;
  const config = getMailboxConfig(box);
  const forwardUid = uidFromParam(typeof query.transfert === "string" ? query.transfert : "");
  const folder = folderFromParam(query.dossier);

  let original: FullMessage | null = null;
  let error: string | null = null;
  if (config && forwardUid) {
    try {
      original = await getMessage(config, folder, forwardUid);
    } catch (caught) {
      error = mailboxErrorText(caught);
    }
  }

  return (
    <div className="space-y-4">
      <Link href={original ? `/admin/${box}/message/${forwardUid}?dossier=${folderParam(folder)}` : `/admin/${box}`} className="text-sm underline">← Retour</Link>
      <h1 className="text-lg font-bold">{original ? "Transférer" : "Nouveau message"}</h1>
      {error && <Notice>{error}</Notice>}
      {config ? (
        <div className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
          <p className="mb-3 text-sm text-slate-600">Envoyé depuis {config.address}</p>
          {original ? (
            <ComposeForm
              box={box}
              forwardUid={forwardUid!}
              forwardAttachmentCount={original.attachments.length}
              templateLabel={OUTGOING_LABELS.forward}
              folder={folderParam(folder)}
              defaultSubject={forwardSubject(original.subject)}
              defaultText={forwardHeader({ from: people(original.from), to: people(original.to), subject: original.subject, date: original.date }, original.text)}
            />
          ) : (
            <ComposeForm box={box} templateLabel={OUTGOING_LABELS.message} defaultTo={typeof query.a === "string" && /^[^\s@<>"]{1,64}@[a-z0-9.-]{3,253}$/i.test(query.a) ? query.a : undefined} />
          )}
        </div>
      ) : (
        <Notice>Cette boîte n&apos;est pas encore branchée.</Notice>
      )}
    </div>
  );
}
