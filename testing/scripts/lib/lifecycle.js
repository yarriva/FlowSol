// Full project lifecycle simulation for template v0.2 (local Hardhat network only).
// Follows the original guide: at least three milestones, several supporters, then completion.
// After every step it checks the money and token invariants and records them.
// Used by scripts/simulate-lifecycle-v0.2.js (publishes a summary) and test/lifecycle.test.js (CI).

const E = (ethers, n) => ethers.parseEther(String(n));

// Deterministic pseudo-random generator, so runs are reproducible.
function rng(seed) {
  let x = seed >>> 0 || 1;
  return () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 2 ** 32);
}

async function runLifecycle(hre, { seed = 42, supporters = 12, deploy } = {}) {
  const { ethers } = hre;
  const r = rng(seed);
  const signers = await ethers.getSigners();
  const owner = signers[0];
  const people = signers.slice(1, 1 + supporters);
  const flow = deploy ? await deploy(owner) : await (await ethers.getContractFactory("sources/templates/v0.2/FlowSol.sol:FlowToken")).deploy(owner.address);
  const addr = await flow.getAddress();
  const SUPPLY = E(ethers, 360000);
  const steps = [];
  let txCount = 0;
  let withdrawnTotal = 0n;

  async function invariants(label) {
    const count = Number(await flow.getMilestoneCount());
    let locked = 0n;
    for (let i = 0; i < count; i++) {
      const m = await flow.getMilestone(i);
      if (m.status !== 2n) locked += await flow.getMilestoneFunds(i);
    }
    const released = await flow.getReleasedFunds();
    const balance = await ethers.provider.getBalance(addr);
    let held = await flow.balanceOf(addr);
    for (const s of [owner, ...people]) held += await flow.balanceOf(s.address);
    const checks = {
      moneyAccounted: balance === locked + released,
      supplyConserved: held === SUPPLY && (await flow.totalSupply()) === SUPPLY,
    };
    steps.push({ label, balance: ethers.formatEther(balance), locked: ethers.formatEther(locked), released: ethers.formatEther(released), withdrawn: ethers.formatEther(withdrawnTotal), ...checks });
    if (!checks.moneyAccounted || !checks.supplyConserved) throw new Error(`invariant failed after: ${label}`);
  }

  async function sellRound(milestoneIndex, rounds) {
    void milestoneIndex;
    for (let k = 0; k < rounds; k++) {
      const who = people[Math.floor(r() * people.length)];
      const coins = 1 + Math.floor(r() * 49); // within the 50-coin cap per purchase
      await flow.connect(who).buyCurrentOpenMilestoneTokens({ value: E(ethers, coins) }); // at most 4 per token, so always above the 0.1-token minimum
      txCount++;
    }
  }

  await invariants("Deploy: 360,000 FLW minted, Milestone 0 open (90,000 FLW at 2.72)");

  // Milestone 0
  await sellRound(0, 20);
  await invariants("20 purchases into Milestone 0");
  const a = people[0], b = people[1];
  const resale = (await flow.balanceOf(a.address)) / 2n;
  if (resale > 0n) { await flow.connect(a).transfer(b.address, resale); txCount++; }
  await invariants("A supporter resells half their tokens");
  await flow.approveFinishMilestone(0); txCount++;
  await invariants("Creator closes Milestone 0: its funds are released");
  const w0 = await flow.getReleasedFunds();
  await flow.withdrawReleasedFunds(); txCount++; withdrawnTotal += w0;
  await invariants("Creator withdraws");

  // Over-sized milestone is rejected
  const unalloc = await flow.getUnallocatedTokens();
  let rejected = false;
  try { await flow.addMilestone(unalloc + 1n, E(ethers, 1), "Too big", "exceeds supply"); } catch { rejected = true; }
  if (!rejected) throw new Error("over-sized milestone was accepted");
  await invariants("An over-sized milestone is rejected");

  // Milestones 1 and 2
  const plan = [[30000, "3.264", "Making token purchasing more accessible"], [60000, "4", "Version 1.0.0"]];
  for (let i = 0; i < plan.length; i++) {
    const [tok, price, title] = plan[i];
    await flow.addMilestone(E(ethers, tok), E(ethers, price), title, "Simulated milestone"); txCount++;
    await flow.setMilestoneStatus(i + 1, 0); txCount++;
    await sellRound(i + 1, 15);
    await invariants(`15 purchases into Milestone ${i + 1}`);
    await flow.approveFinishMilestone(i + 1); txCount++;
    const w = await flow.getReleasedFunds();
    await flow.withdrawReleasedFunds(); txCount++; withdrawnTotal += w;
    await invariants(`Creator closes Milestone ${i + 1} and withdraws`);
  }

  await flow.setProjectStatus(2); txCount++;
  await invariants("Creator marks the project Completed");

  const sold = [];
  for (let i = 0; i < 3; i++) sold.push(ethers.formatEther(await flow.getMilestoneFunds(i)));
  return {
    template: await flow.getVersion(),
    seed, supporters, transactions: txCount,
    milestones: 3,
    raisedPerMilestone: sold,
    totalWithdrawn: ethers.formatEther(withdrawnTotal),
    finalStatus: (await flow.getProjectStatus()).split(".")[0],
    invariantChecks: steps.length * 2,
    allInvariantsHeld: steps.every((s) => s.moneyAccounted && s.supplyConserved),
    steps,
  };
}

module.exports = { runLifecycle };
