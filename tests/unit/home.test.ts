import { describe, expect, it } from "vitest";
import Home from "../../src/pages/index.astro";
import { PROJETS } from "../../src/data/projets";
import { renderPage, runAxe } from "./helpers";

const load = async () => (await renderPage(Home)).window.document;
const text = (doc: Document) => doc.body.textContent?.replace(/\s+/g, " ") ?? "";

describe("page d'accueil", () => {
  it("a une seule h1 qui nomme Pierre et ses technos principales", async () => {
    const doc = await load();
    const h1s = doc.querySelectorAll("h1");
    expect(h1s).toHaveLength(1);
    expect(h1s[0]?.textContent?.replace(/\s+/g, " ").trim()).toBe(
      "Pierre Parent, développeur web front-end (Angular, React/Next.js, Astro)",
    );
  });

  it("affiche l'accroche validée", async () => {
    expect(text(await load())).toContain("Sites rapides, accessibles dès la conception, modifiables par le client.");
  });

  it("affiche le bandeau de disponibilité exact", async () => {
    const doc = await load();
    expect(doc.querySelector("[data-disponibilite]")?.textContent?.replace(/\s+/g, " ").trim()).toBe(
      "Disponible immédiatement · CDI · Hauts-de-France ou télétravail",
    );
  });

  it("liste les technologies en texte, sans techno non maîtrisée", async () => {
    const doc = await load();
    const items = [...doc.querySelectorAll("[data-technos] li")].map((li) => li.textContent?.trim());
    expect(items).toEqual(["Angular", "React", "Next.js", "TypeScript", "Astro", "Node.js", "PHP", "SQL"]);
    const t = text(doc);
    for (const interdit of ["NestJS", "Vue.js", "NgRx", "Symfony", "Magento", "Odoo"]) expect(t).not.toContain(interdit);
  });

  it("propose les deux chemins : parcours (recruteur) et contact (client)", async () => {
    const doc = await load();
    const cta = [...doc.querySelectorAll("[data-cta] a")].map((a) => [a.textContent?.trim(), a.getAttribute("href")]);
    expect(cta).toEqual([
      ["Voir mon parcours", "/parcours/"],
      ["Me contacter", "/contact/"],
    ]);
  });

  it("montre exactement les trois résultats chiffrés autorisés", async () => {
    const doc = await load();
    const values = [...doc.querySelectorAll("[data-preuve] [data-valeur]")].map((v) => v.textContent?.trim());
    expect(values).toEqual(["30 % → 62 %", "81 %", "100 %"]);
    expect(text(doc)).toContain("Lighthouse accessibilité");
  });

  // Pourquoi : règle de Pierre, aucun nom de client ni le mot « audit » sur le site.
  it("ne cite aucun client et n'emploie pas le mot audit", async () => {
    const t = text(await load()).toLowerCase();
    for (const mot of ["aplim", "verneuil", "auchan", "audit", "certifi"]) expect(t).not.toContain(mot);
  });

  it("présente les quatre projets avec un lien seulement s'il existe", async () => {
    const doc = await load();
    const titres = [...doc.querySelectorAll("[data-projet] h3")].map((h) => h.textContent?.trim());
    expect(titres).toEqual(["Template de site d'avocat", "Kore A11Y", "URL Shortener", "Mini Dashboard"]);
    expect(text(doc)).toContain("Première version en ligne, en cours");
    for (const a of doc.querySelectorAll("[data-projet] .links a")) {
      expect(a.getAttribute("href")).toMatch(/^https:\/\//);
      expect(a.textContent?.trim().length).toBeGreaterThan(0);
      expect(a.getAttribute("rel")).toBe("noopener noreferrer");
    }
    const shortener = [...doc.querySelectorAll("[data-projet]")][2]!;
    expect([...shortener.querySelectorAll(".links a")].map((a) => a.textContent?.trim())).toEqual(["Code source de URL Shortener"]);
  });

  it("renvoie le titre de chaque projet vers sa fiche", async () => {
    const doc = await load();
    const hrefs = [...doc.querySelectorAll("[data-projet] h3 a")].map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(PROJETS.map((p) => `/projets/${p.slug}/`));
  });

  it("ne promet pas de refontes « conformes »", async () => {
    expect(text(await load())).not.toMatch(/refontes? conformes/i);
  });

  it("garde une hiérarchie de titres sans saut (h1 puis h2 puis h3)", async () => {
    const doc = await load();
    const levels = [...doc.querySelectorAll("main h1, main h2, main h3")].map((h) => Number(h.tagName[1]));
    levels.forEach((l, i) => i > 0 && expect(l - levels[i - 1]!).toBeLessThanOrEqual(1));
  });

  it("n'a aucune violation axe", async () => {
    const results = await runAxe(await renderPage(Home));
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});
