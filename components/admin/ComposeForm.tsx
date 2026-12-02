"use client";

import { startTransition, useActionState, useRef, useState, type FormEvent } from "react";
import { Paperclip, X } from "lucide-react";
import { createBrowserClient } from "@supabase/ssr";
import { prepareUploads, sendMessage, type FormState } from "@/app/admin/actions";
import { DIRECT_ATTACHMENTS_BYTES, MAX_ATTACHMENTS, MAX_ATTACHMENT_BYTES, MAX_ATTACHMENTS_BYTES, checkAttachments, formatSize } from "@/lib/admin/mail-format";

type Props = {
  box: string;
  replyUid?: number;
  forwardUid?: number;
  forwardAttachmentCount?: number;
  folder?: string;
  defaultTo?: string;
  defaultCc?: string;
  defaultSubject?: string;
  defaultText?: string;
  /** Modèle Jrenov appliqué (nouveau message, réponse, réponse à une demande du site, transfert). */
  templateLabel?: string;
  quoteLabel?: string;
};

const field = "mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base";
const UPLOAD_BUCKET = "admin-mail-uploads";

function bucket() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && key ? createBrowserClient(url, key).storage.from(UPLOAD_BUCKET) : null;
}

/**
 * Dépose les fichiers dans le stockage privé avant l'envoi (jusqu'à 20 Mo).
 * Sans stockage disponible, ils partent avec le formulaire (4 Mo au total).
 */
async function attachFiles(formData: FormData, files: File[]): Promise<string | null> {
  formData.delete("attachments");
  if (!files.length) return null;
  const prepared = await prepareUploads(files.map((file) => ({ name: file.name, size: file.size })));
  const storage = bucket();
  if (prepared.ok && storage) {
    const refs: { path: string; filename: string; contentType: string }[] = [];
    for (const [index, file] of files.entries()) {
      const { path, token } = prepared.uploads[index]!;
      const { error } = await storage.uploadToSignedUrl(path, token, file, { contentType: file.type || "application/octet-stream" });
      if (error) return `Impossible d'ajouter « ${file.name} ». Réessayez.`;
      refs.push({ path, filename: file.name, contentType: file.type || "application/octet-stream" });
    }
    formData.set("uploads", JSON.stringify(refs));
    return null;
  }
  if (!prepared.ok && prepared.error !== "storage_unavailable") return prepared.error;
  const tooBig = checkAttachments(files, DIRECT_ATTACHMENTS_BYTES);
  if (tooBig) return `${tooBig} (stockage des pièces jointes indisponible pour le moment)`;
  for (const file of files) formData.append("attachments", file);
  return null;
}

export default function ComposeForm({ box, replyUid, forwardUid, forwardAttachmentCount = 0, folder, defaultTo = "", defaultCc = "", defaultSubject = "", defaultText = "", templateLabel, quoteLabel }: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(sendMessage, null);
  const [files, setFiles] = useState<File[]>([]);
  const [localError, setLocalError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const busy = pending || uploading;

  function addFiles(incoming: FileList | null) {
    if (!incoming?.length) return;
    const next = [...files];
    for (const file of Array.from(incoming)) {
      if (file.size > 0 && !next.some((f) => f.name === file.name && f.size === file.size)) next.push(file);
    }
    const problem = checkAttachments(next);
    setLocalError(problem);
    if (!problem) setFiles(next);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const formData = new FormData(event.currentTarget);
    setLocalError(null);
    setUploading(true);
    try {
      const problem = await attachFiles(formData, files);
      if (problem) {
        setLocalError(problem);
        return;
      }
    } catch {
      setLocalError("Les pièces jointes n'ont pas pu être préparées. Réessayez.");
      return;
    } finally {
      setUploading(false);
    }
    // Le formulaire n'est pas vidé : rien n'est perdu en cas d'erreur.
    startTransition(() => action(formData));
  }

  const error = localError ?? (state && "error" in state ? state.error : null);
  const total = files.reduce((sum, file) => sum + file.size, 0);

  return (
    <form
      onSubmit={onSubmit}
      onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => { event.preventDefault(); setDragging(false); addFiles(event.dataTransfer.files); }}
      className={`space-y-3 rounded-lg ${dragging ? "outline-2 outline-dashed outline-amber-600" : ""}`}
    >
      <input type="hidden" name="box" value={box} />
      {replyUid && <input type="hidden" name="replyUid" value={replyUid} />}
      {forwardUid && <input type="hidden" name="forwardUid" value={forwardUid} />}
      {folder && <input type="hidden" name="folder" value={folder} />}
      <label className="block text-sm font-medium text-slate-700">
        À
        <input name="to" type="text" inputMode="email" required defaultValue={defaultTo} className={field} placeholder="adresse@exemple.fr" />
      </label>
      <label className="block text-sm font-medium text-slate-700">
        Copie (facultatif)
        <input name="cc" type="text" inputMode="email" defaultValue={defaultCc} className={field} />
      </label>
      <label className="block text-sm font-medium text-slate-700">
        Objet
        <input name="subject" type="text" required={!replyUid} defaultValue={defaultSubject} maxLength={300} className={field} />
      </label>
      <label className="block text-sm font-medium text-slate-700">
        Message
        <textarea name="text" required rows={10} defaultValue={defaultText} className={field} />
      </label>
      {replyUid && (
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" name="quote" defaultChecked /> {quoteLabel ?? "Inclure le message d’origine"}
        </label>
      )}
      {templateLabel && (
        <label className="flex items-start gap-2 text-sm text-slate-700">
          <input type="checkbox" name="branded" defaultChecked className="mt-0.5" />
          <span>
            Mettre en forme avec le modèle Jrenov · <strong>{templateLabel}</strong>
            <span className="block text-xs text-slate-500">
              Logo, couleurs et signature « L&apos;équipe Jrenov » ajoutés automatiquement.{" "}
              <a href="/admin/emails?modele=messagerie-nouveau" target="_blank" className="underline">Voir les modèles</a>
            </span>
          </span>
        </label>
      )}
      {forwardUid && forwardAttachmentCount > 0 && (
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" name="forwardAttachments" defaultChecked />
          {forwardAttachmentCount > 1 ? `Joindre les ${forwardAttachmentCount} pièces jointes` : "Joindre la pièce jointe"} du message d&apos;origine
        </label>
      )}

      <div>
        <input ref={input} type="file" multiple className="sr-only" tabIndex={-1} aria-hidden onChange={(event) => { addFiles(event.target.files); event.target.value = ""; }} />
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busy || files.length >= MAX_ATTACHMENTS}
            onClick={() => input.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-800 ring-1 ring-slate-300 disabled:opacity-60"
          >
            <Paperclip className="h-4 w-4" aria-hidden /> Joindre des fichiers
          </button>
          <span className="text-xs text-slate-500">
            Ou glissez-les ici · {MAX_ATTACHMENTS} fichiers, {formatSize(MAX_ATTACHMENT_BYTES)} chacun, {formatSize(MAX_ATTACHMENTS_BYTES)} au total.
          </span>
        </div>
        {files.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Pièces jointes">
            {files.map((file, index) => (
              <li key={`${file.name}-${file.size}`} className="inline-flex max-w-full items-center gap-2 rounded-lg bg-slate-100 py-1.5 pr-1.5 pl-3 text-sm ring-1 ring-slate-300">
                <Paperclip className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden />
                <span className="max-w-[12rem] truncate">{file.name}</span>
                <span className="shrink-0 text-xs text-slate-500">{formatSize(file.size)}</span>
                <button type="button" disabled={busy} aria-label={`Retirer ${file.name}`} className="rounded p-1 text-slate-500 hover:bg-slate-200" onClick={() => setFiles(files.filter((_, i) => i !== index))}>
                  <X className="h-3.5 w-3.5" aria-hidden />
                </button>
              </li>
            ))}
            {files.length > 1 && <li className="self-center text-xs text-slate-500">{formatSize(total)} au total</li>}
          </ul>
        )}
      </div>

      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={busy} className="w-full rounded-lg bg-amber-700 px-4 py-2.5 font-semibold text-white disabled:opacity-60 sm:w-auto">
        {uploading ? "Ajout des pièces jointes…" : pending ? "Envoi…" : "Envoyer"}
      </button>
    </form>
  );
}
