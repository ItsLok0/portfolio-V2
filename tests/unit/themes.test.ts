import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/** Rapport de contraste WCAG entre deux couleurs hexadécimales. */
function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const f = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r!) + 0.7152 * f(g!) + 0.0722 * f(b!);
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

const css = readFileSync("src/styles/themes.css", "utf8");
const THEMES = ["ivoire", "ambre", "cobalt", "sauge"];

function tokens(theme: string): Record<string, [string, string]> {
  const block = css.match(new RegExp(`\\[data-theme="${theme}"\\]\\s*\\{([^}]*)\\}`))?.[1] ?? "";
  const out: Record<string, [string, string]> = {};
  for (const m of block.matchAll(/--([\w-]+):\s*light-dark\((#[0-9a-fA-F]{6}),\s*(#[0-9a-fA-F]{6})\)/g)) {
    out[m[1]!] = [m[2]!, m[3]!];
  }
  return out;
}

describe("thèmes", () => {
  it.each(THEMES)("le thème %s définit les 6 couleurs en clair et sombre", (theme) => {
    expect(Object.keys(tokens(theme)).sort()).toEqual(["accent", "bg", "ink", "muted", "on-accent", "surface"]);
  });

  // Pourquoi : RGAA 3.2 / WCAG 1.4.3, texte ≥ 4,5:1 ; WCAG 1.4.11, focus et bordures ≥ 3:1.
  for (const theme of THEMES) {
    for (const [i, mode] of ["clair", "sombre"].entries()) {
      it(`${theme} ${mode} : contrastes AA`, () => {
        const t = tokens(theme);
        const c = (k: string) => t[k]![i]!;
        for (const fond of ["bg", "surface"]) {
          expect(contrast(c("ink"), c(fond))).toBeGreaterThanOrEqual(4.5);
          expect(contrast(c("muted"), c(fond))).toBeGreaterThanOrEqual(4.5);
          expect(contrast(c("accent"), c(fond))).toBeGreaterThanOrEqual(4.5);
        }
        expect(contrast(c("on-accent"), c("accent"))).toBeGreaterThanOrEqual(4.5);
      });
    }
  }

  it("le thème par défaut est ivoire", () => {
    const layout = readFileSync("src/layouts/BaseLayout.astro", "utf8");
    expect(layout).toMatch(/data-theme="ivoire"/);
  });

  it("le CSS respecte prefers-reduced-motion", () => {
    const global = readFileSync("src/styles/global.css", "utf8");
    expect(global).toMatch(/prefers-reduced-motion:\s*reduce/);
  });
});
