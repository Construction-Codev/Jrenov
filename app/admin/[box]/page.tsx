import Link from "next/link";
import { Paperclip } from "lucide-react";
import { getMailboxConfig, type MailboxId } from "@/lib/admin/mailboxes";
import { PAGE_SIZE, listMessages } from "@/lib/admin/mail-client";
import { folderFromParam, folderParam, formatDate, pageFromParam } from "@/lib/admin/mail-format";
import { Notice, mailboxConnectionHint, mailboxErrorText } from "@/components/admin/MailboxError";

export const metadata = { title: "Messagerie" };

type Props = { params: Promise<{ box: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function MailboxPage({ params, searchParams }: Props) {
  const box = (await params).box as MailboxId;
  const query = await searchParams;
  const folder = folderFromParam(query.dossier);
  const page = pageFromParam(query.page);
  const config = getMailboxConfig(box);

  const tabs = (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex gap-2 text-sm">
        {(["inbox", "sent"] as const).map((kind) => (
          <Link
            key={kind}
            href={`/admin/${box}?dossier=${folderParam(kind)}`}
            className={`rounded-full px-3 py-1.5 font-medium ${kind === folder ? "bg-slate-900 text-white" : "bg-white text-slate-700 ring-1 ring-slate-300"}`}
          >
            {kind === "inbox" ? "Reçus" : "Envoyés"}
          </Link>
        ))}
      </div>
      {config && (
        <Link href={`/admin/${box}/nouveau`} className="rounded-lg bg-amber-700 px-3 py-1.5 text-sm font-semibold text-white">
          Nouveau message
        </Link>
      )}
    </div>
  );

  if (!config) {
    return (
      <div className="space-y-4">
        {tabs}
        <Notice>Cette boîte n&apos;est pas encore branchée. Elle apparaîtra ici dès que son adresse et son mot de passe seront enregistrés.</Notice>
      </div>
    );
  }

  let result: Awaited<ReturnType<typeof listMessages>>;
  try {
    result = await listMessages(config, folder, page);
  } catch (error) {
    const hint = mailboxConnectionHint(error, config);
    return (
      <div className="space-y-4">
        {tabs}
        <Notice>
          {mailboxErrorText(error)}
          {hint && <span className="mt-2 block text-xs">{hint}</span>}
        </Notice>
      </div>
    );
  }

  const pages = Math.max(1, Math.ceil(result.total / PAGE_SIZE));
  const base = `/admin/${box}?dossier=${folderParam(folder)}`;
  return (
    <div className="space-y-4">
      {tabs}
      {query.envoye === "1" && <Notice tone="success">Message envoyé.</Notice>}
      <p className="text-sm text-slate-600">
        {config.address}
        {folder === "inbox" && result.unseen > 0 ? ` · ${result.unseen} non lu${result.unseen > 1 ? "s" : ""}` : ""}
      </p>
      {result.folderMissing ? (
        <Notice>Le dossier des messages envoyés est introuvable dans cette boîte.</Notice>
      ) : result.messages.length === 0 ? (
        <Notice>Aucun message.</Notice>
      ) : (
        <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
          {result.messages.map((message) => (
            <li key={message.uid}>
              <Link href={`/admin/${box}/message/${message.uid}?dossier=${folderParam(folder)}`} className="block px-4 py-3 hover:bg-slate-50">
                <div className="flex items-baseline justify-between gap-3">
                  <span className={`truncate ${message.seen || folder === "sent" ? "text-slate-700" : "font-bold text-slate-900"}`}>
                    {!message.seen && folder === "inbox" && <span className="mr-2 inline-block h-2 w-2 rounded-full bg-amber-600" aria-label="Non lu" />}
                    {folder === "sent" ? `À : ${message.to || "?"}` : message.from}
                  </span>
                  <span className="shrink-0 text-xs text-slate-500">{message.date ? formatDate(message.date) : ""}</span>
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-slate-600">
                  {message.hasAttachments && <Paperclip className="h-3.5 w-3.5 shrink-0" aria-label="Pièce jointe" />}
                  <span className="truncate">{message.subject}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-between text-sm">
          {page > 1 ? <Link className="underline" href={`${base}&page=${page - 1}`}>Plus récents</Link> : <span />}
          <span className="text-slate-500">Page {page} / {pages}</span>
          {page < pages ? <Link className="underline" href={`${base}&page=${page + 1}`}>Plus anciens</Link> : <span />}
        </nav>
      )}
    </div>
  );
}
