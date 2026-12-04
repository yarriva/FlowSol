// Accessibility gate (axe-core, WCAG 2.1 A/AA + best practice) for the product page, the guides and every sandbox page,
// at desktop (1280) and phone (390) widths, plus horizontal overflow, page errors and console errors (for example a missing file). Exits 1 on any finding.
// The concepts at /concepts/ are kept unchanged as alternatives (D22) and are not gated here (BLOCKERS A11Y-F).
// Runs in CI (job "browser") and locally: python3 infra/build_site.py && node app/test/a11y-browser.cjs
const { serve, launch, AXE } = require("./browser-common.cjs");
const PORT = 8134, B = `http://localhost:${PORT}/`;
const SITE = ["index.html", "guide-creators.html", "guide-supporters.html", "guide-deploy.html", "tool-amounts.html", "kit.html"];
const APP = ["app/index.html", "app/play.html", "app/console.html", "app/support.html", "app/say.html", "app/compare.html", "app/check.html", "app/safeguard.html"];
const TODAY_PAGES = ["app/console.html", "app/support.html", "app/say.html"]; // the same pages again, with a 0.1.68 project
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"];

(async () => {
  const srv = serve(PORT), b = await launch(), axe = AXE(), out = {}; let bad = 0;
  for (const [w, h] of [[1280, 1000], [390, 844]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } }), p = await ctx.newPage(), errs = [];
    p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => { if (m.type() === "error") errs.push(`${m.text()} @ ${m.location().url || p.url()}`); }); p.on("dialog", (d) => d.accept());
    // a project with history, so the console and supporter app show their full content
    await p.goto(B + "app/play.html"); await p.click('[data-id="silent"]'); await p.waitForURL(/support/, { timeout: 60000 }); await p.waitForSelector(".playbar");
    // I10-2: then the pages that adapt to a project on today's live contract (0.1.68), with that project loaded
    const runs = [...SITE, ...APP].map((pg) => [pg, ""]).concat(TODAY_PAGES.map((pg) => [pg, "today"]));
    for (const [pg, phase] of runs) {
      if (phase === "today" && !p.url().includes("today=1")) { await p.goto(B + "app/play.html"); await p.click('[data-id="today"]'); await p.waitForURL(/console/, { timeout: 60000 }); await p.waitForSelector(".playbar"); await p.goto(B + "app/support.html?today=1"); await p.waitForSelector("#today-money"); }
      const key = phase ? `${pg} (0.1.68 project)` : pg;
      await p.goto(B + pg + (phase ? "?today=1" : "")); await p.waitForTimeout(pg.endsWith("check.html") ? 3000 : pg.startsWith("app/") ? 1500 : 400);
      await p.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
      await p.addScriptTag({ content: axe });
      const v = await p.evaluate(async (tags) => (await axe.run(document, { runOnly: { type: "tag", values: tags } })).violations.map((x) => `${x.id} (${x.impact}, ${x.nodes.length}): ${x.nodes[0].target.join(" ")}`), TAGS);
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
      if (phase === "today" && !/today's live contract \(0\.1\.68\)/.test(await p.textContent(".lab-banner"))) { bad++; out[`${w}:${key}`] = { notLoaded: "the 0.1.68 project wasn't loaded" }; }
      if (v.length || overflow) { bad++; out[`${w}:${key}`] = { violations: v, overflow }; }
    }
    if (errs.length) { bad++; out[`${w}:errors`] = errs; }
    await ctx.close();
  }
  await b.close(); srv.close();
  console.log(bad ? JSON.stringify(out, null, 1) : `axe: 0 violations, no overflow, no page or console errors on ${SITE.length + APP.length} pages at 1280 and 390, and on ${TODAY_PAGES.length} of them again with a project on today's contract.`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
