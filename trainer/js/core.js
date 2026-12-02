// Shared namespace for the DSA trainer. Loaded first, before engines, drawings and banks.
// Works in the browser (window.DSA) and in Node (scripts/check-banks.mjs loads it in a vm).
(function (root) {
  const DSA = (root.DSA = root.DSA || {});
  DSA.banks = DSA.banks || {};
  DSA.engines = DSA.engines || {};
  DSA.order = ["quiz1", "quiz2", "quiz3", "quiz4", "midterm", "quiz5", "quiz6", "final"];
  DSA.ITEM_LISTS = ["mcq", "trace", "fill", "sim", "analyze", "explain", "code", "mock"];

  // Register a bank. Calling it again with the same id merges: topics and item lists are
  // concatenated, other fields are filled in only if they're missing.
  DSA.addBank = function (id, data) {
    const b = DSA.banks[id] || (DSA.banks[id] = { id, topics: [], includes: [] });
    for (const [k, v] of Object.entries(data)) {
      if (DSA.ITEM_LISTS.includes(k) || k === "topics" || k === "guides" || k === "includes") {
        const seen = new Set((b[k] || []).map((x) => JSON.stringify(Array.isArray(x) ? x[0] : x.id || x)));
        b[k] = (b[k] || []).concat((v || []).filter((x) => !seen.has(JSON.stringify(Array.isArray(x) ? x[0] : x.id || x))));
      } else if (k === "refCodes") {
        b.refCodes = Object.assign({}, b.refCodes || {}, v);
      } else if (b[k] === undefined) {
        b[k] = v;
      }
    }
    return b;
  };

  // Seeded RNG (xorshift) so "New problem" sequences are reproducible from a seed.
  DSA.rng = function (seed) {
    let x = 2166136261 >>> 0;
    for (const ch of String(seed)) { x ^= ch.charCodeAt(0); x = Math.imul(x, 16777619) >>> 0; }
    if (!x) x = 1;
    return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return (x >>> 0) / 4294967296; };
  };
})(typeof window !== "undefined" ? window : globalThis);
