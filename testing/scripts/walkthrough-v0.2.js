// Runnable walkthrough of a project lifecycle on template v0.2.0, on the local Hardhat network.
// Prints a human-readable trace and writes it as JSON for the product page.
// Usage (from testing/): npx hardhat run scripts/walkthrough-v0.2.js
// Fictional project and wallets. Nothing is deployed to a public network.
const { ethers, network } = require("hardhat");
const fs = require("fs");
const path = require("path");

const E = (n) => ethers.parseEther(String(n));
const f = (wei) => Number(ethers.formatEther(wei)).toLocaleString("en-US", { maximumFractionDigits: 4 });
const DAY = 24 * 60 * 60;

async function main() {
  if (network.name !== "hardhat") throw new Error("walkthrough runs on the local hardhat network only");
  const [owner, ...supporters] = await ethers.getSigners();
  const steps = [];
  const log = (step, actor, action, result) => {
    steps.push({ step, actor, action, result });
    console.log(`${String(step).padStart(2)}. [${actor}] ${action}\n    → ${result}`);
  };
  const F = await ethers.getContractFactory("sources/templates/v0.2/FlowSol.sol:FlowToken");
  const flow = await F.deploy(owner.address);
  const addr = await flow.getAddress();
  const bal = async () => ethers.provider.getBalance(addr);

  let n = 1;
  log(n++, "Entrepreneur", "Deploy the contract with the template constants (360,000 FLW, Milestone 0 'Contract Launch': 90,000 FLW at 2.72)",
    `Version ${await flow.getVersion()}. All 360,000 FLW are held by the contract. Milestone 0 is open.`);

  const buys = [E("27.2"), E("13.6"), E("40.8")];
  for (let i = 0; i < buys.length; i++) {
    await flow.connect(supporters[i]).buyCurrentOpenMilestoneTokens({ value: buys[i] });
    log(n++, `Supporter ${i + 1}`, `Buy Milestone 0 tokens for ${f(buys[i])} coins`,
      `Receives ${f(await flow.balanceOf(supporters[i].address))} FLW. Milestone 0 has raised ${f(await flow.getMilestoneFunds(0))} coins, held in the contract.`);
  }

  log(n++, "Anyone", "Check what the entrepreneur can withdraw while Milestone 0 is open", `Released funds: ${f(await flow.getReleasedFunds())} coins. Nothing is withdrawable yet.`);

  await time(30);
  const sold0 = (await flow.getMilestone(0)).tokensPurchased;
  await flow.approveFinishMilestone(0);
  log(n++, "Entrepreneur", "Work delivered. Close Milestone 0",
    `${f(sold0)} FLW were sold. The ${f(E(90000) - sold0)} unsold FLW move to the entrepreneur. ${f(await flow.getReleasedFunds())} coins are released.`);

  const before = await ethers.provider.getBalance(owner.address);
  const rc = await (await flow.withdrawReleasedFunds()).wait();
  const got = (await ethers.provider.getBalance(owner.address)) - before + rc.gasUsed * rc.gasPrice;
  log(n++, "Entrepreneur", "Withdraw the released funds", `Receives ${f(got)} coins. Contract balance is now ${f(await bal())}.`);

  await flow.addMilestone(E(30000), E("3.264"), "Making token purchasing more accessible", "Example milestone from the original source comment");
  await flow.setMilestoneStatus(1, 0);
  log(n++, "Entrepreneur", "Publish and open Milestone 1: 30,000 FLW at 3.264", `Unallocated supply left: ${f(await flow.getUnallocatedTokens())} FLW.`);

  try {
    await flow.addMilestone(E(300000), E(1), "Too big", "exceeds supply");
  } catch (e) {
    log(n++, "Entrepreneur", "Try to publish a 300,000 FLW milestone", "Rejected: allocation exceeds the remaining supply.");
  }

  await flow.connect(supporters[3]).buyCurrentOpenMilestoneTokens({ value: E("32.64") });
  log(n++, "Supporter 4", "Buy Milestone 1 tokens for 32.64 coins", `Receives ${f(await flow.balanceOf(supporters[3].address))} FLW. Milestone 1 holds ${f(await flow.getMilestoneFunds(1))} coins.`);

  await time(45);
  await flow.approveFinishMilestone(1);
  await flow.withdrawReleasedFunds();
  log(n++, "Entrepreneur", "Close Milestone 1 and withdraw", `Milestone 1's ${f(await flow.getMilestoneFunds(1))} coins are paid out. Contract balance: ${f(await bal())}.`);

  await flow.setProjectStatus(2);
  log(n++, "Entrepreneur", "Mark the project Completed", `Status: ${(await flow.getProjectStatus()).split(".")[0]}. No milestone can be reopened.`);

  const scenarioA = { title: "A creator delivers two milestones and completes the project", steps };
  const scenarioB = await silentCreator(owner, supporters, F);
  const out = { generated_by: "testing/scripts/walkthrough-v0.2.js", template: await flow.getVersion(), network: "local hardhat (fictional)", scenarios: [scenarioA, scenarioB] };
  const dest = path.join(__dirname, "..", "..", "content", "walkthrough-v0.2.json");
  fs.writeFileSync(dest, JSON.stringify(out, null, 2) + "\n");
  console.log(`\ntrace written to content/walkthrough-v0.2.json`);
}

// Scenario B: the creator goes silent. Supporters use the safeguard.
async function silentCreator(owner, s, F) {
  const steps = [];
  const log = (step, actor, action, result) => {
    steps.push({ step, actor, action, result });
    console.log(`B${String(step).padStart(2)}. [${actor}] ${action}\n    → ${result}`);
  };
  const flow = await F.deploy(owner.address);
  let n = 1;
  await flow.connect(s[0]).buyCurrentOpenMilestoneTokens({ value: E("27.2") });
  await flow.connect(s[1]).buyCurrentOpenMilestoneTokens({ value: E("40.8") });
  log(n++, "Supporters", "Supporter 1 backs Milestone 0 with 27.2 coins, Supporter 2 with 40.8", `They hold ${f(await flow.balanceOf(s[0].address))} and ${f(await flow.balanceOf(s[1].address))} FLW. ${f(await flow.getMilestoneFunds(0))} coins are locked for Milestone 0.`);
  await flow.connect(s[1]).transfer(s[2].address, E(15));
  log(n++, "Supporter 2", "Sells all 15 FLW to Supporter 3", "The holder ranking follows the transfer: Supporter 3 now holds the most.");
  try { await flow.connect(s[0]).triggerInactivityTakeover(); } catch (e) {
    log(n++, "Supporter 1", "Tries to hand over control while the creator is still active", "Refused: the creator isn't inactive.");
  }
  await time(181);
  log(n++, "Creator", "Goes silent for 181 days", "The 180-day inactivity threshold has passed.");
  await flow.connect(s[0]).triggerInactivityTakeover();
  const newOwner = await flow.owner();
  log(n++, "Supporter 1", "Presses “hand over” (anyone may)", `Control moves to ${newOwner === s[2].address ? "Supporter 3, the largest current holder" : newOwner}. The project is paused.`);
  try { await flow.connect(s[3]).buyCurrentOpenMilestoneTokens({ value: E("2.72") }); } catch (e) {
    log(n++, "Supporter 4", "Tries to buy while the project is paused", "Refused: no purchases unless the project is Active.");
  }
  log(n++, "Anyone", "Checks the money", `${f(await flow.getMilestoneFunds(0))} coins are still locked for Milestone 0. Nothing was released, because the silent creator never closed it.`);
  await flow.connect(s[2]).updateOwnerLastActivity();
  log(n++, "Supporter 3 (new owner)", "Restarts the project", `Status: ${(await flow.getProjectStatus()).split(".")[0]}. The new owner now decides when Milestone 0 is done, and would receive its funds when closing it.`);
  return { title: "The creator goes silent, and supporters use the safeguard", steps };
}

async function time(days) { await ethers.provider.send("evm_increaseTime", [days * DAY]); await ethers.provider.send("evm_mine", []); }

main().catch((e) => { console.error(e); process.exit(1); });
