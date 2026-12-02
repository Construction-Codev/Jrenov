"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus } from "lucide-react";
import { uploadMediaAction } from "@/app/admin/content-actions";
import { Alert, Field, btn, input } from "@/components/admin/ui";

const MAX = 4 * 1024 * 1024;

/** Envoi des photos une par une (4 Mo chacune), avec l'avancement. */
export default function MediaUploader() {
  const router = useRouter();
  const files = useRef<HTMLInputElement>(null);
  const [alt, setAlt] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [result, setResult] = useState<{ tone: "error" | "success"; text: string } | null>(null);

  async function upload() {
    const list = Array.from(files.current?.files ?? []);
    if (!list.length) return setResult({ tone: "error", text: "Choisissez au moins une photo." });
    const errors: string[] = [];
    let done = 0;
    for (const [i, file] of list.entries()) {
      setBusy(`Envoi ${i + 1} / ${list.length}…`);
      if (file.size > MAX) {
        errors.push(`« ${file.name} » dépasse 4 Mo : réduisez-la avant l'envoi.`);
        continue;
      }
      const fd = new FormData();
      fd.append("files", file);
      fd.append("alt", alt);
      const state = await uploadMediaAction(null, fd).catch(() => ({ error: `Envoi de « ${file.name} » impossible.` }));
      if (state && "error" in state) errors.push(state.error);
      else done++;
    }
    setBusy(null);
    if (files.current) files.current.value = "";
    setResult(errors.length ? { tone: "error", text: `${done} photo(s) ajoutée(s). ${errors.join(" ")}` } : { tone: "success", text: done > 1 ? `${done} photos ajoutées.` : "Photo ajoutée." });
    router.refresh();
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Photos (JPEG, PNG, WebP · 4 Mo max chacune)">
          <input ref={files} type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" className={input} />
        </Field>
        <Field label="Description (texte alternatif)" hint="Ce que montre la photo, pour Google et l'accessibilité. Modifiable ensuite.">
          <input className={input} value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={200} placeholder="Toiture en tuiles refaite à Meyzieu" />
        </Field>
      </div>
      {result && <Alert tone={result.tone}>{result.text}</Alert>}
      <button type="button" onClick={upload} disabled={busy !== null} className={btn.primary}><ImagePlus className="h-4 w-4" /> {busy ?? "Ajouter les photos"}</button>
    </div>
  );
}
