/** Projets présentés sur le site. Faits repris des README, du CV et de la v1. Aucun lien inventé. */

export interface Lien {
  texte: string;
  href: string;
}

export interface Projet {
  slug: string;
  titre: string;
  /** Une phrase pour les cartes. */
  resume: string;
  /** Statut affiché tel quel, si utile. */
  statut?: string;
  stack: string[];
  /** Paragraphe de présentation pour la page du projet. */
  description: string;
  /** Ce que le projet montre ou ce que j'ai appris. */
  points: string[];
  demo?: string;
  code?: string;
  /** Captures de la démo en ligne (fichiers de `public/`). */
  captures?: Capture[];
}

export interface Capture {
  src: string;
  /** Texte alternatif décrivant ce que l'on voit. */
  alt: string;
  largeur: number;
  hauteur: number;
  /** Légende affichée sur la page du projet. */
  legende: string;
}

export const PROJETS: Projet[] = [
  {
    slug: "template-avocat",
    titre: "Template de site d'avocat",
    resume: "Site vitrine pour cabinet d'avocat (démo) : modèle rapide et accessible dès la conception, développé avec Astro.",
    statut: "Démo avec un cabinet fictif",
    stack: ["Astro", "TinaCMS"],
    description:
      "Modèle de site rapide et accessible dès la conception, développé avec Astro. Le cabinet est fictif et le projet est personnel : aucun contenu ne vient d'un client. Les textes sont modifiables sans toucher au code, grâce à TinaCMS.",
    points: [
      "Développé avec Astro, pour un site rapide à charger.",
      "Textes modifiables par le client avec TinaCMS, sans toucher au code.",
      "Pensé pour l'accessibilité dès la conception.",
      "Cabinet fictif (Cabinet Varenne, à Lyon) : projet personnel, aucune donnée réelle.",
    ],
    demo: "https://demo-template-avocat.pierre-parent2020.workers.dev/",
    captures: [
      {
        src: "/images/projets/template-avocat-bureau.webp",
        alt: "Page d'accueil du Cabinet Varenne sur ordinateur : bandeau d'horaires, menu, titre « Le droit, dit clairement » et trois cartes de choix.",
        largeur: 1280,
        hauteur: 800,
        legende: "Accueil sur ordinateur",
      },
      {
        src: "/images/projets/template-avocat-mobile.webp",
        alt: "Page d'accueil du Cabinet Varenne sur mobile : horaires, bouton Menu, titre « Le droit, dit clairement » et première carte de choix.",
        largeur: 780,
        hauteur: 1688,
        legende: "Accueil sur mobile",
      },
    ],
  },
  {
    slug: "kore-a11y",
    titre: "Kore A11Y",
    resume: "Bibliothèque de composants React et Next.js accessibles et réutilisables.",
    statut: "En cours de développement",
    stack: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS 4", "Vitest", "axe"],
    description:
      "Une bibliothèque d'une vingtaine de composants (boutons, champs, onglets, accordéon, modale, info-bulle, toast, liste déroulante…) conçus pour respecter les WCAG 2.2. Chaque composant est testé automatiquement : axe, attributs ARIA et navigation au clavier. Score Lighthouse accessibilité : 100 %.",
    points: [
      "HTML natif d'abord, ARIA seulement quand c'est nécessaire.",
      "Gestion du focus et de la navigation clavier pour les motifs complexes (modale, onglets, liste déroulante).",
      "Next.js App Router et React 19 en TypeScript strict.",
      "ESLint avec jsx-a11y pour repérer les problèmes d'accessibilité pendant le développement.",
    ],
    demo: "https://kore-a11y-pierre.vercel.app/",
    code: "https://github.com/ItsLok0/Kore-A11y",
    captures: [
      {
        src: "/images/projets/kore-a11y-bureau.webp",
        alt: "Démo de Kore A11Y sur ordinateur : section « Bibliothèque d'Atomes » avec quatre composants, un bouton, un champ de saisie, une case à cocher et des badges d'état.",
        largeur: 1280,
        hauteur: 800,
        legende: "Composants de base sur ordinateur",
      },
      {
        src: "/images/projets/kore-a11y-mobile.webp",
        alt: "Démo de Kore A11Y sur mobile : section « Bibliothèque d'Atomes » avec les composants Button et Input les uns sous les autres.",
        largeur: 780,
        hauteur: 1688,
        legende: "Composants de base sur mobile",
      },
    ],
  },
  {
    slug: "url-shortener",
    titre: "URL Shortener",
    resume: "Application fullstack de raccourcissement de liens, avec authentification et statistiques de clics.",
    stack: ["Node.js", "Express", "PostgreSQL", "Prisma", "JWT", "Angular"],
    description:
      "Une application qui crée des liens courts personnalisés, redirige vers l'adresse d'origine et compte les clics, avec un tableau de bord de statistiques par lien et un espace connecté.",
    points: [
      "API REST avec Node.js et Express, gestion centralisée des erreurs et validation des données.",
      "Authentification JWT : inscription, connexion, routes protégées, mots de passe hachés.",
      "Modélisation des données avec Prisma et PostgreSQL : relations, migrations, agrégations.",
      "Front-end Angular : composants autonomes, formulaires réactifs, intercepteur HTTP, gardes de routes.",
    ],
    code: "https://github.com/ItsLok0/url-shorten",
  },
  {
    slug: "mini-dashboard",
    titre: "Mini Dashboard",
    resume: "Tableau de bord à widgets (météo, tâches, citation) avec mode sombre.",
    statut: "Première version en ligne, en cours",
    stack: ["Angular 21", "TypeScript", "SCSS"],
    description:
      "Un tableau de bord personnel composé de widgets : météo, liste de tâches et citation du jour, avec un mode sombre et une connexion.",
    points: [
      "Architecture Angular : composants et services.",
      "Intégration d'API externes.",
      "Organisation du SCSS en variables, base, mise en page et composants.",
    ],
    demo: "https://dashboard-pp-nine.vercel.app",
    code: "https://github.com/ItsLok0/Mini-Dashboard",
    captures: [
      {
        src: "/images/projets/mini-dashboard-bureau.webp",
        alt: "Page Météo de Mini Dashboard sur ordinateur, en mode sombre : température et ciel couvert à Lille, puis les prévisions toutes les trois heures.",
        largeur: 1400,
        hauteur: 1113,
        legende: "Page Météo sur ordinateur, mode sombre",
      },
      {
        src: "/images/projets/mini-dashboard-mobile.webp",
        alt: "Page Météo de Mini Dashboard sur mobile, en mode sombre : champ de recherche d'une ville, météo de Lille et début des prévisions.",
        largeur: 751,
        hauteur: 1218,
        legende: "Page Météo sur mobile",
      },
    ],
  },
];

/** Liens d'un projet, avec un texte explicite hors contexte (RGAA 6.1). */
export function liensDe(p: Projet): Lien[] {
  const liens: Lien[] = [];
  if (p.demo) liens.push({ texte: `Démo de ${p.titre}`, href: p.demo });
  if (p.code) liens.push({ texte: `Code source de ${p.titre}`, href: p.code });
  return liens;
}
