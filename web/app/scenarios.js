// Ready-made sandbox scenarios. Each is a wizard config plus an action list replayed on the real contract.
// Amounts use { $big } (18-decimal units as strings). Accounts: 0 Maya (creator), 1 Sam, 2 Noa, 3 Avi, ...
const T = (n) => ({ $big: (BigInt(Math.round(n * 1e6)) * 10n ** 12n).toString() });
const V = (n) => (BigInt(Math.round(n * 1e6)) * 10n ** 12n).toString();
const base = { project: "A community bakery", name: "Bakery Token", symbol: "BRD", totalSupply: V(8000), minPrice: V(1), commitment: "We publish photos and receipts for every step before closing it.", firstTokens: V(2000), firstPrice: V(1.5), firstTitle: "Ovens and permits", firstDescription: "Buy two ovens and get the health permit.", maxCoinsPerPurchase: V(300) };
const buy = (who, coins, name) => ({ fn: "buyCurrentOpenMilestoneTokens", from: who, value: V(coins), label: `${name} bought for ${coins} coins` });
const close = (i, t) => ({ fn: "approveFinishMilestone", args: [i], label: `Closed “${t}”` });
const collect = { fn: "withdrawReleasedFunds", label: "Collected released money" };
const add = (tok, price, t, d) => ({ fn: "addMilestone", args: [T(tok), T(price), t, d], label: `Added “${t}”` });
const openM = (i, t) => ({ fn: "setMilestoneStatus", args: [i, 0], label: `Opened “${t}” for supporters` });
const addr = (i) => "0x" + (i + 1).toString(16).padStart(40, "0").replace(/^0{2}/, "a1"); // same as the engine's test accounts
const days = (n, label) => ({ advance: n * 86400, label: label || `Time moves forward ${n} days` });

// I10-1: today's live contract (0.1.68). Its settings are fixed in its code; this config only describes them.
const live = { project: "Flow.Sol today (live contract 0.1.68)", name: "FlowSol", symbol: "FLW", totalSupply: V(360000), minPrice: V(0.85), commitment: "Fixed in the contract's code", firstTokens: V(90000), firstPrice: V(2.72), firstTitle: "Contract Launch", firstDescription: "Fixed in the contract's code", maxCoinsPerPurchase: V(50) };

export const SCENARIOS = [
  { id: "today", title: "Today's contract, hands-on", blurb: "The code live on Polygon, with its fixed settings. Two supporters buy and the creator closes the first milestone. Then it's yours to run: the coins stay in the contract, because this version has no way to pay them out.", open: "console.html", config: live, contract: "0.1.68",
    actions: [buy(1, 27.2, "Sam"), buy(2, 13.6, "Noa"), days(15), close(0, "Contract Launch")] },
  // I11-1: the live contract's known risks, hands-on (FINDINGS F3, F16, F19)
  { id: "today-sold", title: "Today's contract: control goes to someone who sold everything", blurb: "On the live contract, Sam backs the project and later sends all his tokens to Avi. The creator goes silent for six months, then comes back and closes the milestone. Control goes to Sam, who holds nothing (F3).", open: "console.html", config: live, contract: "0.1.68",
    actions: [buy(1, 27.2, "Sam"), buy(2, 13.6, "Noa"), { fn: "transfer", from: 1, args: [addr(3), T(10)], label: "Sam sent all 10 of his tokens to Avi" },
      days(181, "Six months pass with no word from the creator"), close(0, "Contract Launch")] },
  { id: "today-paused", title: "Today's contract: buying while the project is paused", blurb: "On the live contract, the creator comes back after six months and adds a milestone. That hands control to Sam and pauses the project, yet Noa can still pay into the open milestone (F16).", open: "support.html", as: 2, config: live, contract: "0.1.68",
    actions: [buy(1, 27.2, "Sam"), days(181, "Six months pass with no word from the creator"), add(3000, 3, "Second batch", "The creator's plan for the next step."), buy(2, 20, "Noa")] },
  { id: "today-oversized", title: "Today's contract: a milestone that can never close", blurb: "On the live contract, the creator adds a milestone of 300,000 tokens when the contract holds only 270,000. It's accepted and supporters buy into it, but closing it is refused, because the contract can't hand over tokens it doesn't have (F19).", open: "console.html", config: live, contract: "0.1.68",
    actions: [buy(1, 27.2, "Sam"), close(0, "Contract Launch"), add(300000, 1, "Big launch", "More tokens than the contract holds."), openM(1, "Big launch"), buy(2, 50, "Noa"), buy(1, 50, "Sam"), close(1, "Big launch")] },
  { id: "healthy", title: "A healthy project, three milestones", blurb: "Supporters back each step, the creator delivers, collects, and completes the project.", open: "console.html", config: base,
    actions: [buy(1, 300, "Sam"), buy(2, 150, "Noa"), buy(3, 90, "Avi"), days(20), close(0, "Ovens and permits"), collect,
      add(3000, 1.75, "First month of bread", "Bake and sell for a month, with daily photos."), openM(1, "First month of bread"), buy(1, 200, "Sam"), buy(4, 120, "Lea"), days(30), close(1, "First month of bread"), collect,
      add(3000, 2, "Opening day", "A public opening with the community."), openM(2, "Opening day"), buy(2, 100, "Noa"), buy(5, 60, "Omer"), days(25), close(2, "Opening day"), collect,
      { fn: "setProjectStatus", args: [2], label: "Marked the project completed" }] },
  { id: "silent", title: "The creator goes silent", blurb: "One milestone is delivered, then six months without a word. A supporter hands control to the largest holder other than the creator.", open: "support.html", config: base,
    actions: [buy(1, 300, "Sam"), buy(2, 120, "Noa"), days(15), close(0, "Ovens and permits"), collect,
      add(3000, 1.75, "First month of bread", "Bake and sell for a month."), openM(1, "First month of bread"), buy(1, 150, "Sam"), buy(3, 60, "Avi"),
      days(181, "Six months pass with no word from the creator"), { fn: "triggerInactivityTakeover", from: 2, label: "Noa handed control to the largest holder other than the creator" }] },
  { id: "oversized", title: "A milestone that's too big", blurb: "The creator tries to offer more tokens than are left. The contract refuses, and the console explains why.", open: "console.html", config: base,
    actions: [buy(1, 100, "Sam"), close(0, "Ovens and permits"), collect, add(9000, 1.5, "Too big a step", "More tokens than remain")] },
  { id: "slowsale", title: "A small cap, a slow sale", blurb: "With a 10-coin limit per purchase, even an eager crowd sells only a sliver of a big milestone.", open: "support.html", config: { ...base, maxCoinsPerPurchase: V(10), firstTokens: V(5000) },
    actions: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((w) => buy(w, 10, ["", "Sam", "Noa", "Avi", "Lea", "Omer", "Dana", "Yoni", "Tal", "Rina"][w])) },
  { id: "sockpuppet", title: "A creator keeps control through a second wallet", blurb: "A known weakness (S2): the creator moves unsold tokens to a second wallet, goes silent, and that wallet wins the handover.", open: "support.html", config: base,
    actions: [buy(1, 150, "Sam"), close(0, "Ovens and permits"), collect, { fn: "transfer", args: [addr(8), T(1900)], label: "Maya moved 1,900 tokens to Tal (her second wallet)" },
      days(181, "Six months pass with no word from the creator"), { fn: "triggerInactivityTakeover", from: 1, label: "Sam handed control to the largest holder" }] },
  // I12-2: the creator collects almost the whole supply without a sale (REVIEW_I11 §3.2)
  { id: "grab", title: "The creator takes almost every token", blurb: "Sam and Noa buy a little of the first milestone. The creator closes it, adds a milestone for every token left, and closes that too without a single sale. The creator now holds 7,860 of the 8,000 tokens, and the contract allowed every step. Holding them doesn't keep control: six months later, the handover to the largest holder leaves the owner out.", open: "support.html", config: base,
    actions: [buy(1, 150, "Sam"), buy(2, 60, "Noa"), close(0, "Ovens and permits"), collect, add(6000, 1, "Everything else", "Every token not yet in a milestone."), openM(1, "Everything else"), close(1, "Everything else"),
      days(181, "Six months pass with no word from the creator")] },
  // I13-2: FINDINGS F25 — the handover list keeps an owner's old balance, so a former owner can win holding nothing
  { id: "stale", title: "Control goes back to someone with no tokens", blurb: "A known gap in the next version (F25). Sam receives control after the creator goes silent. While running the project he sends all his tokens to Avi, then goes silent too, and control passes to Avi. Six months later Avi is silent as well. The contract's list still holds Sam's old balance, because it doesn't record what an owner does with their tokens. As Noa, see whom the next handover would pick, and press the button.", open: "support.html", as: 2, config: base,
    actions: [buy(1, 150, "Sam"), buy(2, 60, "Noa"), days(181, "Six months pass with no word from the creator"), { fn: "triggerInactivityTakeover", from: 2, label: "Noa handed control over: Sam receives it" },
      { fn: "transfer", from: 1, args: [addr(3), T(100)], label: "Sam, running the project, sent all 100 of his tokens to Avi" },
      days(181, "Six months pass with no word from Sam"), { fn: "triggerInactivityTakeover", from: 2, label: "Noa handed control over: Avi receives it" },
      days(181, "Six months pass with no word from Avi")] },
  { id: "selfdeal", title: "A creator buys their own milestone", blurb: "A known risk (S3): the creator buys their own tokens to look popular. If they close the milestone, the money comes straight back to them. The supporter app shows how much the owner's wallet bought.", open: "support.html", config: base,
    actions: [buy(0, 300, "Maya (creator)"), buy(0, 300, "Maya (creator)"), buy(1, 30, "Sam")] },
  { id: "latereturn", title: "The creator comes back too late", blurb: "The creator is silent for six months, then returns and tries to close the milestone. The close isn't performed: control passes to the largest holder other than the creator, who decides from now on.", open: "console.html", config: base,
    actions: [buy(1, 300, "Sam"), buy(2, 120, "Noa"), days(181, "Six months pass with no word from the creator"), { ...close(0, "Ovens and permits"), label: "Maya tried to close “Ovens and permits”" }] },
];
