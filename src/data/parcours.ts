/** Contenu de la page Parcours, repris du CV de Pierre (17/12/2026). Aucun nom de client. */

export interface Experience {
  poste: string;
  structure: string;
  lieu?: string;
  /** Format AAAA-MM */
  debut: string;
  /** Format AAAA-MM ; absent = en cours */
  fin?: string;
  points: string[];
}

export const EXPERIENCES: Experience[] = [
  {
    poste: "Projets personnels et montée en compétences",
    structure: "Indépendant",
    debut: "2024-12",
    points: [
      "Conception et développement d'applications web (Angular, Next.js, Node.js, TypeScript).",
      "Création de Kore A11Y, une bibliothèque de composants React et Next.js accessibles et réutilisables.",
      "Réalisation d'URL Shortener (Node.js, Express, Prisma, PostgreSQL) et mise en ligne d'une première version de Mini Dashboard (Angular).",
    ],
  },
  {
    poste: "Développeur fullstack",
    structure: "Urbilog",
    lieu: "Villeneuve-d'Ascq",
    debut: "2022-09",
    fin: "2024-11",
    points: [
      "Intégration web et design system : interfaces responsives en HTML, CSS, SCSS, PHP et Angular.",
      "Mission au forfait pour un éditeur de logiciels : taux de conformité RGAA passé de 30 % à 62 %, reprise autonome d'un code inconnu, refonte de pages selon les recommandations d'accessibilité, suivi des tickets avec le client.",
      "Refonte du site d'une mairie sous WordPress : intégration sur mesure et amélioration de l'accessibilité, taux de conformité final de 81 %.",
      "Mission data pour un client de la grande distribution : automatisation de flux avec Google Apps Script, consolidation de données dans Google Sheets, tableaux de bord de suivi.",
      "Maintenance de sites WordPress et automatisation de tâches.",
    ],
  },
];

export interface Formation {
  titre: string;
  etablissement: string;
  periode: string;
}

export const FORMATIONS: Formation[] = [
  { titre: "Formations Next.js et React (SEO, performance web)", etablissement: "OpenClassrooms et autoformation", periode: "2026" },
  { titre: "Licence professionnelle DA2I", etablissement: "Université des sciences et technologies, Lille", periode: "2022 – 2023" },
  { titre: "BTS SIO, option SLAM", etablissement: "Lycée Saint-Rémi, Roubaix", periode: "2019 – 2022" },
];

export const COMPETENCES: { domaine: string; liste: string }[] = [
  { domaine: "Front-end", liste: "HTML, CSS, SCSS, JavaScript, TypeScript, Angular, React, Next.js, Astro, responsive design" },
  { domaine: "Back-end", liste: "PHP, SQL, Node.js, Express, API REST" },
  { domaine: "Accessibilité et qualité", liste: "RGAA, WCAG, corrections et refontes plus accessibles, ESLint, jsx-a11y, SEO" },
  { domaine: "Outils", liste: "Git, Figma, Redmine, WordPress, outils d'IA générative" },
  { domaine: "Notions", liste: "Java, Python (bases)" },
];

export const LANGUES = "Français (langue maternelle), anglais (niveau professionnel)";
