// Copies the DEPLOYED FlowToken 0.1.68 source (contracts/flow_flattened.sol) verbatim into a
// generated, git-ignored folder for compilation, and refuses to continue if the original changed.
// The deployed contract must never be modified (MANDATE section 7, DECISIONS D14).
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ORIGINAL = path.join(__dirname, "..", "..", "contracts", "flow_flattened.sol");
const EXPECTED_SHA256 = "e40af4c7f84496edaa7a4b824a93cfc072bdb3781f5dafa8390877668c2fa23b";
const OUT_DIR = path.join(__dirname, "..", "sources", "deployed");

const src = fs.readFileSync(ORIGINAL);
const sha = crypto.createHash("sha256").update(src).digest("hex");
if (sha !== EXPECTED_SHA256) {
  console.error(`contracts/flow_flattened.sol changed (sha256 ${sha}). The deployed source must stay unchanged.`);
  process.exit(1);
}
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, "FlowToken_0_1_68.sol"), src);
console.log("deployed source copied, sha256 verified");

// Template versions (testing only) are copied as-is from templates/.
const TEMPLATES = path.join(__dirname, "..", "..", "templates");
const TPL_OUT = path.join(__dirname, "..", "sources", "templates");
fs.rmSync(TPL_OUT, { recursive: true, force: true });
for (const v of fs.readdirSync(TEMPLATES, { withFileTypes: true }).filter((d) => d.isDirectory())) {
  for (const f of fs.readdirSync(path.join(TEMPLATES, v.name)).filter((f) => f.endsWith(".sol"))) {
    fs.mkdirSync(path.join(TPL_OUT, v.name), { recursive: true });
    fs.copyFileSync(path.join(TEMPLATES, v.name, f), path.join(TPL_OUT, v.name, f));
  }
}
console.log("template sources copied");
