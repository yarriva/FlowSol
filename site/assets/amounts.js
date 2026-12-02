// Plain numbers → exact 18-decimal contract values. No floating point: decimal strings only.
// Shared by web/tool-amounts.html and testing/test/amounts.test.js.
(function (root) {
  "use strict";
  function toUnits(input, decimals = 18) {
    const s = String(input).trim().replace(/[,_\s]/g, "");
    if (!/^\d+(\.\d+)?$/.test(s)) throw new Error("Use a plain number, like 1000 or 2.5");
    const [whole, frac = ""] = s.split(".");
    if (frac.length > decimals) throw new Error(`At most ${decimals} digits after the point`);
    const v = (whole + frac.padEnd(decimals, "0")).replace(/^0+(?=\d)/, "");
    return v;
  }
  // Largest purchase in tokens for a cap in coins and a price per token (both decimal strings).
  function maxTokensPerPurchase(capCoins, price) {
    const cap = BigInt(toUnits(capCoins)), p = BigInt(toUnits(price));
    if (p === 0n) throw new Error("Price must be above zero");
    return (cap * 10n ** 18n) / p; // in token units (18 decimals)
  }
  function fromUnits(v, decimals = 18) {
    const s = BigInt(v).toString().padStart(decimals + 1, "0");
    const w = s.slice(0, -decimals), f = s.slice(-decimals).replace(/0+$/, "");
    return f ? `${w}.${f}` : w;
  }
  const api = { toUnits, maxTokensPerPurchase, fromUnits };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.FlowAmounts = api;
})(this);
