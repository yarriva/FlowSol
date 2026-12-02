// Local-only test configuration. No public network is configured, on purpose:
// this project never deploys to a public network (MANDATE section 7).
require("@nomicfoundation/hardhat-toolbox");
const path = require("path");
const { subtask } = require("hardhat/config");
const { TASK_COMPILE_SOLIDITY_GET_SOLC_BUILD } = require("hardhat/builtin-tasks/task-names");

// The environment can't reach binaries.soliditylang.org, so use the solc-js build from npm.
subtask(TASK_COMPILE_SOLIDITY_GET_SOLC_BUILD, async ({ solcVersion }, hre, runSuper) => {
  if (solcVersion === "0.8.29") {
    return {
      compilerPath: path.join(__dirname, "node_modules", "solc", "soljson.js"),
      isSolcJs: true,
      version: solcVersion,
      longVersion: "0.8.29+commit.ab55807c",
    };
  }
  return runSuper();
});

module.exports = {
  // Settings of the original Remix build (contracts/artifacts/FlowToken_metadata.json).
  solidity: { version: "0.8.29", settings: { optimizer: { enabled: true, runs: 200 }, evmVersion: "cancun" } },
  paths: { sources: "./sources", tests: "./test", cache: "./cache", artifacts: "./artifacts" },
  networks: { hardhat: { hardfork: "cancun" } },
};
