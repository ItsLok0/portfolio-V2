import { execSync } from "node:child_process";
import { describe, expect, it } from "vitest";

describe("aucun secret versionné", () => {
  it("aucun fichier suivi ne ressemble à un fichier de secrets", () => {
    const files = execSync("git ls-files", { encoding: "utf8" }).split("\n").filter(Boolean);
    const forbidden = files.filter(
      (f) =>
        /(^|\/)\.env(\.|$)/.test(f) && !f.endsWith(".env.example") ||
        /\.(pem|key|p12|pfx)$/.test(f) ||
        /(^|\/)id_rsa/.test(f),
    );
    expect(forbidden).toEqual([]);
  });
});
