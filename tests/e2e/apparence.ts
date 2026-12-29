import type { Page } from "@playwright/test";

/** Choisit thème et/ou affichage. En grand format, ouvre d'abord le bouton « Apparence ». */
export async function choisir(page: Page, choix: { theme?: string; mode?: string }): Promise<void> {
  const bouton = page.getByRole("button", { name: "Apparence" });
  if ((await bouton.isVisible()) && (await bouton.getAttribute("aria-expanded")) !== "true") await bouton.click();
  if (choix.theme) await page.getByLabel("Thème").selectOption(choix.theme);
  if (choix.mode) await page.getByLabel("Affichage").selectOption(choix.mode);
}
