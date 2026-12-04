// Flow.Sol sandbox engine: runs the REAL compiled contract bytecode in a local EVM in the browser.
// No public network, no wallet, no real money. Test accounts are funded with pretend coins.
import { createVM } from "@ethereumjs/vm";
import { createAddressFromString, createAccount, hexToBytes, bytesToHex } from "@ethereumjs/util";
import { createBlock } from "@ethereumjs/block";
import { Interface, parseEther, formatEther } from "ethers";
import ARTIFACTS from "./artifacts.json" with { type: "json" };

const PEOPLE = ["Maya (creator)", "Sam", "Noa", "Avi", "Lea", "Omer", "Dana", "Yoni", "Tal", "Rina"];

export async function createSandbox({ version = "v0.2.0", startTime = 1767225600, config } = {}) {
  const art = ARTIFACTS[version];
  if (!art) throw new Error("unknown version " + version);
  const iface = new Interface(art.abi);
  const vm = await createVM();
  let now = BigInt(startTime);
  let blockNumber = 1n;
  const accounts = PEOPLE.map((name, i) => ({ name, address: "0x" + (i + 1).toString(16).padStart(40, "0").replace(/^0{2}/, "a1") }));
  for (const a of accounts) await vm.stateManager.putAccount(createAddressFromString(a.address), createAccount({ balance: parseEther("10000") }));
  const block = () => createBlock({ header: { timestamp: now, number: blockNumber, gasLimit: 30_000_000n } }, { common: vm.common });

  async function run({ from, to, data, value = 0n }) {
    const res = await vm.evm.runCall({
      caller: createAddressFromString(from), to: to ? createAddressFromString(to) : undefined,
      data: hexToBytes(data), value, gasLimit: 15_000_000n, block: block(),
    });
    blockNumber++;
    return res;
  }
  // Deploy with the creator as initialOwner.
  const owner = accounts[0].address;
  const configured = version === "configurable" || version === "v0.2-committed"; // P-S1 is built on the configurable variant
  if (configured && !config) throw new Error("the " + version + " template needs a config");
  const ctor = configured
    ? iface.encodeDeploy([owner, [config.name, config.symbol, config.totalSupply, config.minPrice, config.commitment, config.firstTokens, config.firstPrice, config.firstTitle, config.firstDescription, config.maxCoinsPerPurchase]])
    : iface.encodeDeploy([owner]);
  const dep = await run({ from: owner, data: art.bytecode + ctor.slice(2) });
  if (dep.execResult.exceptionError) throw new Error("deploy failed: " + decodeError(bytesToHex(dep.execResult.returnValue)));
  const contract = dep.createdAddress.toString();

  function decodeError(ret) {
    try { const e = iface.parseError(ret); if (e) return e.name === "Error" ? String(e.args[0]) : e.name + (e.args?.length ? "(" + e.args.join(", ") + ")" : ""); } catch {}
    try { if (ret.startsWith("0x08c379a0")) return Interface.from(["function Error(string)"]).decodeFunctionData("Error", ret)[0]; } catch {}
    try { if (ret.startsWith("0x4e487b71")) return "Panic " + BigInt("0x" + ret.slice(10)).toString(16); } catch {}
    return "reverted";
  }

  async function call(fn, args = [], { from = owner, value = 0n } = {}) {
    const data = iface.encodeFunctionData(fn, args);
    const res = await run({ from, to: contract, data, value });
    const ret = bytesToHex(res.execResult.returnValue);
    if (res.execResult.exceptionError) return { ok: false, error: decodeError(ret) };
    const out = iface.decodeFunctionResult(fn, ret);
    const logs = (res.execResult.logs || []).map((l) => { try { return iface.parseLog({ topics: l[1].map(bytesToHex), data: bytesToHex(l[2]) }); } catch { return null; } }).filter(Boolean).map((p) => ({ name: p.name, args: p.args.map(String) }));
    return { ok: true, result: out.length === 1 ? out[0] : out, logs, gas: res.execResult.executionGasUsed }; // execution gas, without the 21,000 base fee and calldata
  }
  const read = async (fn, args = []) => { const r = await call(fn, args); if (!r.ok) throw new Error(r.error); return r.result; };
  const balanceOf = async (addr) => (await vm.stateManager.getAccount(createAddressFromString(addr)))?.balance ?? 0n;

  return {
    version, accounts, contract, owner, iface,
    call, read, balanceOf,
    has: (fn) => !!iface.getFunction(fn),
    time: () => now,
    advance: (seconds) => { now += BigInt(seconds); },
    units: { parse: (s) => parseEther(String(s)), format: (v) => formatEther(v).replace(/\.0$/, "") },
  };
}
