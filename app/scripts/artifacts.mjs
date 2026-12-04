// Copies ABI and bytecode of the compiled contracts from testing/artifacts into src/artifacts.json.
// Run `npm test` in testing/ (or `npx hardhat compile`) first so the artifacts exist.
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..", "..");
const pick = (p) => { const a = JSON.parse(fs.readFileSync(path.join(root, "testing", "artifacts", p), "utf8")); return { abi: a.abi, bytecode: a.bytecode }; };
const out = {
  "v0.2.0": pick("sources/templates/v0.2/FlowSol.sol/FlowToken.json"),
  "0.1.68": pick("sources/deployed/FlowToken_0_1_68.sol/FlowToken.json"),
  "configurable": pick("sources/templates/v0.2-configurable/FlowSol.sol/FlowToken.json"),
  "v0.2-committed": pick("sources/templates/v0.2-committed/FlowSol.sol/FlowToken.json"), // P-S1 proposal (D29), not adopted
};
fs.writeFileSync(path.join(import.meta.dirname, "..", "src", "artifacts.json"), JSON.stringify(out));
console.log("artifacts:", Object.keys(out).join(", "));
