import { describe, expect, it } from "vitest";
import Liste from "../../src/pages/projets/index.astro";
import Detail from "../../src/pages/projets/[slug].astro";
import { PROJETS, liensDe } from "../../src/data/projets";
import { renderPage, runAxe } from "./helpers";

const text = (doc: Document) => doc.body.textContent?.replace(/\s+/g, " ") ?? "";
const detail = (slug: string) => {
  const projet = PROJETS.find((p) => p.slug === slug)!;
  return renderPage(Detail, { props: { projet }, params: { slug } });
};

describe("données projets", () => {
  it("n'invente aucun lien : URL Shortener n'a pas de démo", () => {
    expect(liensDe(PROJETS.find((p) => p.slug === "url-shortener")!).map((l) => l.texte)).toEqual([
      "Code source de URL Shortener",
    ]);
  });

  it("attribue Prisma et PostgreSQL à URL Shortener seulement", () => {
    for (const p of PROJETS) {
      const a = p.stack.join(" ") + p.description + p.points.join(" ");
      if (p.slug !== "url-shortener") expect(a).not.toMatch(/Prisma|PostgreSQL/);
    }
  });

  it("n'emploie ni « audit » ni nom de client", () => {
    const all = JSON.stringify(PROJETS).toLowerCase();
    for (const mot of ["audit", "aplim", "verneuil", "auchan", "firebase"]) expect(all).not.toContain(mot);
  });
});

describe("page /projets/", () => {
  it("a une h1 « Projets » et une carte par projet, avec lien vers sa page", async () => {
    const doc = (await renderPage(Liste)).window.document;
    expect([...doc.querySelectorAll("h1")].map((h) => h.textContent?.trim())).toEqual(["Projets"]);
    const cartes = [...doc.querySelectorAll("[data-projet]")];
    expect(cartes.map((c) => c.querySelector("h2")?.textContent?.trim())).toEqual(PROJETS.map((p) => p.titre));
    expect(cartes.map((c) => c.querySelector("h2 a")?.getAttribute("href"))).toEqual(
      PROJETS.map((p) => `/projets/${p.slug}/`),
    );
  });

  it("marque Projets comme page courante", async () => {
    const doc = (await renderPage(Liste)).window.document;
    expect(doc.querySelector('nav [aria-current="page"]')?.textContent?.trim()).toBe("Projets");
  });

  it("n'a aucune violation axe", async () => {
    const r = await runAxe(await renderPage(Liste));
    expect(r.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});

describe("page d'un projet", () => {
  it.each(PROJETS.map((p) => p.slug))("%s : h1 = titre, description et points", async (slug) => {
    const p = PROJETS.find((x) => x.slug === slug)!;
    const doc = (await detail(slug)).window.document;
    expect([...doc.querySelectorAll("h1")].map((h) => h.textContent?.trim())).toEqual([p.titre]);
    expect(text(doc)).toContain(p.description);
    expect(doc.querySelectorAll("[data-points] li")).toHaveLength(p.points.length);
  });

  it("affiche les liens externes existants avec rel et nom explicite", async () => {
    const doc = (await detail("kore-a11y")).window.document;
    const liens = [...doc.querySelectorAll("[data-liens] a")];
    expect(liens.map((a) => a.textContent?.trim())).toEqual(["Démo de Kore A11Y", "Code source de Kore A11Y"]);
    for (const a of liens) expect(a.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("propose un retour à la liste des projets", async () => {
    const doc = (await detail("mini-dashboard")).window.document;
    expect(doc.querySelector('main a[href="/projets/"]')?.textContent).toContain("Tous les projets");
    expect(text(doc)).toContain("Première version en ligne, en cours");
  });

  it("marque Projets comme page courante", async () => {
    const doc = (await detail("kore-a11y")).window.document;
    expect(doc.querySelector('nav [aria-current="page"]')?.textContent?.trim()).toBe("Projets");
  });

  it.each(PROJETS.map((p) => p.slug))("%s : aucune violation axe", async (slug) => {
    const r = await runAxe(await detail(slug));
    expect(r.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});
