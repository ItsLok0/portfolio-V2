import { choisir } from "./apparence";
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
      await choisir(page, { theme, mode });
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await expect(page.locator("html")).toHaveAttribute("data-mode", mode);
      const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    });
  }
}

test("le choix de thème est mémorisé d'une page à l'autre", async ({ page }) => {
  await page.goto("/");
  await choisir(page, { theme: "sauge", mode: "sombre" });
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
  await choisir(page, {}); // ouvre le bouton « Apparence » en grand format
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

// Pourquoi : menu burger en petit format, accessible au clavier (WCAG 2.1.1, 4.1.2), sans saut au chargement.
test.describe("menu burger mobile", () => {
  test.use({ viewport: { width: 375, height: 700 } });

  test("replié au chargement, s'ouvre au clavier, Échap ferme et rend le focus", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Menu principal" });
    const bouton = page.getByRole("button", { name: "Menu" });
    await expect(bouton).toHaveAttribute("aria-expanded", "false");
    await expect(nav.getByRole("link", { name: "Projets" })).toBeHidden();
    await bouton.focus();
    await page.keyboard.press("Enter");
    await expect(bouton).toHaveAttribute("aria-expanded", "true");
    await expect(nav.getByRole("link", { name: "Projets" })).toBeVisible();
    await expect(page.getByLabel("Thème")).toBeVisible();
    const axe = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(axe.violations).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(bouton).toHaveAttribute("aria-expanded", "false");
    await expect(bouton).toBeFocused();
  });

  test("sans JavaScript, la navigation reste visible", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 700 } });
    const page = await ctx.newPage();
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Menu principal" });
    await expect(nav.getByRole("link", { name: "Projets" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Menu" })).toBeHidden();
    await ctx.close();
  });
});

// Pourquoi : en-tête fixe, menu ouvert plein écran, page figée et inerte derrière (WCAG 2.1.1, 2.4.11).
test("l'en-tête reste en haut au défilement", async ({ page }) => {
  await page.goto("/projets/");
  await page.evaluate(() => window.scrollTo(0, 600));
  const top = await page.locator(".site-header").evaluate((el) => el.getBoundingClientRect().top);
  expect(top).toBe(0);
});

test.describe("menu burger plein écran", () => {
  test.use({ viewport: { width: 375, height: 700 } });

  test("ouvert : couvre la page, bloque le défilement, rend le reste inerte", async ({ page }) => {
    await page.goto("/projets/");
    await page.evaluate(() => window.scrollTo(0, 300));
    expect(await page.evaluate(() => window.scrollY)).toBe(300);
    const bouton = page.getByRole("button", { name: "Menu" });
    // Clic à la souris : locator.click() fait défiler la page vers la position d'origine du bouton fixe.
    const b = (await bouton.boundingBox())!;
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    const panneau = page.locator("#panneau-menu");
    const box = await panneau.boundingBox();
    expect(box).toMatchObject({ x: 0, y: 0, width: 375, height: 700 });
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe("hidden");
    expect(await page.locator("main").evaluate((el) => (el as HTMLElement).inert)).toBe(true);
    await page.keyboard.press("Escape");
    expect(await page.locator("main").evaluate((el) => (el as HTMLElement).inert)).toBe(false);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe("visible");
    expect(await page.evaluate(() => window.scrollY)).toBe(300);
  });
});

// Pourquoi : un geste tactile ne doit pas faire défiler la page derrière le menu ouvert (WebKit compris).
test.describe("menu burger tactile", () => {
  test.use({ viewport: { width: 375, height: 700 }, hasTouch: true, isMobile: true });

  test("un geste tactile ne fait pas défiler la page derrière le menu ouvert", async ({ page, context }) => {
    await page.goto("/parcours/");
    await page.getByRole("button", { name: "Menu" }).tap();
    const cdp = await context.newCDPSession(page);
    await cdp.send("Input.synthesizeScrollGesture", { x: 200, y: 600, yDistance: -400, gestureSourceType: "touch" });
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    // touchmove annulé quand le panneau n'a rien à défiler
    const annule = await page.evaluate(() => {
      const ev = new TouchEvent("touchmove", { cancelable: true, bubbles: true });
      document.body.dispatchEvent(ev);
      return ev.defaultPrevented;
    });
    expect(annule).toBe(true);
  });
});

// Pourquoi : page défilée puis menu ouvert, le bouton de fermeture doit rester visible et utilisable (WCAG 2.4.11).
for (const taille of [
  { nom: "téléphone", width: 375, height: 700 },
  { nom: "petit écran", width: 320, height: 480 },
  { nom: "paysage", width: 700, height: 320 },
]) {
  test(`page défilée, menu ouvert : le bouton de fermeture reste visible (${taille.nom})`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: taille.width, height: taille.height } });
    const page = await ctx.newPage();
    await page.goto("/parcours/");
    await page.evaluate(() => window.scrollTo(0, 800));
    const avant = await page.evaluate(() => [window.scrollY, document.documentElement.scrollHeight]);
    const bouton = page.getByRole("button", { name: "Menu" });
    const b = (await bouton.boundingBox())!;
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    await expect(bouton).toHaveAttribute("aria-expanded", "true");
    const box = (await bouton.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(taille.height);
    expect(box.x + box.width).toBeLessThanOrEqual(taille.width);
    // Le bouton est bien celui qui reçoit le clic (rien ne le recouvre).
    expect(await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest("button")?.className ?? "", [box.x + 10, box.y + 10])).toContain("menu-toggle");
    expect(await page.evaluate(() => [window.scrollY, document.documentElement.scrollHeight])).toEqual(avant);
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(bouton).toHaveAttribute("aria-expanded", "false");
    expect(await page.evaluate(() => window.scrollY)).toBe(800);
    await ctx.close();
  });
}

// Pourquoi : sur ordinateur, Thème et Affichage sont regroupés sous un seul bouton (clavier, WCAG 2.1.1, 4.1.2).
test("grand format : un seul bouton Apparence ouvre les deux listes, Échap les ferme", async ({ page }) => {
  await page.goto("/");
  const bouton = page.getByRole("button", { name: "Apparence" });
  await expect(bouton).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByLabel("Thème")).toBeHidden();
  await bouton.click();
  await expect(bouton).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByLabel("Thème")).toBeVisible();
  await expect(page.getByLabel("Affichage")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(bouton).toHaveAttribute("aria-expanded", "false");
  await expect(bouton).toBeFocused();
  await expect(page.getByLabel("Thème")).toBeHidden();
});

test("petit format : pas de bouton Apparence, les listes restent dans le menu", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Apparence" })).toBeHidden();
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.getByLabel("Thème")).toBeVisible();
});
