import { unstable_cache } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "@/lib/supabase/server";
import { posts as localPosts } from "@/lib/content";
import {
  SLUG_PATTERN, publishProblems, slugify, toPublicPost,
  type PublicSitePost, type SiteMedia, type SitePost,
} from "@/lib/site-posts-model";

export const MEDIA_BUCKET = "site-media";
export const SITE_POSTS_TAG = "site-posts";
export const MEDIA_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;
export const MEDIA_MAX_BYTES = 4 * 1024 * 1024;

export class ContentError extends Error {}

function mediaUrl(path: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/$/, "") ?? "";
  return `${base}/storage/v1/object/public/${MEDIA_BUCKET}/${path.split("/").map(encodeURIComponent).join("/")}`;
}

type Row = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : "");

function mediaFromRow(r: Row): SiteMedia {
  return { id: str(r.id), path: str(r.path), url: mediaUrl(str(r.path)), filename: str(r.filename), alt: str(r.alt_text), mimeType: str(r.mime_type), sizeBytes: Number(r.size_bytes) || 0, createdAt: str(r.created_at) };
}

function postFromRow(r: Row): SitePost {
  return {
    id: str(r.id), slug: str(r.slug), title: str(r.title), excerpt: str(r.excerpt), content: str(r.content), city: str(r.city), author: str(r.author),
    coverMediaId: typeof r.cover_media_id === "string" ? r.cover_media_id : null,
    gallery: Array.isArray(r.gallery) ? r.gallery.filter((v): v is string => typeof v === "string") : [],
    status: r.status === "published" ? "published" : "draft",
    publishedOn: typeof r.published_on === "string" ? r.published_on : null,
    seoTitle: str(r.seo_title), seoDescription: str(r.seo_description), createdAt: str(r.created_at), updatedAt: str(r.updated_at),
  };
}

// ─── Lecture publique (blog) ────────────────────────────────────────────────

async function loadPublished(): Promise<PublicSitePost[]> {
  const db = createServiceClient();
  if (!db) return [];
  const { data, error } = await db.from("site_posts").select("*").eq("status", "published").order("published_on", { ascending: false }).limit(500);
  if (error || !data) return [];
  const list = data.map(postFromRow);
  const ids = [...new Set(list.flatMap((p) => [p.coverMediaId, ...p.gallery]).filter((id): id is string => Boolean(id)))];
  const media = new Map<string, SiteMedia>();
  if (ids.length) {
    const { data: rows } = await db.from("site_media").select("*").in("id", ids);
    for (const row of rows ?? []) media.set(str(row.id), mediaFromRow(row));
  }
  const local = new Set(localPosts.map((p) => p.slug));
  // Un article déjà en ligne garde toujours la priorité sur son adresse.
  return list.filter((p) => !local.has(p.slug)).map((p) => toPublicPost(p, media));
}

/** Articles publiés depuis l'espace admin (cache rafraîchi à chaque publication, et toutes les heures). */
export const publishedSitePosts = unstable_cache(loadPublished, ["site-posts-published"], { tags: [SITE_POSTS_TAG], revalidate: 3600 });

export async function publishedSitePost(slug: string): Promise<PublicSitePost | undefined> {
  if (!SLUG_PATTERN.test(slug)) return undefined;
  return (await publishedSitePosts().catch(() => [])).find((p) => p.slug === slug);
}

// ─── Espace admin ───────────────────────────────────────────────────────────

export async function listSitePosts(db: SupabaseClient): Promise<SitePost[]> {
  const { data, error } = await db.from("site_posts").select("*").order("updated_at", { ascending: false }).limit(500);
  if (error) throw new ContentError(error.message);
  return (data ?? []).map(postFromRow);
}

export async function getSitePost(db: SupabaseClient, id: string): Promise<SitePost | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const { data } = await db.from("site_posts").select("*").eq("id", id).maybeSingle();
  return data ? postFromRow(data) : null;
}

async function takenSlugs(db: SupabaseClient, exceptId: string | null): Promise<Set<string>> {
  const { data } = await db.from("site_posts").select("id, slug");
  return new Set([...localPosts.map((p) => p.slug), ...(data ?? []).filter((r) => r.id !== exceptId).map((r) => str(r.slug))]);
}

/** Nouveau brouillon avec une adresse provisoire unique. */
export async function createSitePost(db: SupabaseClient): Promise<string> {
  const taken = await takenSlugs(db, null);
  let slug = "nouvel-article";
  for (let i = 2; taken.has(slug); i++) slug = `nouvel-article-${i}`;
  const { data, error } = await db.from("site_posts").insert({ slug }).select("id").single();
  if (error || !data) throw new ContentError("Impossible de créer l'article.");
  return str(data.id);
}

export interface SitePostInput {
  title: string; slug: string; excerpt: string; content: string; city: string; author: string;
  coverMediaId: string | null; gallery: string[]; seoTitle: string; seoDescription: string; publishedOn: string | null;
}

/** Enregistre ; `publish` : true publie, false repasse en brouillon, undefined garde le statut. Renvoie les problèmes bloquants. */
export async function saveSitePost(db: SupabaseClient, id: string, input: SitePostInput, publish?: boolean): Promise<string[]> {
  const current = await getSitePost(db, id);
  if (!current) return ["Article introuvable."];
  const slug = slugify(input.slug || input.title) || current.slug;
  const status = publish === undefined ? current.status : publish ? "published" : "draft";
  if (status === "published") {
    const problems = publishProblems({ ...input, slug }, await takenSlugs(db, id));
    if (problems.length) return problems;
  } else if ((await takenSlugs(db, id)).has(slug)) {
    return ["Cette adresse est déjà prise par un article du blog : changez-la."];
  }
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date());
  const { error } = await db.from("site_posts").update({
    title: input.title, slug, excerpt: input.excerpt, content: input.content, city: input.city, author: input.author || "Jason Robba",
    cover_media_id: input.coverMediaId, gallery: input.gallery.slice(0, 24), seo_title: input.seoTitle, seo_description: input.seoDescription,
    status, published_on: status === "published" ? input.publishedOn ?? current.publishedOn ?? today : current.publishedOn,
    updated_at: new Date().toISOString(),
  }).eq("id", id);
  if (error) return ["L'enregistrement a échoué. Réessayez."];
  return [];
}

export async function deleteSitePost(db: SupabaseClient, id: string): Promise<void> {
  await db.from("site_posts").delete().eq("id", id);
}

// ─── Photothèque ────────────────────────────────────────────────────────────

export async function listMedia(db: SupabaseClient): Promise<SiteMedia[]> {
  const { data, error } = await db.from("site_media").select("*").order("created_at", { ascending: false }).limit(500);
  if (error) throw new ContentError(error.message);
  return (data ?? []).map(mediaFromRow);
}

let bucketChecked = false;
async function ensureMediaBucket(db: SupabaseClient): Promise<void> {
  if (bucketChecked) return;
  const { data } = await db.storage.getBucket(MEDIA_BUCKET);
  if (!data) await db.storage.createBucket(MEDIA_BUCKET, { public: true, fileSizeLimit: MEDIA_MAX_BYTES + 512 * 1024, allowedMimeTypes: [...MEDIA_TYPES] });
  bucketChecked = true;
}

/** Signature des formats d'image acceptés (on ne se fie pas au type annoncé). */
export function sniffImage(bytes: Uint8Array): (typeof MEDIA_TYPES)[number] | null {
  const at = (i: number, ...v: number[]) => v.every((b, k) => bytes[i + k] === b);
  if (at(0, 0xff, 0xd8, 0xff)) return "image/jpeg";
  if (at(0, 0x89, 0x50, 0x4e, 0x47)) return "image/png";
  if (at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50)) return "image/webp";
  if (at(4, 0x66, 0x74, 0x79, 0x70) && (at(8, 0x61, 0x76, 0x69, 0x66) || at(8, 0x61, 0x76, 0x69, 0x73))) return "image/avif";
  return null;
}

const EXT: Record<(typeof MEDIA_TYPES)[number], string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };

export async function uploadMedia(db: SupabaseClient, file: File, alt: string): Promise<SiteMedia> {
  if (file.size <= 0 || file.size > MEDIA_MAX_BYTES) throw new ContentError(`« ${file.name} » dépasse 4 Mo.`);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniffImage(bytes);
  if (!type) throw new ContentError(`« ${file.name} » n'est pas une image JPEG, PNG, WebP ou AVIF.`);
  await ensureMediaBucket(db);
  const base = slugify(file.name.replace(/\.[a-z0-9]+$/i, "")) || "photo";
  const path = `${new Date().toISOString().slice(0, 7)}/${base}-${crypto.randomUUID().slice(0, 8)}.${EXT[type]}`;
  const { error: upErr } = await db.storage.from(MEDIA_BUCKET).upload(path, bytes, { contentType: type, cacheControl: "31536000", upsert: false });
  if (upErr) throw new ContentError(`Envoi de « ${file.name} » impossible. Réessayez.`);
  const { data, error } = await db.from("site_media").insert({ path, filename: file.name.slice(0, 200), alt_text: alt.slice(0, 200), mime_type: type, size_bytes: file.size }).select("*").single();
  if (error || !data) {
    await db.storage.from(MEDIA_BUCKET).remove([path]);
    throw new ContentError("La photo n'a pas pu être enregistrée.");
  }
  return mediaFromRow(data);
}

export async function updateMediaAlt(db: SupabaseClient, id: string, alt: string): Promise<void> {
  await db.from("site_media").update({ alt_text: alt.slice(0, 200) }).eq("id", id);
}

/** Supprime une photo ; refusé si un article l'utilise encore. */
export async function deleteMedia(db: SupabaseClient, id: string): Promise<string | null> {
  const { data: used } = await db.from("site_posts").select("title, cover_media_id, gallery");
  const user = (used ?? []).find((p) => p.cover_media_id === id || (Array.isArray(p.gallery) && p.gallery.includes(id)));
  if (user) return `Photo utilisée par l'article « ${str(user.title) || "sans titre"} » : retirez-la d'abord.`;
  const { data } = await db.from("site_media").delete().eq("id", id).select("path").maybeSingle();
  if (data?.path) await db.storage.from(MEDIA_BUCKET).remove([str(data.path)]);
  return null;
}
