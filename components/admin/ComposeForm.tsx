"use client";

import { useActionState } from "react";
import { keepFormOnSubmit } from "@/components/admin/useKeptForm";
import { sendMessage, type FormState } from "@/app/admin/actions";

type Props = {
  box: string;
  replyUid?: number;
  folder?: string;
  defaultTo?: string;
  defaultCc?: string;
  defaultSubject?: string;
};

const field = "mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base";

export default function ComposeForm({ box, replyUid, folder, defaultTo = "", defaultCc = "", defaultSubject = "" }: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(sendMessage, null);
  return (
    <form onSubmit={keepFormOnSubmit(action)} className="space-y-3">
      <input type="hidden" name="box" value={box} />
      {replyUid && <input type="hidden" name="replyUid" value={replyUid} />}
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
        <textarea name="text" required rows={10} className={field} />
      </label>
      {replyUid && (
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" name="quote" defaultChecked /> Inclure le message d&apos;origine
        </label>
      )}
      <label className="block text-sm font-medium text-slate-700">
        Pièces jointes (5 fichiers, 4 Mo au total)
        <input name="attachments" type="file" multiple className="mt-1 block w-full text-sm" />
      </label>
      {state && "error" in state && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      <button type="submit" disabled={pending} className="w-full rounded-lg bg-amber-700 px-4 py-2.5 font-semibold text-white disabled:opacity-60 sm:w-auto">
        {pending ? "Envoi…" : "Envoyer"}
      </button>
    </form>
  );
}
