import type { ServiceKey } from "@/lib/services";

/** Conseils par intention, sans prétendre à des chantiers ou caractéristiques locales non vérifiés. */
export const LOCAL_GUIDANCE: Record<string, {
  title: string;
  paragraphs: string[];
  checklist: string[];
  service: ServiceKey;
  link: string;
}> = {
  "couvreur-decines-charpieu": {
    title: "Réparation ou rénovation de toiture à Décines-Charpieu : préparer votre demande",
    paragraphs: [
      "Une tuile déplacée, une tache au plafond ou un toit couvert de mousse n’appellent pas les mêmes travaux. Avant de chiffrer quoi que ce soit, la visite sert à distinguer une réparation ciblée (quelques tuiles, un faîtage, un raccord de cheminée ou de fenêtre de toit) d’une rénovation de la couverture.",
      "Pour une demande à Décines-Charpieu, indiquez depuis quand le problème apparaît, s’il se manifeste seulement par forte pluie ou par grand vent, et l’âge approximatif de la toiture si vous le connaissez. Des photos prises depuis le sol ou depuis les combles, sans monter sur le toit, aident à préparer la visite.",
    ],
    checklist: ["Nature du problème : fuite, tuiles déplacées, mousse, gouttière, fenêtre de toit", "Pièce ou partie du toit concernée et fréquence du problème", "Photos depuis le sol ou les combles, sans prendre de risque"],
    service: "couverture",
    link: "Voir nos travaux de couverture et de réparation de toiture",
  },
  "couvreur-meyzieu": {
    title: "À Meyzieu, savoir si votre toit a besoin d’un entretien ou d’une réparation",
    paragraphs: [
      "Un toit moussu, une coulure sur la façade ou une trace d’humidité dans les combles ne signifient pas forcément qu’il faut refaire la couverture. Un nettoyage avec traitement, le remplacement de quelques tuiles ou la reprise d’une gouttière suffisent souvent, à condition d’avoir identifié la cause.",
      "Pour votre demande à Meyzieu, précisez si l’eau apparaît à chaque pluie ou seulement lors des fortes averses, et à quel endroit : plafond, mur, façade sous une gouttière, bas de toit. Signalez aussi l’état apparent des rives et des bandeaux, souvent en cause sur les maisons individuelles.",
    ],
    checklist: ["Endroit où l’eau ou la dégradation est visible", "Fuite régulière, ponctuelle ou simple encrassement", "État apparent des tuiles, des rives et des gouttières"],
    service: "couverture",
    link: "Voir nos réparations et rénovations de toiture",
  },
  "couvreur-villeurbanne": {
    title: "Organiser une rénovation de toiture à Villeurbanne",
    paragraphs: [
      "Pour une maison de ville, l’accès au toit et la protection des abords comptent autant que le choix des tuiles. Précisez dès le premier échange si la toiture donne sur une rue, une cour intérieure ou un passage partagé. Ces informations permettent d’étudier l’installation du chantier et l’acheminement des matériaux.",
      "Une réparation ciblée peut suffire si la dégradation est localisée et les supports sains. Quand plusieurs zones sont concernées, il faut examiner la couverture dans son ensemble, ses raccords et son écran de sous-toiture. En copropriété, identifiez aussi l’interlocuteur chargé de la demande pour préparer un périmètre de devis clair.",
    ],
    checklist: ["Maison individuelle ou immeuble, interlocuteur du projet", "Accès par rue, cour ou partie commune", "Réparations antérieures connues et zones qui présentent des défauts"],
    service: "couverture", link: "Comparer réparation partielle et réfection de couverture",
  },
  "couvreur-lyon": {
    title: "Fuite à Lyon : décrire le parcours de l’eau avant de réparer",
    paragraphs: [
      "Une tache au dernier étage ne désigne pas nécessairement le point d’entrée de l’eau. Sur une toiture en pente, les raccords contre un mur, les cheminées et les ouvertures sont à examiner. Pour un toit-terrasse, les relevés et les évacuations demandent une approche différente. Précisez le type de toit, même si vous ne connaissez pas le matériau.",
      "Indiquez l’arrondissement, l’étage touché, la présence éventuelle de combles accessibles et les conditions d’apparition de l’infiltration. Pour un immeuble, transmettez ces éléments au syndic ou au responsable du bâtiment afin de coordonner l’accès aux parties communes et aux logements concernés.",
    ],
    checklist: ["Arrondissement et type de bâtiment", "Pièce et étage touchés, évolution de la tache", "Coordonnées de la personne qui organise l’accès au toit"],
    service: "recherche-de-fuite", link: "Préparer une recherche de fuite en toiture",
  },
  "couvreur-genas": {
    title: "À Genas, choisir l’entretien selon l’état des tuiles",
    paragraphs: [
      "Une toiture végétalisée doit être examinée avant de choisir un nettoyage. Le diagnostic porte sur la fragilité des tuiles, leur surface, les raccords et l’évacuation des eaux. Une tuile fissurée doit être réparée ou remplacée ; un traitement anti-mousse ne rétablit pas son étanchéité.",
      "Signalez le dernier entretien connu, les zones qui restent humides et les débordements éventuels. Le procédé, la pression de nettoyage et l’intérêt d’un hydrofuge dépendent du matériau et de son état. Un hydrofuge n’est donc pas une étape systématique ni une alternative à une couverture à refaire.",
    ],
    checklist: ["Matériau de couverture si vous le connaissez", "Date du dernier entretien seulement si elle est connue", "Présence de tuiles abîmées ou d’une infiltration"],
    service: "demoussage", link: "Choisir un entretien adapté à la couverture",
  },
  "couvreur-chassieu": {
    title: "Isolation à Chassieu : commencer par l’usage des combles",
    paragraphs: [
      "Des combles perdus et une pièce aménagée sous toiture ne s’isolent pas de la même manière. Décrivez leur usage actuel et votre projet : conserver un volume non habité, aménager une chambre ou refaire la couverture. Cette distinction oriente l’étude entre le plancher des combles, les rampants et une isolation par l’extérieur.",
      "Avant de renforcer l’isolation, il faut traiter une éventuelle entrée d’eau et examiner la ventilation. Un isolant humide ou une couverture qui fuit exige un diagnostic préalable. Si une réfection du toit est prévue, l’isolation peut être étudiée au même moment pour définir les interfaces entre les deux travaux.",
    ],
    checklist: ["Combles perdus, aménagés ou à aménager", "Accès, isolation existante et traces d’humidité", "Projet de couverture ou de fenêtre de toit associé"],
    service: "isolation", link: "Découvrir les solutions d’isolation de toiture",
  },
  "couvreur-saint-priest": {
    title: "À Saint-Priest, faire examiner le support avant de reprendre la couverture",
    paragraphs: [
      "Une déformation visible du toit, un bois marqué par l’humidité ou des débris inhabituels dans les combles méritent un examen. Ces signes ne permettent pas à eux seuls de conclure à une attaque d’insectes ou à un remplacement de charpente. Le diagnostic doit distinguer l’origine du désordre et ses conséquences sur le support de couverture.",
      "Si une infiltration est en cours, la protection contre l’eau constitue un premier besoin distinct de la réparation définitive. Pour préparer une visite à Saint-Priest, indiquez les parties accessibles, les zones touchées et les interventions précédentes dont vous avez connaissance. Évitez de marcher sur un plancher ou un support qui paraît fragilisé.",
    ],
    checklist: ["Déformation, humidité ou débris constatés", "Photos des combles prises depuis un accès sûr", "Fuite active ou ancienne, travaux déjà réalisés"],
    service: "couverture", link: "Étudier la reprise de couverture après diagnostic",
  },
};

/** Communes desservies citées sur le hub, sans créer de pages satellites. */
export const HUB_GUIDANCE = [
  {
    city: "Bron", id: "bron", title: "Bron : une réparation localisée ou une réfection ?",
    text: "Pour une demande à Bron, décrivez d’abord le défaut : quelques tuiles déplacées, un faîtage abîmé ou plusieurs zones de couverture dégradées. L’étendue des dommages et l’état du support permettent de définir si une reprise ponctuelle est adaptée. Les photos prises depuis le sol et les réparations antérieures connues aident à préparer le diagnostic.",
    service: "couverture" as ServiceKey, link: "Réparation et rénovation de couverture",
  },
  {
    city: "Vaulx-en-Velin", id: "vaulx-en-velin", title: "Vaulx-en-Velin : localiser une infiltration",
    text: "Si de l’eau apparaît chez vous à Vaulx-en-Velin, indiquez la pièce touchée, les circonstances et le caractère actif ou ancien de la fuite. Une tache près d’un mur ou d’une fenêtre peut provenir d’un raccord situé plus haut. La recherche de l’entrée d’eau précède le choix entre une réparation de couverture, un raccord de zinguerie ou une mise hors d’eau provisoire.",
    service: "recherche-de-fuite" as ServiceKey, link: "Diagnostic d’une fuite de toiture",
  },
  {
    city: "Rillieux-la-Pape", id: "rillieux-la-pape", title: "Rillieux-la-Pape : coordonner toiture et confort des combles",
    text: "Pour un projet à Rillieux-la-Pape, précisez si les combles sont habités et si une rénovation de toiture est déjà envisagée. Une sensation de froid ou de chaleur ne permet pas à elle seule de choisir un isolant. L’étude tient compte de la couverture, de l’humidité, de la ventilation et des ouvertures pour définir les travaux utiles et leur ordre de réalisation.",
    service: "isolation" as ServiceKey, link: "Isolation des combles et de la toiture",
  },
];
