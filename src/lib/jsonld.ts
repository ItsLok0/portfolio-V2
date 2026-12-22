import { SITE, SITE_URL } from "../config";
import type { Projet } from "../data/projets";

/** Domaines de compétence présentés comme acquis sur le site (voir src/data/parcours.ts). */
const COMPETENCES_ACQUISES = [
  "Développement web front-end",
  "Accessibilité numérique (RGAA, WCAG)",
  "HTML",
  "CSS",
  "TypeScript",
  "Angular",
  "React",
  "Next.js",
  "Astro",
];

const personId = `${SITE_URL}/#pierre-parent`;

export const absolute = (path: string) => new URL(path, SITE_URL).toString();

/** Personne : uniquement des faits présents dans src/config.ts et le contenu du site. */
export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": personId,
    name: SITE.name,
    url: SITE_URL,
    jobTitle: "Développeur web front-end",
    email: `mailto:${SITE.email}`,
    address: { "@type": "PostalAddress", addressLocality: SITE.locality, addressCountry: "FR" },
    knowsAbout: COMPETENCES_ACQUISES,
    knowsLanguage: ["fr", "en"],
    sameAs: [SITE.github, SITE.linkedin],
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: `${SITE.name}, développeur web front-end`,
    url: SITE_URL,
    inLanguage: "fr",
    author: { "@id": personId },
  };
}

export function projectJsonLd(projet: Projet) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: projet.titre,
    description: projet.resume,
    url: absolute(`/projets/${projet.slug}/`),
    inLanguage: "fr",
    ...(projet.code ? { codeRepository: projet.code } : {}),
    author: { "@id": personId },
  };
}

/** Sérialise pour une balise <script type="application/ld+json"> (neutralise « < »). */
export const serialize = (data: object) => JSON.stringify(data).replace(/</g, "\\u003c");
