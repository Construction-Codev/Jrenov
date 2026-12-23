import { BUSINESS, SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/site";
import { realisations, communeName, type Realisation } from "@/lib/content";
import { ZONE_SECTORS } from "@/data/local-areas";

export const BUSINESS_ID = `${SITE_URL}/#business`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/**
 * Communes desservies : celles du hub géographique existant et du catalogue.
 * « Lyon 6e (69006) » → « Lyon » ; « Villeurbanne (69100) » → « Villeurbanne ».
 */
export function servedCities(): string[] {
  const cities = realisations.map((item) => communeName(item.city));
  return Array.from(new Set([BUSINESS.address.addressLocality, ...ZONE_SECTORS.flatMap((sector) => sector.communes.map((commune) => commune.name)), ...cities]));
}

/** Entité principale Jrenov (RoofingContractor). Uniquement des données vérifiées. */
export function businessJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "RoofingContractor",
    "@id": BUSINESS_ID,
    name: BUSINESS.name,
    legalName: BUSINESS.legalName,
    url: SITE_URL,
    logo: absoluteUrl(BUSINESS.logoPath),
    image: absoluteUrl(BUSINESS.logoPath),
    telephone: BUSINESS.phoneE164,
    email: BUSINESS.email,
    foundingDate: BUSINESS.foundingDate,
    founder: { "@type": "Person", name: BUSINESS.founder },
    identifier: [
      { "@type": "PropertyValue", propertyID: "SIRET", value: BUSINESS.siret },
      { "@type": "PropertyValue", propertyID: "SIREN", value: BUSINESS.siren },
    ],
    isicV4: "4391",
    address: {
      "@type": "PostalAddress",
      ...BUSINESS.address,
    },
    geo: { "@type": "GeoCoordinates", ...BUSINESS.geo },
    hasMap: BUSINESS.googleMapsUrl,
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: BUSINESS.openingHours.days,
        opens: BUSINESS.openingHours.opens,
        closes: BUSINESS.openingHours.closes,
      },
    ],
    areaServed: servedCities().map((name) => ({ "@type": "City", name })),
    sameAs: BUSINESS.sameAs,
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: "fr-FR",
    publisher: { "@id": BUSINESS_ID },
  };
}

/** Fiche de travaux : page descriptive, sans inventer une offre, un prix ou un avis. */
export function realisationJsonLd(project: Realisation, services: { href: string }[]) {
  const url = absoluteUrl(`/realisations/${project.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: `${project.title} à ${communeName(project.city)}`,
    description: project.summary,
    inLanguage: "fr-FR",
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": BUSINESS_ID },
    spatialCoverage: { "@type": "Place", name: project.city },
    about: services.map((service) => ({ "@id": `${absoluteUrl(service.href)}#service` })),
    ...(project.photos?.length ? { image: project.photos.map((photo) => ({
      "@type": "ImageObject", contentUrl: absoluteUrl(photo.src), width: photo.width, height: photo.height, caption: photo.alt,
    })) } : {}),
  };
}

/** Service d'une page /services/* : fournisseur = entité Jrenov, sans prix ni avis. */
export function serviceJsonLd(service: { schemaName: string; description: string; href: string }) {
  const url = absoluteUrl(service.href);
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: service.schemaName,
    serviceType: service.schemaName,
    description: service.description,
    url,
    provider: { "@id": BUSINESS_ID },
    areaServed: servedCities().map((name) => ({ "@type": "City", name })),
  };
}

/**
 * Page locale : WebPage + Service rattachés à l'entité unique Jrenov.
 * Aucune adresse locale : le seul établissement reste celui de Décines-Charpieu.
 */
export function localPageJsonLd(area: {
  slug: string;
  city: string;
  metaTitle: string;
  metaDescription: string;
  faq?: { question: string; answer: string }[];
}) {
  const url = absoluteUrl(`/${area.slug}`);
  // FAQPage généré depuis les questions affichées sur la page (même tableau).
  const faq = area.faq?.length
    ? [{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: area.faq.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      }]
    : [];
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: area.metaTitle,
      description: area.metaDescription,
      inLanguage: "fr-FR",
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": `${url}#service` },
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${url}#service`,
      name: `Couverture et toiture à ${area.city}`,
      serviceType: "Couvreur",
      url,
      provider: { "@id": BUSINESS_ID },
      areaServed: { "@type": "City", name: area.city },
    },
    ...faq,
  ] as const;
}

/** Article de blog : uniquement les champs réellement disponibles (pas d'image). */
export function blogPostingJsonLd(post: {
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  datePublished?: string;
}) {
  const url = absoluteUrl(`/blog/${post.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title,
    description: post.excerpt,
    ...(post.datePublished ? { datePublished: post.datePublished } : {}),
    author: post.author === "JRENOV" ? { "@type": "Organization", name: BUSINESS.name, url: SITE_URL } : { "@type": "Person", name: post.author },
    publisher: { "@id": BUSINESS_ID },
    mainEntityOfPage: url,
    inLanguage: "fr-FR",
  };
}
