// Serveur statique minimal pour les tests e2e (premier plan, sans dépendance).
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const root = join(process.cwd(), "dist");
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
      res.writeHead(200, { "Content-Type": types[extname(file)] ?? "application/octet-stream" });
      return res.end(body);
    } catch {}
  }
  // Comme Vercel : une adresse inconnue reçoit la page 404 du site.
  try {
    const page = await readFile(join(root, "404.html"));
    res.writeHead(404, { "Content-Type": types[".html"] });
    res.end(page);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("404");
  }
}).listen(port, () => console.log(`http://localhost:${port}`));
