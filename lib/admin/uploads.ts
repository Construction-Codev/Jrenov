import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Pièces jointes à envoyer : déposées par le navigateur dans un espace de
 * stockage privé (lien d'envoi signé, valable 2 h, un fichier par lien), lues par
 * le serveur au moment de l'envoi puis supprimées. Rien n'est public.
 */
export const UPLOAD_BUCKET = "admin-mail-uploads";
const PATH_PATTERN = /^out\/[0-9a-f-]{36}\/\d{1,2}-[A-Za-z0-9._-]{1,100}$/;
const STALE_MS = 24 * 60 * 60 * 1000;

export interface UploadRef {
  path: string;
  filename: string;
  contentType: string;
}

export function storageName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "";
  const ascii = base.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^[.-]+/, "");
  return ascii.slice(-90) || "fichier";
}

export function cleanFilename(name: unknown): string {
  const raw = typeof name === "string" ? name : "";
  return (raw.split(/[\\/]/).pop() ?? "").replace(/[\u0000-\u001f\u007f"<>|*?:]/g, "").trim().slice(0, 150) || "piece-jointe";
}

/** Références renvoyées par le navigateur : seuls des chemins créés par le serveur sont acceptés. */
export function parseUploadRefs(value: string, max: number): UploadRef[] | null {
  if (!value) return [];
  let data: unknown;
  try {
    data = JSON.parse(value);
  } catch {
    return null;
  }
  if (!Array.isArray(data) || data.length > max) return null;
  const refs: UploadRef[] = [];
  for (const item of data) {
    const entry = item as Record<string, unknown>;
    if (typeof entry?.path !== "string" || !PATH_PATTERN.test(entry.path)) return null;
    const contentType = typeof entry.contentType === "string" && /^[a-z0-9.+-]+\/[a-z0-9.+-]+$/i.test(entry.contentType) ? entry.contentType.toLowerCase() : "application/octet-stream";
    refs.push({ path: entry.path, filename: cleanFilename(entry.filename), contentType });
  }
  return refs;
}

export async function ensureBucket(db: SupabaseClient, maxFileBytes: number): Promise<boolean> {
  const existing = await db.storage.getBucket(UPLOAD_BUCKET);
  if (existing.data) return true;
  const created = await db.storage.createBucket(UPLOAD_BUCKET, { public: false, fileSizeLimit: maxFileBytes });
  return !created.error || /exist/i.test(created.error.message);
}

/** Ménage : dossiers d'envoi abandonnés depuis plus de 24 h. */
export async function removeStaleUploads(db: SupabaseClient, now = Date.now()): Promise<void> {
  const { data: folders } = await db.storage.from(UPLOAD_BUCKET).list("out", { limit: 100 });
  for (const folder of folders ?? []) {
    const { data: files } = await db.storage.from(UPLOAD_BUCKET).list(`out/${folder.name}`, { limit: 20 });
    const stale = (files ?? []).filter((file) => file.created_at && now - new Date(file.created_at).getTime() > STALE_MS);
    if (stale.length) await db.storage.from(UPLOAD_BUCKET).remove(stale.map((file) => `out/${folder.name}/${file.name}`));
  }
}
