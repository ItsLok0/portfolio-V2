import { describe, expect, it } from "vitest";
import Contact from "../../src/pages/contact.astro";
import NotFound from "../../src/pages/404.astro";
import { renderPage, runAxe } from "./helpers";

const load = async (c: Parameters<typeof renderPage>[0]) => (await renderPage(c)).window.document;

describe("page Contact", () => {
  it("a une h1 « Contact » et marque la page courante", async () => {
    const doc = await load(Contact);
    expect([...doc.querySelectorAll("h1")].map((h) => h.textContent?.trim())).toEqual(["Contact"]);
    expect(doc.querySelector('nav [aria-current="page"]')?.textContent?.trim()).toBe("Contact");
  });

  // Pourquoi : un lien mailto au libellé explicite suffit, sans formulaire ni service tiers.
  it("propose l'e-mail en lien mailto avec un libellé explicite", async () => {
    const a = (await load(Contact)).querySelector('main a[href="mailto:pierre.parent.dev@gmail.com"]');
    expect(a?.textContent?.replace(/\s+/g, " ").trim()).toBe("Écrire à pierre.parent.dev@gmail.com");
  });

  it("propose le téléphone en lien tel: au format international", async () => {
    const a = (await load(Contact)).querySelector('main a[href^="tel:"]');
    expect(a?.getAttribute("href")).toBe("tel:+33787888408");
    expect(a?.textContent?.replace(/\s+/g, " ").trim()).toBe("Appeler le 07 87 88 84 08");
  });

  it("donne les liens LinkedIn et GitHub", async () => {
    const doc = await load(Contact);
    const hrefs = [...doc.querySelectorAll("main a")].map((a) => a.getAttribute("href"));
    expect(hrefs).toContain("https://www.linkedin.com/in/pierre-parent-dev/");
    expect(hrefs).toContain("https://github.com/ItsLok0");
  });

  it("n'a ni formulaire ni script tiers", async () => {
    const doc = await load(Contact);
    expect(doc.querySelector("form")).toBeNull();
    for (const s of doc.querySelectorAll("script[src]")) expect(s.getAttribute("src")).toMatch(/^\//);
  });

  it("indique la localisation Lille", async () => {
    expect((await load(Contact)).body.textContent).toContain("Lille");
  });

  it("n'a aucune violation axe", async () => {
    const r = await runAxe(await renderPage(Contact));
    expect(r.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});

describe("page 404", () => {
  it("explique l'erreur et propose le retour à l'accueil", async () => {
    const doc = await load(NotFound);
    expect(doc.querySelector("h1")?.textContent?.trim()).toBe("Page introuvable");
    expect(doc.querySelector('main a[href="/"]')?.textContent?.trim()).toBe("Retour à l'accueil");
  });

  it("n'a aucune violation axe", async () => {
    const r = await runAxe(await renderPage(NotFound));
    expect(r.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});
