// Runs the full lifecycle simulation on template v0.2 (local network) and writes a summary
// for the product page: content/simulation-v0.2.json.  Usage: npm run simulate
const hre = require("hardhat");
const fs = require("fs");
const path = require("path");
const { runLifecycle } = require("./lib/lifecycle");

(async () => {
  if (hre.network.name !== "hardhat") throw new Error("local hardhat network only");
  const out = await runLifecycle(hre, { seed: 42, supporters: 12 });
  out.generated_by = "testing/scripts/simulate-lifecycle-v0.2.js";
  fs.writeFileSync(path.join(__dirname, "..", "..", "content", "simulation-v0.2.json"), JSON.stringify(out, null, 2) + "\n");
  console.log(`transactions=${out.transactions} invariantChecks=${out.invariantChecks} allHeld=${out.allInvariantsHeld} withdrawn=${out.totalWithdrawn}`);
})().catch((e) => { console.error(e); process.exit(1); });
