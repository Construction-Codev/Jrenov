"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { createServiceClient } from "@/lib/supabase/server";
import {
  ContentError, SITE_POSTS_TAG, createSitePost, deleteMedia, deleteSitePost, getSitePost, saveSitePost, updateMediaAlt, uploadMedia,
} from "@/lib/site-posts";

export type ContentState = { error: string } | { message: string } | null;

async function db() {
  await requireAdmin();
  const client = createServiceClient();
  if (!client) throw new ContentError("Base de données non configurée (SUPABASE_SECRET_KEY).");
  return client;
}

const text = (formData: FormData, key: string, max = 2000) => String(formData.get(key) ?? "").replace(/\r\n?/g, "\n").trim().slice(0, max);
const uuid = (value: string) => (/^[0-9a-f-]{36}$/i.test(value) ? value : null);

/** Le blog public relit la base : liste, page de l'article (ancienne et nouvelle adresse) et plan du site. */
function refreshBlog(...slugs: string[]) {
  revalidateTag(SITE_POSTS_TAG, { expire: 0 });
  revalidatePath("/blog");
  for (const slug of new Set(slugs.filter(Boolean))) revalidatePath(`/blog/${slug}`);
  revalidatePath("/sitemap.xml");
}

export async function createPostAction(): Promise<void> {
  const client = await db();
  const id = await createSitePost(client);
  redirect(`/admin/articles/${id}`);
}

export async function savePostAction(_prev: ContentState, formData: FormData): Promise<ContentState> {
  try {
    const client = await db();
    const id = uuid(text(formData, "id", 40));
    if (!id) return { error: "Article introuvable." };
    const before = await getSitePost(client, id);
    if (!before) return { error: "Article introuvable." };
    const intent = text(formData, "intent", 20);
    const publish = intent === "publish" ? true : intent === "unpublish" ? false : undefined;
    const date = text(formData, "publishedOn", 10);
    const problems = await saveSitePost(client, id, {
      title: text(formData, "title", 200),
      slug: text(formData, "slug", 120),
      excerpt: text(formData, "excerpt", 400).replace(/\s+/g, " "),
      content: text(formData, "content", 60000),
      city: text(formData, "city", 120),
      author: text(formData, "author", 80),
      coverMediaId: uuid(text(formData, "cover", 40)),
      gallery: formData.getAll("gallery").map((v) => uuid(String(v))).filter((v): v is string => Boolean(v)),
      seoTitle: text(formData, "seoTitle", 120),
      seoDescription: text(formData, "seoDescription", 320).replace(/\s+/g, " "),
      publishedOn: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null,
    }, publish);
    if (problems.length) return { error: problems.join(" ") };
    const after = await getSitePost(client, id);
    if (before.status === "published" || after?.status === "published") refreshBlog(before.slug, after?.slug ?? "");
    revalidatePath("/admin/articles");
    if (intent === "publish") return { message: before.status === "published" ? "Article mis à jour sur le site." : "Article publié dans le blog du site." };
    if (intent === "unpublish") return { message: "Article retiré du site (gardé en brouillon)." };
    return { message: after?.status === "published" ? "Modifications enregistrées et en ligne." : "Brouillon enregistré." };
  } catch (error) {
    if (error instanceof ContentError) return { error: error.message };
    return { error: "L'enregistrement a échoué. Réessayez." };
  }
}

export async function deletePostAction(formData: FormData): Promise<void> {
  const client = await db();
  const id = uuid(text(formData, "id", 40));
  if (id) {
    const post = await getSitePost(client, id);
    await deleteSitePost(client, id);
    if (post?.status === "published") refreshBlog(post.slug);
  }
  redirect("/admin/articles?fait=supprime");
}

export async function uploadMediaAction(_prev: ContentState, formData: FormData): Promise<ContentState> {
  try {
    const client = await db();
    const files = formData.getAll("files").filter((v): v is File => v instanceof File && v.size > 0).slice(0, 10);
    if (!files.length) return { error: "Choisissez au moins une photo." };
    const alt = text(formData, "alt", 200);
    for (const file of files) await uploadMedia(client, file, alt);
    revalidatePath("/admin/medias");
    return { message: files.length > 1 ? `${files.length} photos ajoutées.` : "Photo ajoutée." };
  } catch (error) {
    if (error instanceof ContentError) return { error: error.message };
    return { error: "L'envoi a échoué. Réessayez (4 Mo maximum par envoi)." };
  }
}

export async function mediaAltAction(formData: FormData): Promise<void> {
  const client = await db();
  const id = uuid(text(formData, "id", 40));
  if (id) await updateMediaAlt(client, id, text(formData, "alt", 200));
  revalidateTag(SITE_POSTS_TAG, { expire: 0 });
  redirect("/admin/medias?fait=texte");
}

export async function deleteMediaAction(formData: FormData): Promise<void> {
  const client = await db();
  const id = uuid(text(formData, "id", 40));
  const problem = id ? await deleteMedia(client, id) : null;
  redirect(problem ? `/admin/medias?erreur=${encodeURIComponent(problem)}` : "/admin/medias?fait=supprime");
}
