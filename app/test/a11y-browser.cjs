// Accessibility gate (axe-core, WCAG 2.1 A/AA + best practice) for the product page, the guides and every sandbox page,
// at desktop (1280) and phone (390) widths, plus horizontal overflow, page errors and console errors (for example a missing file). Exits 1 on any finding.
// The concepts at /concepts/ are kept unchanged as alternatives (D22) and are not gated here (BLOCKERS A11Y-F).
// Runs in CI (job "browser") and locally: python3 infra/build_site.py && node app/test/a11y-browser.cjs
const { serve, launch, AXE } = require("./browser-common.cjs");
const PORT = 8134, B = `http://localhost:${PORT}/`;
const SITE = ["index.html", "guide-creators.html", "guide-supporters.html", "guide-deploy.html", "tool-amounts.html", "kit.html"];
const APP = ["app/index.html", "app/play.html", "app/console.html", "app/support.html", "app/say.html", "app/compare.html", "app/check.html"];
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"];

(async () => {
  const srv = serve(PORT), b = await launch(), axe = AXE(), out = {}; let bad = 0;
  for (const [w, h] of [[1280, 1000], [390, 844]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } }), p = await ctx.newPage(), errs = [];
    p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => { if (m.type() === "error") errs.push(`${m.text()} @ ${m.location().url || p.url()}`); }); p.on("dialog", (d) => d.accept());
    // a project with history, so the console and supporter app show their full content
    await p.goto(B + "app/play.html"); await p.click('[data-id="silent"]'); await p.waitForURL(/support/, { timeout: 60000 }); await p.waitForSelector(".playbar");
    for (const pg of [...SITE, ...APP]) {
      await p.goto(B + pg); await p.waitForTimeout(pg.endsWith("check.html") ? 3000 : pg.startsWith("app/") ? 1500 : 400);
      await p.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
      await p.addScriptTag({ content: axe });
      const v = await p.evaluate(async (tags) => (await axe.run(document, { runOnly: { type: "tag", values: tags } })).violations.map((x) => `${x.id} (${x.impact}, ${x.nodes.length}): ${x.nodes[0].target.join(" ")}`), TAGS);
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
      if (v.length || overflow) { bad++; out[`${w}:${pg}`] = { violations: v, overflow }; }
    }
    if (errs.length) { bad++; out[`${w}:errors`] = errs; }
    await ctx.close();
  }
  await b.close(); srv.close();
  console.log(bad ? JSON.stringify(out, null, 1) : `axe: 0 violations, no overflow, no page or console errors on ${SITE.length + APP.length} pages at 1280 and 390.`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
