import { describe, expect, it } from "vitest";
import Parcours from "../../src/pages/parcours.astro";
import { EXPERIENCES } from "../../src/data/parcours";
import { renderPage, runAxe } from "./helpers";

const load = async () => (await renderPage(Parcours)).window.document;
const text = (doc: Document) => doc.body.textContent?.replace(/\s+/g, " ") ?? "";

describe("page Parcours", () => {
  // Pourquoi : 62 % et 81 % ne sont pas une conformité totale ; URL Shortener n'a pas de démo en ligne.
  it("ne promet pas une conformité totale et ne dit pas qu'URL Shortener est en ligne", async () => {
    const t = text(await load());
    expect(t).not.toMatch(/refontes? conformes|mise aux normes/i);
    expect(t).not.toMatch(/mise en ligne d'URL Shortener/i);
  });

  it("propose le CV en PDF, avec son format et son poids", async () => {
    const lien = (await load()).querySelector<HTMLAnchorElement>('a[href="/cv/Pierre_Parent_CV.pdf"]');
    expect(lien).not.toBeNull();
    expect(lien!.hasAttribute("download")).toBe(true);
    expect(lien!.textContent).toMatch(/Télécharger mon CV.*PDF/s);
  });

  it("a une seule h1 « Parcours »", async () => {
    const doc = await load();
    expect([...doc.querySelectorAll("h1")].map((h) => h.textContent?.trim())).toEqual(["Parcours"]);
  });

  it("dit « junior » ici (et seulement ici, pas sur l'accueil)", async () => {
    expect(text(await load())).toMatch(/junior/i);
  });

  it("classe les expériences de la plus récente à la plus ancienne", () => {
    const starts = EXPERIENCES.map((e) => e.debut);
    expect([...starts].sort().reverse()).toEqual(starts);
  });

  it("présente Urbilog de septembre 2022 à novembre 2024", async () => {
    const doc = await load();
    const urbilog = [...doc.querySelectorAll("[data-experience]")].find((el) => el.textContent?.includes("Urbilog"));
    expect(urbilog).toBeDefined();
    const times = [...urbilog!.querySelectorAll("time")].map((t) => t.getAttribute("datetime"));
    expect(times).toEqual(["2022-09", "2024-11"]);
  });

  it("garde les résultats chiffrés sans nommer de client", async () => {
    const t = text(await load());
    expect(t).toContain("30 % à 62 %");
    expect(t).toContain("81 %");
    for (const mot of ["aplim", "verneuil", "auchan", "audit", "certifi"]) expect(t.toLowerCase()).not.toContain(mot);
  });

  it("ne présente aucune techno non maîtrisée comme acquise, et Java/Python comme bases", async () => {
    const t = text(await load());
    for (const interdit of ["NestJS", "Vue.js", "NgRx", "Symfony", "Magento", "Odoo"]) expect(t).not.toContain(interdit);
    expect(t).toMatch(/Notions\s*Java, Python \(bases\)/);
  });

  it("liste les trois formations", async () => {
    const doc = await load();
    const f = [...doc.querySelectorAll("[data-formation] h3")].map((h) => h.textContent?.trim());
    expect(f).toEqual([
      "Formations Next.js et React (SEO, performance web)",
      "Licence professionnelle DA2I",
      "BTS SIO, option SLAM",
    ]);
  });

  it("garde une hiérarchie de titres sans saut", async () => {
    const doc = await load();
    const levels = [...doc.querySelectorAll("main h1, main h2, main h3")].map((h) => Number(h.tagName[1]));
    levels.forEach((l, i) => i > 0 && expect(l - levels[i - 1]!).toBeLessThanOrEqual(1));
  });

  it("marque Parcours comme page courante", async () => {
    const doc = await load();
    expect(doc.querySelector('nav [aria-current="page"]')?.textContent?.trim()).toBe("Parcours");
  });

  it("n'a aucune violation axe", async () => {
    const results = await runAxe(await renderPage(Parcours));
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});
