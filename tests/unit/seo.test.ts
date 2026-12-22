import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SITE_URL } from "../../src/config";
import { PROJETS } from "../../src/data/projets";
import Accueil from "../../src/pages/index.astro";
import Parcours from "../../src/pages/parcours.astro";
import Projets from "../../src/pages/projets/index.astro";
import Projet from "../../src/pages/projets/[slug].astro";
import Contact from "../../src/pages/contact.astro";
import { renderPage } from "./helpers";

const PAGES = [
  { path: "/", component: Accueil, options: {} },
  { path: "/parcours/", component: Parcours, options: {} },
  { path: "/projets/", component: Projets, options: {} },
  { path: "/contact/", component: Contact, options: {} },
  ...PROJETS.map((projet) => ({
    path: `/projets/${projet.slug}/`,
    component: Projet,
    options: { props: { projet } },
  })),
];

const docs = await Promise.all(
  PAGES.map(async (p) => ({ ...p, doc: (await renderPage(p.component, p.options)).window.document })),
);
const meta = (doc: Document, sel: string) => doc.querySelector(sel)?.getAttribute("content") ?? "";

describe("SEO de chaque page", () => {
  it("a un titre unique", () => {
    const titres = docs.map((d) => d.doc.title);
    expect(titres.every(Boolean)).toBe(true);
    expect(new Set(titres).size).toBe(titres.length);
  });

  it.each(docs)("$path : description de 160 caractères au plus, canonique et Open Graph", ({ doc, path }) => {
    const description = meta(doc, 'meta[name="description"]');
    expect(description.length).toBeGreaterThan(0);
    expect(description.length).toBeLessThanOrEqual(160);
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(`${SITE_URL}${path}`);
    expect(meta(doc, 'meta[property="og:title"]')).toBe(doc.title);
    expect(meta(doc, 'meta[property="og:description"]')).toBe(description);
    expect(meta(doc, 'meta[property="og:url"]')).toBe(`${SITE_URL}${path}`);
    expect(meta(doc, 'meta[property="og:locale"]')).toBe("fr_FR");
  });

  it("place les données structurées Person et WebSite sur l'accueil seulement", () => {
    const types = (d: Document) =>
      [...d.querySelectorAll('script[type="application/ld+json"]')].map((s) => JSON.parse(s.textContent ?? "")["@type"]);
    expect(types(docs[0]!.doc)).toEqual(["Person", "WebSite"]);
    expect(types(docs[1]!.doc)).toEqual([]);
    expect(types(docs[4]!.doc)).toEqual(["SoftwareSourceCode"]);
  });
});

describe("fichiers pour les robots", () => {
  const robots = readFileSync("public/robots.txt", "utf8");
  const llms = readFileSync("public/llms.txt", "utf8");

  it("robots.txt ne bloque aucun robot et référence le sitemap", () => {
    expect(robots).not.toMatch(/^\s*Disallow:\s*\S/im);
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap-index.xml`);
  });

  it("llms.txt liste chaque page principale avec une phrase", () => {
    for (const path of ["/", "/parcours/", "/projets/", "/contact/"]) {
      expect(llms).toMatch(new RegExp(`\\]\\(${SITE_URL.replace(/[.]/g, "\\.")}${path}\\): .+\\.`));
    }
    expect(llms).not.toMatch(/audit|certifi/i);
  });
});
