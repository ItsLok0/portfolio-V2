import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import type { AxeResults } from "axe-core";
import { JSDOM } from "jsdom";

type Component = Parameters<AstroContainer["renderToString"]>[0];
type Options = Parameters<AstroContainer["renderToString"]>[1];

/** Rend un composant Astro (côté serveur) et renvoie un DOM jsdom de la page. */
export async function renderPage(component: Component, options: Options = {}): Promise<JSDOM> {
  const container = await AstroContainer.create();
  const html = await container.renderToString(component, options);
  return new JSDOM(html, { runScripts: "outside-only" });
}

const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");

/** Lance axe-core dans la fenêtre jsdom (WCAG 2.2 A/AA ; jsdom ne calcule pas les contrastes). */
export async function runAxe(dom: JSDOM): Promise<AxeResults> {
  const win = dom.window as unknown as { eval: (s: string) => void; axe: typeof import("axe-core") };
  win.eval(axeSource);
  return win.axe.run(dom.window.document.documentElement, {
    runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
    rules: { "color-contrast": { enabled: false } },
  });
}
