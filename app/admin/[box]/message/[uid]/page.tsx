import Link from "next/link";
import { notFound } from "next/navigation";
import { Paperclip } from "lucide-react";
import { getMailboxConfig, type MailboxId } from "@/lib/admin/mailboxes";
import { getMessage, type FullMessage } from "@/lib/admin/mail-client";
import { folderFromParam, folderParam, formatDate, formatSize, replySubject, uidFromParam } from "@/lib/admin/mail-format";
import ComposeForm from "@/components/admin/ComposeForm";
import { Notice, mailboxErrorText } from "@/components/admin/MailboxError";

export const metadata = { title: "Message" };

type Props = { params: Promise<{ box: string; uid: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

function people(list: { name: string; address: string }[]): string {
  return list.map((p) => (p.name ? `${p.name} <${p.address}>` : p.address)).join(", ");
}

export default async function MessagePage({ params, searchParams }: Props) {
  const { box: rawBox, uid: rawUid } = await params;
  const box = rawBox as MailboxId;
  const uid = uidFromParam(rawUid);
  if (!uid) notFound();
  const folder = folderFromParam((await searchParams).dossier);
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

  return (
    <div className="space-y-4">
      <Link href={back} className="text-sm underline">← Retour</Link>
      <article className="rounded-xl bg-white p-4 ring-1 ring-slate-200 sm:p-6">
        <h1 className="text-lg font-bold text-slate-900">{message.subject}</h1>
        <dl className="mt-3 space-y-1 text-sm text-slate-700">
          <div><dt className="inline font-medium">De : </dt><dd className="inline break-all">{people(message.from)}</dd></div>
          <div><dt className="inline font-medium">À : </dt><dd className="inline break-all">{people(message.to)}</dd></div>
          {message.cc.length > 0 && <div><dt className="inline font-medium">Copie : </dt><dd className="inline break-all">{people(message.cc)}</dd></div>}
          {message.date && <div><dt className="inline font-medium">Date : </dt><dd className="inline">{formatDate(message.date)}</dd></div>}
        </dl>
        {message.attachments.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {message.attachments.map((attachment) => (
              <li key={attachment.index}>
                <a
                  href={`/admin/${box}/piece-jointe?dossier=${folderParam(folder)}&uid=${uid}&i=${attachment.index}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-sm text-slate-800 ring-1 ring-slate-300"
                >
                  <Paperclip className="h-3.5 w-3.5" aria-hidden />
                  <span className="max-w-[14rem] truncate">{attachment.filename}</span>
                  <span className="text-slate-500">({formatSize(attachment.size)})</span>
                </a>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-5 whitespace-pre-wrap break-words border-t border-slate-200 pt-4 text-[15px] leading-relaxed text-slate-900">
          {message.text || "(message sans texte)"}
        </div>
      </article>
      {folder === "inbox" && (
        <section className="rounded-xl bg-white p-4 ring-1 ring-slate-200 sm:p-6">
          <h2 className="mb-3 font-semibold">Répondre</h2>
          <ComposeForm
            box={box}
            replyUid={uid}
            folder={folderParam(folder)}
            defaultTo={replyTarget.map((p) => p.address).join(", ")}
            defaultCc={replyAllCc.join(", ")}
            defaultSubject={replySubject(message.subject)}
          />
        </section>
      )}
    </div>
  );
}
