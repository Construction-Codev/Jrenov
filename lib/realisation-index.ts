import { SERVICES, type ServiceKey } from "@/lib/services";
import { realisations, posts, communeName, frenchDateToIso, type Realisation, type Post } from "@/lib/content";
import { ARTICLE_LINKS, serviceKeysForRealisation } from "@/lib/service-content";
import { ZONE_SECTORS } from "@/data/local-areas";
import { LOCAL_AREA_INDEX } from "@/data/local-area-index";

/**
 * Classement des réalisations par prestation et par secteur, et liens
 * réalisations ↔ articles. Tout est calculé à partir des données publiées
 * (data/realisations.json, data/post.json, lib/service-content.ts) :
 * aucun chantier, aucune photo ni aucun texte n'est ajouté ici.
 */

const isoDate = (item: Realisation) => frenchDateToIso(item.date) ?? "";

/** Chantiers du plus récent au plus ancien (ordre du fichier en cas d'égalité). */
export function newestFirst(items: Realisation[]): Realisation[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => isoDate(b.item).localeCompare(isoDate(a.item)) || a.index - b.index)
    .map(({ item }) => item);
}

// ─── Par prestation ─────────────────────────────────────────────────────────

export interface ServiceGroup {
  /** Ancre HTML de la section sur /realisations. */
  id: string;
  title: string;
  /** Page service correspondante, absente pour « Charpente et étanchéité ». */
  href?: string;
  items: Realisation[];
}

/** Titres de section (le libellé de navigation des services est trop court ici). */
const GROUP_TITLES: Record<ServiceKey, string> = {
  couverture: "Couverture et rénovation de toiture",
  zinguerie: "Zinguerie, gouttières et habillages",
  isolation: "Isolation de toiture",
  demoussage: "Nettoyage, démoussage et traitement",
  "recherche-de-fuite": "Fuites, infiltrations et urgences",
  "fenetres-de-toit": "Fenêtres de toit et verrières",
};

/** Prestation principale d'un chantier : la première de sa correspondance. */
export function primaryService(item: Realisation): ServiceKey | undefined {
  return serviceKeysForRealisation(item)[0];
}

/**
 * Un chantier n'apparaît qu'une fois, sous sa prestation principale. Les
 * chantiers sans page service (charpente, toit-terrasse) sont regroupés à part.
 */
export function realisationsByService(): ServiceGroup[] {
  const groups: ServiceGroup[] = SERVICES.map((service) => ({
    id: service.key,
    title: GROUP_TITLES[service.key],
    href: service.href,
    items: newestFirst(realisations.filter((item) => primaryService(item) === service.key)),
  }));
  groups.push({
    id: "charpente-etancheite",
    title: "Charpente et étanchéité",
    items: newestFirst(realisations.filter((item) => !primaryService(item))),
  });
  return groups.filter((group) => group.items.length > 0);
}

// ─── Par secteur et par commune ─────────────────────────────────────────────

export interface CommuneGroup {
  name: string;
  /** Page locale publiée pour la commune, si elle existe. */
  localSlug?: string;
  items: Realisation[];
}

export interface SectorGroup {
  key: string;
  name: string;
  communes: CommuneGroup[];
}

const LOCAL_SLUG_BY_CITY = new Map<string, string>(LOCAL_AREA_INDEX.map((area) => [area.city, area.slug]));

export function sectorForCommune(name: string) {
  return ZONE_SECTORS.find((sector) => sector.communes.some((commune) => commune.name === name));
}

/** Secteurs dans l'ordre de la page Zones d'intervention, communes par nombre de chantiers. */
export function realisationsBySector(): SectorGroup[] {
  const sectors: SectorGroup[] = ZONE_SECTORS.map((sector) => ({ key: sector.key, name: sector.name, communes: [] }));
  const unclassified: SectorGroup = { key: "autres", name: "Autres communes", communes: [] };

  for (const item of newestFirst(realisations)) {
    const name = communeName(item.city);
    const sector = sectorForCommune(name);
    const group = (sector && sectors.find((entry) => entry.key === sector.key)) ?? unclassified;
    let commune = group.communes.find((entry) => entry.name === name);
    if (!commune) {
      commune = { name, localSlug: LOCAL_SLUG_BY_CITY.get(name), items: [] };
      group.communes.push(commune);
    }
    commune.items.push(item);
  }

  return [...sectors, unclassified]
    .map((sector) => ({
      ...sector,
      communes: sector.communes.sort((a, b) => b.items.length - a.items.length || a.name.localeCompare(b.name, "fr")),
    }))
    .filter((sector) => sector.communes.length > 0);
}

/** Autres chantiers du même secteur (même commune d'abord), du plus récent au plus ancien. */
export function nearbyRealisations(item: Realisation, limit = 3): Realisation[] {
  const name = communeName(item.city);
  const sector = sectorForCommune(name);
  if (!sector) return [];
  const sameSector = newestFirst(
    realisations.filter((other) => other.slug !== item.slug && sectorForCommune(communeName(other.city))?.key === sector.key)
  );
  const sameCommune = sameSector.filter((other) => communeName(other.city) === name);
  return [...sameCommune, ...sameSector.filter((other) => communeName(other.city) !== name)].slice(0, limit);
}

/** Autres chantiers partageant une prestation, hors liste à exclure. */
export function similarRealisations(item: Realisation, exclude: string[] = [], limit = 3): Realisation[] {
  const keys = serviceKeysForRealisation(item);
  const skip = new Set([item.slug, ...exclude]);
  const candidates = realisations.filter((other) => !skip.has(other.slug));
  const samePrimary = newestFirst(candidates.filter((other) => primaryService(other) === primaryService(item)));
  const sameCategory = newestFirst(candidates.filter((other) => other.category === item.category));
  const shared = newestFirst(candidates.filter((other) => serviceKeysForRealisation(other).some((key) => keys.includes(key))));
  const unique = [...new Map([...samePrimary, ...sameCategory, ...shared].map((other) => [other.slug, other])).values()];
  return unique.slice(0, limit);
}

// ─── Réalisations ↔ articles ────────────────────────────────────────────────

const postDate = (post: Post) =>
  frenchDateToIso(("editorialDate" in post && typeof post.editorialDate === "string" && post.editorialDate) || post.date) ?? "";

/** Conseils du blog liés aux prestations d'un chantier (prestation principale d'abord). */
export function articlesForRealisation(item: Realisation, limit = 2): Post[] {
  const keys = serviceKeysForRealisation(item);
  if (!keys.length) return [];
  const score = (post: Post) => {
    const services = ARTICLE_LINKS[post.slug]?.services ?? [];
    if (services[0] === keys[0]) return 3;
    if (services.includes(keys[0])) return 2;
    return services.some((key) => keys.includes(key)) ? 1 : 0;
  };
  return posts
    .filter((post) => score(post) > 0)
    .sort((a, b) => score(b) - score(a) || postDate(b).localeCompare(postDate(a)))
    .slice(0, limit);
}

/**
 * Chantiers réels illustrant un article : le plus pertinent (puis le plus récent)
 * de chaque prestation citée par l'article, complété par la prestation principale.
 */
const STOP_WORDS = new Set(["toiture", "toit", "comment", "pour", "avec", "lyon", "dans", "apres", "avant", "quand"]);
const slugWords = (value: string) =>
  new Set(value.split("-").filter((word) => word.length > 3 && !STOP_WORDS.has(word)).map((word) => word.replace(/s$/, "")));

export function realisationsForArticle(slug: string, limit = 3): Realisation[] {
  const services = ARTICLE_LINKS[slug]?.services ?? [];
  const words = slugWords(slug);
  // Pertinence : mots communs entre le slug de l'article et celui du chantier (cheminée, faîtage, gouttière…).
  const overlap = (item: Realisation) => [...slugWords(item.slug)].filter((word) => words.has(word)).length;
  const byService = services.map((key) => {
    const matches = newestFirst(realisations.filter((item) => serviceKeysForRealisation(item).includes(key)));
    return matches.map((item, index) => ({ item, index })).sort((a, b) => overlap(b.item) - overlap(a.item) || a.index - b.index).map(({ item }) => item);
  });
  const picked = new Map<string, Realisation>();
  // Une fiche par prestation citée, puis on complète avec la prestation principale.
  for (const list of byService) {
    const item = list.find((candidate) => !picked.has(candidate.slug));
    if (item && picked.size < limit) picked.set(item.slug, item);
  }
  for (const list of byService) {
    for (const item of list) {
      if (picked.size >= limit) break;
      picked.set(item.slug, item);
    }
  }
  return [...picked.values()];
}
