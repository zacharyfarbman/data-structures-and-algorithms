// Simulation engines, part 1: hash tables, heaps, stacks/queues/lists, circular queues, sorts, binary search.
// Each engine: DSA.engines[name] = { title, build(params), random(rng, params) }.
// build() returns { prompt, draw, parts, steps, note } (see CONTRIBUTING.md, "Simulation engines").
// Conventions follow the Seneca DSA course notes.
(function (root) {
  "use strict";
  const DSA = (root.DSA = root.DSA || {});
  DSA.engines = DSA.engines || {};

  /* ---------------------------------------------------------------- shared helpers (also used by engines-trees.js) */
  const E = (DSA.E = DSA.E || {});
  E.ri = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
  E.pick = (rng, a) => a[Math.floor(rng() * a.length)];
  E.shuffle = (rng, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  E.distinct = (rng, n, lo, hi) => { const s = new Set(); while (s.size < n) s.add(E.ri(rng, lo, hi)); return [...s]; };
  E.esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  E.code = (s) => `<code>${E.esc(s)}</code>`;
  E.list = (a) => "[" + a.map((x) => (x == null ? "None" : x)).join(", ") + "]";
  E.WORDS = ["apple", "beta", "cat", "delta", "echo", "fig", "gamma", "hotel", "ink", "jade", "kiwi", "lime", "mango", "nova", "olive", "pear", "quill", "rose", "sage", "teal", "umber", "violet", "wren", "yak", "zinc"];

  /* ================================================================ hash-linear */
  // params: size, ops [["insert", key, hashIndex?], ["remove", key], ["search", key]], tombstones, show: "final"|"each"
  // Without tombstones, removal follows "Method 1" of the notes: empty the spot, then move later records in the
  // cluster back into it when the empty spot lies between their hash index and where they are now.
  function hashOf(op, size, known) {
    const k = op[1];
    if (op[2] != null) return op[2];
    if (known.has(k)) return known.get(k);
    if (typeof k === "number") return k % size;
    throw new Error(`no hash index for ${k}`);
  }
  DSA.engines["hash-linear"] = {
    title: "Linear probing",
    build(p) {
      const m = p.size || 10, tomb = !!p.tombstones, each = p.show === "each";
      const t = new Array(m).fill(null);
      const H = new Map();
      const steps = [], parts = [], lines = [];
      const dist = (a, b) => (b - a + m) % m;
      const cells = () => t.map((x) => (x == null ? "" : x));
      for (const op of p.ops) {
        const [kind, key] = op;
        if (kind === "insert") {
          const h = hashOf(op, m, H); H.set(key, h);
          lines.push(`<li>insert ${E.code(key)}: hash index ${h}</li>`);
          const probed = [];
          let j = h, slot = -1, found = -1;
          for (let n = 0; n < m; n++, j = (j + 1) % m) {
            probed.push(j);
            if (t[j] === key) { found = j; break; }
            if (t[j] == null) { if (slot < 0) slot = j; break; }
            if (t[j] === "T" && slot < 0) { slot = j; if (!tomb) break; }
          }
          let text;
          if (found >= 0) text = `<p>Insert <b>${E.esc(key)}</b> (hash ${h}): it's already in the table at ${found}, so nothing is added.</p>`;
          else if (slot < 0) text = `<p>Insert <b>${E.esc(key)}</b>: the table is full.</p>`;
          else {
            t[slot] = key;
            const path = probed.map((x) => `${x}${x === slot ? "" : t[x] === "T" ? " (tombstone)" : " (taken)"}`).join(" → ");
            text = `<p>Insert <b>${E.esc(key)}</b>, hash index ${h}. Probe ${path}. ${slot === h ? `Spot ${h} is free.` : `First open spot: <b>${slot}</b>.`}${tomb && probed.length > 1 && probed.some((x) => t[x] === "T") ? " (A tombstone counts as open for insertion, but the search continues past it to make sure the key isn't already further along.)" : ""}</p>`;
          }
          steps.push({ text, draw: { kind: "array", cells: cells(), hl: slot >= 0 ? [slot] : [], dim: probed.filter((x) => x !== slot) } });
        } else if (kind === "remove" || kind === "search") {
          const h = H.has(key) ? H.get(key) : hashOf(op, m, H);
          lines.push(`<li>${kind} ${E.code(key)}</li>`);
          const probed = [];
          let j = h, at = -1;
          for (let n = 0; n < m; n++, j = (j + 1) % m) {
            probed.push(j);
            if (t[j] === key) { at = j; break; }
            if (t[j] == null) break;
          }
          if (kind === "search") {
            steps.push({ text: `<p>Search <b>${E.esc(key)}</b> (hash ${h}): probe ${probed.join(" → ")}. ${at >= 0 ? `Found at ${at}.` : `Hit an empty spot: <b>not found</b>. (Stop at the first empty spot, not at a tombstone.)`}</p>`, draw: { kind: "array", cells: cells(), hl: at >= 0 ? [at] : [], dim: probed.filter((x) => x !== at) } });
          } else if (at < 0) {
            steps.push({ text: `<p>Remove <b>${E.esc(key)}</b>: probe ${probed.join(" → ")} and hit an empty spot. Not in the table; nothing changes.</p>`, draw: { kind: "array", cells: cells() } });
          } else if (tomb) {
            t[at] = "T";
            steps.push({ text: `<p>Remove <b>${E.esc(key)}</b> (hash ${h}): probe ${probed.join(" → ")}, found at ${at}. Mark it <b>deleted</b> (tombstone T). Don't empty it, or searches for keys after it in the cluster would stop early.</p>`, draw: { kind: "array", cells: cells(), hl: [at] } });
          } else {
            t[at] = null;
            let empty = at;
            const moves = [];
            for (let q = (at + 1) % m, n = 0; t[q] != null && n < m; q = (q + 1) % m, n++) {
              const hq = H.get(t[q]);
              if (dist(hq, empty) < dist(hq, q)) { moves.push(`${E.esc(t[q])} (hash ${hq}) moves ${q} → ${empty}`); t[empty] = t[q]; t[q] = null; empty = q; }
              else moves.push(`${E.esc(t[q])} (hash ${hq}) stays: the empty spot ${empty} isn't between ${hq} and ${q}`);
            }
            steps.push({ text: `<p>Remove <b>${E.esc(key)}</b>: found at ${at}; make that spot empty. Then check the rest of the cluster, in order:</p><ul>${moves.length ? moves.map((x) => `<li>${x}</li>`).join("") : "<li>the next spot is empty, so nothing moves</li>"}</ul>`, draw: { kind: "array", cells: cells(), hl: [at] } });
          }
        }
        if (each) parts.push({ type: "cells", label: `After ${kind} ${key}`, expected: cells() });
      }
      if (!each) parts.push({ type: "cells", label: "Final table", expected: cells() });
      return {
        prompt: `<p>A hash table with <b>${m}</b> slots (indexes 0–${m - 1}) uses <b>linear probing</b>${tomb ? " with <b>tombstones</b> for removal (write <code>T</code> for a deleted spot)" : ". Removal does <b>not</b> use tombstones: after emptying a spot, records later in the cluster move back into it when they're allowed to"}. The table starts empty. Perform, in order:</p><ol>${lines.join("")}</ol><p>${each ? "Write the table after each operation." : "Write the final table."} Leave empty slots blank.</p>`,
        draw: { kind: "array", cells: new Array(m).fill("") },
        parts, steps,
        note: tomb ? "<p>Tombstones: insert may reuse one, but search only stops at a truly empty spot.</p>" : "<p>Without tombstones, a record only moves back if the empty spot is on its probe path (between its hash index and where it sits now).</p>",
      };
    },
    random(rng, p) {
      const m = p.size || 10;
      const n = Math.min(m - 3, E.ri(rng, 5, 7));
      const words = E.shuffle(rng, E.WORDS).slice(0, n + 1);
      const base = E.ri(rng, 0, m - 1);
      const ops = words.slice(0, n).map((w) => ["insert", w, (base + E.ri(rng, 0, 3) + (rng() < 0.25 ? E.ri(rng, 4, m - 1) : 0)) % m]);
      const r1 = E.ri(rng, 1, n - 2);
      ops.splice(E.ri(rng, Math.min(r1 + 1, ops.length), ops.length), 0, ["remove", ops[r1][1]]);
      if (rng() < 0.7) ops.push(["insert", words[n], ops[r1][2]]);
      if (rng() < 0.5) { const r2 = E.ri(rng, 0, n - 1); if (r2 !== r1) ops.push(["remove", ops[r2][1]]); }
      return Object.assign({}, p, { ops });
    },
  };

  /* ================================================================ hash-chain */
  // params: size, ops (same shape as hash-linear), at: "back"|"front" (where a new key joins its chain)
  DSA.engines["hash-chain"] = {
    title: "Chaining",
    build(p) {
      const m = p.size || 7, front = p.at === "front", each = p.show === "each";
      const b = Array.from({ length: m }, () => []);
      const H = new Map(), steps = [], parts = [], lines = [];
      const snap = () => b.map((c) => c.slice());
      const toRows = () => b.map((c, i) => [String(i), c.join(" ")]);
      for (const op of p.ops) {
        const [kind, key] = op;
        const h = kind === "insert" ? hashOf(op, m, H) : H.has(key) ? H.get(key) : hashOf(op, m, H);
        if (kind === "insert") H.set(key, h);
        lines.push(`<li>${kind} ${E.code(key)}${kind === "insert" ? `: hash index ${h}` : ""}</li>`);
        let text;
        if (kind === "insert") {
          if (b[h].includes(key)) text = `<p>Insert <b>${E.esc(key)}</b>: already in chain ${h}.</p>`;
          else { front ? b[h].unshift(key) : b[h].push(key); text = `<p>Insert <b>${E.esc(key)}</b> → bucket ${h}${b[h].length > 1 ? ` (collision: add it to the ${front ? "front" : "back"} of the chain)` : ""}.</p>`; }
        } else if (kind === "remove") {
          const i = b[h].indexOf(key);
          if (i >= 0) { b[h].splice(i, 1); text = `<p>Remove <b>${E.esc(key)}</b>: go to bucket ${h}, walk the chain, unlink its node.</p>`; }
          else text = `<p>Remove <b>${E.esc(key)}</b>: not in chain ${h}; nothing changes.</p>`;
        } else text = `<p>Search <b>${E.esc(key)}</b>: bucket ${h}, ${b[h].includes(key) ? "found" : "not found"} after checking ${b[h].includes(key) ? b[h].indexOf(key) + 1 : b[h].length} node(s).</p>`;
        steps.push({ text, draw: { kind: "chain", buckets: snap() } });
        if (each) parts.push({ type: "grid", label: `After ${kind} ${key}`, cols: ["Bucket", "Chain (first → last)"], rows: toRows(), fixed: [0] });
      }
      if (!each) parts.push({ type: "grid", label: "Final table", cols: ["Bucket", "Chain (first → last, space-separated)"], rows: toRows(), fixed: [0] });
      return {
        prompt: `<p>A hash table with <b>${m}</b> buckets uses <b>chaining</b>. A new key goes at the <b>${front ? "front" : "back"}</b> of its bucket's chain. Perform, in order:</p><ol>${lines.join("")}</ol><p>Write each bucket's chain from first node to last, separated by spaces. Leave empty buckets blank.</p>`,
        draw: { kind: "chain", buckets: Array.from({ length: m }, () => []) },
        parts, steps,
        note: `<p>Load factor λ = n / m = ${b.flat().length}/${m}. The average chain length is λ.</p>`,
      };
    },
    random(rng, p) {
      const m = p.size || 7, n = E.ri(rng, 6, 8);
      const words = E.shuffle(rng, E.WORDS).slice(0, n);
      const ops = words.map((w) => ["insert", w, E.ri(rng, 0, m - 1)]);
      ops.push(["remove", words[E.ri(rng, 0, n - 1)]]);
      return Object.assign({}, p, { ops });
    },
  };

  /* ================================================================ heap */
  // params: kind "min"|"max", mode "insert"|"remove"|"heapify"|"sort", values (insert) | array, count (remove), show
  function heapOps(kind) {
    const better = kind === "max" ? (a, b) => a > b : (a, b) => a < b;
    function up(a, i, log) {
      while (i > 0) {
        const pi = (i - 1) >> 1;
        if (!better(a[i], a[pi])) { log && log.push(`${a[i]} ${kind === "max" ? "≤" : "≥"} parent ${a[pi]} (index ${pi}): stop`); break; }
        log && log.push(`${a[i]} ${kind === "max" ? ">" : "&lt;"} parent ${a[pi]} (index ${pi}): move up`);
        [a[i], a[pi]] = [a[pi], a[i]]; i = pi;
      }
      return i;
    }
    function down(a, i, n, log) {
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        if (l >= n) { log && log.push(`index ${i} has no children: stop`); return i; }
        let c = l;
        if (r < n && better(a[r], a[l])) c = r;
        if (!better(a[c], a[i])) { log && log.push(`${a[i]} vs ${kind === "max" ? "larger" : "smaller"} child ${a[c]}: in order, stop`); return i; }
        log && log.push(`${a[i]} vs ${kind === "max" ? "larger" : "smaller"} child ${a[c]} (index ${c}): swap`);
        [a[i], a[c]] = [a[c], a[i]]; i = c;
      }
    }
    return { better, up, down };
  }
  E.heapOps = heapOps;
  DSA.engines.heap = {
    title: "Binary heap",
    build(p) {
      const kind = p.kind || "min", mode = p.mode || "insert", each = p.show === "each";
      const H = heapOps(kind);
      const steps = [], parts = [];
      const label = kind === "min" ? "min-heap (smallest value has the highest priority)" : "max-heap (largest value has the highest priority)";
      if (mode === "insert") {
        const a = (p.array || []).slice();
        for (const v of p.values) {
          a.push(v);
          const log = [];
          const at = H.up(a, a.length - 1, log);
          steps.push({ text: `<p>Insert <b>${v}</b>: put it in the next free spot (index ${a.length - 1 === at && !log.length ? at : a.length - 1}), then percolate up.</p><ul>${log.map((x) => `<li>${x}</li>`).join("") || "<li>it's the root</li>"}</ul>`, draw: { kind: "heap", cells: a.slice(), hl: [at], idx: true } });
          if (each) parts.push({ type: "cells", label: `After inserting ${v}`, expected: a.map(String) });
        }
        if (!each) parts.push({ type: "cells", label: "Final heap array", expected: a.map(String) });
        return {
          prompt: `<p>Insert these values, in order, into ${p.array && p.array.length ? "the" : "an empty"} <b>${label}</b>:</p><p><code>${p.values.join(", ")}</code></p><p>${each ? "Write the array after each insertion." : "Write the final heap array."}</p>`,
          draw: p.array && p.array.length ? { kind: "heap", cells: p.array.slice(), idx: true } : null,
          parts, steps, note: "<p>Insert: add at the end of the array (the next spot in the last level), then percolate up. O(log n).</p>",
        };
      }
      if (mode === "remove") {
        const a = p.array.slice(), out = [];
        const count = p.count || 2;
        for (let r = 0; r < count && a.length; r++) {
          const top = a[0]; out.push(top);
          const last = a.pop();
          const log = [];
          if (a.length) { a[0] = last; H.down(a, 0, a.length, log); }
          steps.push({ text: `<p>Remove: take out <b>${top}</b> (the root). Move the last value, <b>${last}</b>, into the root's spot and percolate down.</p><ul>${log.map((x) => `<li>${x}</li>`).join("") || "<li>the heap is now empty</li>"}</ul>`, draw: { kind: "heap", cells: a.slice(), idx: true } });
          if (each) parts.push({ type: "cells", label: `After removal ${r + 1}`, expected: a.map(String) });
        }
        if (!each) parts.push({ type: "cells", label: `Heap array after ${count} removal${count > 1 ? "s" : ""}`, expected: a.map(String) });
        parts.push({ type: "seq", label: "Values removed, in order", expected: out.map(String) });
        return {
          prompt: `<p>This array is a <b>${label}</b>. Perform <b>${count}</b> removal${count > 1 ? "s" : ""}.</p><p><code>${E.list(p.array)}</code></p>`,
          draw: { kind: "heap", cells: p.array.slice(), idx: true },
          parts, steps, note: "<p>Remove: the root leaves; the last value moves to the root and percolates down, always toward the higher-priority child. O(log n).</p>",
        };
      }
      // heapify / sort: in place. Heapify calls heapify(i) for i from the last non-leaf down to 0.
      const a = p.array.slice(), n = a.length;
      const hk = mode === "sort" ? "max" : kind;
      const HH = heapOps(hk);
      for (let i = (n >> 1) - 1; i >= 0; i--) {
        const log = [];
        HH.down(a, i, n, log);
        steps.push({ text: `<p>heapify(${i}):</p><ul>${log.map((x) => `<li>${x}</li>`).join("")}</ul>`, draw: { kind: "heap", cells: a.slice(), hl: [i], idx: true } });
      }
      if (mode === "heapify") {
        parts.push({ type: "cells", label: `Array after heapify (a ${hk}-heap)`, expected: a.map(String) });
        return {
          prompt: `<p>Use the <b>heapify</b> algorithm (call heapify on each non-leaf index, from the last one down to 0) to turn this array into a <b>${hk === "max" ? "max-heap" : "min-heap"}</b> in place:</p><p><code>${E.list(p.array)}</code></p>`,
          draw: { kind: "heap", cells: p.array.slice(), idx: true },
          parts, steps, note: "<p>Heapify starts at index (n−2)//2, the last node with a child. Building a heap this way is O(n).</p>",
        };
      }
      parts.push({ type: "cells", label: "After heapify (max-heap)", expected: a.map(String) });
      const rounds = Math.min(p.count || 2, n - 1);
      for (let end = n - 1, r = 0; end > 0; end--, r++) {
        [a[0], a[end]] = [a[end], a[0]];
        const log = [];
        HH.down(a, 0, end, log);
        steps.push({ text: `<p>Swap the root into index ${end} (its final place), then percolate down in indexes 0–${end - 1}.</p><ul>${log.map((x) => `<li>${x}</li>`).join("")}</ul>`, draw: { kind: "heap", cells: a.slice(), dim: Array.from({ length: n - end }, (_, k) => end + k), hideDim: true, idx: true } });
        if (r < rounds) parts.push({ type: "cells", label: `After removal ${r + 1}`, expected: a.map(String) });
      }
      return {
        prompt: `<p>Heap sort this array into <b>ascending</b> order, in place. First heapify it into a <b>max-heap</b>, then repeatedly move the root to the end of the heap part and percolate down.</p><p><code>${E.list(p.array)}</code></p><p>Write the array after heapify, then after each of the first ${rounds} removals (include the sorted part at the end).</p>`,
        draw: { kind: "heap", cells: p.array.slice(), idx: true },
        parts, steps, note: "<p>Heap sort: O(n) heapify + n removals at O(log n) each = O(n log n), in place.</p>",
      };
    },
    random(rng, p) {
      const mode = p.mode || "insert";
      const n = mode === "insert" ? E.ri(rng, 7, 9) : E.ri(rng, 8, 10);
      const vals = E.distinct(rng, n, 1, 99);
      if (mode === "insert") return Object.assign({}, p, { values: vals, array: [] });
      if (mode === "remove") { const H = heapOps(p.kind || "min"); const a = []; for (const v of vals) { a.push(v); H.up(a, a.length - 1); } return Object.assign({}, p, { array: a }); }
      return Object.assign({}, p, { array: vals });
    },
  };

  /* ================================================================ list-ops (stack / queue / list) */
  DSA.engines["list-ops"] = {
    title: "Stacks, queues and lists",
    build(p) {
      const kind = p.kind || "stack";
      let a = (p.start || []).slice(); // front … back  (stack: bottom … top)
      const ret = [], steps = [], lines = [];
      const drawOf = () => (kind === "stack" ? { kind: "stack", items: a.slice() } : { kind: "list", items: a.slice(), double: kind === "list", back: true });
      for (const op of p.ops) {
        const [name, v] = op;
        lines.push(`<li>${E.code(name + "(" + (v != null ? v : "") + ")")}</li>`);
        let r;
        if (name === "push" || name === "push_back" || name === "enqueue") a.push(v);
        else if (name === "push_front") a.unshift(v);
        else if (name === "pop") r = kind === "stack" ? a.pop() : a.shift();
        else if (name === "pop_back") r = a.pop();
        else if (name === "pop_front" || name === "dequeue") r = a.shift();
        else if (name === "top" || name === "peek") r = kind === "stack" ? a[a.length - 1] : a[0];
        else if (name === "front") r = a[0];
        else if (name === "back") r = a[a.length - 1];
        else if (name === "is_empty") r = a.length ? "False" : "True";
        else if (name === "len") r = a.length;
        if (r !== undefined) ret.push(r === undefined || r === null ? "None" : String(r));
        steps.push({ text: `<p>${E.code(name + "(" + (v != null ? v : "") + ")")}${r !== undefined ? ` returns <b>${r == null ? "None" : r}</b>` : ""}. ${kind === "stack" ? `Stack (bottom → top): ${E.list(a)}` : `Front → back: ${E.list(a)}`}</p>`, draw: drawOf() });
      }
      const parts = [{ type: "seq", label: kind === "stack" ? "Final stack, bottom to top" : "Final contents, front to back", expected: a.map(String), format: "Space-separated. Leave blank if empty." }];
      if (ret.length) parts.push({ type: "seq", label: "Values returned, in order", expected: ret, format: "Space-separated" });
      const what = { stack: "stack (FILO)", queue: "queue (FIFO)", list: "doubly linked list" }[kind];
      return {
        prompt: `<p>Start with ${a.length && p.start ? "this" : "an empty"} <b>${what}</b>${p.start && p.start.length ? `: ${E.list(p.start)} (${kind === "stack" ? "bottom → top" : "front → back"})` : ""}. Perform, in order:</p><ol>${lines.join("")}</ol>`,
        draw: p.start && p.start.length ? (kind === "stack" ? { kind: "stack", items: p.start.slice() } : { kind: "list", items: p.start.slice(), double: kind === "list", back: true }) : null,
        parts, steps,
      };
    },
    random(rng, p) {
      const kind = p.kind || "stack";
      const vals = E.distinct(rng, 8, 1, 60);
      const ops = []; let size = 0, vi = 0;
      const addN = kind === "stack" ? ["push"] : kind === "queue" ? ["enqueue"] : ["push_front", "push_back"];
      const remN = kind === "stack" ? ["pop"] : kind === "queue" ? ["dequeue"] : ["pop_front", "pop_back"];
      for (let i = 0; i < 9; i++) {
        if (size < 2 || (rng() < 0.6 && vi < vals.length)) { ops.push([E.pick(rng, addN), vals[vi++]]); size++; }
        else { ops.push([E.pick(rng, remN)]); size--; }
        if (vi >= vals.length && size === 0) break;
      }
      return Object.assign({}, p, { ops, start: [] });
    },
  };

  /* ================================================================ circular-queue (array) */
  // front = index of the oldest item; back = index where the next enqueue goes. Both wrap around.
  DSA.engines["circular-queue"] = {
    title: "Queue in a circular array",
    build(p) {
      const cap = p.capacity || 6;
      const a = new Array(cap).fill("");
      let front = 0, back = 0, size = 0;
      const steps = [], lines = [], ret = [];
      for (const op of p.ops) {
        const [name, v] = op;
        lines.push(`<li>${E.code(name + "(" + (v != null ? v : "") + ")")}</li>`);
        let text;
        if (name === "enqueue") {
          if (size === cap) text = `<p>enqueue(${v}): the queue is full.</p>`;
          else { a[back] = String(v); text = `<p>enqueue(${v}): store at back = ${back}, then back = (${back} + 1) % ${cap} = ${(back + 1) % cap}.</p>`; back = (back + 1) % cap; size++; }
        } else {
          const r = a[front]; ret.push(r); a[front] = "";
          text = `<p>dequeue() returns ${r}: take it from front = ${front}, then front = (${front} + 1) % ${cap} = ${(front + 1) % cap}.</p>`;
          front = (front + 1) % cap; size--;
        }
        steps.push({ text, draw: { kind: "array", cells: a.slice(), ptrs: front === back ? [[front, size ? "front/back" : "front/back"]] : [[front, "front"], [back, "back"]] } });
      }
      return {
        prompt: `<p>A queue is stored in a circular array of capacity <b>${cap}</b>. <code>front</code> is the index of the oldest item and <code>back</code> is the index where the next item goes; both start at 0 and wrap around with <code>% ${cap}</code>. A dequeued spot is left empty. Perform:</p><ol>${lines.join("")}</ol>`,
        draw: { kind: "array", cells: new Array(cap).fill(""), ptrs: [[0, "front/back"]] },
        parts: [
          { type: "cells", label: "Array at the end (blank = empty)", expected: a.slice() },
          { type: "value", label: "front", expected: String(front) },
          { type: "value", label: "back", expected: String(back) },
          { type: "seq", label: "Values dequeued, in order", expected: ret },
        ],
        steps,
      };
    },
    random(rng, p) {
      const cap = p.capacity || 6;
      const vals = E.distinct(rng, 12, 1, 90);
      const ops = []; let size = 0, vi = 0;
      for (let i = 0; i < 11; i++) {
        if (size === 0 || (size < cap && rng() < 0.6)) { ops.push(["enqueue", vals[vi++]]); size++; }
        else { ops.push(["dequeue"]); size--; }
      }
      return Object.assign({}, p, { ops });
    },
  };

  /* ================================================================ sort (simple sorts, as in the notes) */
  DSA.engines.sort = {
    title: "Sorting by hand",
    build(p) {
      const alg = p.alg || "bubble";
      const a = p.array.slice(), n = a.length;
      const steps = [], snaps = [];
      if (alg === "bubble") {
        for (let i = 0; i < n - 1; i++) {
          const sw = [];
          for (let j = 0; j < n - 1 - i; j++) if (a[j] > a[j + 1]) { sw.push(`${a[j]}↔${a[j + 1]}`); [a[j], a[j + 1]] = [a[j + 1], a[j]]; }
          snaps.push(a.slice());
          steps.push({ text: `<p>Pass ${i + 1} (i = ${i}): compare neighbours j, j+1 for j = 0 … ${n - 2 - i}. Swaps: ${sw.join(", ") || "none"}. The largest remaining value bubbles to index ${n - 1 - i}.</p>`, draw: { kind: "array", cells: a.slice(), ok: Array.from({ length: i + 1 }, (_, k) => n - 1 - k) } });
        }
      } else if (alg === "selection") {
        for (let i = 0; i < n - 1; i++) {
          let mi = i;
          for (let j = i + 1; j < n; j++) if (a[j] < a[mi]) mi = j;
          [a[i], a[mi]] = [a[mi], a[i]];
          snaps.push(a.slice());
          steps.push({ text: `<p>Pass ${i + 1} (i = ${i}): the smallest of indexes ${i}–${n - 1} is ${a[i]}${mi !== i ? ` (at index ${mi}); swap it into index ${i}` : `, already at index ${i}`}.</p>`, draw: { kind: "array", cells: a.slice(), ok: Array.from({ length: i + 1 }, (_, k) => k), hl: [i] } });
        }
      } else {
        for (let i = 1; i < n; i++) {
          const curr = a[i]; let j = i;
          while (j > 0 && a[j - 1] > curr) { a[j] = a[j - 1]; j--; }
          a[j] = curr;
          snaps.push(a.slice());
          steps.push({ text: `<p>Pass ${i} (i = ${i}): curr = ${curr}. Shift bigger values in the sorted part one spot right, then place ${curr} at index ${j}.</p>`, draw: { kind: "array", cells: a.slice(), ok: Array.from({ length: i + 1 }, (_, k) => k), hl: [j] } });
        }
      }
      const show = Math.min(p.passes || 3, snaps.length);
      const name = { bubble: "bubble sort", selection: "selection sort", insertion: "insertion sort" }[alg];
      return {
        prompt: `<p>Sort this list into ascending order with <b>${name}</b> (the version in the course notes). Write the list after each of the first <b>${show}</b> passes of the outer loop.</p><p><code>${E.list(p.array)}</code></p>`,
        draw: { kind: "array", cells: p.array.slice() },
        parts: snaps.slice(0, show).map((s, i) => ({ type: "cells", label: `After pass ${i + 1}`, expected: s.map(String) })),
        steps,
        note: `<p>${name}: O(n²) comparisons in the worst case${alg === "insertion" ? ", but O(n) on a list that's already sorted" : ""}.</p>`,
      };
    },
    random(rng, p) { return Object.assign({}, p, { array: E.distinct(rng, E.ri(rng, 6, 7), 1, 60) }); },
  };

  /* ================================================================ binary-search */
  DSA.engines["binary-search"] = {
    title: "Binary search",
    build(p) {
      const a = p.array.slice(), key = p.key;
      let lo = 0, hi = a.length - 1, res = -1;
      const mids = [], steps = [];
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        mids.push(String(mid));
        const cmp = key === a[mid] ? "found" : key < a[mid] ? "left" : "right";
        steps.push({ text: `<p>low = ${lo}, high = ${hi}, mid = (${lo} + ${hi}) // 2 = <b>${mid}</b>; my_list[${mid}] = ${a[mid]}. ${cmp === "found" ? "Found it." : cmp === "left" ? `${key} &lt; ${a[mid]} → high = ${mid - 1}` : `${key} &gt; ${a[mid]} → low = ${mid + 1}`}</p>`, draw: { kind: "array", cells: a, hl: [mid], dim: a.map((_, i) => i).filter((i) => i < lo || i > hi) } });
        if (cmp === "found") { res = mid; break; }
        if (cmp === "left") hi = mid - 1; else lo = mid + 1;
      }
      if (res < 0) steps.push({ text: `<p>low = ${lo} &gt; high = ${hi}: the loop ends. Return <b>-1</b>.</p>`, draw: { kind: "array", cells: a, dim: a.map((_, i) => i) } });
      return {
        prompt: `<p>Run the course's <b>binary search</b> on this sorted list with key <b>${key}</b>. <code>mid_index = (low_index + high_index) // 2</code>.</p>`,
        draw: { kind: "array", cells: a },
        parts: [
          { type: "seq", label: "The mid indexes checked, in order", expected: mids },
          { type: "value", label: "Return value", expected: String(res) },
        ],
        steps, note: "<p>Each step halves the range: at most about log₂(n) + 1 checks, O(log n).</p>",
      };
    },
    random(rng, p) {
      const n = E.ri(rng, 9, 13);
      const a = E.distinct(rng, n, 1, 99).sort((x, y) => x - y);
      const key = rng() < 0.7 ? E.pick(rng, a) : E.ri(rng, 1, 99);
      return Object.assign({}, p, { array: a, key });
    },
  };
})(typeof window !== "undefined" ? window : globalThis);
