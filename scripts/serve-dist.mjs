// Serveur statique minimal pour les tests e2e (premier plan, sans dépendance).
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { extname, join, normalize } from "node:path";

const root = join(process.cwd(), "dist");
// Applique les en-têtes de vercel.json, pour tester ce que Vercel enverra.
const config = JSON.parse(readFileSync(join(process.cwd(), "vercel.json"), "utf8"));
// Seules les règles dont la source correspond à l'adresse demandée s'appliquent.
const headersFor = (path) =>
  Object.fromEntries(
    config.headers
      .filter((h) => new RegExp(`^${h.source}$`).test(path))
      .flatMap((h) => h.headers.map(({ key, value }) => [key, value])),
  );
const port = Number(process.env.PORT ?? 4321);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
};

createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname));
  const candidates = path.endsWith("/")
    ? [join(root, path, "index.html")]
    : [join(root, path), join(root, path, "index.html")];
  for (const file of candidates) {
    if (!file.startsWith(root)) break;
    try {
      const body = await readFile(file);
      res.writeHead(200, { ...headersFor(path), "Content-Type": types[extname(file)] ?? "application/octet-stream" });
      return res.end(body);
    } catch {}
  }
  // Comme Vercel : une adresse inconnue reçoit la page 404 du site.
  try {
    const page = await readFile(join(root, "404.html"));
    res.writeHead(404, { ...headersFor(path), "Content-Type": types[".html"] });
    res.end(page);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("404");
  }
}).listen(port, () => console.log(`http://localhost:${port}`));
