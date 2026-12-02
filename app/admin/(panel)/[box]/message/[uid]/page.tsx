import Link from "next/link";
import { notFound } from "next/navigation";
import { Archive, Download, Eye, Forward, Inbox, MailOpen, Paperclip, Reply, Trash2 } from "lucide-react";
import { getMailboxConfig, type MailboxId } from "@/lib/admin/mailboxes";
import { getMessage, type FullMessage, type MessageOperation } from "@/lib/admin/mail-client";
import { folderFromParam, folderParam, formatDate, formatSize, replySubject, uidFromParam, type FolderKind } from "@/lib/admin/mail-format";
import { messageOperation } from "@/app/admin/actions";
import ComposeForm from "@/components/admin/ComposeForm";
import { OUTGOING_LABELS, formReplySubject, formRequest, outgoingKind } from "@/lib/admin/outgoing-emails";
import EmailFrame from "@/components/admin/EmailFrame";
import { Notice, mailboxErrorText } from "@/components/admin/MailboxError";

export const metadata = { title: "Message" };

type Props = { params: Promise<{ box: string; uid: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

function people(list: { name: string; address: string }[]): string {
  return list.map((p) => (p.name ? `${p.name} <${p.address}>` : p.address)).join(", ");
}

const OPERATIONS: Record<FolderKind, { operation: MessageOperation; label: string; icon: typeof Archive; danger?: boolean }[]> = {
  inbox: [
    { operation: "archive", label: "Archiver", icon: Archive },
    { operation: "unread", label: "Marquer non lu", icon: MailOpen },
    { operation: "trash", label: "Corbeille", icon: Trash2, danger: true },
  ],
  sent: [{ operation: "trash", label: "Corbeille", icon: Trash2, danger: true }],
  archive: [
    { operation: "restore", label: "Remettre en réception", icon: Inbox },
    { operation: "trash", label: "Corbeille", icon: Trash2, danger: true },
  ],
  trash: [
    { operation: "restore", label: "Remettre en réception", icon: Inbox },
    { operation: "delete", label: "Supprimer définitivement", icon: Trash2, danger: true },
  ],
};

const button = "inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-slate-800 ring-1 ring-slate-300 hover:bg-slate-50";

export default async function MessagePage({ params, searchParams }: Props) {
  const { box: rawBox, uid: rawUid } = await params;
  const box = rawBox as MailboxId;
  const uid = uidFromParam(rawUid);
  if (!uid) notFound();
  const query = await searchParams;
  const folder = folderFromParam(query.dossier);
  const back = `/admin/${box}?dossier=${folderParam(folder)}`;
  const config = getMailboxConfig(box);
  if (!config) return <Notice>Cette boîte n&apos;est pas encore branchée.</Notice>;

  let message: FullMessage;
  try {
    message = await getMessage(config, folder, uid);
  } catch (error) {
    return (
      <div className="space-y-4">
        <Link href={back} className="text-sm underline">← Retour</Link>
        <Notice>{mailboxErrorText(error)}</Notice>
      </div>
    );
  }

  const replyTarget = message.replyTo.length ? message.replyTo : message.from;
  const ownAddress = config.address;
  const replyAllCc = [...message.to, ...message.cc].map((p) => p.address).filter((a) => a !== ownAddress && !replyTarget.some((r) => r.address === a));
  const showText = query.texte === "1" || !message.html;
  const attachmentHref = (index: number, preview = false) =>
    `/admin/${box}/piece-jointe?dossier=${folderParam(folder)}&uid=${uid}&i=${index}${preview ? "&apercu=1" : ""}`;
  const canReply = folder !== "sent" && folder !== "trash";
  const fromForm = formRequest(message);

  return (
    <div className="space-y-4">
      <Link href={back} className="text-sm underline">← Retour</Link>

      <div className="flex flex-wrap gap-2">
        {canReply && <a href="#repondre" className={button}><Reply className="h-4 w-4" aria-hidden />Répondre</a>}
        <Link href={`/admin/${box}/nouveau?transfert=${uid}&dossier=${folderParam(folder)}`} className={button}><Forward className="h-4 w-4" aria-hidden />Transférer</Link>
        {OPERATIONS[folder].map(({ operation, label, icon: Icon, danger }) => (
          <form key={operation} action={messageOperation}>
            <input type="hidden" name="box" value={box} />
            <input type="hidden" name="folder" value={folderParam(folder)} />
            <input type="hidden" name="uid" value={uid} />
            <input type="hidden" name="operation" value={operation} />
            <button type="submit" className={`${button} ${danger ? "text-red-700" : ""}`}><Icon className="h-4 w-4" aria-hidden />{label}</button>
          </form>
        ))}
      </div>

      <article className="rounded-xl bg-white p-4 ring-1 ring-slate-200 sm:p-6">
        <h1 className="text-lg font-bold break-words text-slate-900">{message.subject}</h1>
        <dl className="mt-3 space-y-1 text-sm text-slate-700">
          <div><dt className="inline font-medium">De : </dt><dd className="inline break-all">{people(message.from)}</dd></div>
          <div><dt className="inline font-medium">À : </dt><dd className="inline break-all">{people(message.to)}</dd></div>
          {message.cc.length > 0 && <div><dt className="inline font-medium">Copie : </dt><dd className="inline break-all">{people(message.cc)}</dd></div>}
          {message.date && <div><dt className="inline font-medium">Date : </dt><dd className="inline">{formatDate(message.date)}</dd></div>}
        </dl>
        {message.attachments.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Pièces jointes">
            {message.attachments.map((attachment) => (
              <li key={attachment.index} className="inline-flex max-w-full items-center gap-2 rounded-lg bg-slate-100 py-1.5 pr-1.5 pl-3 text-sm ring-1 ring-slate-300">
                <Paperclip className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden />
                <span className="max-w-[12rem] truncate" title={attachment.filename}>{attachment.filename}</span>
                <span className="shrink-0 text-xs text-slate-500">{formatSize(attachment.size)}</span>
                {attachment.previewable && (
                  <a href={attachmentHref(attachment.index, true)} target="_blank" rel="noopener noreferrer" className="rounded p-1 text-slate-600 hover:bg-slate-200" aria-label={`Aperçu de ${attachment.filename}`} title="Aperçu">
                    <Eye className="h-4 w-4" aria-hidden />
                  </a>
                )}
                <a href={attachmentHref(attachment.index)} download className="rounded p-1 text-slate-600 hover:bg-slate-200" aria-label={`Télécharger ${attachment.filename}`} title="Télécharger">
                  <Download className="h-4 w-4" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-5 border-t border-slate-200 pt-4">
          {showText ? (
            <div className="whitespace-pre-wrap break-words text-[15px] leading-relaxed text-slate-900">{message.text || "(message sans texte)"}</div>
          ) : (
            <EmailFrame html={message.html!} title={`E-mail : ${message.subject}`} />
          )}
          {message.html && (
            <Link
              href={`/admin/${box}/message/${uid}?dossier=${folderParam(folder)}${showText ? "" : "&texte=1"}`}
              className="mt-2 inline-block text-xs text-slate-500 underline"
            >
              {showText ? "Afficher la mise en forme d'origine" : "Afficher en texte simple"}
            </Link>
          )}
        </div>
      </article>

      {canReply && (
        <section id="repondre" className="scroll-mt-4 rounded-xl bg-white p-4 ring-1 ring-slate-200 sm:p-6">
          <h2 className="mb-3 font-semibold">Répondre</h2>
          <ComposeForm
            box={box}
            replyUid={uid}
            folder={folderParam(folder)}
            defaultTo={replyTarget.map((p) => p.address).join(", ")}
            defaultCc={replyAllCc.join(", ")}
            defaultSubject={fromForm ? formReplySubject(fromForm) : replySubject(message.subject)}
            templateLabel={OUTGOING_LABELS[outgoingKind("reply", message)]}
            quoteLabel={fromForm ? "Rappeler la demande du client" : undefined}
          />
        </section>
      )}
    </div>
  );
}
