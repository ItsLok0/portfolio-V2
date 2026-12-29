import { choisir } from "./apparence";
import { expect, test } from "@playwright/test";

const PAGES = ["/", "/parcours/", "/projets/", "/projets/kore-a11y/", "/contact/", "/page-inexistante/"];

test("les en-têtes de sécurité sont envoyés", async ({ request }) => {
  const res = await request.get("/");
  const h = res.headers();
  expect(h["content-security-policy"]).toContain("default-src 'none'");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["x-frame-options"]).toBe("DENY");
  expect(h["referrer-policy"]).toBeTruthy();
  expect(h["permissions-policy"]).toBeTruthy();
});

test("les fichiers générés sont mis en cache un an, les pages jamais figées", async ({ request, page }) => {
  const urls: string[] = [];
  page.on("request", (r) => (r.url().includes("/_astro/") ? urls.push(r.url()) : undefined));
  await page.goto("/");
  expect(urls.length).toBeGreaterThan(0);
  for (const url of urls) {
    expect((await request.get(url)).headers()["cache-control"], url).toContain("immutable");
  }
  expect((await request.get("/")).headers()["cache-control"]).toBeUndefined();
});

for (const path of PAGES) {
  test(`${path} : aucune violation de CSP, aucune ressource tierce`, async ({ page, baseURL }) => {
    const violations: string[] = [];
    const tierces: string[] = [];
    await page.addInitScript(() => {
      document.addEventListener("securitypolicyviolation", (e) =>
        console.error(`CSP: ${e.violatedDirective} ${e.blockedURI}`),
      );
    });
    page.on("console", (m) => m.text().startsWith("CSP:") || /Content Security Policy/i.test(m.text()) ? violations.push(m.text()) : undefined);
    page.on("request", (r) => {
      if (r.url().startsWith("data:")) return;
      if (new URL(r.url()).origin !== new URL(baseURL ?? "http://localhost:4321").origin) tierces.push(r.url());
    });
    await page.goto(path);
    await choisir(page, { mode: "sombre" }); // le script du thème doit fonctionner sous CSP
    await expect(page.locator("html")).toHaveAttribute("data-mode", "sombre");
    expect(violations).toEqual([]);
    expect(tierces).toEqual([]);
  });
}

test("robots.txt, llms.txt et sitemap sont servis", async ({ request }) => {
  for (const f of ["/robots.txt", "/llms.txt", "/sitemap-index.xml", "/sitemap-0.xml"]) {
    expect((await request.get(f)).status(), f).toBe(200);
  }
  const sitemap = await (await request.get("/sitemap-0.xml")).text();
  expect(sitemap).not.toContain("/404");
});
