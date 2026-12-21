import { describe, expect, it } from "vitest";
import { SITE, SITE_URL } from "../../src/config";

describe("config", () => {
  it("SITE_URL est une URL https sans slash final", () => {
    expect(SITE_URL.startsWith("https://")).toBe(true);
    expect(SITE_URL.endsWith("/")).toBe(false);
  });

  it("expose l'e-mail de contact", () => {
    expect(SITE.email).toBe("pierre.parent.dev@gmail.com");
  });

  it("affiche Lille comme localisation", () => {
    expect(SITE.locality).toBe("Lille");
  });
});
