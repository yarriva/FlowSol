// Shared setup for the browser checks (e2e, axe, walkthrough, measure).
// Serves the built site/ folder locally and launches Chromium:
//   - CHROME_PATH set (CI: the runner's preinstalled Chrome) -> playwright-core with that binary, no browser download;
//   - otherwise the playwright package and browser already installed in the agent environment.
// Build the site first: python3 infra/build_site.py
const http = require("http"), fs = require("fs"), path = require("path");

const ROOT = path.resolve(__dirname, "../../site");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json", ".xml": "application/xml", ".png": "image/png" };

function serve(port) {
  if (!fs.existsSync(path.join(ROOT, "index.html"))) throw new Error(`No built site at ${ROOT}. Run python3 infra/build_site.py first.`);
  return http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split("?")[0].split("#")[0]);
    if (p.endsWith("/")) p += "index.html";
    const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT)) { r.writeHead(403); r.end(); return; }
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" }); r.end(d); });
  }).listen(port);
}

async function launch() {
  if (process.env.CHROME_PATH) {
    const { chromium } = require("playwright-core");
    return chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
  }
  let pw; try { pw = require("playwright"); } catch { pw = require("playwright-core"); }
  return pw.chromium.launch();
}

const AXE = () => fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

module.exports = { ROOT, serve, launch, AXE };
