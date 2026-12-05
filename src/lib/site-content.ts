import fleet from "@/assets/fleet.jpg";
import generator from "@/assets/generator.jpg";
import maintenance from "@/assets/maintenance.jpg";
import training from "@/assets/training.jpg";
import { NAV, TRAININGS } from "@/lib/site";

type Values = Record<string, string> | undefined;

export function siteText(values: Values, key: string, fallback: string) {
  return values?.[key]?.trim() || fallback;
}

export function siteImageUrl(value: string | undefined) {
  try {
    const url = new URL(value ?? "");
    if (url.protocol === "https:" && !url.username && !url.password) return url.href;
  } catch {
    // An empty field uses the original image.
  }
  return undefined;
}

export function siteList(value: string | undefined) {
  return [
    ...new Set(
      value
        ?.split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    ),
  ];
}

export function trainingCourses(value: string | undefined) {
  const courses = siteList(value);
  return courses.length ? courses : [...TRAININGS];
}

export const SITE_PAGES = {
  vente: {
    to: "/vente",
    label: "Vente",
    eyebrow: "Vente",
    title: "Vente d'engins BTP",
    intro: "",
    image: fleet,
  },
  location: {
    to: "/location",
    label: "Location",
    eyebrow: "Location",
    title: "Location d'engins",
    image: fleet,
    intro:
      "Une demande de location adaptée à la durée et au lieu de votre chantier, avec ou sans opérateur.",
  },
  groupes: {
    to: "/groupes-electrogenes",
    label: "Groupes électrogènes",
    eyebrow: "Énergie",
    title: "Groupes électrogènes",
    image: generator,
    intro: "Diesel, industriels, insonorisés et de secours, toutes puissances en kVA.",
  },
  maintenance: {
    to: "/maintenance",
    label: "Maintenance & SAV",
    eyebrow: "SAV",
    title: "Maintenance & SAV",
    image: maintenance,
    intro:
      "Maintenance préventive et corrective, diagnostic, réparation, pièces de rechange et assistance technique.",
  },
  formation: {
    to: "/formation",
    label: "Formation",
    eyebrow: "Formation",
    title: "Formation à la conduite d'engins",
    image: training,
    intro:
      "Les attestations délivrées sont des attestations de formation et non des diplômes d'État.",
  },
  apropos: {
    to: "/a-propos",
    label: "À propos",
    eyebrow: "À propos",
    title: "ITALENGINS",
    image: fleet,
    intro:
      "Vente, location, maintenance et formation sur les équipements BTP et industriels au Maroc.",
  },
  contact: {
    to: "/contact",
    label: "Page Contact",
    eyebrow: "Contact",
    title: "Contactez-nous",
    intro: "",
    image: undefined,
  },
  devis: {
    to: "/devis",
    label: "Page Devis",
    eyebrow: "Devis",
    title: "Demander un devis",
    intro: "",
    image: undefined,
  },
} as const;

export const HOME_TITLE = "La puissance de vos projets, notre expertise";
export const SITE_INTRO =
  "Vente, location, maintenance et formation sur les équipements BTP et industriels au Maroc.";
export const MAINTENANCE_INTRO =
  "L’entretien de vos équipements contribue à la sécurité et à la continuité de vos opérations. Décrivez votre besoin pour permettre à notre équipe d’étudier l’intervention.";
export const TRAINING_INTRO =
  "Une approche pratique de la conduite, des vérifications avant utilisation et des règles de sécurité. Les disponibilités et les modalités sont précisées après étude de votre inscription.";
export const ABOUT_INTRO =
  "ITALENGINS accompagne les professionnels, les entreprises et les particuliers au Maroc dans leurs besoins en engins BTP et groupes électrogènes.";

export const HOME_SOLUTIONS = [
  {
    id: "vente",
    title: "Vente d’engins",
    text: "Équipez vos chantiers avec des machines adaptées à vos besoins.",
  },
  {
    id: "location",
    title: "Location d’engins",
    text: "Une solution pour la durée de votre projet, avec ou sans opérateur.",
  },
  {
    id: "groupes",
    title: "Groupes électrogènes",
    text: "Des solutions de production électrique pour vos activités.",
  },
] as const;

export const MAINTENANCE_SERVICES = [
  {
    id: "preventive",
    title: "Maintenance préventive",
    text: "Entretien périodique, contrôles et suivi des points d’usure pour anticiper les pannes.",
  },
  {
    id: "corrective",
    title: "Maintenance corrective",
    text: "Analyse du dysfonctionnement et remise en état de l’équipement.",
  },
  {
    id: "diagnostic",
    title: "Diagnostic technique",
    text: "Recherche des causes mécaniques, hydrauliques et électriques.",
  },
  {
    id: "repair",
    title: "Réparation des engins",
    text: "Interventions adaptées aux équipements de chantier et de manutention.",
  },
  {
    id: "generators",
    title: "Groupes électrogènes",
    text: "Contrôle de la motorisation et des systèmes de production électrique.",
  },
  {
    id: "parts",
    title: "Pièces de rechange",
    text: "Recherche des références compatibles avec la marque et le modèle de votre matériel.",
  },
  {
    id: "support",
    title: "Assistance technique",
    text: "Accompagnement dans l’identification de vos besoins et la préparation de l’intervention.",
  },
] as const;

export const ABOUT_FEATURES = [
  {
    id: "equipment",
    title: "BTP & manutention",
    text: "Engins de chantier, machines de terrassement et équipements de manutention.",
  },
  {
    id: "energy",
    title: "Énergie industrielle",
    text: "Groupes électrogènes pour les chantiers, l’industrie et les besoins de secours.",
  },
  {
    id: "services",
    title: "Services & compétences",
    text: "Maintenance, assistance technique et formation pratique à la conduite des engins.",
  },
] as const;

export function siteNavigation(values: Values) {
  return NAV.map(({ to, label }) => ({
    to,
    label: siteText(values, `nav_${to.slice(1) || "home"}`, label),
  }));
}

export type SiteContentField = {
  key: string;
  label: string;
  input?: "long" | "image" | "email" | "tel" | "list";
  defaultValue?: string;
};

type ContentGroup = {
  id: string;
  label: string;
  to: "/" | (typeof SITE_PAGES)[keyof typeof SITE_PAGES]["to"];
  fields: SiteContentField[];
};

function cardFields(
  prefix: string,
  cards: readonly { id: string; title: string; text: string }[],
): SiteContentField[] {
  return cards.flatMap(({ id, title, text }) => [
    { key: `${prefix}_${id}_title`, label: `Titre · ${title}`, defaultValue: title },
    {
      key: `${prefix}_${id}_text`,
      label: `Description · ${title}`,
      input: "long",
      defaultValue: text,
    },
  ]);
}

const pageFields: Partial<Record<keyof typeof SITE_PAGES, SiteContentField[]>> = {
  location: [
    {
      key: "location_form_title",
      label: "Titre du formulaire",
      defaultValue: "Demande de location",
    },
  ],
  maintenance: [
    {
      key: "maintenance_intro",
      label: "Présentation des services",
      input: "long",
      defaultValue: MAINTENANCE_INTRO,
    },
    {
      key: "maintenance_form_title",
      label: "Titre du formulaire",
      defaultValue: "Demande d’intervention",
    },
  ],
  formation: [
    {
      key: "training_intro",
      label: "Présentation des formations",
      input: "long",
      defaultValue: TRAINING_INTRO,
    },
    {
      key: "training_courses",
      label: "Formations proposées",
      input: "list",
      defaultValue: TRAININGS.join("\n"),
    },
    {
      key: "training_form_title",
      label: "Titre du formulaire",
      defaultValue: "Inscription à une formation",
    },
  ],
  apropos: [
    {
      key: "about_heading",
      label: "Titre de la présentation",
      defaultValue: "L’équipement au service de vos projets",
    },
    { key: "about", label: "Présentation ITALENGINS", input: "long", defaultValue: ABOUT_INTRO },
  ],
  contact: [
    {
      key: "contact_form_title",
      label: "Titre du formulaire",
      defaultValue: "Parlons de votre projet",
    },
  ],
};

export const SITE_CONTENT_GROUPS: ContentGroup[] = [
  {
    id: "contact-info",
    label: "Coordonnées",
    to: "/contact",
    fields: [
      { key: "phone", label: "Téléphone professionnel", input: "tel" },
      { key: "whatsapp", label: "WhatsApp avec indicatif du pays", input: "tel" },
      { key: "email", label: "Email professionnel", input: "email" },
      { key: "address", label: "Adresse" },
      { key: "hours", label: "Horaires" },
    ],
  },
  {
    id: "home",
    label: "Accueil",
    to: "/",
    fields: [
      { key: "home_title", label: "Titre principal", defaultValue: HOME_TITLE },
      {
        key: "home_intro",
        label: "Introduction de l’accueil",
        input: "long",
        defaultValue: SITE_INTRO,
      },
      { key: "home_image", label: "URL de l’image principale", input: "image" },
      {
        key: "home_catalog_button",
        label: "Bouton vers le catalogue",
        defaultValue: "Découvrir nos équipements",
      },
      {
        key: "home_quote_button",
        label: "Bouton vers le devis",
        defaultValue: "Demander un devis",
      },
      { key: "home_solutions_title", label: "Titre des solutions", defaultValue: "Nos solutions" },
      {
        key: "home_solutions_intro",
        label: "Introduction des solutions",
        input: "long",
        defaultValue: "Du choix de votre équipement à sa mise en œuvre sur le terrain.",
      },
      {
        key: "home_equipment_title",
        label: "Titre de la sélection d’engins",
        defaultValue: "Nos engins disponibles",
      },
      {
        key: "home_generators_title",
        label: "Titre de la sélection de groupes",
        defaultValue: "Nos groupes électrogènes",
      },
      {
        key: "home_contact_title",
        label: "Titre du formulaire de contact",
        defaultValue: "Contact rapide",
      },
    ],
  },
  {
    id: "home-solutions",
    label: "Accueil · Cartes de services",
    to: "/",
    fields: cardFields("home_solution", HOME_SOLUTIONS),
  },
  {
    id: "maintenance-services",
    label: "Maintenance · Services",
    to: "/maintenance",
    fields: cardFields("maintenance_service", MAINTENANCE_SERVICES),
  },
  {
    id: "about-features",
    label: "À propos · Activités",
    to: "/a-propos",
    fields: cardFields("about_feature", ABOUT_FEATURES),
  },
  {
    id: "navigation",
    label: "Menu et pied de page",
    to: "/",
    fields: [
      ...siteNavigation(undefined).map(({ to, label }) => ({
        key: `nav_${to.slice(1) || "home"}`,
        label: `Lien « ${label} »`,
        defaultValue: label,
      })),
      {
        key: "footer_intro",
        label: "Présentation dans le pied de page",
        input: "long",
        defaultValue:
          "Vente, location, maintenance et formation sur les engins BTP et groupes électrogènes au Maroc.",
      },
    ],
  },
  ...Object.entries(SITE_PAGES).map(([id, page]): ContentGroup => ({
    id,
    label: page.label,
    to: page.to,
    fields: [
      {
        key: `${id}_eyebrow`,
        label: "Petit titre au-dessus de la bannière",
        defaultValue: page.eyebrow,
      },
      { key: `${id}_title`, label: "Titre de la bannière", defaultValue: page.title },
      {
        key: `${id}_banner_intro`,
        label: "Texte de la bannière",
        input: "long",
        defaultValue: page.intro,
      },
      { key: `${id}_image`, label: "URL de l’image de bannière", input: "image" },
      ...(pageFields[id as keyof typeof SITE_PAGES] ?? []),
    ],
  })),
];
