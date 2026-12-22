import { describe, expect, it } from "vitest";
import BaseLayout from "../../src/layouts/BaseLayout.astro";
import { renderPage, runAxe } from "./helpers";

const options = (path: string) => ({
  props: { title: "Titre de test", description: "Description de test", path },
  slots: { default: "<h1>Titre principal</h1><p>Contenu</p>" },
});
const render = async (path = "/") => (await renderPage(BaseLayout, options(path))).window.document;

describe("BaseLayout", () => {
  it("déclare la langue française", async () => {
    const doc = await render();
    expect(doc.documentElement.getAttribute("lang")).toBe("fr");
  });

  it("utilise le titre et la description fournis", async () => {
    const doc = await render();
    expect(doc.title).toBe("Titre de test");
    expect(doc.querySelector('meta[name="description"]')?.getAttribute("content")).toBe("Description de test");
  });

  // Pourquoi : RGAA 12.7, le lien d'évitement doit être le premier élément atteint au clavier.
  it("place le lien d'évitement en premier élément focusable, vers le contenu", async () => {
    const doc = await render();
    const first = doc.querySelector("a[href], button, select, input, [tabindex]");
    expect(first?.textContent?.trim()).toBe("Aller au contenu");
    expect(first?.getAttribute("href")).toBe("#contenu");
    expect(doc.querySelector("main#contenu")).not.toBeNull();
  });

  it("a une seule région header, nav principale, main et footer", async () => {
    const doc = await render();
    expect(doc.querySelectorAll("header")).toHaveLength(1);
    expect(doc.querySelectorAll("main")).toHaveLength(1);
    expect(doc.querySelectorAll('nav[aria-label="Menu principal"]')).toHaveLength(1);
    expect(doc.querySelectorAll("footer")).toHaveLength(1);
  });

  it("garde une seule h1 (celle de la page)", async () => {
    const doc = await render();
    expect(doc.querySelectorAll("h1")).toHaveLength(1);
  });

  it("liste les liens du menu dans l'ordre prévu, sans « Travailler avec moi » pour l'instant", async () => {
    const doc = await render();
    const labels = [...doc.querySelectorAll('nav[aria-label="Menu principal"] a')].map((a) => a.textContent?.trim());
    expect(labels).toEqual(["Accueil", "Parcours", "Projets", "Contact"]);
  });

  // Pourquoi : RGAA 12.3, la page courante doit être signalée autrement que visuellement.
  it("marque la page courante avec aria-current", async () => {
    const doc = await render("/projets/");
    const current = doc.querySelectorAll('nav[aria-label="Menu principal"] [aria-current="page"]');
    expect(current).toHaveLength(1);
    expect(current[0]?.textContent?.trim()).toBe("Projets");
  });

  it("n'affiche le sélecteur de thème qu'une fois le JavaScript chargé (hidden par défaut)", async () => {
    const doc = await render();
    const switcher = doc.querySelector("[data-theme-switcher]");
    expect(switcher?.hasAttribute("hidden")).toBe(true);
  });

  it("donne un nom accessible aux deux listes du sélecteur", async () => {
    const doc = await render();
    for (const id of ["choix-theme", "choix-mode"]) {
      const select = doc.getElementById(id);
      expect(select?.tagName).toBe("SELECT");
      expect(doc.querySelector(`label[for="${id}"]`)?.textContent?.trim()).toBeTruthy();
    }
  });

  it("propose les 4 thèmes et 3 modes", async () => {
    const doc = await render();
    const themes = [...doc.querySelectorAll("#choix-theme option")].map((o) => (o as HTMLOptionElement).value);
    const modes = [...doc.querySelectorAll("#choix-mode option")].map((o) => (o as HTMLOptionElement).value);
    expect(themes).toEqual(["ivoire", "ambre", "cobalt", "sauge"]);
    expect(modes).toEqual(["systeme", "clair", "sombre"]);
  });

  it("n'a aucune violation axe", async () => {
    const results = await runAxe(await renderPage(BaseLayout, options("/")));
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});
