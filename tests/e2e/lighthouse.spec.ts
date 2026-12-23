import { chromium, expect, test } from "@playwright/test";
import lighthouse from "lighthouse";

// Seuil du plan : 95 minimum sur chaque catégorie (objectif 100).
const SEUIL = 0.95;
// Toutes les pages du site (la 404 est exclue : Lighthouse refuse une page en erreur HTTP).
const PAGES = ["/", "/parcours/", "/projets/", "/projets/template-avocat/", "/projets/kore-a11y/", "/projets/url-shortener/", "/projets/mini-dashboard/", "/contact/"];
const PORT = 9333;

test.describe("Lighthouse", () => {
  test.skip(({ browserName }) => browserName !== "chromium", "Lighthouse exige Chromium");
  test.setTimeout(120_000);
  // Lighthouse rate parfois la mesure (aucun affichage détecté, score 0) : une reprise suffit.
  test.describe.configure({ retries: 1 });

  for (const path of PAGES) {
    test(`${path} : au moins 95 partout`, async ({ baseURL }, testInfo) => {
      const browser = await chromium.launch({
        args: [`--remote-debugging-port=${PORT}`],
        ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}),
        ...(process.env.PW_EXECUTABLE ? { executablePath: process.env.PW_EXECUTABLE } : {}),
      });
      try {
        const result = await lighthouse(`${baseURL}${path}`, {
          port: PORT,
          output: "json",
          logLevel: "error",
          onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
        });
        const scores = Object.fromEntries(
          Object.entries(result?.lhr.categories ?? {}).map(([id, c]) => [id, c.score ?? 0]),
        );
        testInfo.annotations.push({ type: "scores", description: JSON.stringify(scores) });
        // Mesures détaillées, utiles pour comprendre un score trop bas.
        const audits = result?.lhr.audits ?? {};
        const mesures = ["first-contentful-paint", "largest-contentful-paint", "total-blocking-time", "cumulative-layout-shift", "speed-index"]
          .map((id) => `${id}=${audits[id]?.displayValue ?? "?"}`)
          .join(", ");
        const decalages = ((audits["layout-shifts"]?.details as { items?: { node?: { snippet?: string }; score?: number }[] } | undefined)?.items ?? [])
          .map((i) => `${i.node?.snippet?.slice(0, 80) ?? "?"}:${i.score?.toFixed(3)}`)
          .join(" | ");
        if (decalages) testInfo.annotations.push({ type: "decalages", description: decalages });
        for (const [categorie, score] of Object.entries(scores)) {
          expect(score, `${categorie} (${mesures}; décalages: ${decalages})`).toBeGreaterThanOrEqual(SEUIL);
        }
      } finally {
        await browser.close();
      }
    });
  }
});
