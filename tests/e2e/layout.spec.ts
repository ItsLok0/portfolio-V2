import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];
const THEMES = ["ivoire", "ambre", "cobalt", "sauge"];

// Pourquoi : le lien d'évitement doit être le premier arrêt clavier et mener au contenu (RGAA 12.7).
test("Tab atteint d'abord le lien d'évitement, visible, qui mène au contenu", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Aller au contenu" });
  await expect(skip).toBeFocused();
  const box = await skip.boundingBox();
  expect(box && box.y >= 0).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.locator("main#contenu")).toBeFocused();
});

// Pourquoi : WCAG 2.4.7, chaque élément focusable doit montrer un indicateur visible.
test("chaque arrêt clavier du header a un contour de focus visible", async ({ page }) => {
  await page.goto("/");
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press("Tab");
    const outline = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const s = getComputedStyle(el);
      return { tag: el.tagName, style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
    });
    if (outline.tag === "BODY") break;
    expect(outline.style).not.toBe("none");
    expect(outline.width).toBeGreaterThanOrEqual(2);
  }
});

// Pourquoi : jsdom ne calcule pas les contrastes ; axe dans un vrai navigateur, chaque thème, clair et sombre.
for (const theme of THEMES) {
  for (const mode of ["clair", "sombre"]) {
    test(`axe sans violation : ${theme} ${mode}`, async ({ page }) => {
      await page.goto("/");
      await page.getByLabel("Thème").selectOption(theme);
      await page.getByLabel("Affichage").selectOption(mode);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await expect(page.locator("html")).toHaveAttribute("data-mode", mode);
      const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    });
  }
}

test("le choix de thème est mémorisé d'une page à l'autre", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Thème").selectOption("sauge");
  await page.getByLabel("Affichage").selectOption("sombre");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "sauge");
  await expect(page.locator("html")).toHaveAttribute("data-mode", "sombre");
  await expect(page.getByLabel("Thème")).toHaveValue("sauge");
});

test("une valeur inconnue en stockage retombe sur ivoire", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("pp-theme", "inconnu"));
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "ivoire");
});

// Pourquoi : WCAG 1.4.10 (reflow), pas de défilement horizontal à 320 px (équivaut au zoom 400 %).
test("à 320 px de large, aucun défilement horizontal", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(results.violations).toEqual([]);
});

test.describe("sans JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("le menu reste utilisable et le sélecteur de thème est masqué", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Menu principal" });
    await expect(nav.getByRole("link")).toHaveText(["Accueil", "Parcours", "Projets", "Contact"]);
    await expect(page.locator("[data-theme-switcher]")).toBeHidden();
  });
});

// Non-régression : la flèche native débordait du champ (Safari). Les listes sont dessinées en CSS.
test("les listes du header ont une flèche dessinée, centrée, avec une marge à droite", async ({ page }) => {
  await page.goto("/");
  for (const name of ["Thème", "Affichage"]) {
    const s = await page.getByLabel(name).evaluate((el) => {
      const c = getComputedStyle(el);
      return { appearance: c.appearance, padRight: parseFloat(c.paddingRight), height: el.getBoundingClientRect().height, posY: c.backgroundPositionY };
    });
    expect(s.appearance).toBe("none");
    expect(s.padRight).toBeGreaterThanOrEqual(32);
    expect(s.height).toBeGreaterThanOrEqual(44);
    expect(s.posY).toContain("50%");
  }
});
