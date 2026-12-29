import { choisir } from "./apparence";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];
const PAGES = ["/contact/", "/page-inexistante/", "/parcours/", "/projets/", "/projets/template-avocat/", "/projets/kore-a11y/", "/projets/url-shortener/", "/projets/mini-dashboard/"];

for (const path of PAGES) {
  for (const mode of ["clair", "sombre"]) {
    test(`${path} : axe sans violation en ${mode}`, async ({ page }) => {
      await page.goto(path);
      await choisir(page, { mode: mode });
      const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    });
  }

  test(`${path} : lisible à 320 px sans défilement horizontal`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("une adresse inconnue affiche la page 404 avec un retour à l'accueil", async ({ page }) => {
  const res = await page.goto("/page-inexistante/");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page introuvable");
  await expect(page.getByRole("main").getByRole("link", { name: "Retour à l'accueil" })).toHaveAttribute("href", "/");
});
