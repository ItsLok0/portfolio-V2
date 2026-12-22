import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { SITE_URL } from "./src/config.ts";

export default defineConfig({
  site: SITE_URL,
  integrations: [sitemap({ filter: (page) => !page.includes("/404") })],
  // CSP stricte : aucun script ni style en ligne, tout est servi depuis le site.
  // Un seul fichier CSS : une requête de moins par page, et il reste en cache d'une page à l'autre.
  vite: { build: { assetsInlineLimit: 0, cssCodeSplit: false } },
  build: { inlineStylesheets: "never" },
});
