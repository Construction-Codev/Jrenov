/**
 * Avis clients publiés sur la fiche Google Business Profile de Jrenov.
 *
 * Recopiés à la main depuis Google Maps (relevé du 7 décembre 2026). Ponctuation et fautes
 * de frappe retouchées pour la lecture, sans changer le sens ; une phrase peu claire de l'avis
 * de Vincent V. a été retirée. Nom affiché sous la forme « Prénom I. ». Les avis sans
 * commentaire ne sont pas repris.
 * Pour mettre à jour : ajouter l'avis en tête de liste et ajuster `GOOGLE_RATING`.
 */

export type GoogleReview = {
  author: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  /** Travaux concernés quand le client les mentionne. */
  topic?: string;
};

export const GOOGLE_RATING = {
  value: 5,
  count: 13,
  checkedAt: "2026-12-07",
} as const;

/** Fiche Google Maps (lien stable par CID). */
export const GOOGLE_REVIEWS_URL = "https://www.google.com/maps?cid=8300035204303518752";
/** Lien court « Laisser un avis » fourni par Google Business Profile. */
export const GOOGLE_WRITE_REVIEW_URL = "https://g.page/r/CSB8v_cKpi9zEBM/review";

export const GOOGLE_REVIEWS: GoogleReview[] = [
  {
    author: "Hélène F.",
    rating: 5,
    text: "Je recommande vivement ! Une personne très à l'écoute bienveillante et réactive. Le travail a été fait rapidement tout comme la prise de rendez-vous et surtout très efficace. Le travail fourni fut de qualité. J'ai particulièrement apprécié ses explications et son sérieux. Une personne à qui j'accorde aujourd'hui toute ma confiance ! Merci encore pour votre intervention.",
  },
  {
    author: "Stéphane",
    rating: 5,
    topic: "Chéneaux et descentes",
    text: "J'ai fait appel à cette entreprise pour remplacer les chéneaux et descentes EP de la maison. Délai rapide, travail soigné et bons conseils sur des travaux supplémentaires justifiés. Prix raisonnables. Je recommande.",
  },
  {
    author: "Guillaume",
    rating: 5,
    text: "Excellent couvreur, je recommande vraiment cet artisan, il a été très compréhensif et très arrangeant... Son boulot a été hyper soigné et très bien réalisé. Je recommande vraiment cette entreprise mérite vraiment d'être connue dans son domaine.",
  },
  {
    author: "Vincent V.",
    rating: 5,
    topic: "Urgence après tempête",
    text: "Un très bon artisan. Qui se présente bien, et qui vous met en confiance, je l'ai fait venir après une tempête sur Montalieu. Il m'a très vite rassuré, en me disant qu'il était dispo 24 sur 24. Une personne de très grande confiance. Tout s'est déroulé comme il avait prévu, jour et horaire. Je recommande fortement.",
  },
  {
    author: "Adam O.",
    rating: 5,
    topic: "Nettoyage et hydrofuge",
    text: "Entreprise réactive, ponctuelle, travail bien fait, je recommande cet artisan : nettoyage, antimousse et hydrofuge, prix vraiment raisonnable !",
  },
  {
    author: "Styw W.",
    rating: 5,
    text: "Rapide, efficace, devis raisonnable, qualité de travail en corrélation avec mes attentes. Sympa, disponible, à l'écoute, professionnel. Je recommande fortement.",
  },
  {
    author: "Sydney",
    rating: 5,
    text: "Artisan sérieux, ponctuel, bon travail de la prise de contact à la réception du chantier, je recommande.",
  },
  {
    author: "Jacqueline P.",
    rating: 5,
    text: "Très bon artisan ponctuel sérieux et professionnel, je suis très satisfait, je recommande vivement cette entreprise !",
  },
  {
    author: "Tony T.",
    rating: 5,
    text: "Entreprise sérieuse, travail soigné de qualité, je recommande vivement.",
  },
  {
    author: "Just Italian",
    rating: 5,
    text: "Entreprise très réactive ! Je recommande très fortement !",
  },
  {
    author: "Ethan M.",
    rating: 5,
    text: "Très bon artisan, je recommande vivement !",
  },
  {
    author: "Denise M.",
    rating: 5,
    text: "Très bon travail.",
  },
];
