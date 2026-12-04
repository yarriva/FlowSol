// Shareable project links (I2-8 research direction R3).
// A whole sandbox project is its settings plus a list of actions, so it fits in a link. It goes after "#",
// which browsers never send to a server: opening the link shares nothing with anyone but the browser.
// Links can come from anyone, so everything is validated before it is saved or replayed.
const FNS = new Set(["buyCurrentOpenMilestoneTokens", "addMilestone", "approveFinishMilestone", "withdrawReleasedFunds", "setProjectStatus", "setMilestoneStatus", "updateOwnerLastActivity", "triggerInactivityTakeover", "transferOwnership", "transfer", "approve", "transferFrom", "updateMilestoneStatus", "renounceOwnership"]);
const CFG_TEXT = { project: 120, name: 60, symbol: 11, commitment: 500, firstTitle: 120, firstDescription: 500 };
const CFG_NUM = ["totalSupply", "minPrice", "firstTokens", "firstPrice", "maxCoinsPerPurchase"];
const NUM = /^[0-9]{1,40}$/; // whole numbers in the contract's smallest units
const ADDR = /^0x[0-9a-fA-F]{40}$/;
export const LIMITS = { actions: 300, linkChars: 12000 };
const bad = (why) => { throw new Error(`This link doesn't hold a valid sandbox project (${why}).`); };

export function validateProject(d) {
  if (!d || typeof d !== "object" || !d.config || typeof d.config !== "object" || !Array.isArray(d.actions)) bad("missing settings or actions");
  const c = d.config;
  for (const [k, max] of Object.entries(CFG_TEXT)) if (typeof c[k] !== "string" || c[k].length > max) bad(`setting “${k}”`);
  for (const k of CFG_NUM) if (typeof c[k] !== "string" || !NUM.test(c[k])) bad(`setting “${k}”`);
  if (d.actions.length > LIMITS.actions) bad(`more than ${LIMITS.actions} actions`);
  const arg = (x) => (typeof x === "number" && Number.isInteger(x) && x >= 0 && x < 1000) || (typeof x === "string" && (x.length <= 500)) || (x && typeof x === "object" && Object.keys(x).length === 1 && typeof x.$big === "string" && NUM.test(x.$big));
  d.actions.forEach((a, i) => {
    if (!a || typeof a !== "object") bad(`action ${i + 1}`);
    if (a.label !== undefined && (typeof a.label !== "string" || a.label.length > 200)) bad(`label of action ${i + 1}`);
    if ("advance" in a) { if (!Number.isInteger(a.advance) || a.advance < 0 || a.advance > 10 * 365 * 86400) bad(`time step ${i + 1}`); return; }
    if (!FNS.has(a.fn)) bad(`unknown action “${String(a.fn).slice(0, 40)}”`);
    if (a.from !== undefined && !(Number.isInteger(a.from) && a.from >= 0 && a.from <= 9)) bad(`who did action ${i + 1}`);
    if (a.value !== undefined && a.value !== null && !(typeof a.value === "string" && NUM.test(a.value))) bad(`payment in action ${i + 1}`);
    if (a.args !== undefined && !(Array.isArray(a.args) && a.args.length <= 4 && a.args.every(arg))) bad(`details of action ${i + 1}`);
    if (a.fn === "transfer" && !(a.args && ADDR.test(String(a.args[0])))) bad(`receiver in action ${i + 1}`);
    if (a.fn === "transferOwnership" && !(a.args && ADDR.test(String(a.args[0])))) bad(`new owner in action ${i + 1}`);
    if (a.fn === "approve" && !(a.args && ADDR.test(String(a.args[0])))) bad(`allowed account in action ${i + 1}`);
    if (a.fn === "transferFrom" && !(a.args && ADDR.test(String(a.args[0])) && ADDR.test(String(a.args[1])))) bad(`accounts in action ${i + 1}`);
  });
  if (d.contract !== undefined && d.contract !== "0.1.68") bad("unknown contract");
  const out = { config: { ...Object.fromEntries([...Object.keys(CFG_TEXT), ...CFG_NUM].map((k) => [k, c[k]])) }, actions: d.actions };
  return d.contract ? { ...out, contract: d.contract } : out;
}

const b64u = (bytes) => { let s = ""; for (const b of bytes) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const unb64u = (t) => { const s = atob(t.replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(s, (ch) => ch.charCodeAt(0)); };
async function pipe(bytes, stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()); }

// Returns the fragment: "#v1.<page>.<data>", page = console | support.
export async function encodeProject(d, page = "console") {
  const clean = validateProject(d);
  const packed = await pipe(new TextEncoder().encode(JSON.stringify(clean)), new CompressionStream("deflate-raw"));
  const frag = `#v1.${page === "support" ? "support" : "console"}.${b64u(packed)}`;
  if (frag.length > LIMITS.linkChars) throw new Error("This project is too long to fit in a link. Use Export instead.");
  return frag;
}
export async function decodeProject(hash) {
  const m = /^#v1\.(console|support)\.([A-Za-z0-9_-]+)$/.exec(hash || "");
  if (!m) bad("the link is incomplete or from another version");
  if (hash.length > LIMITS.linkChars) bad("too long");
  let d;
  try {
    const raw = await pipe(unb64u(m[2]), new DecompressionStream("deflate-raw"));
    if (raw.length > 200000) bad("too large");
    d = JSON.parse(new TextDecoder().decode(raw));
  } catch (e) { if (e.message.startsWith("This link")) throw e; bad("it couldn't be read"); }
  return { page: m[1], project: validateProject(d) };
}
