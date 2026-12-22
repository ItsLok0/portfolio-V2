import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];
const PAGES = ["/parcours/", "/projets/", "/projets/kore-a11y/", "/projets/url-shortener/", "/projets/mini-dashboard/"];

for (const path of PAGES) {
  for (const mode of ["clair", "sombre"]) {
    test(`${path} : axe sans violation en ${mode}`, async ({ page }) => {
      await page.goto(path);
      await page.getByLabel("Affichage").selectOption(mode);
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
