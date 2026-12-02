/**
 * Articles écrits dans l'espace admin, publiés dans le blog existant du site.
 * Même format que les articles déjà en ligne (data/post.json) : le texte est
 * découpé en lignes, « ### » pour un intertitre, « - » pour une liste,
 * **gras** et [liens](/page) comme dans les articles actuels.
 */

export type SitePostStatus = "draft" | "published";

export interface SiteMedia { id: string; path: string; url: string; filename: string; alt: string; mimeType: string; sizeBytes: number; createdAt: string }

export interface SitePost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  city: string;
  author: string;
  coverMediaId: string | null;
  gallery: string[];
  status: SitePostStatus;
  publishedOn: string | null;
  seoTitle: string;
  seoDescription: string;
  createdAt: string;
  updatedAt: string;
}

/** Article prêt pour le blog public (forme des articles de data/post.json + photos). */
export interface PublicSitePost {
  slug: string;
  title: string;
  date: string;
  isoDate: string;
  author: string;
  readTime: string;
  excerpt: string;
  content: string[];
  city: string;
  seoTitle: string;
  seoDescription: string;
  cover: { url: string; alt: string } | null;
  photos: { url: string; alt: string }[];
  source: "admin";
}

const MONTHS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];

/** « 2026-12-02 » → « 2 Décembre 2026 » (format des articles existants, lu par frenchDateToIso). */
export function frenchDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function slugify(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/œ/g, "oe").replace(/æ/g, "ae")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 100).replace(/-+$/, "");
}

export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Lignes du texte, sans lignes vides ni caractères de contrôle. */
export function contentBlocks(content: string): string[] {
  return content.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "")
    .split("\n").map((line) => line.trim()).filter(Boolean);
}

/** Temps de lecture affiché comme sur les articles existants (« 4 min »), 200 mots par minute. */
export function readTime(content: string): string {
  const words = content.split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min`;
}

/** Ce qui manque pour publier (vide = publiable). */
export function publishProblems(post: Pick<SitePost, "title" | "excerpt" | "content" | "slug">, takenSlugs: ReadonlySet<string>): string[] {
  const problems: string[] = [];
  if (!post.title.trim()) problems.push("Ajoutez un titre.");
  if (!post.excerpt.trim()) problems.push("Ajoutez un résumé (affiché dans la liste du blog et sur Google).");
  if (contentBlocks(post.content).length < 2) problems.push("Le texte de l'article est trop court.");
  if (!SLUG_PATTERN.test(post.slug)) problems.push("Adresse de l'article invalide (lettres, chiffres et tirets).");
  else if (takenSlugs.has(post.slug)) problems.push("Cette adresse est déjà prise par un article du blog : changez-la.");
  return problems;
}

export function toPublicPost(post: SitePost, media: ReadonlyMap<string, SiteMedia>): PublicSitePost {
  const pick = (id: string | null) => {
    const m = id ? media.get(id) : undefined;
    return m ? { url: m.url, alt: m.alt || post.title } : null;
  };
  const isoDate = post.publishedOn ?? post.createdAt.slice(0, 10);
  return {
    slug: post.slug,
    title: post.title,
    date: frenchDate(isoDate),
    isoDate,
    author: post.author || "Jason Robba",
    readTime: readTime(post.content),
    excerpt: post.excerpt,
    content: contentBlocks(post.content),
    city: post.city,
    seoTitle: post.seoTitle,
    seoDescription: post.seoDescription,
    cover: pick(post.coverMediaId),
    photos: post.gallery.map((id) => pick(id)).filter((p): p is { url: string; alt: string } => Boolean(p)),
    source: "admin",
  };
}
