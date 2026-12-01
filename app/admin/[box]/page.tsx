import Link from "next/link";
import { Paperclip, Search } from "lucide-react";
import { getMailboxConfig, type MailboxId } from "@/lib/admin/mailboxes";
import { PAGE_SIZE, listMessages, type MessageList } from "@/lib/admin/mail-client";
import { FOLDER_KINDS, FOLDER_LABELS, folderFromParam, folderParam, formatDate, pageFromParam, searchFromParam } from "@/lib/admin/mail-format";
import { Notice, mailboxConnectionHint, mailboxErrorText } from "@/components/admin/MailboxError";
import MailboxLive from "@/components/admin/MailboxLive";

export const metadata = { title: "Messagerie" };

type Props = { params: Promise<{ box: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

const DONE: Record<string, { text: string; tone: "success" | "warning" }> = {
  archive: { text: "Message archivé.", tone: "success" },
  corbeille: { text: "Message mis à la corbeille.", tone: "success" },
  restaure: { text: "Message remis dans la réception.", tone: "success" },
  supprime: { text: "Message supprimé définitivement.", tone: "success" },
  "non-lu": { text: "Message marqué comme non lu.", tone: "success" },
  echec: { text: "L'opération n'a pas abouti. Réessayez.", tone: "warning" },
};

/** Date courte : heure aujourd'hui, jour et mois sinon. */
function shortDate(date: Date, now: Date): string {
  const zone = { timeZone: "Europe/Paris" } as const;
  const day = (d: Date) => new Intl.DateTimeFormat("fr-FR", { ...zone, dateStyle: "short" }).format(d);
  if (day(date) === day(now)) return new Intl.DateTimeFormat("fr-FR", { ...zone, hour: "2-digit", minute: "2-digit" }).format(date);
  if (date.getFullYear() === now.getFullYear()) return new Intl.DateTimeFormat("fr-FR", { ...zone, day: "numeric", month: "short" }).format(date);
  return day(date);
}

export default async function MailboxPage({ params, searchParams }: Props) {
  const box = (await params).box as MailboxId;
  const query = await searchParams;
  const folder = folderFromParam(query.dossier);
  const page = pageFromParam(query.page);
  const search = searchFromParam(query.q);
  const config = getMailboxConfig(box);
  const done = typeof query.fait === "string" ? DONE[query.fait] : undefined;

  const tabs = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2 text-sm">
          {FOLDER_KINDS.map((kind) => (
            <Link
              key={kind}
              href={`/admin/${box}?dossier=${folderParam(kind)}`}
              className={`rounded-full px-3 py-1.5 font-medium ${kind === folder ? "bg-slate-900 text-white" : "bg-white text-slate-700 ring-1 ring-slate-300"}`}
            >
              {FOLDER_LABELS[kind]}
            </Link>
          ))}
        </div>
        {config && (
          <Link href={`/admin/${box}/nouveau`} className="rounded-lg bg-amber-700 px-3 py-1.5 text-sm font-semibold text-white">
            Nouveau message
          </Link>
        )}
      </div>
      {config && (
        <form action={`/admin/${box}`} role="search" className="flex gap-2">
          <input type="hidden" name="dossier" value={folderParam(folder)} />
          <label className="relative flex-1">
            <span className="sr-only">Rechercher</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <input name="q" type="search" defaultValue={search} placeholder={`Rechercher dans ${FOLDER_LABELS[folder].toLowerCase()}`} maxLength={100} className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-base" />
          </label>
          <button type="submit" className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-800 ring-1 ring-slate-300">OK</button>
        </form>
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

  let result: MessageList;
  try {
    result = await listMessages(config, folder, page, search);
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

  const now = new Date();
  const pages = Math.max(1, Math.ceil(result.total / PAGE_SIZE));
  const base = `/admin/${box}?dossier=${folderParam(folder)}${search ? `&q=${encodeURIComponent(search)}` : ""}`;
  const showRecipient = folder === "sent";
  return (
    <div className="space-y-4">
      <MailboxLive box={box} unseen={result.unseen} />
      {tabs}
      {query.envoye === "1" && <Notice tone="success">Message envoyé.</Notice>}
      {done && <Notice tone={done.tone}>{done.text}</Notice>}
      <p className="text-sm text-slate-600">
        {search ? `${result.total} résultat${result.total > 1 ? "s" : ""} pour « ${search} » · ` : ""}
        {config.address}
        {folder === "inbox" && result.unseen > 0 ? ` · ${result.unseen} non lu${result.unseen > 1 ? "s" : ""}` : ""}
        {search && <> · <Link href={`/admin/${box}?dossier=${folderParam(folder)}`} className="underline">Effacer la recherche</Link></>}
      </p>
      {result.folderMissing ? (
        <Notice>Ce dossier n&apos;existe pas encore dans cette boîte. Il sera créé au premier message rangé ici.</Notice>
      ) : result.messages.length === 0 ? (
        <Notice>{search ? "Aucun message ne correspond à cette recherche." : "Aucun message."}</Notice>
      ) : (
        <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
          {result.messages.map((message) => {
            const unread = !message.seen && folder !== "sent";
            return (
              <li key={message.uid}>
                <Link href={`/admin/${box}/message/${message.uid}?dossier=${folderParam(folder)}`} className={`block px-4 py-3 hover:bg-slate-50 ${unread ? "" : "bg-slate-50/40"}`}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className={`truncate ${unread ? "font-bold text-slate-900" : "text-slate-700"}`}>
                      {unread && <span className="mr-2 inline-block h-2 w-2 rounded-full bg-amber-600" aria-label="Non lu" />}
                      {showRecipient ? `À : ${message.to || "?"}` : message.from}
                    </span>
                    <span className={`shrink-0 text-xs ${unread ? "font-semibold text-slate-900" : "text-slate-500"}`} title={message.date ? formatDate(message.date) : undefined}>
                      {message.date ? shortDate(message.date, now) : ""}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-slate-600">
                    {message.hasAttachments && <Paperclip className="h-3.5 w-3.5 shrink-0" aria-label="Pièce jointe" />}
                    <span className={`truncate ${unread ? "font-semibold text-slate-800" : ""}`}>{message.subject}</span>
                  </div>
                </Link>
              </li>
            );
          })}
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
