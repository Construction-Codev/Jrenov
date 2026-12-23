import type { ServiceKey } from "@/lib/services";
import { BUSINESS } from "@/lib/site";

/**
 * Pages locales publiées (première vague du Lot 3, deuxième et troisième vagues d'octobre 2026,
 * quatrième vague de décembre 2026 : communes ciblées par les annonces Google Ads).
 *
 * Règles éditoriales :
 * - contenu rédigé commune par commune (aucun gabarit à remplacement de nom de ville) ;
 * - les réalisations citées proviennent EXCLUSIVEMENT de data/realisations.json ;
 *   `localRealisationSlugs` ne contient que des chantiers situés dans la commune
 *   (vérifié automatiquement par lib/local-areas.ts) ;
 * - aucune adresse autre que le siège de Décines-Charpieu, aucun avis,
 *   aucune certification, aucune statistique locale.
 */

export type LocalSectionKey =
  | "intro"
  | "context"
  | "issues"
  | "services"
  | "realisations"
  | "process"
  | "nearby"
  | "guides"
  | "faq";

export interface LocalFaq {
  question: string;
  answer: string;
}

export interface NearbyCity {
  name: string;
  /** Slug d'une page locale publiée uniquement. */
  slug?: string;
}

export interface LocalArea {
  /** URL exacte : /{slug} */
  slug: string;
  city: string;
  postalCode: string;
  /** Mot-clé principal visé. */
  primaryKeyword: string;
  /** Title sans le suffixe « | Jrenov » (ajouté par le template). */
  metaTitle: string;
  metaDescription: string;
  h1: string;
  heroBadge: string;
  heroLead: string;
  intro: { title: string; paragraphs: string[] };
  context: { title: string; paragraphs: string[] };
  issues: { title: string; items: { title: string; text: string }[] };
  services: { title: string; intro: string; items: { service: ServiceKey; text: string }[] };
  realisations: {
    title: string;
    intro: string;
    localSlugs: string[];
    nearbyTitle: string;
    nearbySlugs: string[];
  };
  /** Articles du blog liés à la page (slugs de data/post.json). Facultatif. */
  guides?: { title: string; intro: string; slugs: string[] };
  processIntro: string;
  nearby: { title: string; intro: string; cities: NearbyCity[] };
  faq: LocalFaq[];
  /** Ordre d'affichage des sections, propre à chaque page. */
  sectionOrder: LocalSectionKey[];
}

export const LOCAL_AREAS: LocalArea[] = [
  // ──────────────────────────────────────────────────────────────
  // DÉCINES-CHARPIEU — siège de Jrenov
  // Page renforcée en décembre 2026 : la Search Console montrait que les recherches
  // « … décines-charpieu » (rénovation, réparation, démoussage, zinguerie…) tombaient
  // surtout sur l'accueil et les pages services. La page couvre désormais ces intentions.
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-decines-charpieu",
    city: "Décines-Charpieu",
    postalCode: "69150",
    primaryKeyword: "couvreur Décines-Charpieu",
    metaTitle: "Couvreur à Décines-Charpieu (69150) – Toiture et zinguerie",
    metaDescription:
      "Couvreur installé à Décines-Charpieu : réparation et rénovation de toit, fuite, démoussage, zinguerie, Velux. Intervention 7j/7, devis gratuit.",
    h1: "Couvreur zingueur à Décines-Charpieu",
    heroBadge: "Siège de Jrenov · 69150 Décines-Charpieu",
    heroLead:
      "Jrenov a son siège à Décines-Charpieu. Tuile déplacée, fuite au plafond, toit à démousser, gouttière à reprendre ou couverture à refaire : votre couvreur zingueur est installé dans la commune et se déplace 7j/7.",
    intro: {
      title: "Votre couvreur zingueur à Décines-Charpieu",
      paragraphs: [
        "Jrenov est une entreprise individuelle de couverture immatriculée en 2018 et domiciliée au 48 Ancien Chemin des Marais, à Décines-Charpieu. Les toitures de la commune sont donc celles dont nous sommes le plus proches : la visite de diagnostic, l'établissement du devis puis le suivi du chantier se font sans traverser l'agglomération.",
        "Nous prenons en charge l'ensemble des travaux de couverture d'une maison ou d'un petit immeuble : réparation de toiture après un coup de vent, recherche de fuite, rénovation du toit, démoussage et traitement des tuiles, zinguerie, fenêtres de toit et isolation. Un seul interlocuteur, du premier appel à la fin du chantier.",
        "Du centre-ville à Charpieu, du Prainet à Montaberlet, des abords du Grand Large au secteur du stade, nous intervenons dans tous les quartiers de Décines-Charpieu, en maison individuelle comme en copropriété.",
      ],
    },
    context: {
      title: "Les toitures décinoises et leurs points sensibles",
      paragraphs: [
        "Le bâti de Décines-Charpieu mêle maisons anciennes des noyaux historiques, pavillons et résidences plus récentes. Une grande partie des logements date des années 1950 à 1990 : sur ces maisons, la couverture d'origine, souvent en tuiles mécaniques, arrive à un âge où les tuiles deviennent poreuses, les faîtages au mortier se fissurent et l'absence d'écran sous toiture laisse passer l'eau au moindre défaut.",
        "Quel que soit le matériau, les infiltrations naissent rarement au milieu d'un pan de toiture. Elles apparaissent plutôt aux jonctions : autour d'une fenêtre de toit, au pied d'une cheminée, le long d'une rive ou au faîtage. C'est donc par ces raccords que commence notre diagnostic, comme sur la maison où nous avons remplacé trois fenêtres de toit en septembre 2026.",
        "Avant de proposer une rénovation complète, nous vérifions si une réparation ciblée suffit. Remplacer quelques tuiles, refaire un faîtage ou reprendre un abergement coûte bien moins cher qu'une réfection, quand l'état général de la couverture le permet.",
      ],
    },
    issues: {
      title: "Les demandes les plus courantes autour de notre siège",
      items: [
        {
          title: "Tuiles déplacées après un coup de vent",
          text: "Une seule tuile glissée suffit à mouiller l'isolant des combles. Une intervention rapide, avec bâchage si besoin, limite les dégâts et évite une reprise plus lourde.",
        },
        {
          title: "Fuite au plafond ou dans les combles",
          text: "Tache qui s'agrandit, goutte après chaque averse : nous cherchons l'origine réelle de l'infiltration avant de réparer, pour ne pas changer des tuiles au mauvais endroit.",
        },
        {
          title: "Toiture couverte de mousse",
          text: "Mousses et lichens retiennent l'humidité et fragilisent les tuiles. Un nettoyage suivi d'un traitement anti-mousse et, si besoin, d'un hydrofuge prolonge la vie de la couverture.",
        },
        {
          title: "Fenêtre de toit qui vieillit mal",
          text: "Bois qui grise, joints fatigués, raccords qui laissent passer l'eau : un ancien Velux se remplace par l'extérieur, en reprenant l'étanchéité avec la couverture.",
        },
        {
          title: "Abergement ou solin fissuré",
          text: "Mortier qui se fend au pied de la cheminée ou contre un mur : ces raccords se refont en zinc façonné pour retrouver une étanchéité durable.",
        },
        {
          title: "Gouttières qui débordent",
          text: "Gouttière bouchée, pente mal réglée ou jonction percée : l'eau finit par couler le long de la façade. Nous réparons ou remplaçons gouttières et descentes.",
        },
      ],
    },
    services: {
      title: "Nos travaux de couverture à Décines-Charpieu",
      intro: "Toutes nos prestations sont disponibles dans la commune de notre siège :",
      items: [
        {
          service: "couverture",
          text: "Réparation de toiture, remplacement de tuiles, réfection de faîtage et rénovation partielle ou complète du toit, avec pose d'un écran sous toiture lors d'une réfection.",
        },
        {
          service: "recherche-de-fuite",
          text: "Une infiltration signalée dans la commune se traite sans long trajet depuis notre siège : recherche de l'origine, bâchage si besoin, puis réparation.",
        },
        {
          service: "demoussage",
          text: "Nettoyage de toiture, démoussage, traitement anti-mousse et hydrofuge : l'entretien régulier qui évite que les tuiles ne se dégradent.",
        },
        {
          service: "zinguerie",
          text: "Travaux de zingueur : gouttières, chéneaux, noues, abergements de cheminée et habillage des rives en aluminium.",
        },
        {
          service: "fenetres-de-toit",
          text: "C'est à Décines-Charpieu qu'a eu lieu notre dernier remplacement de fenêtres de toit, sur une maison couverte en tuiles mécaniques.",
        },
        {
          service: "isolation",
          text: "Isolation des combles perdus ou aménagés, et isolation par l'extérieur lors d'une réfection de couverture.",
        },
      ],
    },
    realisations: {
      title: "Un chantier à Décines-Charpieu",
      intro:
        "Remplacement de trois fenêtres de toit sur une maison couverte en tuiles mécaniques, réalisé en une journée :",
      localSlugs: ["remplacement-velux-ancien-decines"],
      nearbyTitle: "Dans les communes voisines",
      nearbySlugs: [
        "habillage-bandeaux-rive-alu-meyzieu",
        "demoussage-hydrofuge-tuiles-jonage",
        "isolation-combles-perdus-laine-roche-chassieu",
        "demoussage-toiture-ecologique-genas",
        "nettoyage-toiture-fenetre-de-toit-bron",
      ],
    },
    guides: {
      title: "Nos conseils avant vos travaux de toiture",
      intro: "Pour préparer votre demande, quelques articles utiles :",
      slugs: [
        "reparer-ou-renover-toiture-criteres-decision",
        "tuiles-cassees-reparer-ou-refaire-toiture",
        "fuite-toiture-apres-orage-premiers-reflexes",
        "prix-renovation-toiture-m2-lyon-devis",
      ],
    },
    processIntro:
      "Pour un chantier à Décines-Charpieu, la visite peut souvent être organisée rapidement puisque nous partons de la commune.",
    nearby: {
      title: "Autour de Décines-Charpieu",
      intro:
        "Depuis notre siège, nous intervenons également dans les communes proches. Certaines disposent d'une page dédiée :",
      cities: [
        { name: "Meyzieu", slug: "couvreur-meyzieu" },
        { name: "Chassieu", slug: "couvreur-chassieu" },
        { name: "Genas", slug: "couvreur-genas" },
        { name: "Jonage", slug: "couvreur-jonage" },
        { name: "Villeurbanne", slug: "couvreur-villeurbanne" },
        { name: "Vaulx-en-Velin", slug: "couvreur-vaulx-en-velin" },
        { name: "Bron", slug: "couvreur-bron" },
        { name: "Lyon", slug: "couvreur-lyon" },
      ],
    },
    faq: [
      {
        question: "Où se trouve Jrenov à Décines-Charpieu ?",
        answer:
          `Le siège de l'entreprise est situé au 48 Ancien Chemin des Marais, 69150 Décines-Charpieu. Nous sommes joignables 7j/7, 24h/24 au ${BUSINESS.phoneDisplay}, y compris pour les urgences fuite.`,
      },
      {
        question: "Intervenez-vous en urgence pour une fuite de toiture à Décines-Charpieu ?",
        answer:
          "Oui. Après un orage ou un coup de vent, nous pouvons d'abord mettre le toit hors d'eau (bâche, tuiles remises en place), puis revenir pour la réparation définitive une fois la cause de la fuite identifiée.",
      },
      {
        question: "Faut-il refaire toute la toiture ou une réparation suffit-elle ?",
        answer:
          "Cela dépend de l'état général de la couverture. Si les tuiles sont saines et le support en bon état, une réparation ciblée suffit. Si les tuiles sont poreuses sur l'ensemble du toit ou si les fuites se multiplient, une rénovation devient plus économique à terme. Le diagnostic gratuit sert à trancher.",
      },
      {
        question: "À quelle fréquence faut-il démousser sa toiture ?",
        answer:
          "Le plus souvent tous les cinq à dix ans selon l'exposition : un pan orienté au nord ou ombragé par des arbres se couvre de mousse plus vite. Un traitement hydrofuge après nettoyage ralentit le retour des mousses.",
      },
      {
        question: "Peut-on remplacer une fenêtre de toit sans refaire les finitions intérieures ?",
        answer:
          "Oui, lorsque le remplacement se fait par l'extérieur. À Décines-Charpieu, nous avons déposé trois anciens Velux en bois et posé des modèles neufs en polyuréthane, raccordés sur tuiles mécaniques avec des jupes d'étanchéité souples, sans détérioration des finitions intérieures.",
      },
      {
        question: "Combien coûte le diagnostic de ma toiture ?",
        answer:
          "Le diagnostic et le devis sont gratuits et sans engagement. Le devis détaille les travaux proposés pour que vous puissiez comparer sereinement.",
      },
    ],
    sectionOrder: ["intro", "issues", "services", "realisations", "context", "guides", "process", "nearby", "faq"],
  },

  // ──────────────────────────────────────────────────────────────
  // MEYZIEU — page généraliste « couvreur Meyzieu » (décembre 2026).
  // Avant : angle « bas de toit / zinguerie » uniquement ; la Search Console montrait des
  // recherches variées (réparation, nettoyage, fuite, rénovation, entreprise de couverture).
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-meyzieu",
    city: "Meyzieu",
    postalCode: "69330",
    primaryKeyword: "couvreur Meyzieu",
    metaTitle: "Couvreur à Meyzieu (69330) – Toit, fuite, nettoyage, gouttières",
    metaDescription:
      "Couvreur à Meyzieu, à quelques minutes de notre siège de Décines : réparation de toiture, fuite, nettoyage et démoussage, gouttières et rives. Devis gratuit.",
    h1: "Couvreur à Meyzieu : réparation de toiture",
    heroBadge: "Meyzieu 69330 · à quelques minutes de notre siège",
    heroLead:
      "Tuiles déplacées, fuite après un orage, toit couvert de mousse, gouttières ou rives abîmées : Jrenov, entreprise de couverture voisine installée à Décines-Charpieu, intervient à Meyzieu 7j/7.",
    intro: {
      title: "Une entreprise de couverture voisine de Meyzieu",
      paragraphs: [
        "Meyzieu et Décines-Charpieu se partagent les rives du Grand Large et du canal de Jonage. Notre siège étant installé à Décines-Charpieu, les Majolans font partie de nos voisins les plus proches : quelques kilomètres seulement séparent l'entreprise de la plupart des chantiers de la commune.",
        "Artisan couvreur zingueur, nous prenons en charge à Meyzieu la réparation de toiture, la recherche de fuite, le nettoyage et le démoussage des tuiles, la rénovation de la couverture, la zinguerie, les fenêtres de toit et l'isolation des combles. Le diagnostic et le devis sont gratuits.",
        "Du centre-ville aux Plantées, du Mathiolan aux abords du Grand Large, nous intervenons dans tous les quartiers de la commune, sur des maisons individuelles comme sur de petits collectifs.",
      ],
    },
    context: {
      title: "Les toitures de Meyzieu et leurs points faibles",
      paragraphs: [
        "Meyzieu compte une large part de maisons individuelles, dont beaucoup ont été construites entre les années 1950 et 1990. Sur ces toits, les désordres les plus fréquents sont connus : tuiles qui deviennent poreuses, mousses sur les pans peu ensoleillés, faîtages au mortier qui se fissurent et absence d'écran sous toiture.",
        "Le bas du toit est l'autre point sensible. Les débords en bois — planches de rive, sous-faces, bandeaux — sont exposés à la pluie et au soleil : sans peinture ou lasure régulière, le bois se fend puis pourrit, et l'eau peut atteindre les chevrons. C'est ce que nous avons traité en mai 2026 sur une maison de Meyzieu, avec un habillage en aluminium gris anthracite.",
        "Avant tout devis, nous distinguons ce qui relève de l'entretien (nettoyage, remplacement de quelques tuiles, reprise d'une gouttière) de ce qui demande une rénovation. Refaire une couverture n'est proposé que lorsque les réparations ne suffisent plus.",
      ],
    },
    issues: {
      title: "Ce que nous traitons le plus souvent à Meyzieu",
      items: [
        {
          title: "Fuite de toiture",
          text: "Plafond taché, goutte dans les combles après une averse : nous remontons jusqu'à l'origine de l'infiltration avant de réparer, et bâchons si l'urgence l'impose.",
        },
        {
          title: "Tuiles cassées ou déplacées",
          text: "Après un coup de vent ou une chute de branche, quelques tuiles suffisent à laisser entrer l'eau. Leur remplacement rapide évite d'abîmer l'isolant.",
        },
        {
          title: "Toit encrassé et moussu",
          text: "Mousses et lichens retiennent l'humidité. Un nettoyage de toiture suivi d'un traitement anti-mousse, voire d'un hydrofuge, protège durablement les tuiles.",
        },
        {
          title: "Planches de rive abîmées",
          text: "Bois fendu, peinture qui s'écaille, pièces qui se détachent : il faut remplacer les éléments pourris avant tout habillage.",
        },
        {
          title: "Gouttières qui débordent ou fuient",
          text: "Pente mal réglée, crochets fatigués ou raccords percés : une gouttière défaillante finit par salir et humidifier la façade.",
        },
        {
          title: "Tuiles de rive descellées",
          text: "En bordure de toiture, les tuiles sont les plus exposées au vent : une rive mal fixée se repère souvent depuis la rue.",
        },
      ],
    },
    services: {
      title: "Nos travaux de couverture à Meyzieu",
      intro: "Les prestations que nous réalisons pour les habitants de Meyzieu :",
      items: [
        {
          service: "couverture",
          text: "Réparation de toiture, remplacement de tuiles, reprise des rives et des faîtages, rénovation partielle ou complète du toit.",
        },
        {
          service: "recherche-de-fuite",
          text: "Façade tachée sous une gouttière ou plafond humide près d'une rive : nous remontons jusqu'à la cause avant de proposer une réparation.",
        },
        {
          service: "demoussage",
          text: "Nettoyage de toiture et de tuiles, démoussage et traitement hydrofuge, comme sur les tuiles romanes de notre chantier voisin de Jonage.",
        },
        {
          service: "zinguerie",
          text: "Habillage de bandeaux et sous-faces en aluminium, gouttières, chéneaux et descentes d'eau pluviale.",
        },
        {
          service: "fenetres-de-toit",
          text: "Remplacement d'un ancien Velux ou création d'une fenêtre de toit, avec reprise de l'étanchéité sur la couverture.",
        },
        {
          service: "isolation",
          text: "Isolation des combles, en complément d'une intervention sur la toiture.",
        },
      ],
    },
    realisations: {
      title: "Notre réalisation à Meyzieu",
      intro:
        "Remplacement des planches de rive pourries puis habillage des bandeaux et sous-faces en aluminium, en trois jours :",
      localSlugs: ["habillage-bandeaux-rive-alu-meyzieu"],
      nearbyTitle: "Chantiers à proximité de Meyzieu",
      nearbySlugs: [
        "demoussage-hydrofuge-tuiles-jonage",
        "remplacement-velux-ancien-decines",
        "demoussage-toiture-ecologique-genas",
        "isolation-combles-perdus-laine-roche-chassieu",
      ],
    },
    guides: {
      title: "Bien préparer vos travaux de toiture",
      intro: "Nos articles pour y voir clair avant de demander un devis :",
      slugs: [
        "comment-detecter-fuite-toiture-lyon",
        "gouttiere-deborde-fortes-pluies-causes-solutions",
        "verifier-toiture-avant-hiver-checklist-lyon",
        "choisir-couvreur-lyon-verifier-devis-assurance",
      ],
    },
    processIntro:
      "À Meyzieu, la visite sert à vérifier l'état des tuiles, des faîtages, des rives et des gouttières avant d'établir un devis détaillé, gratuit et sans engagement.",
    nearby: {
      title: "Communes proches de Meyzieu",
      intro: "Nous intervenons aussi dans les communes qui entourent Meyzieu :",
      cities: [
        { name: "Décines-Charpieu", slug: "couvreur-decines-charpieu" },
        { name: "Jonage", slug: "couvreur-jonage" },
        { name: "Pusignan", slug: "couvreur-pusignan" },
        { name: "Genas", slug: "couvreur-genas" },
        { name: "Chassieu", slug: "couvreur-chassieu" },
        { name: "Vaulx-en-Velin", slug: "couvreur-vaulx-en-velin" },
      ],
    },
    faq: [
      {
        question: "Jrenov est-il loin de Meyzieu ?",
        answer:
          `Non : notre siège se trouve à Décines-Charpieu, commune limitrophe. Nous sommes joignables 7j/7, 24h/24 au ${BUSINESS.phoneDisplay}, y compris pour une fuite.`,
      },
      {
        question: "Que faire en cas de fuite de toiture à Meyzieu ?",
        answer:
          "Protégez d'abord l'intérieur (bassine, meubles déplacés), puis appelez-nous. Nous pouvons mettre le toit hors d'eau rapidement, puis revenir réparer une fois l'origine de la fuite identifiée.",
      },
      {
        question: "Quand faut-il faire nettoyer sa toiture ?",
        answer:
          "Dès que la mousse forme un tapis sur les tuiles ou que les gouttières se remplissent de débris. Selon l'exposition, un nettoyage avec traitement tous les cinq à dix ans suffit en général.",
      },
      {
        question: "Pourquoi habiller ses bandeaux en aluminium plutôt que les repeindre ?",
        answer:
          "Le bois de rive doit être repeint ou lasuré régulièrement. L'habillage en aluminium thermolaqué supprime cet entretien : à Meyzieu, nous avons choisi un gris anthracite pour l'harmoniser avec la façade.",
      },
      {
        question: "Faut-il remplacer les planches de rive avant de les habiller ?",
        answer:
          "Oui, dès qu'elles sont pourries. Sur notre chantier de Meyzieu, les planches de rive dégradées ont d'abord été remplacées ; l'habillage ne doit jamais masquer un bois qui continue de se dégrader.",
      },
      {
        question: "Le devis pour une réparation de toiture à Meyzieu est-il payant ?",
        answer:
          "Non. La visite de diagnostic et le devis sont gratuits et sans engagement, que les travaux portent sur quelques tuiles ou sur toute la couverture.",
      },
    ],
    sectionOrder: ["intro", "issues", "services", "realisations", "context", "guides", "process", "faq", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // VILLEURBANNE — angle : maisons de ville, rénovation en milieu urbain
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-villeurbanne",
    city: "Villeurbanne",
    postalCode: "69100",
    primaryKeyword: "couvreur Villeurbanne",
    metaTitle: "Couvreur à Villeurbanne – Rénover une maison de ville",
    metaDescription:
      "Rénover une maison de ville à Villeurbanne : couverture en tuiles, raccords et accès au chantier. Jrenov prépare avec vous un devis adapté à votre toit.",
    h1: "Couvreur à Villeurbanne : rénover les toitures de maisons de ville",
    heroBadge: "Intervention depuis Décines-Charpieu",
    heroLead:
      "Couverture centenaire devenue poreuse, rives et cheminée à reprendre, chantier en pleine ville : la rénovation d'une toiture villeurbannaise se prépare avec soin.",
    intro: {
      title: "Un couvreur de l'Est lyonnais à Villeurbanne",
      paragraphs: [
        "Jrenov n'a pas d'établissement à Villeurbanne : l'entreprise est installée à Décines-Charpieu, plus à l'est, et rejoint la commune pour chaque chantier. Villeurbanne fait partie des villes de la métropole où nous intervenons pour des particuliers.",
        "Entre les immeubles des Gratte-Ciel et les rues de maisons de ville de Cusset, des Maisons-Neuves ou de Croix-Luizet, le bâti villeurbannais est très varié. Notre chantier de janvier 2026 concernait justement une maison de ville dont la couverture en tuiles terre cuite devait être entièrement refaite.",
      ],
    },
    context: {
      title: "Refaire une toiture en ville : ce qu'il faut anticiper",
      paragraphs: [
        "Lorsqu'un échafaudage doit être installé sur le trottoir, une autorisation d'occupation du domaine public doit en général être demandée en mairie. C'est un délai à prévoir dans le planning des travaux, au même titre que l'approvisionnement des matériaux.",
        "Les couvertures anciennes sont aussi souvent dépourvues d'écran de sous-toiture. Une réfection complète est l'occasion d'en poser un : sur notre chantier villeurbannais, un écran HPV a été installé sous les nouvelles tuiles, avant la reprise en zinc des rives et de la cheminée.",
      ],
    },
    issues: {
      title: "Les problèmes typiques des couvertures anciennes",
      items: [
        {
          title: "Tuiles poreuses",
          text: "Avec les années, une tuile terre cuite peut perdre son imperméabilité : l'eau s'infiltre alors par capillarité, même sans tuile cassée.",
        },
        {
          title: "Cheminée et rives fatiguées",
          text: "Raccords en mortier fissurés, bandes métalliques corrodées : ces points se reprennent en zinc lors de la réfection.",
        },
        {
          title: "Jonction avec un mur mitoyen",
          text: "Entre maisons accolées, l'étanchéité contre le mur voisin repose sur un solin, qui se refait en plomb ou en zinc.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Villeurbanne",
      intro: "Pour les maisons comme pour les petits immeubles :",
      items: [
        {
          service: "couverture",
          text: "Réfection complète en tuiles terre cuite, remplacement de l'écran de sous-toiture, réparations ponctuelles.",
        },
        {
          service: "recherche-de-fuite",
          text: "Infiltration sous une couverture ancienne ou au pied d'une cheminée : diagnostic de l'origine avant d'engager une réparation ou une réfection.",
        },
        {
          service: "zinguerie",
          text: "Rives, abergements de cheminée, solins, gouttières et chéneaux.",
        },
        {
          service: "isolation",
          text: "Isolation par l'extérieur lorsque la couverture est déposée, ou isolation des combles.",
        },
        {
          service: "demoussage",
          text: "Entretien des couvertures qui n'ont pas besoin d'être refaites.",
        },
      ],
    },
    realisations: {
      title: "Notre réalisation à Villeurbanne",
      intro:
        "Réfection totale d'une couverture centenaire : dépose des tuiles, pose d'un écran HPV, tuiles terre cuite neuves et zinguerie refaite, en cinq jours.",
      localSlugs: ["renovation-couverture-tuiles-villeurbanne"],
      nearbyTitle: "Ailleurs à Lyon et en proche métropole",
      nearbySlugs: [
        "creation-verriere-toit-lyon-3",
        "refection-etancheite-toit-terrasse-lyon-6",
        "isolation-sarking-toiture-caluire",
      ],
    },
    processIntro:
      "En ville, la préparation compte autant que les travaux : la visite permet aussi d'étudier l'accès, l'emplacement de l'échafaudage et l'évacuation des anciennes tuiles.",
    nearby: {
      title: "Communes voisines de Villeurbanne",
      intro: "Nous intervenons également à proximité :",
      cities: [
        { name: "Lyon", slug: "couvreur-lyon" },
        { name: "Vaulx-en-Velin", slug: "couvreur-vaulx-en-velin" },
        { name: "Caluire-et-Cuire", slug: "couvreur-caluire-et-cuire" },
        { name: "Bron", slug: "couvreur-bron" },
        { name: "Décines-Charpieu", slug: "couvreur-decines-charpieu" },
      ],
    },
    faq: [
      {
        question: "Jrenov est-il une entreprise villeurbannaise ?",
        answer:
          "Non. Notre siège est à Décines-Charpieu, au 48 Ancien Chemin des Marais. Nous intervenons à Villeurbanne depuis cette adresse, comme dans le reste de la métropole lyonnaise.",
      },
      {
        question: "Que comprend une rénovation complète de couverture ?",
        answer:
          "Sur notre chantier de Villeurbanne : dépose de toutes les tuiles, pose d'un écran de sous-toiture HPV, repose de tuiles terre cuite neuves, puis réfection en zinc de l'étanchéité des rives et de la cheminée. Le chantier a duré cinq jours.",
      },
      {
        question: "Faut-il une autorisation pour refaire sa toiture ?",
        answer:
          "Une réfection à l'identique ne demande généralement pas de formalité d'urbanisme, mais un changement d'aspect (matériau, couleur) relève en règle générale d'une déclaration préalable. Renseignez-vous auprès du service urbanisme de votre mairie avant de lancer les travaux.",
      },
    ],
    sectionOrder: ["intro", "realisations", "context", "issues", "services", "process", "faq", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // LYON — angle : bâti urbain (immeubles, toits-terrasses, maisons de ville)
  // Réalisations réelles : Lyon 3e (verrière), Lyon 5e (solins), Lyon 6e (toit-terrasse)
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-lyon",
    city: "Lyon",
    postalCode: "69001-69009",
    primaryKeyword: "couvreur Lyon",
    metaTitle: "Couvreur à Lyon – Toits-terrasses, solins & verrières",
    metaDescription:
      "Toits-terrasses, solins de maisons de ville, verrières : Jrenov intervient à Lyon depuis Décines-Charpieu. Chantiers réalisés dans les 3e, 5e et 6e.",
    h1: "Couvreur à Lyon : immeubles, toits-terrasses et maisons de ville",
    heroBadge: "Lyon intra-muros · intervention depuis Décines-Charpieu",
    heroLead:
      "Une toiture lyonnaise, c'est souvent un toit-terrasse au-dessus des derniers étages, une maison de ville serrée contre ses voisines ou un atelier sous verrière. Des configurations urbaines qui demandent des solutions sur mesure.",
    intro: {
      title: "Des chantiers dans plusieurs arrondissements",
      paragraphs: [
        "Jrenov n'est pas installé à Lyon : notre siège se trouve à Décines-Charpieu, à l'est de l'agglomération. Les arrondissements de la rive gauche du Rhône sont donc les plus proches de nous, mais nous intervenons aussi de l'autre côté des fleuves.",
        "En 2026, nous avons réalisé trois chantiers lyonnais très différents : l'étanchéité d'un toit-terrasse dans le 6e, une verrière d'atelier dans le 3e et la reprise de solins en plomb sur une maison de ville historique du 5e. Trois chantiers, trois problèmes propres au bâti urbain.",
      ],
    },
    context: {
      title: "Toiture en ville : immeubles, copropriétés et secteurs protégés",
      paragraphs: [
        "Sur un immeuble en copropriété, la préparation des travaux de toiture peut nécessiter une coordination avec le syndic ou les autres interlocuteurs de l'immeuble. Mieux vaut en tenir compte dans le calendrier lorsqu'une infiltration touche les derniers étages.",
        "Certains secteurs lyonnais peuvent être soumis à des règles particulières d'urbanisme ou de patrimoine. Avant une modification visible de la toiture (matériau, teinte, nouvelle ouverture), renseignez-vous auprès du service urbanisme compétent.",
      ],
    },
    issues: {
      title: "Les situations que nous rencontrons à Lyon",
      items: [
        {
          title: "Infiltrations sous un toit-terrasse",
          text: "Quand l'eau atteint les derniers étages d'un immeuble, c'est souvent le complexe d'étanchéité lui-même qui est en fin de vie et doit être refait.",
        },
        {
          title: "Raccord contre un mur mitoyen",
          text: "Entre deux bâtiments accolés, la jonction toiture-mur est protégée par un solin : fissuré ou décollé, il laisse ruisseler l'eau dans les murs.",
        },
        {
          title: "Besoin de lumière sous les toits",
          text: "Atelier, combles ou dernier étage sombre : une verrière ou une fenêtre de toit impose d'ouvrir la couverture et parfois de renforcer la charpente.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Lyon",
      intro: "Selon le bâtiment et le problème rencontré :",
      items: [
        {
          service: "recherche-de-fuite",
          text: "Infiltrations aux derniers étages ou sous un toit plat : recherche de l'origine avant toute réfection.",
        },
        {
          service: "zinguerie",
          text: "Solins, bandes d'étanchéité en plomb ou en zinc, gouttières et chéneaux d'immeubles et de maisons de ville.",
        },
        {
          service: "fenetres-de-toit",
          text: "Verrières d'atelier et fenêtres de toit, avec renforcement de charpente lorsque l'ouverture l'exige.",
        },
        {
          service: "couverture",
          text: "Réparation et réfection de couvertures en tuiles ou en ardoise.",
        },
        {
          service: "isolation",
          text: "Isolation intégrée à la réfection d'une étanchéité ou d'une couverture.",
        },
      ],
    },
    realisations: {
      title: "Nos réalisations à Lyon",
      intro: "Trois chantiers menés dans Lyon même, dans trois arrondissements différents :",
      localSlugs: [
        "refection-etancheite-toit-terrasse-lyon-6",
        "creation-verriere-toit-lyon-3",
        "refection-solins-etancheite-lyon-5",
      ],
      nearbyTitle: "Dans les communes limitrophes",
      nearbySlugs: [
        "renovation-couverture-tuiles-villeurbanne",
        "isolation-sarking-toiture-caluire",
        "renovation-toiture-ardoise-ste-foy",
      ],
    },
    processIntro:
      "À Lyon, la visite sert aussi à repérer les contraintes d'accès : hauteur de l'immeuble, cour intérieure, rue étroite. Elles conditionnent la manière d'installer le chantier.",
    nearby: {
      title: "Autour de Lyon",
      intro: "Nous intervenons également dans les communes qui bordent Lyon :",
      cities: [
        { name: "Villeurbanne", slug: "couvreur-villeurbanne" },
        { name: "Caluire-et-Cuire", slug: "couvreur-caluire-et-cuire" },
        { name: "Sainte-Foy-lès-Lyon", slug: "couvreur-sainte-foy-les-lyon" },
        { name: "Vénissieux", slug: "couvreur-venissieux" },
        { name: "Bron", slug: "couvreur-bron" },
        { name: "Décines-Charpieu", slug: "couvreur-decines-charpieu" },
      ],
    },
    faq: [
      {
        question: "D'où intervient Jrenov pour un chantier à Lyon ?",
        answer:
          "De notre siège de Décines-Charpieu, au 48 Ancien Chemin des Marais. Nous n'avons pas d'établissement dans Lyon, mais nous y avons déjà réalisé des chantiers dans les 3e, 5e et 6e arrondissements.",
      },
      {
        question: "Refaites-vous l'étanchéité des toits-terrasses d'immeubles ?",
        answer:
          "Oui. Dans le 6e arrondissement, après des infiltrations dans les derniers étages, nous avons déposé l'ancien revêtement d'un toit-terrasse, posé un pare-vapeur, 120 mm d'isolant polyuréthane, puis une étanchéité bicouche élastomère soudée au chalumeau, en quatre jours.",
      },
      {
        question: "Comment se prépare un chantier de toiture sur un immeuble en copropriété ?",
        answer:
          "La préparation peut nécessiter une coordination avec le syndic ou les autres interlocuteurs de l'immeuble. Nous établissons un devis détaillé, gratuit et sans engagement, qui peut leur être transmis.",
      },
      {
        question: "Peut-on installer une verrière dans une toiture lyonnaise ?",
        answer:
          "Oui, si la charpente le permet ou peut être renforcée. Dans le 3e arrondissement, nous avons renforcé la charpente bois, découpé la couverture et intégré trois verrières juxtaposées, avec des raccords d'étanchéité en plomb et en zinc.",
      },
    ],
    sectionOrder: ["intro", "context", "realisations", "issues", "services", "faq", "process", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // GENAS — angle : entretien, démoussage, couverture
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-genas",
    city: "Genas",
    postalCode: "69740",
    primaryKeyword: "couvreur Genas",
    metaTitle: "Couvreur à Genas – Démoussage & entretien de toiture",
    metaDescription:
      "Mousses, tuiles fragiles ou entretien à prévoir à Genas : Jrenov examine votre toiture avant de proposer un nettoyage ou une réparation. Devis gratuit.",
    h1: "Couvreur à Genas : entretien, démoussage et couverture",
    heroBadge: "Est lyonnais · intervention depuis Décines-Charpieu",
    heroLead:
      "Une toiture envahie par la mousse vieillit plus vite. À Genas, nous avons nettoyé en août 2026 une couverture en tuiles romanes avec un traitement d'origine végétale.",
    intro: {
      title: "Genas, dans l'Est lyonnais",
      paragraphs: [
        "Genas fait partie de la Communauté de communes de l'Est lyonnais, en dehors du périmètre de la Métropole de Lyon, mais tout près de Décines-Charpieu où Jrenov est installé. C'est pour nous une commune de proximité, au même titre que Meyzieu ou Chassieu.",
        "Sur les maisons individuelles, l'entretien régulier de la couverture évite bien des réparations. Cette page s'attarde donc sur le nettoyage et le démoussage, sans oublier que nous réparons et rénovons aussi les toitures genassiennes.",
      ],
    },
    context: {
      title: "Mousses et lichens : agir avant que les tuiles ne souffrent",
      paragraphs: [
        "La mousse agit comme une éponge posée sur les tuiles : elle garde l'humidité au contact du matériau. Lors des épisodes de gel, cette eau peut faire éclater la surface des tuiles, et les débris végétaux qui glissent vers le bas encombrent les gouttières.",
        "Le choix de la méthode compte autant que la fréquence. À Genas, les tuiles romanes ont été nettoyées à basse pression pour ne pas dégrader le matériau, puis nous avons appliqué un traitement décontaminant d'origine végétale, bio-assimilable.",
      ],
    },
    issues: {
      title: "Signes qu'une toiture a besoin d'entretien",
      items: [
        {
          title: "Couverture verte ou noircie",
          text: "Mousses, lichens et traces noires s'installent d'abord sur les pans les moins ensoleillés et dans le creux des tuiles canal.",
        },
        {
          title: "Gouttières encombrées",
          text: "Débris végétaux et dépôts de mousse ralentissent l'écoulement et provoquent des débordements le long de la façade.",
        },
        {
          title: "Tuiles qui s'effritent",
          text: "Quand la surface s'écaille, un simple nettoyage ne suffit plus : un remplacement ponctuel des tuiles abîmées s'impose avant tout traitement.",
        },
      ],
    },
    services: {
      title: "L'entretien d'abord, la couverture ensuite",
      intro: "Selon l'état de votre toit, nous vous orientons vers :",
      items: [
        {
          service: "demoussage",
          text: "Nettoyage, traitement anti-mousse, hydrofuge incolore ou coloré.",
        },
        {
          service: "couverture",
          text: "Remplacement des tuiles cassées ou poreuses, réfection de faîtage, rénovation de la toiture.",
        },
        {
          service: "zinguerie",
          text: "Nettoyage, réparation ou remplacement des gouttières et chéneaux.",
        },
        {
          service: "isolation",
          text: "Isolation des combles si vous profitez de l'intervention pour améliorer le confort de la maison.",
        },
      ],
    },
    realisations: {
      title: "Notre réalisation à Genas",
      intro:
        "Nettoyage basse pression de tuiles romanes envahies par la végétation, puis traitement d'origine végétale, en deux jours :",
      localSlugs: ["demoussage-toiture-ecologique-genas"],
      nearbyTitle: "Autres chantiers dans l'Est lyonnais",
      nearbySlugs: [
        "isolation-combles-perdus-laine-roche-chassieu",
        "traitement-charpente-bois-saint-priest",
        "remplacement-velux-ancien-decines",
      ],
    },
    processIntro:
      "Pour un démoussage à Genas, la visite permet de vérifier l'état des tuiles : nettoyer une couverture qui comporte des tuiles fendues n'aurait pas de sens sans les remplacer.",
    nearby: {
      title: "Autour de Genas",
      intro: "Nous intervenons aussi dans les communes voisines :",
      cities: [
        { name: "Chassieu", slug: "couvreur-chassieu" },
        { name: "Meyzieu", slug: "couvreur-meyzieu" },
        { name: "Décines-Charpieu", slug: "couvreur-decines-charpieu" },
        { name: "Saint-Priest", slug: "couvreur-saint-priest" },
        { name: "Pusignan", slug: "couvreur-pusignan" },
        { name: "Saint-Bonnet-de-Mure", slug: "couvreur-saint-bonnet-de-mure" },
      ],
    },
    faq: [
      {
        question: "À quelle fréquence faut-il démousser une toiture ?",
        answer:
          "Un entretien tous les 3 à 5 ans est généralement conseillé, de préférence au printemps ou à l'automne. Évitez les fortes chaleurs et les périodes de gel.",
      },
      {
        question: "Un démoussage risque-t-il d'abîmer les tuiles ?",
        answer:
          "Pas si la pression est adaptée au matériau. À Genas, le nettoyage des tuiles romanes a été réalisé à basse pression pour ne pas dégrader leur surface.",
      },
      {
        question: "Existe-t-il des traitements plus respectueux de l'environnement ?",
        answer:
          "Oui. Sur ce chantier, nous avons appliqué un traitement décontaminant d'origine végétale, bio-assimilable. Le choix du produit se fait selon l'état de la couverture.",
      },
      {
        question: "Genas fait-elle partie de votre zone d'intervention ?",
        answer:
          "Oui. Bien que hors Métropole de Lyon, Genas est proche de notre siège de Décines-Charpieu et fait pleinement partie de notre secteur de l'Est lyonnais.",
      },
    ],
    sectionOrder: ["intro", "context", "services", "realisations", "issues", "process", "nearby", "faq"],
  },

  // ──────────────────────────────────────────────────────────────
  // CHASSIEU — angle : isolation des combles + couverture
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-chassieu",
    city: "Chassieu",
    postalCode: "69680",
    primaryKeyword: "couvreur Chassieu",
    metaTitle: "Couvreur à Chassieu – Toiture & isolation des combles",
    metaDescription:
      "Combles perdus ou aménagés à Chassieu : étudiez l’isolation avec l’état de la couverture. Jrenov vous accompagne dans votre projet de toiture. Devis gratuit.",
    h1: "Couvreur à Chassieu : couverture et isolation de toiture",
    heroBadge: "Est lyonnais · à proximité de notre siège",
    heroLead:
      "Un isolant tassé perd une partie de son efficacité. À Chassieu, nous avons remplacé en juillet 2026 une vieille laine de verre par 35 cm de laine de roche soufflée.",
    intro: {
      title: "Chassieu, entre Eurexpo et zones résidentielles",
      paragraphs: [
        "Chassieu est surtout connue pour le parc des expositions Eurexpo et la proximité de l'aéroport de Lyon-Bron. C'est aussi une commune résidentielle voisine de Décines-Charpieu, où se trouve le siège de Jrenov.",
        "Avant d'isoler des combles, mieux vaut s'assurer que la couverture est étanche : une fuite non traitée finirait par mouiller le nouvel isolant. C'est l'intérêt de confier les deux sujets à une entreprise de couverture, capable d'intervenir au-dessus comme au-dessous des tuiles.",
      ],
    },
    context: {
      title: "Combles perdus : une isolation qui se vérifie",
      paragraphs: [
        "Sur le chantier de Chassieu, l'ancienne laine de verre, tassée, a d'abord été évacuée. Nous avons ensuite posé des piges de hauteur et repéré le réseau électrique avant de souffler 35 cm de laine de roche, pour une résistance thermique annoncée de R = 8 m².K/W.",
        "Les piges restent en place après le chantier : elles permettent de contrôler l'épaisseur réellement soufflée. Le soufflage a été réalisé en une journée.",
      ],
    },
    issues: {
      title: "Quand se pencher sur ses combles et sa toiture",
      items: [
        {
          title: "Isolant tassé ou déplacé",
          text: "Avec le temps, certaines laines se tassent ou sont déplacées lors de travaux : l'épaisseur efficace diminue.",
        },
        {
          title: "Traces d'humidité sous la toiture",
          text: "Auréoles sur la charpente ou isolant mouillé signalent une infiltration à traiter avant toute nouvelle isolation.",
        },
        {
          title: "Couverture à refaire",
          text: "Si la toiture doit être rénovée, l'isolation peut être posée par l'extérieur, sur les chevrons, sans perdre d'espace dans les combles.",
        },
      ],
    },
    services: {
      title: "Ce que nous réalisons à Chassieu",
      intro: "Isolation et couverture, mais aussi zinguerie et entretien :",
      items: [
        {
          service: "isolation",
          text: "Soufflage en combles perdus, isolation des combles aménagés, isolation par l'extérieur (Sarking).",
        },
        {
          service: "couverture",
          text: "Remplacement de tuiles, réfection de faîtage, rénovation de toiture.",
        },
        {
          service: "recherche-de-fuite",
          text: "Isolant mouillé dans les combles ? Avant de le remplacer, nous localisons l'entrée d'eau et réparons la couverture.",
        },
        {
          service: "zinguerie",
          text: "Gouttières, noues et abergements de cheminée.",
        },
        {
          service: "demoussage",
          text: "Nettoyage et traitement de la couverture.",
        },
      ],
    },
    realisations: {
      title: "Notre réalisation à Chassieu",
      intro:
        "Évacuation de l'ancien isolant et soufflage de 35 cm de laine de roche dans des combles perdus, en une journée :",
      localSlugs: ["isolation-combles-perdus-laine-roche-chassieu"],
      nearbyTitle: "Chantiers voisins",
      nearbySlugs: [
        "traitement-charpente-bois-saint-priest",
        "demoussage-toiture-ecologique-genas",
        "renovation-toiture-garages-corbas",
      ],
    },
    processIntro:
      "Pour un projet d'isolation à Chassieu, la visite inclut un passage dans les combles : état de l'isolant existant, accès, réseau électrique et signes éventuels d'infiltration.",
    nearby: {
      title: "Communes autour de Chassieu",
      intro: "Nous intervenons aussi à proximité :",
      cities: [
        { name: "Décines-Charpieu", slug: "couvreur-decines-charpieu" },
        { name: "Genas", slug: "couvreur-genas" },
        { name: "Saint-Priest", slug: "couvreur-saint-priest" },
        { name: "Bron", slug: "couvreur-bron" },
        { name: "Meyzieu", slug: "couvreur-meyzieu" },
      ],
    },
    faq: [
      {
        question: "Quelle épaisseur d'isolant souffler dans des combles perdus ?",
        answer:
          "Elle dépend de l'isolant choisi et de la performance visée. À Chassieu, nous avons soufflé 35 cm de laine de roche, pour une résistance thermique annoncée de R = 8 m².K/W.",
      },
      {
        question: "Faut-il retirer l'ancien isolant ?",
        answer:
          "Quand il est tassé, souillé ou humide, oui. C'est ce que nous avons fait à Chassieu en évacuant l'ancienne laine de verre avant le soufflage.",
      },
      {
        question: "Peut-on isoler sans toucher à la couverture ?",
        answer:
          "Oui pour des combles perdus : l'isolant est soufflé sur le plancher. Si la couverture doit de toute façon être refaite, l'isolation par l'extérieur devient intéressante, comme sur notre chantier de Caluire-et-Cuire.",
      },
    ],
    sectionOrder: ["intro", "context", "realisations", "issues", "services", "faq", "process", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // SAINT-PRIEST — angle : sous la toiture (charpente) + couverture
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-saint-priest",
    city: "Saint-Priest",
    postalCode: "69800",
    primaryKeyword: "couvreur Saint-Priest",
    metaTitle: "Couvreur à Saint-Priest – Toiture & charpente",
    metaDescription:
      "Toiture déformée, fuite ou supports à examiner à Saint-Priest : Jrenov étudie les réparations avant de reprendre la couverture. Demandez votre devis gratuit.",
    h1: "Couvreur à Saint-Priest : toiture, combles et charpente",
    heroBadge: "Sud-Est lyonnais · intervention depuis Décines-Charpieu",
    heroLead:
      "De la sciure au pied des pièces de bois, de petits trous dans les chevrons ? C'est souvent la trace d'insectes xylophages. À Saint-Priest, nous avons traité en juin 2026 une charpente attaquée par des vrillettes.",
    intro: {
      title: "Des toitures de toutes les époques",
      paragraphs: [
        "Saint-Priest est l'une des grandes communes de l'est de la métropole. Entre le centre ancien, les quartiers résidentiels et des secteurs plus excentrés comme Manissieux, on y trouve des toitures de toutes les époques, de la maison de village au pavillon récent.",
        "Jrenov s'y rend depuis Décines-Charpieu pour les travaux de couverture, de zinguerie et d'isolation, mais aussi pour ce qui se passe sous les tuiles : la charpente, qui porte l'ensemble de la toiture.",
      ],
    },
    context: {
      title: "Ce qu'un couvreur observe sous la toiture",
      paragraphs: [
        "Sur le chantier de Saint-Priest, c'est la présence de sciure dans des combles perdus qui a donné l'alerte. Le traitement a combiné brossage des bois, perçage, pose d'injecteurs autonomes et traitement sous pression du cœur des pannes et des chevrons, complété par une pulvérisation, en deux jours.",
        "Un bois humide est aussi un bois fragilisé. Lorsqu'une ancienne fuite a laissé des traces, certaines pièces doivent être renforcées ou remplacées : à Oullins, nous avons ainsi changé des chevrons affaissés et moisé des pannes avant de refermer la couverture.",
      ],
    },
    issues: {
      title: "Ce qui doit vous alerter",
      items: [
        {
          title: "Sciure et petits trous dans le bois",
          text: "Ce sont les indices d'insectes xylophages : un traitement curatif stoppe l'attaque, le préventif protège les bois sains.",
        },
        {
          title: "Toiture qui se déforme",
          text: "Un faîtage qui ondule ou un pan qui se creuse peut révéler une pièce de charpente affaiblie.",
        },
        {
          title: "Tuiles cassées après un orage",
          text: "Grêle et coups de vent imposent une mise hors d'eau rapide avant la réparation définitive.",
        },
      ],
    },
    services: {
      title: "Nos interventions à Saint-Priest",
      intro: "Au-delà du traitement de charpente, nous proposons :",
      items: [
        {
          service: "couverture",
          text: "Remplacement de tuiles, réfection de faîtage, couverture de dépendances en bac acier.",
        },
        {
          service: "recherche-de-fuite",
          text: "Après un orage, bâchage pour remettre la toiture hors d'eau, puis réparation définitive des tuiles et du faîtage.",
        },
        {
          service: "isolation",
          text: "Isolation des combles une fois la charpente saine.",
        },
        {
          service: "zinguerie",
          text: "Gouttières, chéneaux, noues et raccords d'étanchéité.",
        },
        {
          service: "demoussage",
          text: "Nettoyage et traitement des tuiles.",
        },
      ],
    },
    realisations: {
      title: "Notre réalisation à Saint-Priest",
      intro:
        "Traitement curatif et préventif d'une charpente attaquée par des vrillettes, dans des combles perdus :",
      localSlugs: ["traitement-charpente-bois-saint-priest"],
      nearbyTitle: "Dans le sud-est de l'agglomération",
      nearbySlugs: [
        "renovation-toiture-garages-corbas",
        "remplacement-tuiles-cassees-orage-venissieux",
        "isolation-combles-perdus-laine-roche-chassieu",
      ],
    },
    processIntro:
      "À Saint-Priest comme ailleurs, la visite ne s'arrête pas aux tuiles : quand c'est possible, nous inspectons aussi les combles pour vérifier l'état de la charpente.",
    nearby: {
      title: "Communes proches de Saint-Priest",
      intro: "Nous intervenons également autour de Saint-Priest :",
      cities: [
        { name: "Chassieu", slug: "couvreur-chassieu" },
        { name: "Genas", slug: "couvreur-genas" },
        { name: "Bron", slug: "couvreur-bron" },
        { name: "Vénissieux", slug: "couvreur-venissieux" },
        { name: "Mions", slug: "couvreur-mions" },
        { name: "Corbas", slug: "couvreur-corbas" },
      ],
    },
    faq: [
      {
        question: "Comment savoir si une charpente est attaquée par des insectes ?",
        answer:
          "Sciure au sol des combles, petits trous ronds dans le bois, bois qui s'effrite sous la pointe d'un tournevis : ce sont les signes les plus courants. À Saint-Priest, c'est la sciure qui a donné l'alerte.",
      },
      {
        question: "En quoi consiste un traitement de charpente ?",
        answer:
          "Sur notre chantier de Saint-Priest : brossage des bois, perçage, pose d'injecteurs autonomes et traitement sous pression des pannes et chevrons, complété par une pulvérisation. L'intervention a duré deux jours.",
      },
      {
        question: "Intervenez-vous après un orage ?",
        answer:
          "Oui. À Vénissieux, commune voisine, nous avons bâché une toiture moins de 12 heures après un orage de grêle, puis remplacé 150 tuiles et consolidé le faîtage.",
      },
      {
        question: "Couvrez-vous aussi les garages et dépendances ?",
        answer:
          "Oui. À Corbas, nous avons posé une couverture en bac acier anti-condensation sur un garage, après dépose de l'ancienne couverture amiantée par une entreprise agréée.",
      },
    ],
    sectionOrder: ["intro", "issues", "context", "realisations", "services", "process", "faq", "nearby"],
  },
  // ──────────────────────────────────────────────────────────────
  // CALUIRE-ET-CUIRE — angle : isolation par l'extérieur (Sarking) + réfection
  // Réalisation réelle : isolation-sarking-toiture-caluire (mars 2026)
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-caluire-et-cuire",
    city: "Caluire-et-Cuire",
    postalCode: "69300",
    primaryKeyword: "couvreur Caluire-et-Cuire",
    metaTitle: "Couvreur à Caluire-et-Cuire – Isolation Sarking & réfection",
    metaDescription:
      `Couvreur à Caluire-et-Cuire : réfection de toiture, isolation sous tuiles en fibre de bois (Sarking), zinguerie et recherche de fuite. Chantier réalisé en mars 2026. Devis gratuit au ${BUSINESS.phoneDisplay}.`,
    h1: "Couvreur à Caluire-et-Cuire : réfection et isolation de toiture",
    heroBadge: "Plateau de Caluire · chantier réalisé en 2026",
    heroLead:
      "Refaire sa couverture est le meilleur moment pour isoler par-dessus les chevrons. À Caluire-et-Cuire, nous avons mené en mars 2026 une rénovation complète avec 160 mm de fibre de bois posés sous les tuiles neuves.",
    intro: {
      title: "Entre Rhône et Saône, au nord de Lyon",
      paragraphs: [
        "Caluire-et-Cuire occupe le plateau qui prolonge la Croix-Rousse vers le nord, entre la Saône et le Rhône. Des bords du Rhône à Saint-Clair jusqu'aux rues pavillonnaires de Montessuy ou de Vassieux, la commune réunit des maisons de maître, des villas et de petits immeubles aux toitures très différentes.",
        "Jrenov n'a pas d'établissement à Caluire-et-Cuire : nous venons de Décines-Charpieu, en traversant le Rhône. Nous y avons déjà conduit l'un de nos chantiers les plus complets, une rénovation énergétique de toiture menée en sept jours.",
      ],
    },
    context: {
      title: "Isoler par l'extérieur sans perdre un centimètre sous les combles",
      paragraphs: [
        "La technique dite « Sarking » consiste à poser l'isolant au-dessus de la charpente, en panneaux rigides continus, avant de remettre la couverture. Les chevrons restent apparents à l'intérieur et les pièces sous les toits gardent toute leur hauteur, ce qui intéresse particulièrement les combles déjà aménagés.",
        "Sur la maison caluirarde, la couverture a été entièrement déposée, puis des panneaux de fibre de bois haute densité de 160 mm ont été fixés sur les chevrons. Ce matériau dense limite aussi la surchauffe estivale sous les toits. Une couverture neuve a ensuite été posée par-dessus.",
      ],
    },
    issues: {
      title: "Pourquoi les Caluirards nous contactent",
      items: [
        {
          title: "Combles aménagés trop chauds l'été",
          text: "Une chambre sous les toits devient vite inconfortable lorsque l'isolant est mince ou absent : l'isolation par l'extérieur traite le problème sans réduire la pièce.",
        },
        {
          title: "Couverture ancienne en fin de vie",
          text: "Tuiles qui se délitent, liteaux fatigués, absence d'écran sous toiture : une réfection complète permet de tout reprendre d'un coup.",
        },
        {
          title: "Infiltration sur une maison de maître",
          text: "Lucarnes, cheminées et noues multiplient les raccords sur les grandes toitures : chacun d'eux doit être contrôlé lors du diagnostic.",
        },
      ],
    },
    services: {
      title: "Nos interventions à Caluire-et-Cuire",
      intro: "Isolation et couverture vont souvent de pair sur les maisons caluirardes :",
      items: [
        {
          service: "isolation",
          text: "Isolation sous tuiles en fibre de bois (Sarking), isolation des combles perdus ou aménagés.",
        },
        {
          service: "couverture",
          text: "Dépose et réfection complète de couverture, remplacement des liteaux et pose d'un écran de sous-toiture.",
        },
        {
          service: "zinguerie",
          text: "Abergements de cheminée, noues, gouttières et habillages de rives en zinc.",
        },
        {
          service: "recherche-de-fuite",
          text: "Tache au plafond d'une chambre sous les toits : nous cherchons l'entrée d'eau avant de proposer la réparation adaptée.",
        },
        {
          service: "fenetres-de-toit",
          text: "Remplacement ou création de fenêtres de toit, idéalement en même temps qu'une réfection.",
        },
      ],
    },
    realisations: {
      title: "Notre chantier à Caluire-et-Cuire",
      intro:
        "Dépose de la couverture, isolation en fibre de bois de 160 mm sur chevrons et couverture neuve, en sept jours :",
      localSlugs: ["isolation-sarking-toiture-caluire"],
      nearbyTitle: "Autres chantiers au nord de Lyon",
      nearbySlugs: [
        "renovation-faitage-a-sec-fontaines-sur-saone",
        "renovation-toiture-tuiles-plat-champagne-au-mont-d-or",
        "creation-verriere-toit-lyon-3",
      ],
    },
    processIntro:
      "Pour un projet d'isolation par l'extérieur à Caluire-et-Cuire, la visite permet de mesurer la toiture, de vérifier la charpente et d'anticiper la surélévation créée par l'isolant au niveau des rives et des raccords.",
    nearby: {
      title: "Autour de Caluire-et-Cuire",
      intro: "Nous intervenons également dans les communes voisines :",
      cities: [
        { name: "Lyon", slug: "couvreur-lyon" },
        { name: "Villeurbanne", slug: "couvreur-villeurbanne" },
        { name: "Rillieux-la-Pape", slug: "couvreur-rillieux-la-pape" },
        { name: "Fontaines-sur-Saône" },
        { name: "Sathonay-Camp" },
      ],
    },
    faq: [
      {
        question: "Qu'est-ce que l'isolation Sarking ?",
        answer:
          "C'est une isolation posée au-dessus des chevrons, sous la couverture. À Caluire-et-Cuire, nous avons utilisé des panneaux rigides de fibre de bois de 160 mm avant de reposer une couverture neuve. L'espace intérieur des combles est entièrement conservé.",
      },
      {
        question: "Combien de temps dure une rénovation de toiture avec isolation par l'extérieur ?",
        answer:
          "Notre chantier de Caluire-et-Cuire a duré sept jours, de la dépose de l'ancienne couverture à la pose des tuiles neuves. La durée varie selon la surface, la forme de la toiture et la météo.",
      },
      {
        question: "Faut-il refaire la couverture pour isoler par l'extérieur ?",
        answer:
          "Oui : l'isolant se place entre la charpente et les tuiles, la couverture doit donc être déposée. C'est pourquoi cette solution est surtout pertinente lorsque la toiture doit de toute façon être refaite.",
      },
      {
        question: "Venez-vous de loin pour un chantier caluirard ?",
        answer:
          `Notre siège se trouve à Décines-Charpieu, de l'autre côté du Rhône. Pour une visite ou un devis gratuit, appelez le ${BUSINESS.phoneDisplay}, 7j/7 et 24h/24.`,
      },
    ],
    sectionOrder: ["intro", "context", "realisations", "services", "issues", "faq", "process", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // VÉNISSIEUX — angle : urgence après intempéries, bâtiments professionnels
  // Réalisation réelle : remplacement-tuiles-cassees-orage-venissieux (juin 2026)
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-venissieux",
    city: "Vénissieux",
    postalCode: "69200",
    primaryKeyword: "couvreur Vénissieux",
    metaTitle: "Couvreur à Vénissieux – Urgence tuiles cassées & bâchage",
    metaDescription:
      `Couvreur à Vénissieux : bâchage d'urgence, remplacement de tuiles cassées après orage ou grêle, réparation de faîtage et de couverture, particuliers et professionnels. Appelez le ${BUSINESS.phoneDisplay}.`,
    h1: "Couvreur à Vénissieux : urgence toiture et réparation de couverture",
    heroBadge: "Sud de Lyon · intervention depuis Décines-Charpieu",
    heroLead:
      "Après un orage de grêle, chaque heure compte. En juin 2026, nous avons bâché en moins de 12 heures la toiture d'un bâtiment professionnel de Vénissieux, puis remplacé 150 tuiles.",
    intro: {
      title: "Vénissieux, porte sud de la métropole",
      paragraphs: [
        "Vénissieux s'étend au sud de Lyon, entre le 8e arrondissement, Saint-Fons, Saint-Priest et Corbas. Le centre, Parilly, le Moulin-à-Vent ou les Minguettes ne se ressemblent pas, et les toitures non plus : maisons individuelles, petits collectifs, ateliers et locaux d'activité.",
        "Notre siège de Décines-Charpieu est relié à Vénissieux par le boulevard périphérique Laurent-Bonnevay, ce qui nous permet d'intervenir rapidement en cas de dégât sur une toiture, pour des particuliers comme pour des entreprises.",
      ],
    },
    context: {
      title: "Toiture abîmée par un orage : les bons réflexes",
      paragraphs: [
        "Après un épisode de grêle ou de vent violent, la priorité est de remettre le bâtiment hors d'eau. Une bâche correctement lestée et fixée limite les infiltrations le temps de commander les matériaux et de planifier la réparation définitive.",
        "Prenez des photos des dégâts visibles depuis le sol et prévenez votre assureur dans les délais prévus par votre contrat. Un devis détaillé de réparation, établi après visite, vous sera généralement demandé pour le dossier.",
      ],
    },
    issues: {
      title: "Les dégâts que nous réparons à Vénissieux",
      items: [
        {
          title: "Tuiles cassées par la grêle",
          text: "Les impacts fendent ou percent les tuiles : l'eau passe dès la pluie suivante, parfois loin du point d'impact.",
        },
        {
          title: "Faîtage fragilisé",
          text: "Les tuiles faîtières, au sommet du toit, sont les plus exposées : leurs fixations doivent être vérifiées et consolidées après une tempête.",
        },
        {
          title: "Locaux professionnels à remettre en service",
          text: "Sur un atelier ou un entrepôt, une infiltration peut stopper l'activité : la mise hors d'eau passe avant tout le reste.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Vénissieux",
      intro: "De l'urgence à la rénovation :",
      items: [
        {
          service: "recherche-de-fuite",
          text: "Bâchage de mise hors d'eau, recherche de l'origine d'une infiltration et réparation.",
        },
        {
          service: "couverture",
          text: "Remplacement de tuiles cassées, consolidation du faîtage, réfection partielle ou totale de la couverture.",
        },
        {
          service: "zinguerie",
          text: "Gouttières et chéneaux déformés par la grêle ou arrachés par le vent.",
        },
        {
          service: "isolation",
          text: "Remplacement d'un isolant de combles mouillé après une infiltration.",
        },
        {
          service: "demoussage",
          text: "Nettoyage et traitement des tuiles une fois la toiture remise en état.",
        },
      ],
    },
    realisations: {
      title: "Notre intervention d'urgence à Vénissieux",
      intro:
        "Bâchage sous 12 heures après la grêle, remplacement de 150 tuiles et consolidation des fixations du faîtage, en deux jours :",
      localSlugs: ["remplacement-tuiles-cassees-orage-venissieux"],
      nearbyTitle: "Dans le sud et l'est de l'agglomération",
      nearbySlugs: [
        "renovation-toiture-garages-corbas",
        "traitement-charpente-bois-saint-priest",
        "refection-etancheite-toit-terrasse-lyon-6",
      ],
    },
    processIntro:
      "En cas d'urgence à Vénissieux, appelez directement : nous évaluons la situation par téléphone puis organisons la mise hors d'eau avant le diagnostic complet et le devis.",
    nearby: {
      title: "Communes proches de Vénissieux",
      intro: "Nous intervenons aussi autour de Vénissieux :",
      cities: [
        { name: "Lyon", slug: "couvreur-lyon" },
        { name: "Saint-Priest", slug: "couvreur-saint-priest" },
        { name: "Corbas", slug: "couvreur-corbas" },
        { name: "Saint-Fons" },
        { name: "Feyzin" },
        { name: "Bron", slug: "couvreur-bron" },
      ],
    },
    faq: [
      {
        question: "En combien de temps pouvez-vous bâcher une toiture après un orage ?",
        answer:
          "Cela dépend du nombre de demandes après l'intempérie. Lors de notre intervention de juin 2026 à Vénissieux, le bâchage a été réalisé en moins de 12 heures après l'orage de grêle.",
      },
      {
        question: "Intervenez-vous sur des bâtiments professionnels ?",
        answer:
          "Oui. Le chantier de Vénissieux concernait justement un bâtiment professionnel : 150 tuiles ont été remplacées et les fixations du faîtage consolidées.",
      },
      {
        question: "Que faire en attendant le couvreur quand il pleut dans la maison ?",
        answer:
          "Coupez l'électricité de la pièce concernée si l'eau approche d'un point lumineux, placez des récipients sous les gouttes et déplacez meubles et objets de valeur. Ne montez jamais sur un toit mouillé.",
      },
      {
        question: "Le devis de réparation peut-il servir pour l'assurance ?",
        answer:
          "Notre devis détaille les travaux nécessaires et peut être joint à votre déclaration de sinistre. La prise en charge dépend ensuite de votre contrat et de l'expertise de l'assureur.",
      },
    ],
    sectionOrder: ["intro", "realisations", "context", "issues", "services", "process", "faq", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // JONAGE — angle : proximité immédiate, fuites et réparations rapides
  // Aucune réalisation publiée à Jonage : chantiers voisins uniquement
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-jonage",
    city: "Jonage",
    postalCode: "69330",
    primaryKeyword: "couvreur Jonage",
    metaTitle: "Couvreur à Jonage – Fuite de toit & réparation rapide",
    metaDescription:
      `Couvreur à Jonage : recherche de fuite, réparation de tuiles, gouttières et entretien de toiture. Jrenov est installé à Décines-Charpieu, à quelques minutes. Devis gratuit au ${BUSINESS.phoneDisplay}.`,
    h1: "Couvreur à Jonage : fuites, réparations et entretien de toiture",
    heroBadge: "À quelques minutes de notre siège",
    heroLead:
      "Une goutte au plafond, une tuile tombée dans le jardin, une gouttière qui déborde : à Jonage, votre couvreur est installé tout près, à Décines-Charpieu.",
    intro: {
      title: "Jonage, entre canal et Grand Parc",
      paragraphs: [
        "Jonage est l'une des communes les plus à l'est de la Métropole de Lyon, bordée par le canal qui porte son nom et par le Grand Parc de Miribel-Jonage. Le bâti y est majoritairement pavillonnaire, avec un centre-village plus ancien.",
        "Pour Jrenov, Jonage se trouve dans le premier cercle autour de notre siège de Décines-Charpieu, juste après Meyzieu. Une demande de visite pour une fuite ou une réparation peut donc s'organiser rapidement.",
      ],
    },
    context: {
      title: "Maisons individuelles : les fuites viennent souvent des raccords",
      paragraphs: [
        "Sur un pavillon, une infiltration ne signifie pas forcément qu'il faut refaire la toiture. Le plus souvent, l'eau passe par un point précis : une tuile glissée, un faîtage dont le mortier s'effrite, un abergement de cheminée fissuré ou une noue percée.",
        "Notre méthode consiste à partir de la trace d'humidité à l'intérieur pour remonter vers la couverture, en contrôlant chaque raccord. Ce diagnostic permet de proposer une réparation ciblée plutôt qu'une réfection coûteuse.",
      ],
    },
    issues: {
      title: "Les interventions demandées à Jonage",
      items: [
        {
          title: "Plafond taché ou humide",
          text: "La tache apparaît rarement à l'aplomb de l'entrée d'eau : l'eau chemine le long des chevrons avant de tomber sur l'isolant.",
        },
        {
          title: "Gouttières encombrées par les feuilles",
          text: "Dans un environnement arboré, gouttières et descentes se bouchent vite et l'eau finit par déborder contre la façade.",
        },
        {
          title: "Faîtage scellé qui s'effrite",
          text: "Le mortier des tuiles faîtières se fissure avec le temps ; une pose à sec avec closoir ventilé est plus durable.",
        },
      ],
    },
    services: {
      title: "Ce que nous faisons à Jonage",
      intro: "Réparation d'abord, rénovation quand elle s'impose :",
      items: [
        {
          service: "recherche-de-fuite",
          text: "Diagnostic de l'infiltration, mise hors d'eau si nécessaire, puis réparation du point défaillant.",
        },
        {
          service: "couverture",
          text: "Remplacement de tuiles, reprise de faîtage, réfection de rives et rénovation de couverture.",
        },
        {
          service: "zinguerie",
          text: "Nettoyage, réparation et remplacement de gouttières, noues et abergements.",
        },
        {
          service: "demoussage",
          text: "Démoussage et traitement hydrofuge pour prolonger la vie des tuiles.",
        },
        {
          service: "isolation",
          text: "Isolation des combles, une fois la couverture étanche.",
        },
      ],
    },
    realisations: {
      title: "Notre chantier à Jonage",
      intro:
        "Démoussage d'une couverture en tuiles romanes et application d'un hydrofuge coloré :",
      localSlugs: ["demoussage-hydrofuge-tuiles-jonage"],
      nearbyTitle: "Et dans les communes voisines",
      nearbySlugs: [
        "habillage-bandeaux-rive-alu-meyzieu",
        "remplacement-velux-ancien-decines",
        "demoussage-toiture-ecologique-genas",
      ],
    },
    processIntro:
      "À Jonage, la visite de diagnostic est l'occasion de faire le tour complet de la toiture : couverture, faîtage, raccords et gouttières, pour ne rien laisser passer.",
    nearby: {
      title: "Autour de Jonage",
      intro: "Nous intervenons aussi dans les communes voisines :",
      cities: [
        { name: "Meyzieu", slug: "couvreur-meyzieu" },
        { name: "Décines-Charpieu", slug: "couvreur-decines-charpieu" },
        { name: "Genas", slug: "couvreur-genas" },
        { name: "Pusignan", slug: "couvreur-pusignan" },
        { name: "Jons" },
      ],
    },
    faq: [
      {
        question: "Faut-il refaire toute la toiture quand il y a une fuite ?",
        answer:
          "Rarement. Sur une maison individuelle, l'infiltration vient le plus souvent d'un point précis (tuile, faîtage, raccord de cheminée). Une recherche de fuite permet de réparer uniquement ce qui doit l'être.",
      },
      {
        question: "À quelle distance de Jonage se trouve votre entreprise ?",
        answer:
          `Notre siège est au 48 Ancien Chemin des Marais à Décines-Charpieu, à quelques minutes de Jonage par Meyzieu. Nous sommes joignables au ${BUSINESS.phoneDisplay}, 7j/7 et 24h/24.`,
      },
      {
        question: "Pourquoi remplacer un faîtage scellé par une pose à sec ?",
        answer:
          "Le mortier se fissure avec les variations de température et finit par se détacher. La pose à sec, avec closoir ventilé et fixation mécanique des faîtières, comme nous l'avons fait à Fontaines-sur-Saône, ventile mieux la toiture et dure plus longtemps.",
      },
    ],
    sectionOrder: ["intro", "issues", "context", "services", "realisations", "process", "faq", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // DARDILLY — angle : zinguerie, entretien, maisons avec jardin (Ouest lyonnais)
  // Aucune réalisation publiée à Dardilly : chantiers voisins uniquement
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-dardilly",
    city: "Dardilly",
    postalCode: "69570",
    primaryKeyword: "couvreur Dardilly",
    metaTitle: "Couvreur à Dardilly – Habillage alu des débords de toit",
    metaDescription:
      "Couvreur à Dardilly : gouttières et zinguerie, démoussage, réparation et rénovation de toiture. Chantiers réalisés à Écully, Champagne-au-Mont-d'Or et Tassin. Devis gratuit et sans engagement.",
    h1: "Couvreur à Dardilly : toiture, gouttières et zinguerie",
    heroBadge: "Ouest lyonnais · au pied des Monts d'Or",
    heroLead:
      "Grandes parcelles, arbres et toitures à plusieurs pans : à Dardilly, l'entretien des gouttières et des raccords en zinc compte autant que l'état des tuiles.",
    intro: {
      title: "Un couvreur pour les maisons dardilloises",
      paragraphs: [
        "Dardilly s'étend au nord-ouest de Lyon, entre Écully, Limonest et Champagne-au-Mont-d'Or, aux portes des Monts d'Or. La commune associe un vieux village, des hameaux et de nombreux quartiers de maisons individuelles entourées de jardins.",
        "Jrenov est installé à Décines-Charpieu, de l'autre côté de l'agglomération, mais nous intervenons régulièrement dans l'Ouest lyonnais : plusieurs de nos chantiers publiés se trouvent dans les communes qui entourent Dardilly.",
      ],
    },
    context: {
      title: "Toitures à plusieurs pans : la zinguerie en première ligne",
      paragraphs: [
        "Plus une toiture compte de pans, de lucarnes et de jonctions, plus elle comporte de noues, de solins et d'abergements. Ces pièces de zinc canalisent l'eau aux endroits les plus sensibles ; une noue percée ou un chéneau fuyard suffit à provoquer une infiltration le long d'un mur.",
        "La végétation environnante joue aussi : feuilles et aiguilles s'accumulent dans les gouttières et au creux des noues, retiennent l'humidité et favorisent la corrosion. Un nettoyage régulier, associé à un contrôle des raccords, évite bien des réparations.",
      ],
    },
    issues: {
      title: "Ce que nous rencontrons sur les toitures de Dardilly",
      items: [
        {
          title: "Gouttière nantaise qui fuit",
          text: "Intégrée au bas de la toiture, la gouttière nantaise abîme la façade et les bois de rive lorsqu'elle se perce.",
        },
        {
          title: "Noue rouillée au creux du toit",
          text: "À la jonction de deux pans, l'eau se concentre : une noue fatiguée provoque une fuite difficile à localiser depuis l'intérieur.",
        },
        {
          title: "Mousse sur les pans ombragés",
          text: "Sous les arbres, les tuiles sèchent mal et se couvrent de mousse, qui finit par glisser dans les gouttières.",
        },
      ],
    },
    services: {
      title: "Nos prestations pour Dardilly",
      intro: "Zinguerie, entretien et couverture :",
      items: [
        {
          service: "zinguerie",
          text: "Chéneaux et gouttières façonnés sur mesure, noues en zinc, habillage alu des bandeaux et rives.",
        },
        {
          service: "demoussage",
          text: "Nettoyage des tuiles, traitement fongicide et hydrofuge, nettoyage des gouttières.",
        },
        {
          service: "couverture",
          text: "Remplacement de tuiles, réfection de faîtage, rénovation de couverture en tuiles ou ardoises.",
        },
        {
          service: "recherche-de-fuite",
          text: "Infiltration le long d'un mur ou au creux du toit : diagnostic de la zinguerie et de la couverture.",
        },
        {
          service: "fenetres-de-toit",
          text: "Pose et remplacement de fenêtres de toit avec raccords d'étanchéité en zinc.",
        },
      ],
    },
    realisations: {
      title: "Notre chantier à Dardilly",
      intro:
        "Habillage alu des débords de toit, avec gouttières et descentes assorties :",
      localSlugs: ["habillage-alu-rives-gouttieres-dardilly"],
      nearbyTitle: "Dans l'Ouest lyonnais et les Monts d'Or",
      nearbySlugs: [
        "reparation-zinguerie-gouttiere-ecully",
        "renovation-toiture-tuiles-plat-champagne-au-mont-d-or",
        "demoussage-traitement-hydrofuge-tassin",
        "refection-noue-zinc-francheville",
      ],
    },
    processIntro:
      "Pour une maison de Dardilly, nous regroupons si possible la visite avec nos autres rendez-vous de l'Ouest lyonnais, puis nous vous envoyons un devis détaillé.",
    nearby: {
      title: "Communes voisines de Dardilly",
      intro: "Nous intervenons également à proximité :",
      cities: [
        { name: "Écully", slug: "couvreur-ecully" },
        { name: "Champagne-au-Mont-d'Or" },
        { name: "Limonest", slug: "couvreur-limonest" },
        { name: "Tassin-la-Demi-Lune", slug: "couvreur-tassin-la-demi-lune" },
        { name: "Lyon", slug: "couvreur-lyon" },
        { name: "Caluire-et-Cuire", slug: "couvreur-caluire-et-cuire" },
      ],
    },
    faq: [
      {
        question: "Quelle différence entre une gouttière nantaise et une gouttière pendante ?",
        answer:
          "La gouttière nantaise repose sur le bas de la toiture, derrière un petit muret de tuiles ou de bois ; la gouttière pendante est accrochée sous le bord du toit. À Écully, nous avons remplacé des gouttières nantaises fuyardes par des chéneaux en zinc façonnés sur mesure.",
      },
      {
        question: "Comment repérer une noue qui fuit ?",
        answer:
          "Une tache d'humidité dans l'angle d'une pièce sous les toits, ou une coulure sur la charpente à la jonction de deux pans, doit faire penser à la noue. À Francheville, une noue rouillée a été remplacée par un couloir en zinc à pince.",
      },
      {
        question: "Faut-il nettoyer ses gouttières tous les ans ?",
        answer:
          "Dans un jardin arboré, un nettoyage au moins annuel, de préférence après la chute des feuilles, est recommandé. Il permet aussi de contrôler l'état des crochets et des raccords.",
      },
    ],
    sectionOrder: ["intro", "context", "issues", "services", "realisations", "faq", "process", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // VIENNE (38) — angle : ville ancienne, couvertures en tuiles, planification
  // Aucune réalisation publiée à Vienne : aucune réalisation affichée comme locale
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-vienne",
    city: "Vienne",
    postalCode: "38200",
    primaryKeyword: "couvreur Vienne",
    metaTitle: "Couvreur à Vienne (38) – Réparation & rénovation de toiture",
    metaDescription:
      `Couvreur à Vienne (Isère) : réparation de tuiles, recherche de fuite, zinguerie et rénovation de toiture. Jrenov, artisan de l'agglomération lyonnaise. Devis gratuit au ${BUSINESS.phoneDisplay}.`,
    h1: "Couvreur à Vienne : réparation et rénovation de toiture",
    heroBadge: "Vienne (38200) · vallée du Rhône",
    heroLead:
      "Ville ancienne bâtie sur les collines de la rive gauche du Rhône, Vienne compte beaucoup de toitures en tuiles qui demandent un œil attentif. Jrenov s'y déplace depuis l'Est lyonnais.",
    intro: {
      title: "Intervenir à Vienne depuis l'agglomération lyonnaise",
      paragraphs: [
        "Vienne est une sous-préfecture de l'Isère, située au bord du Rhône, au sud de Lyon. Son centre historique, connu pour ses vestiges romains comme le temple d'Auguste et de Livie ou le théâtre antique, est entouré de quartiers résidentiels qui montent sur les collines.",
        "Jrenov est basé à Décines-Charpieu et n'a pas d'agence à Vienne. Nous nous y déplaçons pour des chantiers de couverture, de zinguerie et de réparation, en planifiant la visite à l'avance pour vous proposer un rendez-vous précis.",
      ],
    },
    context: {
      title: "Toitures anciennes et secteur historique",
      paragraphs: [
        "Dans la vallée du Rhône, les toitures à faible pente couvertes de tuiles canal ou romanes sont fréquentes. Sur ces couvertures, les tuiles de courant et de couvert peuvent glisser avec le temps, et les faîtages ou rives scellés au mortier finissent par se fissurer.",
        "Une partie du centre de Vienne est concernée par des règles de protection du patrimoine. Avant tout changement d'aspect de la toiture (matériau, teinte, ouverture nouvelle), il est indispensable de se renseigner auprès du service urbanisme de la ville. Une réparation à l'identique reste généralement plus simple à engager.",
      ],
    },
    issues: {
      title: "Ce qui amène les Viennois à appeler un couvreur",
      items: [
        {
          title: "Tuiles canal qui glissent",
          text: "Sur les pentes faibles, les tuiles peu fixées se décalent et laissent passer l'eau entre deux rangs.",
        },
        {
          title: "Rives et faîtage scellés fissurés",
          text: "Le mortier vieillit, se fend et se détache par morceaux : l'eau s'infiltre en tête de mur ou au sommet du toit.",
        },
        {
          title: "Chéneaux et descentes en mauvais état",
          text: "Sur les maisons de ville, un chéneau percé déverse l'eau dans la maçonnerie et abîme les façades.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Vienne",
      intro: "Selon l'état de votre toiture :",
      items: [
        {
          service: "couverture",
          text: "Remaniement de tuiles, réfection de faîtage et de rives, rénovation de couverture en tuiles.",
        },
        {
          service: "recherche-de-fuite",
          text: "Recherche de l'origine d'une infiltration, bâchage provisoire si besoin, puis réparation.",
        },
        {
          service: "zinguerie",
          text: "Chéneaux, gouttières, descentes et abergements en zinc.",
        },
        {
          service: "demoussage",
          text: "Nettoyage des tuiles et traitement hydrofuge adapté au matériau.",
        },
        {
          service: "isolation",
          text: "Isolation des combles ou par l'extérieur lors d'une réfection de couverture.",
        },
      ],
    },
    realisations: {
      title: "Notre chantier à Vienne",
      intro:
        "Réfection d'un faîtage à sec avec closoir ventilé sur une couverture en tuiles canal :",
      localSlugs: ["refection-faitage-sec-tuiles-canal-vienne"],
      nearbyTitle: "Couverture et zinguerie dans l'agglomération",
      nearbySlugs: [
        "demoussage-traitement-hydrofuge-tassin",
        "renovation-faitage-a-sec-fontaines-sur-saone",
        "reparation-fuite-cheminee-brignais",
      ],
    },
    processIntro:
      "Pour un chantier à Vienne, nous convenons ensemble d'un créneau de visite. Le diagnostic et le devis restent gratuits, quelle que soit la distance.",
    nearby: {
      title: "Autour de Vienne",
      intro: "Nous pouvons également intervenir dans les communes proches, selon le chantier :",
      cities: [
        { name: "Pont-Évêque" },
        { name: "Chasse-sur-Rhône" },
        { name: "Saint-Romain-en-Gal" },
        { name: "Sainte-Colombe" },
        { name: "Seyssuel" },
      ],
    },
    faq: [
      {
        question: "Jrenov intervient-il vraiment jusqu'à Vienne ?",
        answer:
          `Oui. Notre siège est à Décines-Charpieu et Vienne fait partie de notre zone d'intervention dans un rayon d'environ 50 km. Appelez le ${BUSINESS.phoneDisplay} pour convenir d'une visite.`,
      },
      {
        question: "Qu'est-ce qu'un remaniement de toiture ?",
        answer:
          "C'est une intervention qui consiste à déposer puis reposer les tuiles d'une zone, en remplaçant celles qui sont cassées et en vérifiant le support. Elle convient aux couvertures dont la plupart des tuiles sont encore saines.",
      },
      {
        question: "Faut-il une autorisation pour refaire une toiture dans le centre ancien ?",
        answer:
          "Cela dépend de la localisation et de la nature des travaux. Dans un secteur protégé, un changement d'aspect est soumis à des règles particulières : renseignez-vous auprès du service urbanisme de la ville de Vienne avant de signer un devis.",
      },
    ],
    sectionOrder: ["intro", "context", "issues", "services", "process", "realisations", "faq", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // BOURGOIN-JALLIEU (38) — angle : pavillons, rénovation et isolation
  // Aucune réalisation publiée à Bourgoin-Jallieu : aucune réalisation affichée comme locale
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-bourgoin-jallieu",
    city: "Bourgoin-Jallieu",
    postalCode: "38300",
    primaryKeyword: "couvreur Bourgoin-Jallieu",
    metaTitle: "Couvreur à Bourgoin-Jallieu – Rénovation & isolation de toit",
    metaDescription:
      "Couvreur à Bourgoin-Jallieu (Nord-Isère) : rénovation de couverture, isolation des combles, fenêtres de toit, zinguerie et recherche de fuite. Jrenov se déplace depuis l'Est lyonnais par l'A43.",
    h1: "Couvreur à Bourgoin-Jallieu : rénovation, isolation et fenêtres de toit",
    heroBadge: "Nord-Isère (38300) · accès direct par l'A43",
    heroLead:
      "Couverture de pavillon à rénover, combles mal isolés, fenêtre de toit à remplacer : Jrenov intervient à Bourgoin-Jallieu depuis Décines-Charpieu, par l'autoroute A43.",
    intro: {
      title: "Bourgoin-Jallieu, au cœur du Nord-Isère",
      paragraphs: [
        "Bourgoin-Jallieu est la principale ville du Nord-Isère, au sein de l'agglomération Porte de l'Isère, sur l'axe Lyon–Chambéry. Autour du centre-ville et de Jallieu s'étendent de nombreux quartiers pavillonnaires construits au fil des dernières décennies.",
        "Notre siège de Décines-Charpieu est situé à l'est de Lyon, du côté de l'A43 : Bourgoin-Jallieu est donc accessible directement par l'autoroute. Nous y intervenons sur rendez-vous pour des travaux de toiture complets.",
      ],
    },
    context: {
      title: "Pavillons : rénover la couverture et isoler en même temps",
      paragraphs: [
        "Beaucoup de maisons individuelles ont été couvertes de tuiles mécaniques ou de tuiles béton, souvent sans écran de sous-toiture. Après plusieurs décennies, ces couvertures montrent des tuiles poreuses, des liteaux fatigués et des combles dont l'isolant s'est tassé.",
        "Traiter la couverture et l'isolation dans un même projet évite d'intervenir deux fois. Selon l'état de la toiture, on peut souffler un nouvel isolant dans les combles perdus, ou isoler par l'extérieur si la couverture doit être refaite.",
      ],
    },
    issues: {
      title: "Les besoins fréquents à Bourgoin-Jallieu",
      items: [
        {
          title: "Combles froids l'hiver",
          text: "Une ancienne laine de verre tassée isole mal : souffler une épaisseur suffisante de laine de roche améliore nettement le confort.",
        },
        {
          title: "Fenêtre de toit qui fuit ou se bloque",
          text: "Un Velux ancien se remplace par l'extérieur, en reprenant les raccords d'étanchéité avec la couverture.",
        },
        {
          title: "Tuiles béton qui ont perdu leur protection",
          text: "Avec les années, la surface des tuiles béton devient poreuse et se couvre de mousse : un nettoyage et un hydrofuge, ou un remplacement, s'imposent.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Bourgoin-Jallieu",
      intro: "Pour les maisons individuelles du Nord-Isère :",
      items: [
        {
          service: "couverture",
          text: "Rénovation complète de couverture avec pose d'un écran de sous-toiture, remplacement de tuiles et de faîtage.",
        },
        {
          service: "isolation",
          text: "Soufflage en combles perdus, isolation des combles aménagés ou par l'extérieur.",
        },
        {
          service: "fenetres-de-toit",
          text: "Remplacement de fenêtres de toit anciennes et création de nouvelles ouvertures.",
        },
        {
          service: "zinguerie",
          text: "Gouttières, descentes, noues et habillage des rives.",
        },
        {
          service: "recherche-de-fuite",
          text: "Diagnostic d'infiltration et réparation ciblée de la couverture.",
        },
        {
          service: "demoussage",
          text: "Nettoyage et traitement des tuiles mécaniques ou béton.",
        },
      ],
    },
    realisations: {
      title: "Notre chantier à Bourgoin-Jallieu",
      intro:
        "Rénovation de couverture avec pose d'un écran isolant réfléchissant et d'un litonnage neuf :",
      localSlugs: ["ecran-isolant-sous-toiture-bourgoin-jallieu"],
      nearbyTitle: "Isolation, fenêtres de toit et couverture",
      nearbySlugs: [
        "isolation-combles-perdus-laine-roche-chassieu",
        "remplacement-velux-ancien-decines",
        "renovation-toiture-garages-corbas",
      ],
    },
    processIntro:
      "À Bourgoin-Jallieu, nous fixons un rendez-vous de visite précis. Le diagnostic porte à la fois sur la couverture et, lorsque c'est possible, sur les combles et leur isolant.",
    nearby: {
      title: "Autour de Bourgoin-Jallieu",
      intro: "Nous pouvons également intervenir dans les communes voisines, selon le chantier :",
      cities: [
        { name: "L'Isle-d'Abeau" },
        { name: "Villefontaine" },
        { name: "Saint-Quentin-Fallavier", slug: "couvreur-saint-quentin-fallavier" },
        { name: "Ruy-Montceau" },
        { name: "Nivolas-Vermelle" },
      ],
    },
    faq: [
      {
        question: "Vous déplacez-vous jusqu'à Bourgoin-Jallieu pour un devis ?",
        answer:
          `Oui. Bourgoin-Jallieu se trouve dans notre rayon d'intervention d'environ 50 km autour de Décines-Charpieu. La visite et le devis sont gratuits ; appelez le ${BUSINESS.phoneDisplay} pour fixer un rendez-vous.`,
      },
      {
        question: "Vaut-il mieux isoler les combles ou refaire la toiture en premier ?",
        answer:
          "Il faut d'abord s'assurer que la couverture est étanche : un isolant neuf mouillé par une fuite perd son efficacité. Si la toiture est saine, l'isolation des combles peut se faire seule ; sinon, on traite les deux ensemble.",
      },
      {
        question: "Peut-on remplacer un Velux sans abîmer l'intérieur ?",
        answer:
          "Oui, le remplacement se fait par l'extérieur. À Décines-Charpieu, nous avons ainsi posé trois fenêtres de toit neuves en une journée, sans détériorer les finitions intérieures.",
      },
    ],
    sectionOrder: ["intro", "issues", "context", "services", "realisations", "process", "faq", "nearby"],
  },
  // ──────────────────────────────────────────────────────────────
  // SAINT-GENIS-LAVAL — angle : plateau du sud-ouest, cheminées et charpentes
  // Aucune réalisation publiée à Saint-Genis-Laval : chantiers voisins uniquement
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-saint-genis-laval",
    city: "Saint-Genis-Laval",
    postalCode: "69230",
    primaryKeyword: "couvreur Saint-Genis-Laval",
    metaTitle: "Couvreur à Saint-Genis-Laval – Toiture, cheminée & charpente",
    metaDescription:
      `Couvreur à Saint-Genis-Laval : réparation de toiture, abergements de cheminée, reprise de charpente, zinguerie et rénovation. Chantiers réalisés à Oullins et Brignais. Devis gratuit au ${BUSINESS.phoneDisplay}.`,
    h1: "Couvreur à Saint-Genis-Laval : toiture, cheminées et charpente",
    heroBadge: "Sud-ouest lyonnais · 69230",
    heroLead:
      "Cheminée qui laisse passer l'eau, chevrons fragilisés par une vieille fuite, tuiles à reprendre : à Saint-Genis-Laval, nous traitons la toiture dans son ensemble, du faîtage jusqu'à la charpente.",
    intro: {
      title: "Saint-Genis-Laval, sur les hauteurs du sud-ouest lyonnais",
      paragraphs: [
        "Saint-Genis-Laval occupe un plateau qui domine la vallée du Rhône, entre Oullins, Brignais, Chaponost et Irigny. La commune, connue pour l'Observatoire de Lyon, compte un centre ancien, des hameaux et de nombreux quartiers de maisons individuelles.",
        "Jrenov est installé à Décines-Charpieu, à l'est de l'agglomération. Pour Saint-Genis-Laval, nous traversons Lyon par le sud ; nous avons déjà mené plusieurs chantiers dans les communes qui l'entourent, à Oullins comme à Brignais.",
      ],
    },
    context: {
      title: "Cheminée et charpente : deux points à surveiller sur les maisons anciennes",
      paragraphs: [
        "Sur beaucoup de maisons, le raccord entre la souche de cheminée et la couverture a été réalisé au mortier. Avec les cycles de gel et de chaleur, ce mortier se fissure et l'eau s'infiltre au pied du conduit, souvent sans que la tache n'apparaisse tout de suite à l'intérieur.",
        "Quand une infiltration a duré, ce sont les bois qui en souffrent : chevrons qui s'affaissent, pannes noircies, voire attaque d'insectes. Avant de refaire la couverture, il faut donc vérifier la charpente et remplacer ou renforcer les pièces abîmées.",
      ],
    },
    issues: {
      title: "Ce que nous traitons autour de Saint-Genis-Laval",
      items: [
        {
          title: "Fuite au pied de la cheminée",
          text: "Mortier fendu, solin décollé : un abergement en zinc façonné sur mesure remplace durablement ces raccords fragiles.",
        },
        {
          title: "Chevrons affaissés",
          text: "Un pan de toiture qui se creuse signale une pièce de bois affaiblie, à moiser ou à remplacer avant de refermer la couverture.",
        },
        {
          title: "Tuiles déplacées par le vent",
          text: "Sur un plateau dégagé, les rives et le faîtage sont exposés : une tuile glissée doit être remise en place rapidement.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Saint-Genis-Laval",
      intro: "De la réparation ponctuelle à la rénovation :",
      items: [
        {
          service: "zinguerie",
          text: "Abergements de cheminée, solins, noues, gouttières et descentes en zinc.",
        },
        {
          service: "recherche-de-fuite",
          text: "Recherche de l'origine de l'infiltration, mise hors d'eau si nécessaire, puis réparation.",
        },
        {
          service: "couverture",
          text: "Remplacement de tuiles, reprise de faîtage, rénovation de couverture et réparations de charpente.",
        },
        {
          service: "isolation",
          text: "Isolation des combles une fois la toiture et la charpente remises en état.",
        },
        {
          service: "demoussage",
          text: "Nettoyage et traitement des tuiles.",
        },
      ],
    },
    realisations: {
      title: "Notre chantier à Saint-Genis-Laval",
      intro:
        "Reprise de l'étanchéité d'une souche de cheminée avec un abergement en zinc :",
      localSlugs: ["abergement-cheminee-zinc-saint-genis-laval"],
      nearbyTitle: "Dans le sud-ouest lyonnais",
      nearbySlugs: [
        "reparation-charpente-lambourde-oullins",
        "reparation-fuite-cheminee-brignais",
        "refection-noue-zinc-francheville",
      ],
    },
    processIntro:
      "À Saint-Genis-Laval, la visite comprend, lorsque c'est accessible, un passage dans les combles : c'est souvent là que l'on mesure l'ampleur réelle d'une infiltration.",
    nearby: {
      title: "Autour de Saint-Genis-Laval",
      intro: "Nous intervenons également dans les communes voisines :",
      cities: [
        { name: "Oullins", slug: "couvreur-oullins" },
        { name: "Brignais", slug: "couvreur-brignais" },
        { name: "Francheville", slug: "couvreur-francheville" },
        { name: "Chaponost" },
        { name: "Irigny" },
        { name: "Sainte-Foy-lès-Lyon", slug: "couvreur-sainte-foy-les-lyon" },
      ],
    },
    faq: [
      {
        question: "Comment savoir si l'eau entre par la cheminée ?",
        answer:
          "Une auréole au plafond près du conduit, des traces sur la souche dans les combles ou un mortier fissuré visible depuis le jardin sont les indices les plus fréquents. Le diagnostic sur place permet de le confirmer avant toute réparation.",
      },
      {
        question: "Une charpente abîmée par une fuite peut-elle être réparée sans tout refaire ?",
        answer:
          "Souvent oui. À Oullins, commune voisine, nous avons découpé les pièces abîmées, moisé les pannes avec des bastings neufs et changé les chevrons affaissés, après dépose locale de la couverture.",
      },
      {
        question: "Depuis où intervenez-vous pour un chantier à Saint-Genis-Laval ?",
        answer:
          `Oui. Nous intervenons dans toute la métropole de Lyon depuis notre siège de Décines-Charpieu. Pour un diagnostic gratuit, appelez le ${BUSINESS.phoneDisplay}.`,
      },
    ],
    sectionOrder: ["intro", "issues", "context", "realisations", "services", "process", "faq", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // RILLIEUX-LA-PAPE — angle : faîtage, gouttières et entretien des pavillons
  // Aucune réalisation publiée à Rillieux-la-Pape : chantiers voisins uniquement
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-rillieux-la-pape",
    city: "Rillieux-la-Pape",
    postalCode: "69140",
    primaryKeyword: "couvreur Rillieux-la-Pape",
    metaTitle: "Couvreur à Rillieux-la-Pape – Faîtage, gouttières & toiture",
    metaDescription:
      "Couvreur à Rillieux-la-Pape : faîtage à sec, réparation de tuiles, gouttières, isolation et rénovation de toiture. Jrenov intervient depuis Décines-Charpieu. Devis gratuit et sans engagement.",
    h1: "Couvreur à Rillieux-la-Pape : faîtage, gouttières et couverture",
    heroBadge: "Nord de la métropole · 69140",
    heroLead:
      "Faîtage dont le mortier tombe en morceaux, gouttière qui déborde, tuiles à remplacer : à Rillieux-la-Pape, nous intervenons sur les maisons de Crépieux, de Vancia ou du village.",
    intro: {
      title: "Rillieux-la-Pape, entre plateau et côtière du Rhône",
      paragraphs: [
        "Rillieux-la-Pape s'étend au nord de Lyon, sur le plateau qui prolonge Caluire-et-Cuire, jusqu'à la côtière qui descend vers le Rhône. La commune associe la Ville nouvelle, le vieux village, Crépieux-la-Pape et le secteur de Vancia, où dominent les maisons individuelles.",
        "Depuis notre siège de Décines-Charpieu, nous rejoignons Rillieux-la-Pape en franchissant le Rhône. Nous avons déjà travaillé tout autour, à Caluire-et-Cuire, à Fontaines-sur-Saône et à Dagneux, dans l'Ain.",
      ],
    },
    context: {
      title: "Le faîtage scellé, un point faible qui se répare durablement",
      paragraphs: [
        "Sur de nombreuses maisons, les tuiles faîtières ont été posées sur un bourrelet de mortier. Ce scellement se fissure avec le temps, se détache par plaques et laisse l'eau s'infiltrer au sommet du toit, juste au-dessus des pièces de vie.",
        "La pose à sec remplace ce mortier par une lisse de rehausse, un closoir ventilé et une fixation mécanique de chaque faîtière. La toiture est mieux ventilée, et le faîtage ne dépend plus d'un liant qui vieillit.",
      ],
    },
    issues: {
      title: "Les problèmes que l'on rencontre à Rillieux-la-Pape",
      items: [
        {
          title: "Morceaux de mortier dans le jardin",
          text: "C'est souvent le faîtage qui se désagrège : il est temps d'intervenir avant que les faîtières ne se déplacent.",
        },
        {
          title: "Gouttière qui déborde à chaque averse",
          text: "Pente insuffisante, descente bouchée ou crochets affaissés : l'eau ruisselle alors sur la façade.",
        },
        {
          title: "Combles mal isolés",
          text: "Sur les maisons des années passées, l'isolant d'origine est souvent mince ou tassé.",
        },
      ],
    },
    services: {
      title: "Nos interventions à Rillieux-la-Pape",
      intro: "Pour les maisons et les petits collectifs :",
      items: [
        {
          service: "couverture",
          text: "Faîtage posé à sec, remplacement de tuiles, réfection de rives, rénovation de couverture.",
        },
        {
          service: "zinguerie",
          text: "Gouttières en aluminium ou en zinc, descentes, noues et abergements.",
        },
        {
          service: "isolation",
          text: "Soufflage en combles perdus et isolation des combles aménagés.",
        },
        {
          service: "recherche-de-fuite",
          text: "Diagnostic d'une infiltration et réparation ciblée.",
        },
        {
          service: "demoussage",
          text: "Nettoyage des tuiles et traitement hydrofuge.",
        },
      ],
    },
    realisations: {
      title: "Notre chantier à Rillieux-la-Pape",
      intro:
        "Reprise d'un faîtage avec pose d'un closoir ventilé :",
      localSlugs: ["faitage-closoir-ventile-rillieux-la-pape"],
      nearbyTitle: "Au nord de Lyon",
      nearbySlugs: [
        "renovation-faitage-a-sec-fontaines-sur-saone",
        "isolation-sarking-toiture-caluire",
        "pose-gouttieres-alu-sur-mesure-dagneux",
      ],
    },
    processIntro:
      "Pour un faîtage ou une gouttière à Rillieux-la-Pape, la visite sert à mesurer le linéaire à reprendre et à vérifier l'état des tuiles voisines.",
    nearby: {
      title: "Communes proches de Rillieux-la-Pape",
      intro: "Nous intervenons aussi autour de Rillieux-la-Pape :",
      cities: [
        { name: "Caluire-et-Cuire", slug: "couvreur-caluire-et-cuire" },
        { name: "Sathonay-Camp" },
        { name: "Fontaines-sur-Saône" },
        { name: "Neyron" },
        { name: "Miribel", slug: "couvreur-miribel" },
        { name: "Villeurbanne", slug: "couvreur-villeurbanne" },
      ],
    },
    faq: [
      {
        question: "Qu'est-ce qu'un faîtage posé à sec ?",
        answer:
          "Les tuiles faîtières sont fixées mécaniquement sur une lisse, au-dessus d'un closoir ventilé, sans mortier. À Fontaines-sur-Saône, nous avons remplacé ainsi un ancien faîtage scellé qui tombait en ruine, en deux jours.",
      },
      {
        question: "Faut-il refaire tout le faîtage si seules quelques faîtières bougent ?",
        answer:
          "Pas toujours. Si le mortier est sain ailleurs, une reprise locale peut suffire. S'il se désagrège sur toute la longueur, une pose à sec complète est plus durable.",
      },
      {
        question: "Quelle gouttière choisir pour remplacer une ancienne gouttière en PVC ?",
        answer:
          "L'aluminium profilé sur place évite les raccords et se décline en plusieurs couleurs ; le zinc reste une référence pour sa longévité. Le choix dépend de la maison et du budget, nous vous conseillons lors de la visite.",
      },
    ],
    sectionOrder: ["intro", "context", "issues", "services", "realisations", "faq", "process", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // BRIGNAIS — angle : cheminées, abergements zinc
  // Réalisation réelle : reparation-fuite-cheminee-brignais (mai 2026)
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-brignais",
    city: "Brignais",
    postalCode: "69530",
    primaryKeyword: "couvreur Brignais",
    metaTitle: "Couvreur à Brignais – Fuite de cheminée & zinguerie",
    metaDescription:
      `Couvreur à Brignais : recherche de fuite, abergement de cheminée en zinc sur mesure, gouttières, réparation et rénovation de toiture. Chantier réalisé à Brignais en mai 2026. Devis au ${BUSINESS.phoneDisplay}.`,
    h1: "Couvreur à Brignais : fuites de cheminée, zinguerie et toiture",
    heroBadge: "Vallée du Garon · chantier réalisé en 2026",
    heroLead:
      "Une infiltration au pied de la cheminée se règle rarement avec un simple joint. À Brignais, nous avons façonné et soudé en mai 2026 un abergement complet en zinc, en une journée.",
    intro: {
      title: "Brignais, dans la vallée du Garon",
      paragraphs: [
        "Brignais se trouve au sud-ouest de Lyon, au sein de la communauté de communes de la Vallée du Garon, hors du périmètre de la Métropole. La ville mêle un centre ancien, des lotissements résidentiels et une zone d'activités importante.",
        "Jrenov, installé à Décines-Charpieu, y est déjà intervenu pour une fuite de cheminée. Nous rejoignons Brignais par le sud de l'agglomération pour les réparations, la zinguerie et les rénovations de toiture.",
      ],
    },
    context: {
      title: "Pourquoi les fuites de cheminée reviennent",
      paragraphs: [
        "Autour d'une souche de cheminée, l'étanchéité est souvent assurée par un solin en mortier. Ce mortier ne suit pas les mouvements de la toiture : il se fissure, et chaque réparation au mastic ne fait que repousser le problème.",
        "Sur le chantier de Brignais, le mortier fissuré a été entièrement retiré. Un abergement en zinc a ensuite été façonné sur mesure et soudé autour de la souche : une bavette à l'avant, des côtés et une noquette à l'arrière qui renvoient l'eau sur les tuiles.",
      ],
    },
    issues: {
      title: "Les signes d'un problème autour de la cheminée",
      items: [
        {
          title: "Tache au plafond près du conduit",
          text: "Elle apparaît souvent après de fortes pluies poussées par le vent, puis sèche : la fuite est intermittente mais bien réelle.",
        },
        {
          title: "Solin en mortier fissuré",
          text: "Visible depuis le jardin avec des jumelles : des fissures ou des morceaux manquants à la base de la souche.",
        },
        {
          title: "Souche qui s'effrite",
          text: "Briques ou enduit dégradés en tête de cheminée laissent l'eau pénétrer dans le conduit lui-même.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Brignais",
      intro: "Autour de la cheminée et au-delà :",
      items: [
        {
          service: "zinguerie",
          text: "Abergements de cheminée et de fenêtres de toit, solins, noues, gouttières et chéneaux.",
        },
        {
          service: "recherche-de-fuite",
          text: "Localisation de l'infiltration avant toute intervention, bâchage si nécessaire.",
        },
        {
          service: "couverture",
          text: "Remplacement des tuiles autour de la souche, réfection de faîtage, rénovation de couverture.",
        },
        {
          service: "isolation",
          text: "Remplacement d'un isolant mouillé dans les combles après réparation.",
        },
      ],
    },
    realisations: {
      title: "Notre chantier à Brignais",
      intro:
        "Retrait du mortier fissuré, puis façonnage et soudure d'un abergement complet en zinc, en une journée :",
      localSlugs: ["reparation-fuite-cheminee-brignais"],
      nearbyTitle: "Dans l'ouest et le sud-ouest lyonnais",
      nearbySlugs: [
        "reparation-charpente-lambourde-oullins",
        "refection-noue-zinc-francheville",
        "pose-fenetres-toit-velux-craponne",
      ],
    },
    processIntro:
      "Pour une fuite à Brignais, nous commençons par confirmer l'origine de l'eau : la cheminée est souvent en cause, mais une noue ou une tuile voisine peut aussi l'être.",
    nearby: {
      title: "Autour de Brignais",
      intro: "Nous intervenons également dans les communes voisines :",
      cities: [
        { name: "Saint-Genis-Laval", slug: "couvreur-saint-genis-laval" },
        { name: "Chaponost" },
        { name: "Vourles" },
        { name: "Millery" },
        { name: "Oullins", slug: "couvreur-oullins" },
      ],
    },
    faq: [
      {
        question: "Qu'est-ce qu'un abergement de cheminée ?",
        answer:
          "C'est l'ensemble des pièces métalliques qui assurent l'étanchéité entre la souche et la couverture. À Brignais, nous l'avons façonné sur mesure en zinc et soudé sur place, en remplacement d'un solin en mortier fissuré.",
      },
      {
        question: "Un joint en mastic suffit-il pour stopper une fuite de cheminée ?",
        answer:
          "Rarement de façon durable. Le mastic peut dépanner, mais si le mortier est fissuré, la fuite revient. Un abergement en zinc traite la cause.",
      },
      {
        question: "Combien de temps dure la réparation d'un raccord de cheminée ?",
        answer:
          "Le chantier de Brignais a duré une journée. La durée dépend de la taille de la souche, de sa position sur le toit et de l'état des tuiles autour.",
      },
    ],
    sectionOrder: ["intro", "realisations", "context", "issues", "services", "faq", "process", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // FRANCHEVILLE — angle : noues et jonctions de pans
  // Réalisation réelle : refection-noue-zinc-francheville (août 2026)
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-francheville",
    city: "Francheville",
    postalCode: "69340",
    primaryKeyword: "couvreur Francheville",
    metaTitle: "Couvreur à Francheville – Noue percée, fuite & zinguerie",
    metaDescription:
      "Couvreur à Francheville : remplacement de noue en zinc, recherche de fuite, gouttières, réparation et rénovation de toiture. Chantier réalisé à Francheville en août 2026. Devis gratuit.",
    h1: "Couvreur à Francheville : noues, fuites et zinguerie",
    heroBadge: "Ouest lyonnais · chantier réalisé en 2026",
    heroLead:
      "Une fuite au creux du toit, là où deux pans se rejoignent ? C'est souvent la noue. À Francheville, nous avons remplacé en août 2026 une noue rouillée par un couloir en zinc à pince.",
    intro: {
      title: "Francheville, dans la vallée de l'Yzeron",
      paragraphs: [
        "Francheville s'étend à l'ouest de Lyon, de part et d'autre de la vallée de l'Yzeron, entre Tassin-la-Demi-Lune, Craponne et Sainte-Foy-lès-Lyon. Ses quartiers résidentiels comptent beaucoup de maisons aux toitures à plusieurs pans.",
        "Jrenov y est déjà intervenu pour une fuite au creux du toit. Depuis Décines-Charpieu, nous rejoignons Francheville en traversant Lyon ; plusieurs de nos chantiers publiés se trouvent d'ailleurs dans l'Ouest lyonnais.",
      ],
    },
    context: {
      title: "La noue, gouttière cachée de la toiture",
      paragraphs: [
        "La noue est l'angle rentrant formé par deux pans de toiture qui se rejoignent. Toute l'eau de ces deux pans s'y concentre avant de rejoindre la gouttière : c'est l'un des endroits les plus sollicités du toit.",
        "À Francheville, la noue d'origine était rouillée et percée. Nous avons déposé les tuiles de rive de la noue, retiré l'ancien métal, puis posé un couloir de noue en zinc à pince de 500 mm de large, avant de reposer les tuiles.",
      ],
    },
    issues: {
      title: "Les signes d'une noue défaillante",
      items: [
        {
          title: "Coulure dans un angle de pièce",
          text: "Sous les toits, une tache dans l'angle formé par deux pans désigne souvent la noue.",
        },
        {
          title: "Feuilles et mousse accumulées",
          text: "Les débris freinent l'écoulement dans la noue, l'eau déborde sous les tuiles et le métal s'use plus vite.",
        },
        {
          title: "Métal rouillé ou percé",
          text: "Les anciennes noues en acier galvanisé finissent par rouiller ; le zinc offre une bien meilleure longévité.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Francheville",
      intro: "Zinguerie d'abord, mais pas seulement :",
      items: [
        {
          service: "zinguerie",
          text: "Noues en zinc, abergements, chéneaux, gouttières et descentes.",
        },
        {
          service: "recherche-de-fuite",
          text: "Recherche de l'origine d'une infiltration, y compris dans les angles difficiles d'accès.",
        },
        {
          service: "couverture",
          text: "Remplacement de tuiles, réfection de faîtage, rénovation complète.",
        },
        {
          service: "fenetres-de-toit",
          text: "Pose et remplacement de fenêtres de toit avec raccords d'étanchéité.",
        },
        {
          service: "demoussage",
          text: "Nettoyage de la couverture et des noues encombrées.",
        },
      ],
    },
    realisations: {
      title: "Notre chantier à Francheville",
      intro:
        "Remplacement d'une noue percée par un couloir en zinc à pince, en deux jours :",
      localSlugs: ["refection-noue-zinc-francheville"],
      nearbyTitle: "Ailleurs dans l'Ouest lyonnais",
      nearbySlugs: [
        "pose-fenetres-toit-velux-craponne",
        "demoussage-traitement-hydrofuge-tassin",
        "renovation-toiture-ardoise-ste-foy",
      ],
    },
    processIntro:
      "Pour une fuite à Francheville, nous contrôlons les noues, les raccords et les tuiles voisines : une noue réparée sans vérifier le reste ne règle pas toujours le problème.",
    nearby: {
      title: "Communes voisines de Francheville",
      intro: "Nous intervenons aussi à proximité :",
      cities: [
        { name: "Tassin-la-Demi-Lune", slug: "couvreur-tassin-la-demi-lune" },
        { name: "Sainte-Foy-lès-Lyon", slug: "couvreur-sainte-foy-les-lyon" },
        { name: "Craponne" },
        { name: "Oullins", slug: "couvreur-oullins" },
        { name: "Lyon", slug: "couvreur-lyon" },
      ],
    },
    faq: [
      {
        question: "Qu'est-ce qu'une noue à pince ?",
        answer:
          "C'est une noue dont les bords sont repliés (les « pinces ») pour retenir l'eau qui déborderait sous les tuiles. À Francheville, nous avons posé un couloir de noue en zinc à pince de 500 mm de large.",
      },
      {
        question: "Faut-il démonter la toiture pour changer une noue ?",
        answer:
          "Non, seulement les tuiles qui bordent la noue. Elles sont déposées, l'ancienne noue est retirée et la nouvelle posée, puis les tuiles sont remises en place. Le chantier de Francheville a duré deux jours.",
      },
      {
        question: "Comment éviter qu'une noue se bouche ?",
        answer:
          "Un nettoyage régulier, surtout sous les arbres, et un contrôle lors de l'entretien de la toiture. Une noue large en zinc évacue aussi mieux les débris.",
      },
    ],
    sectionOrder: ["intro", "context", "realisations", "issues", "services", "process", "faq", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // BRON — angle : proximité est, pavillons, isolation et réparations
  // Aucune réalisation publiée à Bron : chantiers voisins uniquement
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-bron",
    city: "Bron",
    postalCode: "69500",
    primaryKeyword: "couvreur Bron",
    metaTitle: "Couvreur à Bron – Réparation, isolation & Velux",
    metaDescription:
      `Couvreur à Bron : réparation de toiture, remplacement de fenêtres de toit, isolation des combles et zinguerie. Jrenov est basé à Décines-Charpieu, commune proche. Devis gratuit au ${BUSINESS.phoneDisplay}.`,
    h1: "Couvreur à Bron : réparation, isolation et fenêtres de toit",
    heroBadge: "Est lyonnais · tout près de notre siège",
    heroLead:
      "Velux qui fuit, combles froids, tuiles cassées : à Bron, votre couvreur est installé dans la commune voisine de Décines-Charpieu, à quelques minutes par le boulevard Laurent-Bonnevay.",
    intro: {
      title: "Bron, aux portes de Lyon",
      paragraphs: [
        "Bron est limitrophe de Lyon, de Villeurbanne, de Vaulx-en-Velin, de Chassieu, de Saint-Priest et de Vénissieux. Autour du parc de Parilly et de l'aéroport de Lyon-Bron, la ville compte de nombreux quartiers pavillonnaires et des petits immeubles.",
        "Pour Jrenov, Bron fait partie du premier cercle autour de notre siège de Décines-Charpieu. Nous y intervenons pour des réparations rapides comme pour des chantiers de rénovation complets.",
      ],
    },
    context: {
      title: "Pavillons : améliorer le confort sans tout refaire",
      paragraphs: [
        "Sur un pavillon, deux interventions changent nettement le confort : remplacer des fenêtres de toit vieillissantes et renforcer l'isolation des combles. Elles se réalisent sans toucher au reste de la couverture lorsque celle-ci est saine.",
        "À Décines-Charpieu, nous avons remplacé trois Velux en une journée par l'extérieur ; à Chassieu, nous avons soufflé 35 cm de laine de roche dans des combles perdus. Deux chantiers voisins qui illustrent ce que nous proposons à Bron.",
      ],
    },
    issues: {
      title: "Les demandes fréquentes à Bron",
      items: [
        {
          title: "Fenêtre de toit qui goutte",
          text: "Joints usés ou raccord d'étanchéité défaillant : un Velux ancien se remplace par l'extérieur sans abîmer l'intérieur.",
        },
        {
          title: "Combles perdus mal isolés",
          text: "Un isolant tassé laisse filer la chaleur : un soufflage en épaisseur suffisante améliore vite le confort.",
        },
        {
          title: "Tuile cassée après un coup de vent",
          text: "Une seule tuile manquante suffit à mouiller l'isolant : mieux vaut intervenir vite.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Bron",
      intro: "Toutes nos prestations sont disponibles à Bron :",
      items: [
        {
          service: "fenetres-de-toit",
          text: "Remplacement de Velux anciens, création de fenêtres de toit avec raccords d'étanchéité.",
        },
        {
          service: "isolation",
          text: "Soufflage en combles perdus, isolation des combles aménagés ou par l'extérieur.",
        },
        {
          service: "couverture",
          text: "Remplacement de tuiles, reprise de faîtage, rénovation de couverture.",
        },
        {
          service: "recherche-de-fuite",
          text: "Diagnostic d'infiltration et réparation rapide depuis notre siège tout proche.",
        },
        {
          service: "zinguerie",
          text: "Gouttières, descentes, noues et abergements.",
        },
        {
          service: "demoussage",
          text: "Nettoyage et traitement des tuiles.",
        },
      ],
    },
    realisations: {
      title: "Notre chantier à Bron",
      intro:
        "Nettoyage d'une couverture en tuiles mécaniques équipée d'une fenêtre de toit :",
      localSlugs: ["nettoyage-toiture-fenetre-de-toit-bron"],
      nearbyTitle: "Dans les communes limitrophes",
      nearbySlugs: [
        "remplacement-velux-ancien-decines",
        "isolation-combles-perdus-laine-roche-chassieu",
        "remplacement-tuiles-cassees-orage-venissieux",
      ],
    },
    processIntro:
      "Bron étant toute proche de notre siège, la visite de diagnostic peut généralement être planifiée rapidement.",
    nearby: {
      title: "Autour de Bron",
      intro: "Nous intervenons dans toutes les communes voisines :",
      cities: [
        { name: "Villeurbanne", slug: "couvreur-villeurbanne" },
        { name: "Chassieu", slug: "couvreur-chassieu" },
        { name: "Vénissieux", slug: "couvreur-venissieux" },
        { name: "Saint-Priest", slug: "couvreur-saint-priest" },
        { name: "Décines-Charpieu", slug: "couvreur-decines-charpieu" },
        { name: "Vaulx-en-Velin", slug: "couvreur-vaulx-en-velin" },
      ],
    },
    faq: [
      {
        question: "Faut-il refaire la toiture pour changer un Velux ?",
        answer:
          "Non. Le remplacement se fait par l'extérieur, en reprenant uniquement l'étanchéité autour de la fenêtre. À Décines-Charpieu, trois fenêtres de toit ont ainsi été changées en une journée.",
      },
      {
        question: "Quelle épaisseur d'isolant prévoir dans des combles perdus à Bron ?",
        answer:
          "Elle dépend de l'isolant et de la performance recherchée. Sur notre chantier voisin de Chassieu, 35 cm de laine de roche ont été soufflés pour une résistance thermique annoncée de R = 8 m².K/W.",
      },
      {
        question: "Intervenez-vous rapidement à Bron en cas de fuite ?",
        answer:
          `Notre siège est à Décines-Charpieu, commune proche de Bron. Appelez le ${BUSINESS.phoneDisplay} : nous organisons la mise hors d'eau puis la réparation.`,
      },
    ],
    sectionOrder: ["intro", "issues", "services", "context", "realisations", "process", "faq", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // TASSIN-LA-DEMI-LUNE — angle : démoussage + hydrofuge coloré
  // Réalisation réelle : demoussage-traitement-hydrofuge-tassin (février 2026)
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-tassin-la-demi-lune",
    city: "Tassin-la-Demi-Lune",
    postalCode: "69160",
    primaryKeyword: "couvreur Tassin-la-Demi-Lune",
    metaTitle: "Couvreur à Tassin-la-Demi-Lune – Démoussage & hydrofuge",
    metaDescription:
      "Couvreur à Tassin-la-Demi-Lune : démoussage, traitement fongicide, hydrofuge coloré, réparation et rénovation de toiture. Chantier réalisé à Tassin en février 2026. Devis gratuit.",
    h1: "Couvreur à Tassin-la-Demi-Lune : démoussage, hydrofuge et toiture",
    heroBadge: "Ouest lyonnais · chantier réalisé en 2026",
    heroLead:
      "Mousses, lichens, tuiles ternies : à Tassin-la-Demi-Lune, nous avons nettoyé en février 2026 une toiture en tuiles romanes avant d'y appliquer un hydrofuge coloré à effet perlant.",
    intro: {
      title: "Tassin-la-Demi-Lune, porte de l'Ouest lyonnais",
      paragraphs: [
        "Tassin-la-Demi-Lune est limitrophe du 5e et du 9e arrondissement de Lyon, entre Écully, Charbonnières-les-Bains, Craponne et Francheville. La commune est très résidentielle, avec de nombreuses maisons entourées de jardins arborés.",
        "Jrenov est basé à Décines-Charpieu, mais l'Ouest lyonnais est un secteur où nous intervenons régulièrement : le chantier de Tassin s'ajoute à ceux d'Écully, de Craponne et de Francheville.",
      ],
    },
    context: {
      title: "Hydrofuge incolore ou coloré : quelle différence ?",
      paragraphs: [
        "Après le nettoyage et le traitement fongicide, l'hydrofuge imperméabilise la surface des tuiles : l'eau perle et ruisselle au lieu de pénétrer. La tuile reste sèche plus longtemps et les mousses ont plus de mal à se réinstaller.",
        "La version colorée redonne en plus une teinte homogène à une couverture ternie par les années. C'est ce que nous avons appliqué à Tassin-la-Demi-Lune, après un nettoyage à pression modérée et un traitement fongicide curatif.",
      ],
    },
    issues: {
      title: "Quand faut-il traiter sa toiture ?",
      items: [
        {
          title: "Mousse épaisse sur les tuiles",
          text: "Elle retient l'eau contre la tuile, favorise l'éclatement par le gel et finit dans les gouttières.",
        },
        {
          title: "Lichens incrustés",
          text: "Les taches grises ou jaunes s'accrochent au matériau et ne partent qu'avec un traitement adapté.",
        },
        {
          title: "Couverture terne et irrégulière",
          text: "Une toiture décolorée par plaques peut retrouver un aspect uniforme grâce à un hydrofuge coloré.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Tassin-la-Demi-Lune",
      intro: "Entretien en priorité, sans oublier le reste :",
      items: [
        {
          service: "demoussage",
          text: "Nettoyage à pression adaptée, traitement fongicide, hydrofuge incolore ou coloré.",
        },
        {
          service: "couverture",
          text: "Remplacement des tuiles cassées repérées lors du nettoyage, reprise de faîtage, rénovation.",
        },
        {
          service: "zinguerie",
          text: "Nettoyage et remplacement de gouttières, chéneaux et noues.",
        },
        {
          service: "fenetres-de-toit",
          text: "Pose ou remplacement de fenêtres de toit.",
        },
      ],
    },
    realisations: {
      title: "Notre chantier à Tassin-la-Demi-Lune",
      intro:
        "Nettoyage à pression modérée, traitement fongicide curatif et hydrofuge coloré sur tuiles romanes, en deux jours :",
      localSlugs: ["demoussage-traitement-hydrofuge-tassin"],
      nearbyTitle: "Chantiers voisins dans l'Ouest lyonnais",
      nearbySlugs: [
        "reparation-zinguerie-gouttiere-ecully",
        "pose-fenetres-toit-velux-craponne",
        "refection-noue-zinc-francheville",
      ],
    },
    processIntro:
      "Avant un démoussage à Tassin-la-Demi-Lune, nous vérifions l'état des tuiles : celles qui sont fendues sont remplacées avant le traitement.",
    nearby: {
      title: "Autour de Tassin-la-Demi-Lune",
      intro: "Nous intervenons aussi dans les communes voisines :",
      cities: [
        { name: "Écully", slug: "couvreur-ecully" },
        { name: "Francheville", slug: "couvreur-francheville" },
        { name: "Craponne" },
        { name: "Charbonnières-les-Bains" },
        { name: "Dardilly", slug: "couvreur-dardilly" },
        { name: "Lyon", slug: "couvreur-lyon" },
      ],
    },
    faq: [
      {
        question: "Un hydrofuge est-il indispensable après un démoussage ?",
        answer:
          "Il n'est pas obligatoire, mais il prolonge l'effet du nettoyage en limitant la pénétration de l'eau dans la tuile. À Tassin-la-Demi-Lune, nous avons appliqué un hydrofuge coloré à effet perlant.",
      },
      {
        question: "Quelle pression utiliser pour nettoyer des tuiles romanes ?",
        answer:
          "Une pression modérée, adaptée au matériau, pour décoller les mousses sans abîmer la surface de la tuile. C'est la méthode employée sur notre chantier tassilunois.",
      },
      {
        question: "Combien de temps dure un démoussage avec traitement ?",
        answer:
          "Le chantier de Tassin-la-Demi-Lune a duré deux jours : nettoyage, traitement fongicide puis application de l'hydrofuge. Il faut prévoir une période sans pluie.",
      },
    ],
    sectionOrder: ["intro", "realisations", "context", "issues", "services", "process", "faq", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // MIONS — angle : sud-est, pavillons, couverture et gouttières
  // Aucune réalisation publiée à Mions : chantiers voisins uniquement
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-mions",
    city: "Mions",
    postalCode: "69780",
    primaryKeyword: "couvreur Mions",
    metaTitle: "Couvreur à Mions – Rives aluminium et nettoyage des tuiles",
    metaDescription:
      "Couvreur à Mions : rénovation et réparation de toiture, gouttières, toitures de garage en bac acier et isolation. Chantiers réalisés à Corbas et Saint-Priest. Devis gratuit et sans engagement.",
    h1: "Couvreur à Mions : rénovation, gouttières et dépendances",
    heroBadge: "Sud-Est lyonnais · 69780",
    heroLead:
      "Couverture vieillissante, gouttières à changer, toit de garage à refaire : à Mions, nous intervenons sur la maison comme sur ses dépendances.",
    intro: {
      title: "Mions, dans le sud-est de la métropole",
      paragraphs: [
        "Mions se situe au sud-est de la Métropole de Lyon, entre Corbas, Saint-Priest et Saint-Symphorien-d'Ozon. La commune est essentiellement résidentielle, avec un centre ancien et de nombreux lotissements.",
        "Jrenov est basé à Décines-Charpieu et intervient régulièrement dans ce secteur : nos chantiers de Corbas, Saint-Priest et Vénissieux se trouvent à quelques kilomètres de Mions.",
      ],
    },
    context: {
      title: "Maison et dépendances : deux toitures, deux approches",
      paragraphs: [
        "Sur la maison, une couverture en tuiles peut souvent être réparée ou rénovée partiellement : remplacement des tuiles poreuses, reprise du faîtage, pose d'un écran de sous-toiture lors d'une réfection.",
        "Pour un garage, un abri ou un atelier, le bac acier est une solution courante. Avec un feutre régulateur de condensation, il évite les gouttes sous la tôle ; c'est ce que nous avons posé à Corbas sur un garage dont l'ancienne couverture amiantée avait été retirée par une entreprise agréée.",
      ],
    },
    issues: {
      title: "Ce que nous traitons à Mions",
      items: [
        {
          title: "Tuiles poreuses ou cassées",
          text: "Avec les années, certaines tuiles boivent l'eau et finissent par se fendre : un remplacement ciblé évite les infiltrations.",
        },
        {
          title: "Gouttières affaissées",
          text: "Crochets tordus, pente inversée : l'eau stagne puis déborde le long du mur.",
        },
        {
          title: "Toit de garage fatigué",
          text: "Anciennes plaques fibrociment ou tôles rouillées : la couverture d'une dépendance se refait en bac acier.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Mions",
      intro: "Pour la maison et ses annexes :",
      items: [
        {
          service: "couverture",
          text: "Réparation et rénovation de couverture en tuiles, couverture de dépendances en bac acier.",
        },
        {
          service: "zinguerie",
          text: "Gouttières, descentes, rives et habillages en aluminium.",
        },
        {
          service: "isolation",
          text: "Isolation des combles perdus ou aménagés.",
        },
        {
          service: "recherche-de-fuite",
          text: "Recherche de fuite et réparation ciblée.",
        },
        {
          service: "demoussage",
          text: "Nettoyage et traitement des tuiles.",
        },
      ],
    },
    realisations: {
      title: "Notre chantier à Mions",
      intro:
        "Pose de rives en aluminium et nettoyage d'une couverture en tuiles romanes :",
      localSlugs: ["rives-alu-nettoyage-toiture-mions"],
      nearbyTitle: "Dans le sud-est lyonnais",
      nearbySlugs: [
        "renovation-toiture-garages-corbas",
        "traitement-charpente-bois-saint-priest",
        "remplacement-tuiles-cassees-orage-venissieux",
      ],
    },
    processIntro:
      "À Mions, la visite permet de faire le point sur la maison et ses dépendances en une seule fois, pour un devis global si vous le souhaitez.",
    nearby: {
      title: "Communes voisines de Mions",
      intro: "Nous intervenons également autour de Mions :",
      cities: [
        { name: "Corbas", slug: "couvreur-corbas" },
        { name: "Saint-Priest", slug: "couvreur-saint-priest" },
        { name: "Vénissieux", slug: "couvreur-venissieux" },
        { name: "Saint-Symphorien-d'Ozon" },
        { name: "Chaponnay" },
      ],
    },
    faq: [
      {
        question: "Peut-on remplacer seulement quelques tuiles ?",
        answer:
          "Oui, si le reste de la couverture est en bon état. Le diagnostic permet de distinguer une réparation ponctuelle d'une couverture arrivée en fin de vie.",
      },
      {
        question: "Que faire d'un toit de garage en fibrociment ancien ?",
        answer:
          "S'il est susceptible de contenir de l'amiante, il doit être retiré par une entreprise agréée. Nous posons ensuite la nouvelle couverture, comme à Corbas avec des tôles bac acier isolées.",
      },
      {
        question: "Mions est-elle dans votre secteur ?",
        answer:
          `Oui. Mions fait partie de la métropole lyonnaise, que nous couvrons depuis Décines-Charpieu. Pour un devis, appelez le ${BUSINESS.phoneDisplay}.`,
      },
    ],
    sectionOrder: ["intro", "issues", "context", "services", "realisations", "faq", "process", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // SAINT-QUENTIN-FALLAVIER (38) — angle : bâtiments professionnels + maisons
  // Aucune réalisation publiée à Saint-Quentin-Fallavier
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-saint-quentin-fallavier",
    city: "Saint-Quentin-Fallavier",
    postalCode: "38070",
    primaryKeyword: "couvreur Saint-Quentin-Fallavier",
    metaTitle: "Couvreur à Saint-Quentin-Fallavier – Maisons & locaux pros",
    metaDescription:
      `Couvreur à Saint-Quentin-Fallavier : réparation de toiture après intempéries, bac acier, gouttières, isolation, pour particuliers et professionnels. Intervention depuis l'Est lyonnais. Devis au ${BUSINESS.phoneDisplay}.`,
    h1: "Couvreur à Saint-Quentin-Fallavier : maisons et locaux professionnels",
    heroBadge: "Nord-Isère (38070) · par l'A43",
    heroLead:
      "Locaux d'activité ou maison individuelle : à Saint-Quentin-Fallavier, Jrenov intervient pour les réparations après intempéries, les couvertures en bac acier et l'entretien des toitures.",
    intro: {
      title: "Saint-Quentin-Fallavier, porte du Nord-Isère",
      paragraphs: [
        "Saint-Quentin-Fallavier se trouve dans le Nord-Isère, au sein de l'agglomération Porte de l'Isère, le long de l'A43. La commune est connue pour ses vastes zones d'activités et logistiques, à côté desquelles s'étendent des quartiers résidentiels et le village.",
        "Depuis notre siège de Décines-Charpieu, l'accès se fait directement par l'autoroute. Nous y intervenons sur rendez-vous, pour des particuliers comme pour des entreprises.",
      ],
    },
    context: {
      title: "Toiture d'un local professionnel : limiter l'arrêt d'activité",
      paragraphs: [
        "Sur un atelier ou un local d'activité, une infiltration peut endommager des stocks ou des machines. La priorité est de remettre le bâtiment hors d'eau rapidement, puis de programmer la réparation à un moment qui gêne le moins l'activité.",
        "À Vénissieux, nous avons bâché un bâtiment professionnel moins de 12 heures après un orage de grêle avant de remplacer 150 tuiles. Pour les annexes et petits bâtiments, le bac acier anti-condensation, posé à Corbas, est une solution robuste.",
      ],
    },
    issues: {
      title: "Nos interventions typiques à Saint-Quentin-Fallavier",
      items: [
        {
          title: "Dégâts après un orage",
          text: "Tuiles cassées, tôles soulevées : la mise hors d'eau passe avant la réparation définitive.",
        },
        {
          title: "Condensation sous une couverture métallique",
          text: "Des gouttes sous la tôle signalent l'absence de régulateur : un bac acier avec feutre anti-condensation règle ce problème.",
        },
        {
          title: "Pavillon à rénover",
          text: "Couverture en tuiles vieillissante et combles peu isolés : un projet global évite deux chantiers successifs.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Saint-Quentin-Fallavier",
      intro: "Pour les professionnels et les particuliers :",
      items: [
        {
          service: "recherche-de-fuite",
          text: "Bâchage de mise hors d'eau, recherche de l'origine de la fuite, réparation.",
        },
        {
          service: "couverture",
          text: "Couverture en bac acier, remplacement de tuiles, rénovation de toiture.",
        },
        {
          service: "zinguerie",
          text: "Gouttières, chéneaux et descentes d'eaux pluviales.",
        },
        {
          service: "isolation",
          text: "Isolation des combles et isolation lors d'une réfection de couverture.",
        },
      ],
    },
    realisations: {
      title: "Notre chantier à Saint-Quentin-Fallavier",
      intro:
        "Traitement d'une couverture en tuiles par pulvérisation :",
      localSlugs: ["traitement-toiture-saint-quentin-fallavier"],
      nearbyTitle: "Bâtiment professionnel, bac acier et isolation",
      nearbySlugs: [
        "remplacement-tuiles-cassees-orage-venissieux",
        "renovation-toiture-garages-corbas",
        "isolation-combles-perdus-laine-roche-chassieu",
      ],
    },
    processIntro:
      "Pour un local professionnel à Saint-Quentin-Fallavier, nous convenons du créneau de visite avec vous et tenons compte des contraintes d'accès au site.",
    nearby: {
      title: "Autour de Saint-Quentin-Fallavier",
      intro: "Nous pouvons également intervenir dans les communes voisines, selon le chantier :",
      cities: [
        { name: "Bourgoin-Jallieu", slug: "couvreur-bourgoin-jallieu" },
        { name: "Villefontaine" },
        { name: "L'Isle-d'Abeau" },
        { name: "Satolas-et-Bonce" },
        { name: "Saint-Laurent-de-Mure", slug: "couvreur-saint-laurent-de-mure" },
      ],
    },
    faq: [
      {
        question: "Intervenez-vous sur des bâtiments d'entreprise ?",
        answer:
          "Oui. À Vénissieux, nous avons remis hors d'eau un bâtiment professionnel moins de 12 heures après la grêle, puis remplacé 150 tuiles et consolidé le faîtage.",
      },
      {
        question: "Pourquoi choisir un bac acier anti-condensation ?",
        answer:
          "Le feutre collé sous la tôle absorbe l'humidité qui se forme la nuit et la restitue ensuite, ce qui évite les gouttes à l'intérieur. C'est la solution posée sur le garage de Corbas.",
      },
      {
        question: "Saint-Quentin-Fallavier est-elle trop loin de votre siège ?",
        answer:
          `Non, la commune est dans notre rayon d'environ 50 km autour de Décines-Charpieu, accessible par l'A43. Appelez le ${BUSINESS.phoneDisplay} pour une visite.`,
      },
    ],
    sectionOrder: ["intro", "context", "issues", "services", "realisations", "process", "faq", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // CORBAS — angle : garages, dépendances, bac acier
  // Réalisation réelle : renovation-toiture-garages-corbas (septembre 2026)
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-corbas",
    city: "Corbas",
    postalCode: "69960",
    primaryKeyword: "couvreur Corbas",
    metaTitle: "Couvreur à Corbas – Toiture de garage en bac acier",
    metaDescription:
      "Couvreur à Corbas : couverture de garage et dépendances en bac acier anti-condensation, réparation et rénovation de toiture, gouttières. Chantier réalisé à Corbas en septembre 2026.",
    h1: "Couvreur à Corbas : toitures de garages, dépendances et maisons",
    heroBadge: "Sud-Est lyonnais · chantier réalisé en 2026",
    heroLead:
      "Une vieille couverture de garage à remplacer ? À Corbas, nous avons posé en septembre 2026 des tôles bac acier isolées avec feutre anti-condensation, après le retrait de l'ancienne couverture amiantée par une entreprise agréée.",
    intro: {
      title: "Corbas, au sud-est de Lyon",
      paragraphs: [
        "Corbas fait partie de la Métropole de Lyon, au sud-est, entre Vénissieux, Saint-Priest, Mions et Feyzin. On y trouve un centre-bourg, des quartiers pavillonnaires et une zone d'activités étendue.",
        "Jrenov y a réalisé un chantier de couverture de garage en septembre 2026. Depuis Décines-Charpieu, nous rejoignons Corbas par l'est de l'agglomération.",
      ],
    },
    context: {
      title: "Refaire le toit d'un garage : les étapes",
      paragraphs: [
        "Beaucoup de garages et d'annexes construits il y a plusieurs décennies sont couverts de plaques en fibrociment. Lorsqu'elles peuvent contenir de l'amiante, leur dépose relève d'une entreprise agréée, avec un plan de retrait et une évacuation encadrée.",
        "Une fois la charpente dégagée, nous posons la nouvelle couverture. À Corbas, nous avons choisi des tôles bac acier isolées avec feutre régulateur de condensation, et des rives de finition thermolaquées. Le chantier a duré trois jours.",
      ],
    },
    issues: {
      title: "Les demandes que nous recevons à Corbas",
      items: [
        {
          title: "Plaques de garage fissurées",
          text: "Un fibrociment cassé laisse passer l'eau ; s'il est ancien, la dépose doit être confiée à un professionnel agréé.",
        },
        {
          title: "Gouttes sous une tôle",
          text: "Une couverture métallique sans régulateur de condensation « pleut » à l'intérieur les nuits froides.",
        },
        {
          title: "Toiture de maison à réviser",
          text: "Tuiles déplacées, faîtage fissuré : nous contrôlons aussi la toiture principale lors de la visite si vous le souhaitez.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Corbas",
      intro: "Dépendances, maison et zinguerie :",
      items: [
        {
          service: "couverture",
          text: "Bac acier sur garages et annexes, réparation et rénovation de couverture en tuiles.",
        },
        {
          service: "zinguerie",
          text: "Gouttières, descentes, rives thermolaquées.",
        },
        {
          service: "recherche-de-fuite",
          text: "Recherche de fuite et mise hors d'eau.",
        },
        {
          service: "isolation",
          text: "Isolation des combles de la maison.",
        },
      ],
    },
    realisations: {
      title: "Notre chantier à Corbas",
      intro:
        "Pose de tôles bac acier isolées avec feutre anti-condensation et rives thermolaquées sur un garage, en trois jours :",
      localSlugs: ["renovation-toiture-garages-corbas"],
      nearbyTitle: "Dans le sud-est lyonnais",
      nearbySlugs: [
        "remplacement-tuiles-cassees-orage-venissieux",
        "traitement-charpente-bois-saint-priest",
        "isolation-combles-perdus-laine-roche-chassieu",
      ],
    },
    processIntro:
      "Pour un garage à Corbas, la visite permet de mesurer la surface, de vérifier la charpente et, si besoin, de vous orienter vers une entreprise agréée pour le désamiantage.",
    nearby: {
      title: "Communes proches de Corbas",
      intro: "Nous intervenons aussi autour de Corbas :",
      cities: [
        { name: "Mions", slug: "couvreur-mions" },
        { name: "Vénissieux", slug: "couvreur-venissieux" },
        { name: "Saint-Priest", slug: "couvreur-saint-priest" },
        { name: "Feyzin" },
        { name: "Solaize" },
      ],
    },
    faq: [
      {
        question: "Retirez-vous vous-mêmes les plaques amiantées ?",
        answer:
          "Non. Le retrait d'éléments contenant de l'amiante relève d'une entreprise agréée. À Corbas, l'ancienne couverture a été déposée par une telle entreprise ; nous avons ensuite posé la nouvelle couverture en bac acier.",
      },
      {
        question: "Le bac acier est-il bruyant sous la pluie ?",
        answer:
          "Un bac acier isolé ou équipé d'un feutre atténue le bruit par rapport à une tôle nue. Pour un garage ou un atelier, c'est en général un bon compromis.",
      },
      {
        question: "Combien de temps faut-il pour recouvrir un garage ?",
        answer:
          "Notre chantier de Corbas a duré trois jours, une fois l'ancienne couverture retirée. La durée dépend de la surface et de l'état de la charpente.",
      },
    ],
    sectionOrder: ["intro", "realisations", "context", "issues", "services", "process", "faq", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // ÉCULLY — angle : chéneaux zinc et habillage alu (urgence infiltration façade)
  // Réalisation réelle : reparation-zinguerie-gouttiere-ecully (février 2026)
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-ecully",
    city: "Écully",
    postalCode: "69130",
    primaryKeyword: "couvreur Écully",
    metaTitle: "Couvreur à Écully – Chéneaux zinc & habillage de rives",
    metaDescription:
      "Couvreur à Écully : chéneaux en zinc sur mesure, remplacement de gouttières, habillage alu des bandeaux, réparation de toiture. Chantier réalisé à Écully en février 2026. Devis gratuit.",
    h1: "Couvreur à Écully : chéneaux, gouttières et rives",
    heroBadge: "Ouest lyonnais · chantier réalisé en 2026",
    heroLead:
      "Des infiltrations le long du mur de façade ? À Écully, nous sommes intervenus en urgence en février 2026 pour remplacer des gouttières fuyardes par des chéneaux en zinc façonnés sur mesure.",
    intro: {
      title: "Écully, à l'ouest de Lyon",
      paragraphs: [
        "Écully jouxte le 9e arrondissement de Lyon, entre Tassin-la-Demi-Lune, Dardilly et Champagne-au-Mont-d'Or. Connue pour accueillir de grandes écoles, la commune est aussi très résidentielle, avec beaucoup de maisons individuelles et de belles propriétés.",
        "Jrenov y a réalisé un chantier de zinguerie en février 2026. Notre siège est à Décines-Charpieu, mais l'Ouest lyonnais fait partie des secteurs où nous intervenons le plus souvent.",
      ],
    },
    context: {
      title: "Quand la gouttière abîme la façade",
      paragraphs: [
        "Une gouttière intégrée au bas de la toiture, si elle se perce, déverse l'eau directement dans le mur. Les premiers signes apparaissent à l'intérieur, sous forme d'auréoles en haut des murs, ou à l'extérieur avec des coulures sur l'enduit.",
        "À Écully, nous avons façonné sur mesure des chéneaux en zinc de 0,65 mm, puis posé un habillage en aluminium sur les bandeaux. Le bois de rive n'est plus exposé, et il n'y a plus de peinture à refaire.",
      ],
    },
    issues: {
      title: "Ce qui doit vous alerter",
      items: [
        {
          title: "Auréoles en haut d'un mur",
          text: "Juste sous la toiture, elles signalent souvent une gouttière ou un chéneau qui fuit plutôt qu'une tuile.",
        },
        {
          title: "Bois de rive qui noircit",
          text: "Planches humides et peinture qui cloque : l'eau ruisselle là où elle ne devrait pas.",
        },
        {
          title: "Raccords de gouttière qui gouttent",
          text: "Soudures fatiguées et joints décollés laissent s'échapper l'eau à chaque averse.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Écully",
      intro: "Zinguerie en priorité :",
      items: [
        {
          service: "zinguerie",
          text: "Chéneaux et gouttières en zinc façonnés sur mesure, habillage alu des bandeaux et sous-faces.",
        },
        {
          service: "recherche-de-fuite",
          text: "Diagnostic des infiltrations en façade ou sous la toiture.",
        },
        {
          service: "couverture",
          text: "Réparation et rénovation de couverture en tuiles ou en ardoises.",
        },
        {
          service: "demoussage",
          text: "Nettoyage des tuiles et des gouttières.",
        },
        {
          service: "isolation",
          text: "Isolation des combles.",
        },
      ],
    },
    realisations: {
      title: "Notre chantier à Écully",
      intro:
        "Remplacement de gouttières fuyardes par des chéneaux en zinc sur mesure et habillage alu des bandeaux, en deux jours :",
      localSlugs: ["reparation-zinguerie-gouttiere-ecully"],
      nearbyTitle: "Ailleurs dans l'Ouest lyonnais et les Monts d'Or",
      nearbySlugs: [
        "demoussage-traitement-hydrofuge-tassin",
        "renovation-toiture-tuiles-plat-champagne-au-mont-d-or",
        "habillage-bandeaux-rive-alu-meyzieu",
      ],
    },
    processIntro:
      "À Écully, nous mesurons lors de la visite le linéaire de chéneaux et de rives à reprendre, et vérifions l'état des bois avant tout habillage.",
    nearby: {
      title: "Autour d'Écully",
      intro: "Nous intervenons aussi dans les communes voisines :",
      cities: [
        { name: "Tassin-la-Demi-Lune", slug: "couvreur-tassin-la-demi-lune" },
        { name: "Dardilly", slug: "couvreur-dardilly" },
        { name: "Champagne-au-Mont-d'Or" },
        { name: "Lyon", slug: "couvreur-lyon" },
        { name: "Limonest", slug: "couvreur-limonest" },
      ],
    },
    faq: [
      {
        question: "Pourquoi choisir le zinc pour un chéneau ?",
        answer:
          "Le zinc se façonne sur mesure, se soude et dure longtemps. À Écully, nous avons utilisé du zinc de 0,65 mm d'épaisseur pour des chéneaux adaptés exactement à la maison.",
      },
      {
        question: "Une fuite de gouttière peut-elle être une urgence ?",
        answer:
          "Oui, quand l'eau s'infiltre dans les murs. C'était le cas à Écully : nous sommes intervenus en urgence après des infiltrations le long du mur de façade.",
      },
      {
        question: "L'habillage alu des bandeaux nécessite-t-il un entretien ?",
        answer:
          "Très peu : l'aluminium thermolaqué ne se repeint pas. Un simple nettoyage de temps en temps suffit.",
      },
    ],
    sectionOrder: ["intro", "context", "realisations", "issues", "services", "faq", "process", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // OULLINS — angle : charpente fragilisée par une fuite
  // Réalisation réelle : reparation-charpente-lambourde-oullins (août 2026)
  // Commune nouvelle Oullins-Pierre-Bénite depuis 2024
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-oullins",
    city: "Oullins",
    postalCode: "69600",
    primaryKeyword: "couvreur Oullins",
    metaTitle: "Couvreur à Oullins – Charpente, réparation & couverture",
    metaDescription:
      `Couvreur à Oullins-Pierre-Bénite : reprise de charpente après fuite, chevrons et pannes, réparation et rénovation de couverture. Chantier réalisé à Oullins en août 2026. Devis au ${BUSINESS.phoneDisplay}.`,
    h1: "Couvreur à Oullins : charpente, réparation et couverture",
    heroBadge: "Oullins-Pierre-Bénite · chantier réalisé en 2026",
    heroLead:
      "Une ancienne fuite a laissé des traces sur la charpente ? À Oullins, nous avons changé en août 2026 des chevrons affaissés et moisé des pannes avant de refermer la couverture.",
    intro: {
      title: "Oullins, au sud de Lyon",
      paragraphs: [
        "Oullins est limitrophe du sud-ouest de Lyon et forme, depuis 2024, la commune nouvelle d'Oullins-Pierre-Bénite. Le bâti y est dense et varié : maisons de ville, pavillons sur les coteaux et petits immeubles.",
        "Jrenov y a réalisé une reprise de charpente en août 2026. Depuis notre siège de Décines-Charpieu, nous rejoignons Oullins par le sud de l'agglomération.",
      ],
    },
    context: {
      title: "Charpente abîmée par l'eau : réparer avant de recouvrir",
      paragraphs: [
        "Une fuite qui dure fait travailler le bois : il gonfle, se déforme puis perd sa résistance. Les chevrons s'affaissent, la couverture se creuse, et les insectes trouvent un terrain favorable.",
        "Sur le chantier d'Oullins, la couverture a été déposée localement. Nous avons découpé les pièces abîmées, moisé les pannes avec des bastings neufs, remplacé les chevrons affaissés puis appliqué un traitement insecticide avant de reposer les tuiles. L'intervention a duré trois jours.",
      ],
    },
    issues: {
      title: "Les signes d'une charpente fragilisée",
      items: [
        {
          title: "Toiture qui se creuse",
          text: "Un pan qui ondule ou un faîtage qui fléchit trahit souvent un chevron ou une panne affaiblie.",
        },
        {
          title: "Bois noirci ou spongieux",
          text: "Dans les combles, un bois qui s'enfonce sous la pointe d'un tournevis a été longtemps mouillé.",
        },
        {
          title: "Traces d'anciennes fuites",
          text: "Auréoles sèches sur les bois : la fuite a peut-être été réparée, mais la charpente doit être contrôlée.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Oullins",
      intro: "De la charpente à la couverture :",
      items: [
        {
          service: "couverture",
          text: "Dépose locale, remplacement de chevrons, moisage de pannes, repose ou rénovation de la couverture.",
        },
        {
          service: "recherche-de-fuite",
          text: "Recherche et réparation de la fuite à l'origine des dégâts.",
        },
        {
          service: "zinguerie",
          text: "Noues, solins, abergements et gouttières.",
        },
        {
          service: "isolation",
          text: "Remplacement de l'isolant mouillé une fois la toiture saine.",
        },
      ],
    },
    realisations: {
      title: "Notre chantier à Oullins",
      intro:
        "Reprise d'une charpente fragilisée par une ancienne fuite : moisage des pannes, chevrons neufs et traitement insecticide, en trois jours :",
      localSlugs: ["reparation-charpente-lambourde-oullins"],
      nearbyTitle: "Autres chantiers au sud et à l'ouest de Lyon",
      nearbySlugs: [
        "reparation-fuite-cheminee-brignais",
        "renovation-toiture-ardoise-ste-foy",
        "traitement-charpente-bois-saint-priest",
      ],
    },
    processIntro:
      "À Oullins, quand une fuite est signalée, nous inspectons aussi la charpente depuis les combles si l'accès le permet : c'est elle qui détermine l'ampleur des travaux.",
    nearby: {
      title: "Autour d'Oullins",
      intro: "Nous intervenons également dans les communes voisines :",
      cities: [
        { name: "Lyon", slug: "couvreur-lyon" },
        { name: "Saint-Genis-Laval", slug: "couvreur-saint-genis-laval" },
        { name: "Sainte-Foy-lès-Lyon", slug: "couvreur-sainte-foy-les-lyon" },
        { name: "Pierre-Bénite" },
        { name: "Irigny" },
      ],
    },
    faq: [
      {
        question: "Qu'est-ce que le moisage d'une panne ?",
        answer:
          "C'est le renforcement d'une pièce de charpente affaiblie en la prenant en sandwich entre deux pièces de bois neuves, solidement fixées. À Oullins, nous avons moisé des pannes avec des bastings neufs.",
      },
      {
        question: "Faut-il traiter la charpente après une réparation ?",
        answer:
          "C'est conseillé lorsque des bois ont été mouillés longtemps : un traitement insecticide protège les pièces conservées. Nous l'avons appliqué sur le chantier d'Oullins.",
      },
      {
        question: "Intervenez-vous aussi à Pierre-Bénite ?",
        answer:
          "Oui. Oullins et Pierre-Bénite forment désormais une seule commune, Oullins-Pierre-Bénite, et nous intervenons sur l'ensemble de son territoire.",
      },
    ],
    sectionOrder: ["intro", "issues", "context", "realisations", "services", "faq", "process", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // SAINTE-FOY-LÈS-LYON — angle : ardoise, maisons de maître, lucarnes
  // Réalisation réelle : renovation-toiture-ardoise-ste-foy (avril 2026)
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-sainte-foy-les-lyon",
    city: "Sainte-Foy-lès-Lyon",
    postalCode: "69110",
    primaryKeyword: "couvreur Sainte-Foy-lès-Lyon",
    metaTitle: "Couvreur à Sainte-Foy-lès-Lyon – Ardoise & maisons de maître",
    metaDescription:
      "Couvreur à Sainte-Foy-lès-Lyon : couverture en ardoise posée au crochet, réfection de lucarnes, réparation et rénovation de toiture. Chantier réalisé à Sainte-Foy en avril 2026. Devis gratuit.",
    h1: "Couvreur à Sainte-Foy-lès-Lyon : ardoise, lucarnes et rénovation",
    heroBadge: "Coteaux de l'Ouest lyonnais · chantier réalisé en 2026",
    heroLead:
      "Sur une maison de maître, la toiture fait partie du caractère du bâtiment. À Sainte-Foy-lès-Lyon, nous avons remplacé en avril 2026 une couverture en ardoise, posée au crochet inox, et refait les entourages de lucarnes.",
    intro: {
      title: "Sainte-Foy-lès-Lyon, sur les hauteurs de la Saône",
      paragraphs: [
        "Sainte-Foy-lès-Lyon occupe une colline à l'ouest de Lyon, au-dessus de la Saône et du quartier de la Confluence, entre Lyon 5e, La Mulatière, Francheville et Oullins. La commune compte de nombreuses maisons bourgeoises et propriétés anciennes.",
        "Jrenov y a mené en avril 2026 l'un de ses chantiers les plus exigeants, une couverture en ardoise sur une maison de maître, en huit jours. Notre siège est à Décines-Charpieu, de l'autre côté de l'agglomération.",
      ],
    },
    context: {
      title: "L'ardoise posée au crochet : précision et durabilité",
      paragraphs: [
        "Une couverture en ardoise se compose de centaines de pièces fines, alignées au cordeau. La pose au crochet inox fixe chaque ardoise sans la percer, ce qui facilite aussi le remplacement ultérieur d'une pièce cassée.",
        "À Sainte-Foy-lès-Lyon, nous avons déposé les ardoises dégradées, posé un écran de sous-toiture respirant et un litonnage neuf, puis des ardoises d'Espagne de qualité supérieure. Les entourages des lucarnes ont été refaits dans la foulée.",
      ],
    },
    issues: {
      title: "Ce que nous rencontrons sur les toitures fidésiennes",
      items: [
        {
          title: "Ardoises glissées ou cassées",
          text: "Des pièces tombées au pied du mur signalent des crochets corrodés ou des ardoises fendues.",
        },
        {
          title: "Lucarnes qui laissent passer l'eau",
          text: "Joues, frontons et raccords des lucarnes sont des points sensibles sur les toitures anciennes.",
        },
        {
          title: "Liteaux fatigués",
          text: "Sous une couverture ancienne, le support en bois peut être à remplacer en même temps que les ardoises.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Sainte-Foy-lès-Lyon",
      intro: "Pour les toitures en ardoise comme en tuiles :",
      items: [
        {
          service: "couverture",
          text: "Couverture en ardoise posée au crochet, réfection de lucarnes, rénovation de couvertures en tuiles.",
        },
        {
          service: "zinguerie",
          text: "Noues, abergements, chéneaux et gouttières en zinc.",
        },
        {
          service: "recherche-de-fuite",
          text: "Recherche de fuite sur toitures complexes : lucarnes, cheminées, noues.",
        },
        {
          service: "isolation",
          text: "Isolation lors d'une réfection de couverture.",
        },
        {
          service: "fenetres-de-toit",
          text: "Fenêtres de toit adaptées aux couvertures en ardoise.",
        },
      ],
    },
    realisations: {
      title: "Notre chantier à Sainte-Foy-lès-Lyon",
      intro:
        "Remplacement d'une couverture en ardoise sur une maison de maître, avec écran respirant, litonnage neuf et réfection des lucarnes, en huit jours :",
      localSlugs: ["renovation-toiture-ardoise-ste-foy"],
      nearbyTitle: "Couvertures exigeantes dans l'agglomération",
      nearbySlugs: [
        "renovation-toiture-tuiles-plat-champagne-au-mont-d-or",
        "refection-solins-etancheite-lyon-5",
        "reparation-charpente-lambourde-oullins",
      ],
    },
    processIntro:
      "Pour une toiture en ardoise à Sainte-Foy-lès-Lyon, la visite permet d'évaluer la part d'ardoises à remplacer et l'état du support, deux éléments qui décident entre réparation et réfection.",
    nearby: {
      title: "Autour de Sainte-Foy-lès-Lyon",
      intro: "Nous intervenons aussi dans les communes voisines :",
      cities: [
        { name: "Lyon", slug: "couvreur-lyon" },
        { name: "Francheville", slug: "couvreur-francheville" },
        { name: "Oullins", slug: "couvreur-oullins" },
        { name: "La Mulatière" },
        { name: "Tassin-la-Demi-Lune", slug: "couvreur-tassin-la-demi-lune" },
      ],
    },
    faq: [
      {
        question: "Pourquoi poser l'ardoise au crochet plutôt qu'au clou ?",
        answer:
          "Le crochet maintient l'ardoise sans la percer et permet de remplacer une pièce cassée sans déposer les voisines. À Sainte-Foy-lès-Lyon, nous avons utilisé des crochets inox.",
      },
      {
        question: "Peut-on remplacer seulement quelques ardoises ?",
        answer:
          "Oui, si le support et la majorité des ardoises sont sains. Quand les pièces dégradées se multiplient et que les liteaux sont fatigués, une réfection complète devient plus raisonnable.",
      },
      {
        question: "Combien de temps dure la réfection d'une toiture en ardoise ?",
        answer:
          "Sur la maison de maître de Sainte-Foy-lès-Lyon, le chantier a duré huit jours, réfection des lucarnes comprise. Tout dépend de la surface et de la complexité de la toiture.",
      },
    ],
    sectionOrder: ["intro", "context", "realisations", "issues", "services", "faq", "process", "nearby"],
  },


  // ──────────────────────────────────────────────────────────────
  // VAULX-EN-VELIN — angle : commune limitrophe du siège, fuites et réparations rapides
  // Aucune réalisation publiée à Vaulx-en-Velin : chantiers voisins uniquement
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-vaulx-en-velin",
    city: "Vaulx-en-Velin",
    postalCode: "69120",
    primaryKeyword: "couvreur Vaulx-en-Velin",
    metaTitle: "Couvreur à Vaulx-en-Velin, voisin de Décines – Urgence 7j/7",
    metaDescription:
      "Couvreur voisin de Vaulx-en-Velin : recherche de fuite, réparation de tuiles, gouttières et rénovation de toiture, 7j/7. Diagnostic et devis gratuits par Jrenov, basé à Décines-Charpieu.",
    h1: "Couvreur à Vaulx-en-Velin : fuites, réparations et rénovation",
    heroBadge: "Vaulx-en-Velin (69120) · commune voisine de notre siège",
    heroLead:
      "Notre siège de Décines-Charpieu touche Vaulx-en-Velin : pour une fuite, une tuile déplacée ou une couverture à refaire, votre couvreur est juste à côté.",
    intro: {
      title: "Un couvreur de la commune d'à côté",
      paragraphs: [
        "Vaulx-en-Velin et Décines-Charpieu sont des communes limitrophes. Pour Jrenov, intervenir à Vaulx-en-Velin, c'est rester dans notre secteur le plus proche : la visite de diagnostic s'organise vite et une urgence peut être prise en charge le jour même selon les disponibilités.",
        "Du Village aux quartiers pavillonnaires de Vaulx Sud, en passant par le Carré de Soie, nous intervenons sur des maisons individuelles, des maisons de ville et de petits immeubles, pour des particuliers comme pour des copropriétés.",
      ],
    },
    context: {
      title: "Des toitures très différentes d'un quartier à l'autre",
      paragraphs: [
        "Vaulx-en-Velin réunit un bourg ancien, de grands ensembles, des lotissements et des constructions récentes. Les maisons sont le plus souvent couvertes de tuiles mécaniques ou romanes, tandis que les immeubles ont fréquemment des toits-terrasses dont l'étanchéité relève d'une autre approche.",
        "Dans tous les cas, une fuite se cherche d'abord aux points de jonction : pied de cheminée, rive, fenêtre de toit, noue ou relevé d'étanchéité. Une tache au plafond apparaît rarement à l'aplomb de l'entrée d'eau, d'où l'intérêt d'un diagnostic avant de chiffrer une réparation.",
      ],
    },
    issues: {
      title: "Les demandes que nous traitons à Vaulx-en-Velin",
      items: [
        {
          title: "Fuite après un orage",
          text: "Tuiles déplacées, solin fendu ou gouttière qui déborde : nous mettons d'abord hors d'eau, puis nous réparons durablement.",
        },
        {
          title: "Tuiles cassées ou poreuses",
          text: "Un remplacement ciblé suffit souvent quand le reste de la couverture est sain. Le diagnostic le confirme avant tout devis.",
        },
        {
          title: "Couverture en fin de vie",
          text: "Quand les réparations se multiplient, une réfection avec écran de sous-toiture devient plus économique sur la durée.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Vaulx-en-Velin",
      intro: "Depuis Décines-Charpieu, toutes nos prestations sont disponibles à Vaulx-en-Velin :",
      items: [
        {
          service: "recherche-de-fuite",
          text: "Recherche de l'entrée d'eau, bâchage provisoire si nécessaire, puis réparation de la zone en cause.",
        },
        {
          service: "couverture",
          text: "Remplacement de tuiles, reprise de faîtage, rénovation partielle ou complète de la couverture.",
        },
        {
          service: "zinguerie",
          text: "Gouttières, descentes, solins et abergements de cheminée en zinc ou en aluminium.",
        },
        {
          service: "isolation",
          text: "Isolation des combles perdus ou aménagés, à étudier avec la couverture si une réfection est prévue.",
        },
        {
          service: "fenetres-de-toit",
          text: "Pose et remplacement de fenêtres de toit, avec reprise de l'étanchéité autour de l'ouverture.",
        },
      ],
    },
    realisations: {
      title: "Nos chantiers autour de Vaulx-en-Velin",
      intro:
        "Nous n'avons pas encore publié de chantier situé à Vaulx-en-Velin. Voici des interventions réalisées dans les communes qui l'entourent :",
      localSlugs: [],
      nearbyTitle: "À Décines-Charpieu, Villeurbanne, Bron et Meyzieu",
      nearbySlugs: [
        "remplacement-velux-ancien-decines",
        "renovation-couverture-tuiles-villeurbanne",
        "nettoyage-toiture-fenetre-de-toit-bron",
        "habillage-bandeaux-rive-alu-meyzieu",
      ],
    },
    processIntro:
      "À Vaulx-en-Velin, la visite de diagnostic se cale rapidement puisque nous sommes basés dans la commune voisine. Pour une fuite active, appelez directement : nous vous dirons si une mise hors d'eau s'impose avant la réparation.",
    nearby: {
      title: "Autour de Vaulx-en-Velin",
      intro: "Nous intervenons aussi dans les communes voisines :",
      cities: [
        { name: "Décines-Charpieu", slug: "couvreur-decines-charpieu" },
        { name: "Villeurbanne", slug: "couvreur-villeurbanne" },
        { name: "Bron", slug: "couvreur-bron" },
        { name: "Rillieux-la-Pape", slug: "couvreur-rillieux-la-pape" },
        { name: "Meyzieu", slug: "couvreur-meyzieu" },
      ],
    },
    faq: [
      {
        question: "Intervenez-vous en urgence à Vaulx-en-Velin ?",
        answer:
          `Oui. Vaulx-en-Velin est voisine de notre siège de Décines-Charpieu et nous prenons les urgences 7j/7. Pour une fuite active, appelez le ${BUSINESS.phoneDisplay} : nous organisons une mise hors d'eau avant la réparation.`,
      },
      {
        question: "Faut-il refaire tout le toit pour une seule fuite ?",
        answer:
          "Rarement. Une fuite vient le plus souvent d'un point précis (tuile, solin, noue, raccord de fenêtre de toit). Nous réparons ce point, et nous ne proposons une réfection que si l'ensemble de la couverture est usé.",
      },
      {
        question: "Travaillez-vous pour les copropriétés de Vaulx-en-Velin ?",
        answer:
          "Oui, pour des réparations de couverture et de zinguerie sur de petits immeubles. Le devis est établi après une visite organisée avec le syndic ou le conseil syndical.",
      },
    ],
    sectionOrder: ["intro", "issues", "services", "context", "realisations", "faq", "process", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // PUSIGNAN — angle : entretien de couverture et bas de toit, village de l'Est lyonnais
  // Aucune réalisation publiée à Pusignan : chantiers voisins (Jonage, Meyzieu, Genas)
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-pusignan",
    city: "Pusignan",
    postalCode: "69330",
    primaryKeyword: "couvreur Pusignan",
    metaTitle: "Couvreur à Pusignan – Démoussage, gouttières, rénovation",
    metaDescription:
      "Couvreur à Pusignan : démoussage et hydrofuge, gouttières et rives en aluminium, réparation et rénovation de toiture. Chantiers réalisés à Jonage, Meyzieu et Genas. Devis gratuit.",
    h1: "Couvreur à Pusignan : entretien, zinguerie et rénovation de toiture",
    heroBadge: "Pusignan (69330) · Est lyonnais",
    heroLead:
      "Toiture noircie par les mousses, gouttières qui débordent, bandeaux à protéger : à Pusignan, nous entretenons et rénovons les toitures des maisons du village et des lotissements.",
    intro: {
      title: "Pusignan, à deux pas de Jonage et Meyzieu",
      paragraphs: [
        "Pusignan se trouve à l'est de Meyzieu et au sud de Jonage, aux portes de la plaine de l'Est lyonnais. La commune partage le code postal 69330 avec ces deux voisines, où Jrenov a déjà réalisé plusieurs chantiers.",
        "Depuis notre siège de Décines-Charpieu, la route est courte : nous intervenons à Pusignan pour l'entretien courant d'une toiture comme pour sa rénovation complète.",
      ],
    },
    context: {
      title: "Entretenir une toiture avant qu'elle ne fuie",
      paragraphs: [
        "Les maisons de Pusignan sont majoritairement couvertes de tuiles, souvent romanes ou mécaniques. Avec le temps, les mousses et lichens retiennent l'humidité et accélèrent le vieillissement des tuiles. Un nettoyage suivi d'un traitement, comme celui que nous avons réalisé à Jonage, prolonge la durée de vie de la couverture.",
        "Les bas de toit méritent la même attention : des bandeaux en bois exposés aux intempéries se dégradent, et une gouttière mal réglée renvoie l'eau contre la façade. Un habillage en aluminium et une évacuation des eaux pluviales bien dimensionnée règlent ces deux problèmes en une seule intervention.",
      ],
    },
    issues: {
      title: "Ce que l'on nous demande à Pusignan",
      items: [
        {
          title: "Toiture verdie par les mousses",
          text: "Nettoyage à basse pression adapté au matériau, puis traitement anti-mousse et, si utile, hydrofuge.",
        },
        {
          title: "Bandeaux et sous-faces abîmés",
          text: "Bois qui s'écaille ou pourrit en bas de toit : un habillage aluminium le protège sans entretien.",
        },
        {
          title: "Gouttières qui débordent",
          text: "Pente mal réglée, crochets tordus ou descente bouchée : nous réparons ou remplaçons la gouttière.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Pusignan",
      intro: "Pour l'entretien comme pour les travaux plus lourds :",
      items: [
        {
          service: "demoussage",
          text: "Nettoyage de couverture, traitement anti-mousse et hydrofuge coloré selon l'état des tuiles.",
        },
        {
          service: "zinguerie",
          text: "Gouttières aluminium sur mesure, descentes, habillage des rives, bandeaux et sous-faces.",
        },
        {
          service: "couverture",
          text: "Réparation de tuiles, reprise de faîtage, rénovation partielle ou complète de la toiture.",
        },
        {
          service: "isolation",
          text: "Isolation des combles perdus par soufflage ou isolation sous rampants.",
        },
        {
          service: "recherche-de-fuite",
          text: "Recherche et réparation d'infiltration, avec mise hors d'eau en urgence si nécessaire.",
        },
      ],
    },
    realisations: {
      title: "Nos chantiers près de Pusignan",
      intro:
        "Aucun chantier à Pusignan n'est encore publié sur notre site. Ces réalisations, dans les communes voisines, montrent le type d'entretien que nous proposons :",
      localSlugs: [],
      nearbyTitle: "À Jonage, Meyzieu et Genas",
      nearbySlugs: [
        "demoussage-hydrofuge-tuiles-jonage",
        "habillage-bandeaux-rive-alu-meyzieu",
        "demoussage-toiture-ecologique-genas",
      ],
    },
    processIntro:
      "À Pusignan, la visite permet de vérifier l'état des tuiles avant tout démoussage : une tuile fendue se remplace, elle ne se traite pas. Le devis distingue clairement l'entretien des éventuelles réparations.",
    nearby: {
      title: "Communes voisines de Pusignan",
      intro: "Nous intervenons également autour de Pusignan :",
      cities: [
        { name: "Jonage", slug: "couvreur-jonage" },
        { name: "Meyzieu", slug: "couvreur-meyzieu" },
        { name: "Genas", slug: "couvreur-genas" },
        { name: "Saint-Bonnet-de-Mure", slug: "couvreur-saint-bonnet-de-mure" },
        { name: "Colombier-Saugnieu" },
      ],
    },
    faq: [
      {
        question: "Tous les combien faut-il démousser une toiture ?",
        answer:
          "Il n'y a pas de fréquence fixe : cela dépend de l'exposition, des arbres proches et du matériau. Un contrôle tous les quelques années permet d'intervenir avant que les mousses n'abîment les tuiles.",
      },
      {
        question: "L'hydrofuge est-il obligatoire après un démoussage ?",
        answer:
          "Non. Il est utile sur des tuiles saines mais devenues poreuses. Sur une couverture fissurée ou en fin de vie, il ne remplace pas une réparation ni une réfection.",
      },
      {
        question: "Pusignan est-elle dans votre zone d'intervention ?",
        answer:
          `Oui, Pusignan fait partie de notre secteur proche, à l'est de Meyzieu et au sud de Jonage. Pour un devis gratuit, appelez le ${BUSINESS.phoneDisplay} ou décrivez votre projet en ligne.`,
      },
    ],
    sectionOrder: ["intro", "context", "issues", "realisations", "services", "process", "faq", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // SAINT-BONNET-DE-MURE — angle : pavillons et isolation, Est lyonnais hors Métropole
  // Aucune réalisation publiée à Saint-Bonnet-de-Mure : chantiers voisins uniquement
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-saint-bonnet-de-mure",
    city: "Saint-Bonnet-de-Mure",
    postalCode: "69720",
    primaryKeyword: "couvreur Saint-Bonnet-de-Mure",
    metaTitle: "Couvreur à Saint-Bonnet-de-Mure – Toiture et isolation",
    metaDescription:
      "Couvreur à Saint-Bonnet-de-Mure : réparation et rénovation de toiture, isolation des combles, zinguerie et démoussage. Artisan de l'Est lyonnais, devis gratuit et sans engagement.",
    h1: "Couvreur à Saint-Bonnet-de-Mure : toiture, isolation et entretien",
    heroBadge: "Saint-Bonnet-de-Mure (69720) · Est lyonnais",
    heroLead:
      "Rénover la couverture d'un pavillon, isoler ses combles ou réparer une fuite : à Saint-Bonnet-de-Mure, nous intervenons depuis Décines-Charpieu, en passant par Genas.",
    intro: {
      title: "Saint-Bonnet-de-Mure, dans l'Est lyonnais",
      paragraphs: [
        "Saint-Bonnet-de-Mure est située à l'est de Genas et de Saint-Priest, le long de l'ancienne route nationale 6. Hors de la Métropole, la commune fait partie de la communauté de communes de l'Est lyonnais, avec sa voisine Saint-Laurent-de-Mure.",
        "Jrenov intervient régulièrement dans ce secteur : nos chantiers de Genas, Chassieu et Saint-Priest sont sur la route depuis notre siège de Décines-Charpieu.",
      ],
    },
    context: {
      title: "Des pavillons à rénover et à mieux isoler",
      paragraphs: [
        "Une grande partie des maisons de Saint-Bonnet-de-Mure sont des pavillons construits par vagues successives de lotissements. Les plus anciens arrivent à l'âge où la couverture demande une rénovation et où l'isolation d'origine ne correspond plus aux attentes de confort.",
        "C'est le bon moment pour réfléchir aux deux à la fois. Isoler les combles perdus par soufflage, comme nous l'avons fait à Chassieu, est un chantier rapide ; quand la couverture doit être refaite, l'isolation peut être étudiée en même temps pour traiter correctement la ventilation et l'étanchéité.",
      ],
    },
    issues: {
      title: "Les problèmes de toiture que nous rencontrons",
      items: [
        {
          title: "Combles mal isolés",
          text: "Isolant tassé ou trop mince : la maison chauffe l'été et perd sa chaleur l'hiver. Une isolation par soufflage se réalise en une journée.",
        },
        {
          title: "Faîtage et rives fatigués",
          text: "Mortier fissuré au faîtage ou tuiles de rive descellées : ces points sont les premiers à céder au vent.",
        },
        {
          title: "Couverture vieillissante",
          text: "Tuiles poreuses et mousses installées : selon leur état, un entretien ou une rénovation est à prévoir.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Saint-Bonnet-de-Mure",
      intro: "Pour les maisons de Saint-Bonnet-de-Mure, nous proposons :",
      items: [
        {
          service: "isolation",
          text: "Isolation des combles perdus par soufflage, isolation des rampants ou par l'extérieur lors d'une réfection.",
        },
        {
          service: "couverture",
          text: "Rénovation de couverture en tuiles, reprise de faîtage et de rives, remplacement de tuiles cassées.",
        },
        {
          service: "demoussage",
          text: "Nettoyage et traitement des tuiles pour prolonger la vie de la couverture.",
        },
        {
          service: "zinguerie",
          text: "Gouttières, descentes et habillage des bas de toit en aluminium.",
        },
        {
          service: "fenetres-de-toit",
          text: "Création ou remplacement de fenêtres de toit pour aménager les combles.",
        },
      ],
    },
    realisations: {
      title: "Nos chantiers dans l'Est lyonnais",
      intro:
        "Nous n'avons pas encore publié de chantier à Saint-Bonnet-de-Mure. Voici des interventions réalisées dans les communes voisines :",
      localSlugs: [],
      nearbyTitle: "À Chassieu, Genas et Saint-Priest",
      nearbySlugs: [
        "isolation-combles-perdus-laine-roche-chassieu",
        "demoussage-toiture-ecologique-genas",
        "traitement-charpente-bois-saint-priest",
      ],
    },
    processIntro:
      "À Saint-Bonnet-de-Mure, la visite porte sur la couverture et, si vous le souhaitez, sur les combles : vous recevez un devis qui distingue clairement la toiture et l'isolation.",
    nearby: {
      title: "Autour de Saint-Bonnet-de-Mure",
      intro: "Nous intervenons aussi dans les communes proches :",
      cities: [
        { name: "Saint-Laurent-de-Mure", slug: "couvreur-saint-laurent-de-mure" },
        { name: "Genas", slug: "couvreur-genas" },
        { name: "Saint-Priest", slug: "couvreur-saint-priest" },
        { name: "Pusignan", slug: "couvreur-pusignan" },
        { name: "Chassieu", slug: "couvreur-chassieu" },
      ],
    },
    faq: [
      {
        question: "Faut-il refaire la toiture avant d'isoler les combles ?",
        answer:
          "Pas forcément. Si la couverture est étanche, les combles perdus peuvent être isolés tout de suite. En revanche, une fuite doit être réparée avant : un isolant mouillé perd son efficacité.",
      },
      {
        question: "Combien de temps dure une isolation de combles perdus ?",
        answer:
          "Sur une maison individuelle, l'isolation par soufflage se fait en général dans la journée. À Chassieu, notre dernier chantier de ce type a duré une journée.",
      },
      {
        question: "Vous déplacez-vous à Saint-Bonnet-de-Mure pour un devis ?",
        answer:
          `Oui, la visite et le devis sont gratuits. Saint-Bonnet-de-Mure est dans notre secteur de l'Est lyonnais. Appelez le ${BUSINESS.phoneDisplay} ou faites votre demande en ligne.`,
      },
    ],
    sectionOrder: ["intro", "context", "services", "issues", "realisations", "process", "faq", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // SAINT-LAURENT-DE-MURE — angle : maisons anciennes en pisé, débords de toit, dépendances
  // Aucune réalisation publiée à Saint-Laurent-de-Mure : chantiers voisins uniquement
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-saint-laurent-de-mure",
    city: "Saint-Laurent-de-Mure",
    postalCode: "69720",
    primaryKeyword: "couvreur Saint-Laurent-de-Mure",
    metaTitle: "Couvreur à Saint-Laurent-de-Mure – Maisons et dépendances",
    metaDescription:
      "Couvreur à Saint-Laurent-de-Mure : toitures de maisons anciennes et de pavillons, débords de toit, gouttières, dépendances en bac acier et traitement des tuiles. Devis gratuit.",
    h1: "Couvreur à Saint-Laurent-de-Mure : maisons anciennes, pavillons et dépendances",
    heroBadge: "Saint-Laurent-de-Mure (69720) · Est lyonnais",
    heroLead:
      "Corps de ferme, maison en pisé, pavillon récent ou hangar : à Saint-Laurent-de-Mure, chaque toiture a ses contraintes. Nous intervenons sur l'ensemble de la propriété.",
    intro: {
      title: "Saint-Laurent-de-Mure, entre plaine agricole et lotissements",
      paragraphs: [
        "Saint-Laurent-de-Mure se trouve à l'est de Saint-Bonnet-de-Mure, en direction de l'aéroport Lyon-Saint-Exupéry et du Nord-Isère. La commune mêle un centre ancien, d'anciennes fermes et des quartiers pavillonnaires plus récents.",
        "Jrenov intervient depuis Décines-Charpieu dans tout ce secteur, de Genas jusqu'à Saint-Quentin-Fallavier, où nous avons récemment traité une couverture en tuiles.",
      ],
    },
    context: {
      title: "Les maisons anciennes de l'Est lyonnais et leur toiture",
      paragraphs: [
        "Dans l'Est lyonnais, beaucoup de maisons anciennes et de corps de ferme sont bâtis en pisé, une construction en terre crue. Le pisé supporte mal l'eau : sa protection dépend directement de la toiture, de larges débords et de gouttières en bon état. Une gouttière percée ou une rive abîmée peut, avec le temps, fragiliser un mur.",
        "Sur ces propriétés, les dépendances (granges, hangars, garages) ont souvent une couverture à part. Quand elle est à refaire, le bac acier avec feutre anti-condensation est une solution durable, comme sur le garage que nous avons rénové à Corbas.",
      ],
    },
    issues: {
      title: "Ce que nous traitons à Saint-Laurent-de-Mure",
      items: [
        {
          title: "Eau qui ruisselle sur les murs",
          text: "Gouttière percée, descente déboîtée ou débord trop court : sur un mur en pisé, l'évacuation des eaux pluviales est prioritaire.",
        },
        {
          title: "Toiture de grange ou de hangar",
          text: "Tôles rouillées ou anciennes plaques : la couverture d'une dépendance se refait en bac acier.",
        },
        {
          title: "Tuiles couvertes de lichens",
          text: "Un nettoyage suivi d'un traitement limite le retour des mousses et protège les tuiles.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Saint-Laurent-de-Mure",
      intro: "Pour la maison et l'ensemble de ses bâtiments :",
      items: [
        {
          service: "zinguerie",
          text: "Gouttières, descentes, rives et habillage des débords de toit, en zinc ou en aluminium.",
        },
        {
          service: "couverture",
          text: "Réparation et rénovation de couvertures en tuiles, couverture de dépendances en bac acier.",
        },
        {
          service: "demoussage",
          text: "Nettoyage des tuiles et traitement par pulvérisation contre les mousses et lichens.",
        },
        {
          service: "isolation",
          text: "Isolation des combles et isolation de la couverture lors d'une réfection.",
        },
        {
          service: "recherche-de-fuite",
          text: "Diagnostic d'infiltration et réparation ciblée, mise hors d'eau en urgence.",
        },
      ],
    },
    realisations: {
      title: "Nos chantiers entre Est lyonnais et Nord-Isère",
      intro:
        "Aucun chantier à Saint-Laurent-de-Mure n'est encore publié. Voici des interventions comparables réalisées dans le secteur :",
      localSlugs: [],
      nearbyTitle: "À Saint-Quentin-Fallavier, Corbas et Bourgoin-Jallieu",
      nearbySlugs: [
        "traitement-toiture-saint-quentin-fallavier",
        "renovation-toiture-garages-corbas",
        "ecran-isolant-sous-toiture-bourgoin-jallieu",
      ],
    },
    processIntro:
      "À Saint-Laurent-de-Mure, la visite peut porter sur la maison et ses dépendances en une seule fois. Vous recevez un devis détaillé bâtiment par bâtiment pour décider de l'ordre des travaux.",
    nearby: {
      title: "Communes voisines de Saint-Laurent-de-Mure",
      intro: "Nous intervenons aussi autour de Saint-Laurent-de-Mure :",
      cities: [
        { name: "Saint-Bonnet-de-Mure", slug: "couvreur-saint-bonnet-de-mure" },
        { name: "Genas", slug: "couvreur-genas" },
        { name: "Saint-Quentin-Fallavier", slug: "couvreur-saint-quentin-fallavier" },
        { name: "Colombier-Saugnieu" },
        { name: "Grenay" },
      ],
    },
    faq: [
      {
        question: "Comment protéger un mur en pisé grâce à la toiture ?",
        answer:
          "En gardant les eaux de pluie loin du mur : débords de toit suffisants, gouttières étanches et descentes qui évacuent loin du pied de façade. Nous vérifions ces trois points lors de la visite.",
      },
      {
        question: "Refaites-vous la toiture d'une grange ou d'un hangar ?",
        answer:
          "Oui. Pour une dépendance, nous proposons le plus souvent du bac acier avec feutre anti-condensation. Si l'ancienne couverture peut contenir de l'amiante, son retrait doit être confié à une entreprise agréée avant notre intervention.",
      },
      {
        question: "Saint-Laurent-de-Mure est-elle dans votre secteur ?",
        answer:
          `Oui. Nous intervenons dans tout l'Est lyonnais depuis Décines-Charpieu, jusqu'au Nord-Isère. Pour une visite gratuite, appelez le ${BUSINESS.phoneDisplay}.`,
      },
    ],
    sectionOrder: ["intro", "context", "issues", "services", "realisations", "faq", "process", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // MIRIBEL (01) — angle : bourg ancien de la Côtière, cheminées, faîtages, pentes
  // Aucune réalisation publiée à Miribel : chantiers voisins uniquement
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-miribel",
    city: "Miribel",
    postalCode: "01700",
    primaryKeyword: "couvreur Miribel",
    metaTitle: "Couvreur à Miribel (01) – Faîtage, cheminée, Côtière",
    metaDescription:
      "Couvreur à Miribel (Ain) : réparation de toiture, faîtage, cheminée et zinguerie, rénovation et isolation. Jrenov intervient sur la Côtière depuis l'Est lyonnais. Devis gratuit.",
    h1: "Couvreur à Miribel : réparation et rénovation de toiture",
    heroBadge: "Miribel (01700) · Côtière de l'Ain",
    heroLead:
      "Maison ancienne du centre-bourg, villa sur les pentes de la Côtière ou pavillon des Échets : à Miribel, nous réparons et rénovons toutes les toitures.",
    intro: {
      title: "Miribel, de l'autre côté du Rhône",
      paragraphs: [
        "Miribel est une commune de la Côtière de l'Ain, au nord-est de Lyon. Son centre ancien s'accroche à la pente qui domine la plaine du Rhône et le Grand Parc Miribel-Jonage, tandis que le hameau des Échets s'étend sur le plateau.",
        "Jrenov est basé à Décines-Charpieu, de l'autre côté du parc. Nous intervenons à Miribel comme dans les communes voisines de la Côtière, Beynost, Montluel ou Dagneux, où nous avons déjà réalisé un chantier.",
      ],
    },
    context: {
      title: "Toitures en pente et maisons anciennes",
      paragraphs: [
        "Le bâti ancien de Miribel compte de nombreuses maisons de bourg aux toitures en tuiles, avec cheminées et murs mitoyens. Les raccords y sont les points faibles : solins contre les murs voisins, abergements de cheminée et faîtages scellés au mortier qui se fissure avec les années.",
        "Une reprise de faîtage à sec, avec closoir ventilé, évite de refaire le scellement tous les quelques ans et améliore la ventilation de la couverture. C'est l'intervention que nous avons réalisée à Rillieux-la-Pape, à quelques kilomètres de Miribel.",
      ],
    },
    issues: {
      title: "Les problèmes de toiture fréquents à Miribel",
      items: [
        {
          title: "Faîtage qui se dégrade",
          text: "Mortier fissuré, faîtières qui bougent : l'eau s'infiltre au sommet du toit. Une reprise à sec règle le problème durablement.",
        },
        {
          title: "Infiltration autour de la cheminée",
          text: "Un abergement ancien ou un solin fendu laisse passer l'eau. Nous le refaisons en zinc façonné.",
        },
        {
          title: "Tuiles glissées sur un pan pentu",
          text: "Sur les toits en pente, une tuile mal accrochée finit par glisser. Un remplacement rapide évite une fuite.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Miribel",
      intro: "À Miribel, nous intervenons pour :",
      items: [
        {
          service: "couverture",
          text: "Réparation de tuiles, reprise de faîtage, rénovation partielle ou complète de la couverture.",
        },
        {
          service: "zinguerie",
          text: "Abergements de cheminée, solins, noues, gouttières et descentes.",
        },
        {
          service: "recherche-de-fuite",
          text: "Recherche de l'origine d'une infiltration et réparation, mise hors d'eau si nécessaire.",
        },
        {
          service: "isolation",
          text: "Isolation des combles et, lors d'une réfection, isolation de la toiture.",
        },
        {
          service: "demoussage",
          text: "Nettoyage et traitement des tuiles, en particulier sur les pans exposés au nord.",
        },
      ],
    },
    realisations: {
      title: "Nos chantiers près de Miribel",
      intro:
        "Nous n'avons pas encore publié de chantier à Miribel. Ces réalisations, de part et d'autre du Rhône, montrent les interventions que nous y proposons :",
      localSlugs: [],
      nearbyTitle: "À Rillieux-la-Pape, Dagneux et Brignais",
      nearbySlugs: [
        "faitage-closoir-ventile-rillieux-la-pape",
        "pose-gouttieres-alu-sur-mesure-dagneux",
        "reparation-fuite-cheminee-brignais",
      ],
    },
    processIntro:
      "À Miribel, la visite commence par les raccords (faîtage, cheminée, solins), là où naissent la plupart des fuites sur le bâti ancien. Le devis précise ce qui relève de la réparation et ce qui justifierait une rénovation.",
    nearby: {
      title: "Autour de Miribel",
      intro: "Sur la Côtière et de l'autre côté du Rhône, nous intervenons aussi à :",
      cities: [
        { name: "Beynost", slug: "couvreur-beynost" },
        { name: "Montluel", slug: "couvreur-montluel" },
        { name: "Rillieux-la-Pape", slug: "couvreur-rillieux-la-pape" },
        { name: "Neyron" },
        { name: "Saint-Maurice-de-Beynost" },
      ],
    },
    faq: [
      {
        question: "Intervenez-vous dans l'Ain, à Miribel ?",
        answer:
          `Oui. Miribel est sur la Côtière, juste de l'autre côté du Grand Parc Miribel-Jonage par rapport à notre siège de Décines-Charpieu. Pour un devis gratuit, appelez le ${BUSINESS.phoneDisplay}.`,
      },
      {
        question: "Pourquoi remplacer le mortier du faîtage par un closoir ?",
        answer:
          "C'est une pose des tuiles faîtières sans mortier, sur un closoir ventilé fixé à une lisse. Il ne se fissure pas comme un scellement et laisse respirer la toiture.",
      },
      {
        question: "Ma cheminée fuit : faut-il la démolir ?",
        answer:
          "Non, dans la plupart des cas. La fuite vient souvent de l'abergement, c'est-à-dire du raccord entre la cheminée et la couverture. Le refaire en zinc suffit généralement à retrouver l'étanchéité.",
      },
    ],
    sectionOrder: ["intro", "issues", "context", "services", "realisations", "faq", "process", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // BEYNOST (01) — angle : villas de la Côtière, gouttières et eaux pluviales, bas de toit
  // Aucune réalisation publiée à Beynost : chantiers voisins (Dagneux, Dardilly)
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-beynost",
    city: "Beynost",
    postalCode: "01700",
    primaryKeyword: "couvreur Beynost",
    metaTitle: "Couvreur à Beynost – Gouttières alu sur mesure (01)",
    metaDescription:
      "Couvreur à Beynost (Ain) : gouttières aluminium sur mesure, habillage des rives et sous-faces, réparation et rénovation de toiture. Chantier réalisé à Dagneux. Devis gratuit.",
    h1: "Couvreur à Beynost : gouttières, bas de toit et couverture",
    heroBadge: "Beynost (01700) · Côtière de l'Ain",
    heroLead:
      "Sur les pentes de la Côtière, l'eau de pluie doit être bien canalisée. À Beynost, nous posons des gouttières sur mesure et entretenons les toitures des villas et maisons de village.",
    intro: {
      title: "Beynost, entre Miribel et Montluel",
      paragraphs: [
        "Beynost s'étend sur la Côtière de l'Ain, entre Miribel et Montluel, du vieux village sur les pentes jusqu'aux quartiers résidentiels de la plaine. On y trouve beaucoup de maisons individuelles et de villas avec jardin.",
        "Jrenov intervient sur la Côtière depuis Décines-Charpieu. À Dagneux, à quelques kilomètres de Beynost, nous avons équipé une villa d'un réseau complet de gouttières aluminium profilées sur place.",
      ],
    },
    context: {
      title: "Des maisons sur la pente : l'eau d'abord",
      paragraphs: [
        "Sur un terrain en pente, une gouttière qui déborde ou une descente mal raccordée envoie l'eau contre la façade, sur la terrasse ou vers le voisin en contrebas. Une évacuation des eaux pluviales bien dimensionnée fait partie intégrante de la toiture.",
        "La gouttière aluminium en continu est profilée sur le chantier, à la longueur exacte de la façade : sans soudure ni raccord intermédiaire, elle limite les risques de fuite. Associée à un habillage aluminium des rives et sous-faces, elle supprime aussi la peinture régulière des bois de bas de toit.",
      ],
    },
    issues: {
      title: "Ce que nous traitons à Beynost",
      items: [
        {
          title: "Gouttières qui fuient aux raccords",
          text: "Les anciens éléments emboîtés se disjoignent. Une gouttière en continu supprime ces raccords.",
        },
        {
          title: "Bois de bas de toit à repeindre",
          text: "Bandeaux et sous-faces qui s'écaillent : un habillage aluminium les protège sans entretien.",
        },
        {
          title: "Tuiles déplacées ou cassées",
          text: "Après un coup de vent, nous remplaçons les tuiles abîmées et vérifions faîtage et rives.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Beynost",
      intro: "Pour les maisons de Beynost, nous proposons :",
      items: [
        {
          service: "zinguerie",
          text: "Gouttières aluminium profilées sur place, descentes, habillage des rives, bandeaux et sous-faces.",
        },
        {
          service: "couverture",
          text: "Réparation et rénovation de couverture en tuiles, reprise de faîtage.",
        },
        {
          service: "demoussage",
          text: "Nettoyage de toiture, traitement anti-mousse et hydrofuge.",
        },
        {
          service: "isolation",
          text: "Isolation des combles perdus ou aménagés.",
        },
        {
          service: "fenetres-de-toit",
          text: "Pose ou remplacement de fenêtres de toit.",
        },
      ],
    },
    realisations: {
      title: "Nos chantiers comparables",
      intro:
        "Aucun chantier à Beynost n'est encore publié. Voici des interventions de zinguerie et de couverture réalisées dans des maisons comparables :",
      localSlugs: [],
      nearbyTitle: "À Dagneux, Dardilly et Rillieux-la-Pape",
      nearbySlugs: [
        "pose-gouttieres-alu-sur-mesure-dagneux",
        "habillage-alu-rives-gouttieres-dardilly",
        "faitage-closoir-ventile-rillieux-la-pape",
      ],
    },
    processIntro:
      "À Beynost, la visite comprend un relevé des longueurs de façade et des points de descente, pour un devis de gouttières précis. Les éventuelles réparations de couverture sont chiffrées à part.",
    nearby: {
      title: "Communes voisines de Beynost",
      intro: "Nous intervenons également sur le reste de la Côtière :",
      cities: [
        { name: "Miribel", slug: "couvreur-miribel" },
        { name: "Montluel", slug: "couvreur-montluel" },
        { name: "Saint-Maurice-de-Beynost" },
        { name: "Thil" },
        { name: "Dagneux" },
      ],
    },
    faq: [
      {
        question: "Quel est l'avantage d'une gouttière aluminium en continu ?",
        answer:
          "Elle est profilée sur place à la longueur exacte de la façade, sans raccord intermédiaire. Moins de jonctions, c'est moins de risques de fuite, et l'aluminium ne rouille pas.",
      },
      {
        question: "Combien de temps pour changer les gouttières d'une maison ?",
        answer:
          "Pour une villa, comptez en général une journée. À Dagneux, le réseau complet d'évacuation a été posé en une journée.",
      },
      {
        question: "Vous déplacez-vous à Beynost pour un devis ?",
        answer:
          `Oui, Beynost fait partie de notre zone sur la Côtière de l'Ain. La visite et le devis sont gratuits : appelez le ${BUSINESS.phoneDisplay} ou faites votre demande en ligne.`,
      },
    ],
    sectionOrder: ["intro", "context", "services", "realisations", "issues", "faq", "process", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // MONTLUEL (01) — angle : ville ancienne, rénovation complète et noues
  // Aucune réalisation publiée à Montluel : chantier voisin à Dagneux
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-montluel",
    city: "Montluel",
    postalCode: "01120",
    primaryKeyword: "couvreur Montluel",
    metaTitle: "Couvreur à Montluel – Noues, zinguerie, toits anciens",
    metaDescription:
      "Couvreur à Montluel (Ain) : rénovation de toitures anciennes, faîtage, noues et zinguerie, réparation de fuite et isolation. Chantier réalisé à Dagneux, commune voisine. Devis gratuit.",
    h1: "Couvreur à Montluel : rénovation de toitures anciennes et récentes",
    heroBadge: "Montluel (01120) · Côtière de l'Ain",
    heroLead:
      "Maison de ville du centre historique ou pavillon récent : à Montluel, nous diagnostiquons, réparons et rénovons votre toiture.",
    intro: {
      title: "Montluel, ville ancienne de la Côtière",
      paragraphs: [
        "Montluel est une petite ville ancienne de la Côtière de l'Ain, traversée par la Sereine, à l'est de Beynost et voisine de Dagneux. Son centre historique est entouré de quartiers résidentiels et de hameaux.",
        "Nous intervenons à Montluel depuis notre siège de Décines-Charpieu. À Dagneux, commune voisine qui partage le code postal 01120, nous avons déjà équipé une villa de gouttières aluminium sur mesure.",
      ],
    },
    context: {
      title: "Rénover une toiture ancienne sans tout refaire à l'aveugle",
      paragraphs: [
        "Les maisons du centre de Montluel ont souvent des toitures complexes : pans multiples, noues, lucarnes et murs mitoyens. Chaque changement de pente est un point d'étanchéité à surveiller, en particulier les noues, où se concentre l'eau de deux pans.",
        "Avant une rénovation, le diagnostic sert à distinguer ce qui peut être conservé de ce qui doit être remplacé : tuiles, liteaux, écran de sous-toiture, zinguerie. Une rénovation complète comprend en général un écran respirant, un litonnage neuf et la reprise de toutes les pièces de zinguerie.",
      ],
    },
    issues: {
      title: "Les travaux les plus demandés à Montluel",
      items: [
        {
          title: "Noue qui laisse passer l'eau",
          text: "Une noue rouillée ou percée provoque des infiltrations à l'angle de deux pans. Nous la remplaçons en zinc.",
        },
        {
          title: "Couverture à rénover",
          text: "Tuiles poreuses, liteaux fatigués, absence d'écran : une réfection complète redonne une toiture saine.",
        },
        {
          title: "Gouttières et descentes à changer",
          text: "Pour une maison comme pour une villa, nous posons des gouttières en zinc ou en aluminium sur mesure.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Montluel",
      intro: "Pour les toitures anciennes comme pour les maisons récentes :",
      items: [
        {
          service: "couverture",
          text: "Rénovation complète ou partielle de couverture, reprise de faîtage et de rives, remplacement de tuiles.",
        },
        {
          service: "zinguerie",
          text: "Noues, solins, abergements, gouttières et descentes en zinc ou en aluminium.",
        },
        {
          service: "isolation",
          text: "Isolation de la toiture lors d'une réfection, isolation des combles perdus.",
        },
        {
          service: "recherche-de-fuite",
          text: "Diagnostic d'infiltration et réparation, mise hors d'eau en urgence.",
        },
        {
          service: "fenetres-de-toit",
          text: "Pose et remplacement de fenêtres de toit sur toitures anciennes ou récentes.",
        },
      ],
    },
    realisations: {
      title: "Nos chantiers près de Montluel",
      intro:
        "Aucun chantier à Montluel n'est encore publié. Voici notre réalisation à Dagneux, commune voisine, et deux interventions comparables dans l'agglomération :",
      localSlugs: [],
      nearbyTitle: "À Dagneux, Francheville et Fontaines-sur-Saône",
      nearbySlugs: [
        "pose-gouttieres-alu-sur-mesure-dagneux",
        "refection-noue-zinc-francheville",
        "renovation-faitage-a-sec-fontaines-sur-saone",
      ],
    },
    processIntro:
      "À Montluel, nous examinons la toiture dans son ensemble avant de chiffrer : sur une couverture ancienne, une réparation ciblée et une rénovation complète n'ont pas le même coût ni la même durée de vie.",
    nearby: {
      title: "Autour de Montluel",
      intro: "Nous intervenons aussi dans les communes voisines :",
      cities: [
        { name: "Beynost", slug: "couvreur-beynost" },
        { name: "Miribel", slug: "couvreur-miribel" },
        { name: "Dagneux" },
        { name: "La Boisse" },
        { name: "Balan" },
      ],
    },
    faq: [
      {
        question: "Rénovez-vous les toitures anciennes à Montluel ?",
        answer:
          "Oui. Nous reprenons les toitures en tuiles du centre ancien, en respectant leur aspect, avec écran de sous-toiture, litonnage neuf et zinguerie refaite si nécessaire.",
      },
      {
        question: "Une noue peut-elle être remplacée sans refaire tout le toit ?",
        answer:
          "Oui. On dépose les tuiles de part et d'autre de la noue, on remplace la noue métallique, puis on repose les tuiles. C'est ce que nous avons fait à Francheville.",
      },
      {
        question: "Intervenez-vous à Montluel pour une urgence ?",
        answer:
          `Oui, nous prenons les urgences 7j/7 sur la Côtière de l'Ain. Appelez le ${BUSINESS.phoneDisplay} pour une mise hors d'eau rapide.`,
      },
    ],
    sectionOrder: ["intro", "context", "issues", "realisations", "services", "process", "faq", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // LIMONEST — angle : Monts d'Or, maisons en pierre, bas de toit et couvertures soignées
  // Aucune réalisation publiée à Limonest : chantiers voisins (Dardilly, Champagne, Écully)
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-limonest",
    city: "Limonest",
    postalCode: "69760",
    primaryKeyword: "couvreur Limonest",
    metaTitle: "Couvreur à Limonest – Toitures des Monts d'Or",
    metaDescription:
      "Couvreur à Limonest : rénovation de toitures en tuiles, habillage alu des débords et gouttières, réparation de fuite. Chantiers réalisés à Dardilly, Écully et Champagne. Devis gratuit.",
    h1: "Couvreur à Limonest : rénovation et entretien de toiture",
    heroBadge: "Limonest (69760) · Monts d'Or",
    heroLead:
      "Maison en pierre du village, villa sur les coteaux des Monts d'Or : à Limonest, nous rénovons les couvertures et protégeons les bas de toit avec des finitions soignées.",
    intro: {
      title: "Limonest, au pied des Monts d'Or",
      paragraphs: [
        "Limonest se situe au nord-ouest de Lyon, au pied des Monts d'Or, entre Dardilly et Saint-Didier-au-Mont-d'Or. La commune associe un village ancien, des maisons de caractère et des quartiers résidentiels sur les coteaux.",
        "Jrenov a déjà réalisé plusieurs chantiers dans ce secteur : à Dardilly, juste à côté, à Champagne-au-Mont-d'Or et à Écully. Nous intervenons à Limonest sur rendez-vous, depuis notre siège de Décines-Charpieu.",
      ],
    },
    context: {
      title: "Des maisons de caractère qui demandent des finitions soignées",
      paragraphs: [
        "Dans les Monts d'Or, les maisons anciennes sont souvent bâties en pierre locale et couvertes de tuiles, parfois sur des toitures à pentes marquées. Leur rénovation demande de respecter l'aspect d'origine : choix de la tuile, alignement, finition des rives et des noues.",
        "Sur les villas plus récentes, l'enjeu porte souvent sur les bas de toit. Des bandeaux et sous-faces habillés en aluminium, avec gouttières et descentes assorties, protègent les bois sans peinture régulière, comme sur la maison de Dardilly que nous avons équipée.",
      ],
    },
    issues: {
      title: "Ce que nous traitons à Limonest",
      items: [
        {
          title: "Couverture ancienne à rénover",
          text: "Tuiles poreuses, liteaux fatigués : une réfection avec écran respirant redonne une toiture saine et conforme à l'aspect d'origine.",
        },
        {
          title: "Débords de toit qui s'abîment",
          text: "Bois qui grise et s'écaille sous les rives : un habillage alu met fin aux travaux de peinture.",
        },
        {
          title: "Mousses sur les pans à l'ombre",
          text: "Sur les coteaux boisés, les pans peu ensoleillés se couvrent vite de mousses : un démoussage les assainit.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Limonest",
      intro: "À Limonest, nous intervenons pour :",
      items: [
        {
          service: "couverture",
          text: "Rénovation de couvertures en tuiles plates, romanes ou mécaniques, reprise de faîtage, de rives et de noues.",
        },
        {
          service: "zinguerie",
          text: "Habillage aluminium des bandeaux et sous-faces, gouttières et descentes en zinc ou en aluminium.",
        },
        {
          service: "demoussage",
          text: "Nettoyage, traitement anti-mousse et hydrofuge des tuiles.",
        },
        {
          service: "isolation",
          text: "Isolation par l'extérieur lors d'une réfection, ou isolation des combles.",
        },
        {
          service: "fenetres-de-toit",
          text: "Création et remplacement de fenêtres de toit.",
        },
      ],
    },
    realisations: {
      title: "Nos chantiers dans les Monts d'Or et l'Ouest lyonnais",
      intro:
        "Nous n'avons pas encore publié de chantier à Limonest. Voici nos réalisations dans les communes voisines :",
      localSlugs: [],
      nearbyTitle: "À Dardilly, Champagne-au-Mont-d'Or et Écully",
      nearbySlugs: [
        "habillage-alu-rives-gouttieres-dardilly",
        "renovation-toiture-tuiles-plat-champagne-au-mont-d-or",
        "reparation-zinguerie-gouttiere-ecully",
      ],
    },
    processIntro:
      "À Limonest, nous planifions la visite à l'avance pour vous proposer un rendez-vous précis. Le devis détaille les matériaux choisis pour respecter l'aspect de votre maison.",
    nearby: {
      title: "Autour de Limonest",
      intro: "Nous intervenons aussi dans les communes voisines :",
      cities: [
        { name: "Dardilly", slug: "couvreur-dardilly" },
        { name: "Écully", slug: "couvreur-ecully" },
        { name: "Champagne-au-Mont-d'Or" },
        { name: "Saint-Didier-au-Mont-d'Or" },
        { name: "Lissieu" },
      ],
    },
    faq: [
      {
        question: "Respectez-vous l'aspect d'une maison ancienne lors d'une rénovation ?",
        answer:
          "Oui. Nous choisissons la tuile avec vous pour retrouver une teinte et un format proches de l'existant, et nous soignons rives, noues et faîtage. À Champagne-au-Mont-d'Or, nous avons ainsi refait une couverture en tuiles plates.",
      },
      {
        question: "Un habillage aluminium convient-il à une maison des Monts d'Or ?",
        answer:
          "Oui, à condition de choisir une teinte adaptée aux menuiseries et à la façade. L'aluminium protège les bois des débords et ne demande plus de peinture.",
      },
      {
        question: "Intervenez-vous à Limonest malgré la distance avec Décines ?",
        answer:
          `Oui. Nous avons plusieurs chantiers dans l'Ouest lyonnais et les Monts d'Or, et nous planifions les visites à l'avance. Appelez le ${BUSINESS.phoneDisplay} pour un rendez-vous.`,
      },
    ],
    sectionOrder: ["intro", "context", "realisations", "services", "issues", "process", "faq", "nearby"],
  },

  // ──────────────────────────────────────────────────────────────
  // GIVORS — angle : confluence Gier-Rhône, vieille ville, tuiles canal et faîtages
  // Aucune réalisation publiée à Givors : chantiers voisins (Vienne, Saint-Genis-Laval, Brignais)
  // ──────────────────────────────────────────────────────────────
  {
    slug: "couvreur-givors",
    city: "Givors",
    postalCode: "69700",
    primaryKeyword: "couvreur Givors",
    metaTitle: "Couvreur à Givors – Tuiles canal, faîtage et fuites",
    metaDescription:
      "Couvreur à Givors : réparation de toitures en tuiles canal, reprise de faîtage, abergements de cheminée et recherche de fuite. Jrenov intervient dans le sud lyonnais, devis gratuit.",
    h1: "Couvreur à Givors : réparation de toiture, faîtage et cheminées",
    heroBadge: "Givors (69700) · sud de l'agglomération lyonnaise",
    heroLead:
      "Maison de la vieille ville, pavillon sur les coteaux ou immeuble ancien : à Givors, nous réparons les toitures en tuiles et leurs points sensibles, du faîtage à la cheminée.",
    intro: {
      title: "Givors, au confluent du Gier et du Rhône",
      paragraphs: [
        "Givors est située au sud de l'agglomération lyonnaise, là où le Gier rejoint le Rhône. Ancienne ville industrielle, elle a conservé un centre ancien sur les pentes, entouré de quartiers résidentiels et de coteaux.",
        "Jrenov intervient dans le sud lyonnais et la vallée du Rhône : nous avons réalisé des chantiers à Saint-Genis-Laval, à Brignais et à Vienne. Nous nous déplaçons à Givors sur rendez-vous, depuis notre siège de Décines-Charpieu.",
      ],
    },
    context: {
      title: "Les toitures en tuiles canal du sud lyonnais",
      paragraphs: [
        "Plus on descend la vallée du Rhône, plus les toitures à faible pente en tuiles canal ou romanes sont fréquentes. Leur point sensible est souvent le faîtage : scellé au mortier, il se fissure avec les variations de température et laisse passer l'eau.",
        "La reprise du faîtage à sec, sur closoir ventilé, évite ces fissures et améliore la ventilation de la couverture. Nous l'avons réalisée à Vienne sur une toiture en tuiles canal. Les abergements de cheminée, nombreux sur les maisons anciennes, méritent la même attention.",
      ],
    },
    issues: {
      title: "Les problèmes de toiture que nous traitons à Givors",
      items: [
        {
          title: "Faîtage fissuré",
          text: "Mortier qui se décolle, faîtières qui bougent : l'eau entre par le sommet du toit. Une reprise à sec règle le problème.",
        },
        {
          title: "Fuite au pied de la cheminée",
          text: "Abergement ancien ou solin fendu : nous refaisons le raccord en zinc façonné.",
        },
        {
          title: "Tuiles canal déplacées",
          text: "Les tuiles de couvert glissent avec le temps ou après un coup de vent : nous les remettons en place et les fixons.",
        },
      ],
    },
    services: {
      title: "Nos prestations à Givors",
      intro: "À Givors, nous intervenons pour :",
      items: [
        {
          service: "couverture",
          text: "Réparation de tuiles canal et romanes, reprise de faîtage, rénovation de couverture.",
        },
        {
          service: "zinguerie",
          text: "Abergements de cheminée, solins, gouttières et descentes.",
        },
        {
          service: "recherche-de-fuite",
          text: "Recherche de l'origine d'une infiltration, réparation et mise hors d'eau.",
        },
        {
          service: "demoussage",
          text: "Nettoyage et traitement des tuiles.",
        },
        {
          service: "isolation",
          text: "Isolation des combles ou isolation de la toiture lors d'une réfection.",
        },
      ],
    },
    realisations: {
      title: "Nos chantiers dans le sud lyonnais",
      intro:
        "Aucun chantier à Givors n'est encore publié. Voici des interventions comparables réalisées au sud de l'agglomération et dans la vallée du Rhône :",
      localSlugs: [],
      nearbyTitle: "À Vienne, Saint-Genis-Laval et Brignais",
      nearbySlugs: [
        "refection-faitage-sec-tuiles-canal-vienne",
        "abergement-cheminee-zinc-saint-genis-laval",
        "reparation-fuite-cheminee-brignais",
      ],
    },
    processIntro:
      "À Givors, nous planifions la visite à l'avance pour vous proposer un rendez-vous précis. Pour une fuite active, appelez-nous : nous organisons d'abord la mise hors d'eau.",
    nearby: {
      title: "Autour de Givors",
      intro: "Nous intervenons aussi dans le sud de l'agglomération et la vallée du Rhône :",
      cities: [
        { name: "Vienne", slug: "couvreur-vienne" },
        { name: "Brignais", slug: "couvreur-brignais" },
        { name: "Saint-Genis-Laval", slug: "couvreur-saint-genis-laval" },
        { name: "Grigny" },
        { name: "Chasse-sur-Rhône" },
      ],
    },
    faq: [
      {
        question: "Pourquoi mon faîtage se fissure-t-il ?",
        answer:
          "Le mortier de scellement se rétracte et se fissure avec les écarts de température et les années. Une reprise à sec, sur closoir ventilé, supprime ce mortier et ne se fissure plus.",
      },
      {
        question: "Peut-on réparer une toiture en tuiles canal sans tout refaire ?",
        answer:
          "Oui, si les tuiles et le support sont sains dans l'ensemble. On remet en place ou remplace les tuiles déplacées et on reprend les points faibles comme le faîtage ou les rives.",
      },
      {
        question: "Vous déplacez-vous jusqu'à Givors ?",
        answer:
          `Oui, Givors est dans notre rayon d'intervention d'environ 50 km autour de notre siège. Nous planifions la visite à l'avance : appelez le ${BUSINESS.phoneDisplay} pour convenir d'un rendez-vous.`,
      },
    ],
    sectionOrder: ["intro", "issues", "context", "realisations", "services", "faq", "process", "nearby"],
  },
];

/**
 * Secteurs du hub /zones-intervention.
 * Secteurs où une réalisation existe, qui entourent directement le siège, ou couverts
 * par une page locale publiée (Nord-Isère et pays viennois, dans le rayon d'environ 50 km).
 * Les listes ne sont pas exhaustives.
 */
export interface ZoneSector {
  key: string;
  name: string;
  description: string;
  communes: NearbyCity[];
}

export const ZONE_SECTORS: ZoneSector[] = [
  {
    key: "est",
    name: "Décines-Charpieu & Est lyonnais",
    description:
      "Le cœur de notre activité : notre siège est à Décines-Charpieu et les communes voisines sont à quelques kilomètres.",
    communes: [
      { name: "Décines-Charpieu", slug: "couvreur-decines-charpieu" },
      { name: "Meyzieu", slug: "couvreur-meyzieu" },
      { name: "Genas", slug: "couvreur-genas" },
      { name: "Chassieu", slug: "couvreur-chassieu" },
      { name: "Saint-Priest", slug: "couvreur-saint-priest" },
      { name: "Vaulx-en-Velin", slug: "couvreur-vaulx-en-velin" },
      { name: "Bron", slug: "couvreur-bron" },
      { name: "Jonage", slug: "couvreur-jonage" },
      { name: "Pusignan", slug: "couvreur-pusignan" },
      { name: "Saint-Bonnet-de-Mure", slug: "couvreur-saint-bonnet-de-mure" },
      { name: "Saint-Laurent-de-Mure", slug: "couvreur-saint-laurent-de-mure" },
      { name: "Mions", slug: "couvreur-mions" },
      { name: "Corbas", slug: "couvreur-corbas" },
    ],
  },
  {
    key: "lyon",
    name: "Lyon & proche métropole",
    description:
      "Villeurbanne, les arrondissements de Lyon et les communes de première couronne, où nous intervenons sur maisons de ville comme sur immeubles.",
    communes: [
      { name: "Villeurbanne", slug: "couvreur-villeurbanne" },
      { name: "Lyon", slug: "couvreur-lyon" },
      { name: "Caluire-et-Cuire", slug: "couvreur-caluire-et-cuire" },
      { name: "Vénissieux", slug: "couvreur-venissieux" },
      { name: "Rillieux-la-Pape", slug: "couvreur-rillieux-la-pape" },
    ],
  },
  {
    key: "nord",
    name: "Val de Saône & Monts d'Or",
    description: "Au nord de Lyon, le long de la Saône et sur les pentes des Monts d'Or.",
    communes: [
      { name: "Limonest", slug: "couvreur-limonest" },
      { name: "Fontaines-sur-Saône" },
      { name: "Champagne-au-Mont-d'Or" },
    ],
  },
  {
    key: "ouest",
    name: "Ouest lyonnais",
    description: "De l'autre côté de Lyon, nous avons réalisé plusieurs chantiers de couverture, de zinguerie et d'entretien.",
    communes: [
      { name: "Écully", slug: "couvreur-ecully" },
      { name: "Dardilly", slug: "couvreur-dardilly" },
      { name: "Saint-Genis-Laval", slug: "couvreur-saint-genis-laval" },
      { name: "Tassin-la-Demi-Lune", slug: "couvreur-tassin-la-demi-lune" },
      { name: "Craponne" },
      { name: "Sainte-Foy-lès-Lyon", slug: "couvreur-sainte-foy-les-lyon" },
      { name: "Francheville", slug: "couvreur-francheville" },
      { name: "Oullins", slug: "couvreur-oullins" },
      { name: "Brignais", slug: "couvreur-brignais" },
    ],
  },
  {
    key: "ain",
    name: "Côtière de l'Ain",
    description: "Au nord-est, de l'autre côté du Rhône, dans le département de l'Ain.",
    communes: [
      { name: "Miribel", slug: "couvreur-miribel" },
      { name: "Beynost", slug: "couvreur-beynost" },
      { name: "Montluel", slug: "couvreur-montluel" },
      { name: "Dagneux" },
    ],
  },
  {
    key: "isere",
    name: "Nord-Isère & pays viennois",
    description:
      "Au sud-est et au sud de l'agglomération, dans notre rayon d'environ 50 km : interventions sur rendez-vous.",
    communes: [
      { name: "Bourgoin-Jallieu", slug: "couvreur-bourgoin-jallieu" },
      { name: "Vienne", slug: "couvreur-vienne" },
      { name: "Saint-Quentin-Fallavier", slug: "couvreur-saint-quentin-fallavier" },
    ],
  },
  {
    key: "sud",
    name: "Sud lyonnais & vallée du Gier",
    description:
      "Au sud de l'agglomération, au confluent du Gier et du Rhône : interventions sur rendez-vous, dans notre rayon d'environ 50 km.",
    communes: [{ name: "Givors", slug: "couvreur-givors" }, { name: "Grigny" }],
  },
];
