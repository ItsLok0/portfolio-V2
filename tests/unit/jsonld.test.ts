import { describe, expect, it } from "vitest";
import { SITE, SITE_URL } from "../../src/config";
import { PROJETS } from "../../src/data/projets";
import { personJsonLd, projectJsonLd, serialize, websiteJsonLd } from "../../src/lib/jsonld";

// Pourquoi : les données structurées ne doivent contenir aucun fait absent du contenu réel.
const INTERDITS = /NestJS|Vue|NgRx|Symfony|Magento|Odoo|Java\b|Python|certifi|audit|Firebase|Prisma|PostgreSQL/i;

describe("JSON-LD Person", () => {
  const person = personJsonLd();
  it("reprend uniquement les coordonnées de src/config.ts", () => {
    expect(person["@type"]).toBe("Person");
    expect(person.name).toBe(SITE.name);
    expect(person.url).toBe(SITE_URL);
    expect(person.email).toBe(`mailto:${SITE.email}`);
    expect(person.address.addressLocality).toBe(SITE.locality);
    expect(person.sameAs).toEqual([SITE.github, SITE.linkedin]);
  });
  it("n'invente ni diplôme, ni client, ni compétence interdite", () => {
    const json = JSON.stringify(person);
    expect(json).not.toMatch(INTERDITS);
    expect(person).not.toHaveProperty("alumniOf");
    expect(person).not.toHaveProperty("telephone");
  });
});

describe("JSON-LD WebSite et projets", () => {
  it("décrit un site en français", () => {
    expect(websiteJsonLd().inLanguage).toBe("fr");
    expect(websiteJsonLd().url).toBe(SITE_URL);
  });
  it.each(PROJETS)("projet $slug : URL canonique et dépôt réels", (projet) => {
    const data = projectJsonLd(projet);
    expect(data.url).toBe(`${SITE_URL}/projets/${projet.slug}/`);
    expect(data.codeRepository).toBe(projet.code);
    expect(JSON.stringify(data)).not.toMatch(/audit|certifi/i);
  });
  it("neutralise « < » pour l'insertion dans une balise script", () => {
    expect(serialize({ a: "</script>" })).not.toContain("<");
  });
});
