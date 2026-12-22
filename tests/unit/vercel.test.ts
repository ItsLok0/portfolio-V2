import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const config = JSON.parse(readFileSync("vercel.json", "utf8"));
const headers: Record<string, string> = Object.fromEntries(
  config.headers.flatMap((h: { headers: { key: string; value: string }[] }) => h.headers.map((x) => [x.key, x.value])),
);

describe("en-têtes de sécurité (vercel.json)", () => {
  it("définit les en-têtes attendus", () => {
    for (const key of [
      "Content-Security-Policy",
      "X-Content-Type-Options",
      "X-Frame-Options",
      "Referrer-Policy",
      "Permissions-Policy",
    ]) {
      expect(headers[key], key).toBeTruthy();
    }
    expect(headers["X-Content-Type-Options"]).toBe("nosniff");
  });

  it("a une CSP stricte : rien en ligne, rien de tiers", () => {
    const csp = headers["Content-Security-Policy"];
    expect(csp).not.toMatch(/unsafe-inline|unsafe-eval|https?:|\*/);
    for (const d of ["default-src 'none'", "script-src 'self'", "style-src 'self'", "frame-ancestors 'none'", "object-src 'none'", "base-uri 'none'"]) {
      expect(csp).toContain(d);
    }
  });
});
