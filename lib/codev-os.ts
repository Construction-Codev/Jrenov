import { after } from "next/server";
import { sanitizeAttribution } from "@/lib/attribution";
import { quoteWorkLabel } from "@/lib/form-security/validation";

/**
 * Liaison avec CODE-V OS (l'outil de l'agence) :
 * - chaque demande envoyée par les formulaires du site est aussi transmise à l'Agent Leads
 *   (suivi des demandes, qualification, réponses et relances) ;
 * - les articles publiés par l'Agent Blog s'ajoutent au blog du site.
 *
 * Tout est facultatif : une panne de CODE-V OS ne bloque jamais un formulaire ni une page.
 * L'adresse du formulaire contient une clé publique par conception (elle est faite pour être
 * collée dans une page web) : ce n'est pas un secret.
 */

const CLIENT_ID = "0220448a-4791-4145-9879-f86e93076865";
const OS_BASE = "https://os.code-v.fr";

export const CODEV_LEADS_URL =
  process.env.CODEV_LEADS_URL ?? `${OS_BASE}/api/public/leads/${CLIENT_ID}?key=b1bf75aae01000e5e9a9aca1412ffea8`;
export const CODEV_BLOG_URL = process.env.CODEV_BLOG_URL ?? `${OS_BASE}/api/public/blog/${CLIENT_ID}`;

const SITE_ORIGIN = "https://www.jrenov.com";
const TIMEOUT_MS = 5000;

// ─── Demandes des formulaires ──────────────────────────────────────────────

export type LeadForm = "contact" | "devis";
type LeadData = { nom: string; telephone: string; email: string; message: string; ville?: string; sujet?: string; travaux?: string };

const SUBJECT_LABELS: Record<string, string> = {
  urgence: "Urgence",
  couverture: "Couverture",
  zinguerie: "Zinguerie",
  isolation: "Isolation",
  demoussage: "Démoussage",
  rappel: "Demande de rappel",
  autre: "Autre demande",
};

/**
 * Origine de la visite jointe à la demande (lib/attribution.ts) : champs connus uniquement, et l'état du
 * consentement publicitaire. CODE-V OS ne l'envoie à Google Ads que si ce consentement est « granted ».
 */
export function leadAttribution(raw: unknown): Record<string, string> | null {
  const clean = sanitizeAttribution(raw);
  const consent = raw && typeof raw === "object" ? (raw as { ad_consent?: unknown }).ad_consent : undefined;
  const ad_consent = consent === "granted" || consent === "denied" ? consent : "unknown";
  return Object.keys(clean).length || ad_consent !== "unknown" ? { ...(clean as Record<string, string>), ad_consent } : null;
}

/** Corps envoyé à l'Agent Leads (noms de champs reconnus par CODE-V OS). */
export function leadPayload(form: LeadForm, data: LeadData, pageUrl: string | null, attribution: unknown = null) {
  const origin = leadAttribution(attribution);
  const subject =
    form === "devis" ? (quoteWorkLabel(data.travaux) ? `Demande de devis : ${quoteWorkLabel(data.travaux)}` : "Demande de devis") : `Contact : ${SUBJECT_LABELS[data.sujet ?? ""] ?? "demande"}`;
  return {
    name: data.nom,
    phone: data.telephone,
    ...(data.email ? { email: data.email } : {}),
    ...(data.ville ? { city: data.ville } : {}),
    subject,
    message: data.message,
    ...(pageUrl ? { page_url: pageUrl } : {}),
    ...(origin ? { attribution: origin } : {}),
  };
}

function sameSitePage(referer: string | null): string | null {
  if (!referer) return null;
  try {
    const url = new URL(referer);
    return url.hostname.endsWith("jrenov.com") ? `${url.origin}${url.pathname}` : null;
  } catch {
    return null;
  }
}

async function postLead(body: ReturnType<typeof leadPayload>): Promise<void> {
  try {
    const response = await fetch(CODEV_LEADS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: SITE_ORIGIN },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) console.warn(`[codev-os] demande non transmise (HTTP ${response.status})`);
  } catch {
    console.warn("[codev-os] demande non transmise (réseau)");
  }
}

/**
 * Transmet une demande déjà envoyée par e-mail. Production uniquement (aucune demande de test
 * depuis les prévisualisations ou les tests), après la réponse au visiteur.
 */
export function forwardLead(form: LeadForm, data: LeadData, request: Request, attribution: unknown = null): void {
  if (process.env.VERCEL_ENV !== "production" || process.env.CODEV_LEADS_DISABLED === "true") return;
  const body = leadPayload(form, data, sameSitePage(request.headers.get("referer")), attribution);
  try {
    after(() => postLead(body));
  } catch {
    void postLead(body);
  }
}

// ─── Articles de l'Agent Blog ──────────────────────────────────────────────

type RemoteArticle = {
  slug: string;
  title: string;
  description?: string;
  excerpt?: string;
  publishedAt: string;
  readingMinutes?: number;
  markdown?: string;
};

export type RemotePost = {
  slug: string;
  title: string;
  date: string;
  author: string;
  readTime: string;
  excerpt: string;
  content: string[];
  /** Absents des articles de l'Agent Blog (présents sur ceux de l'espace admin) : déclarés pour le rendu commun. */
  cover?: undefined;
  city?: undefined;
};

const MONTHS = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
];

/** « 2026-12-03T08:00:00Z » → « 3 Décembre 2026 » (format des données du site, heure de Paris). */
export function isoToFrenchDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "numeric", year: "numeric" })
    .formatToParts(date);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return `${get("day")} ${MONTHS[get("month") - 1]} ${get("year")}`;
}

/**
 * Markdown de l'Agent Blog → lignes du rendu des articles du site (components/ArticleContent) :
 * titres en « ### », listes en « - », paragraphes. Images, citations et HTML sont écartés.
 */
export function markdownToContent(markdown: string): string[] {
  const lines: string[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) lines.push(paragraph.join(" "));
    paragraph = [];
  };
  for (const raw of markdown.replace(/\r\n/g, "\n").split("\n")) {
    const line = raw.trim();
    if (!line || /^!\[/.test(line) || /^</.test(line) || /^(-{3,}|\*{3,})$/.test(line)) {
      flush();
      continue;
    }
    const heading = line.match(/^#{1,6}\s+(.+)$/);
    if (heading) {
      flush();
      if (!/^#\s/.test(line)) lines.push(`### ${heading[1].replace(/\*\*/g, "")}`);
      continue;
    }
    const item = line.match(/^(?:[-*+]|\d+[.)])\s+(.+)$/);
    if (item) {
      flush();
      lines.push(`- ${item[1]}`);
      continue;
    }
    paragraph.push(line.replace(/^>\s?/, ""));
  }
  flush();
  return lines;
}

function toPost(article: RemoteArticle): RemotePost | null {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(article.slug) || !article.title) return null;
  const date = isoToFrenchDate(article.publishedAt);
  if (!date) return null;
  return {
    slug: article.slug,
    title: article.title,
    date,
    author: "JRENOV",
    readTime: `${Math.max(1, article.readingMinutes ?? 1)} min`,
    excerpt: article.excerpt || article.description || "",
    content: article.markdown ? markdownToContent(article.markdown) : [],
  };
}

async function getJson(url: string): Promise<unknown> {
  // Aucun appel réseau pendant les tests
  if (process.env.NODE_ENV === "test") return null;
  try {
    const response = await fetch(url, { next: { revalidate: 900 }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

/** Articles publiés par l'Agent Blog (liste, sans corps). Liste vide si CODE-V OS ne répond pas. */
export async function remotePosts(): Promise<RemotePost[]> {
  const data = (await getJson(`${CODEV_BLOG_URL}?limit=50`)) as { articles?: RemoteArticle[] } | null;
  return (data?.articles ?? []).map(toPost).filter((post): post is RemotePost => post !== null);
}

/** Un article publié par l'Agent Blog, avec son contenu ; null s'il n'existe pas. */
export async function remotePost(slug: string): Promise<RemotePost | null> {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 90) return null;
  const data = (await getJson(`${CODEV_BLOG_URL}/${slug}`)) as { article?: RemoteArticle } | null;
  const post = data?.article ? toPost(data.article) : null;
  return post && post.content.length ? post : null;
}
