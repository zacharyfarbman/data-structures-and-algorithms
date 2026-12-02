// Three.js hero scenes. Each tab gets a small animated 3D illustration of its topic:
// a BST traversal, list slicing, growth rates, a recursive call tree, a doubly linked list,
// linear probing, Dijkstra, red-black black-heights and heap index formulas.
//
// A scene is plain data: nodes, edges and a list of frames (snapshots of node/edge states).
// The renderer eases between frames. Click a stage to pause or resume it.
// With prefers-reduced-motion the scene holds still on one frame (click to step).
// Without WebGL (or if three.js can't load) the captions still play as text.
const DSA = (window.DSA = window.DSA || {});

let THREE = null;
try { THREE = await import("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js"); }
catch (e) { console.warn("three.js didn't load; hero scenes fall back to text.", e); }

const PAL = { sulphur: "#f5ecc2", cinnamon: "#eeb480", olive: "#837e31", oliveHi: "#b9b24a", slate: "#253122", red: "#b8412c" };
const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
const isLight = () => document.documentElement.dataset.theme === "light";

function palette() {
  const L = isLight();
  return {
    bg: L ? "#fffcf0" : "#1f281c",
    dots: L ? PAL.olive : PAL.oliveHi,
    states: {
      base: { fill: PAL.olive, rim: L ? PAL.slate : PAL.oliveHi, text: PAL.sulphur, k: 1 },
      hl: { fill: PAL.cinnamon, rim: L ? PAL.slate : PAL.sulphur, text: PAL.slate, k: 1.18 },
      done: { fill: PAL.sulphur, rim: PAL.olive, text: PAL.slate, k: 1 },
      new: { fill: PAL.sulphur, rim: PAL.cinnamon, text: PAL.slate, k: 1.08 },
      dim: { fill: L ? "#e6dcb8" : "#2c3828", rim: L ? "#cfc49c" : "#3d4a37", text: L ? "#8a8466" : "#7d806a", k: 0.94 },
      red: { fill: PAL.red, rim: "#e07a5f", text: PAL.sulphur, k: 1 },
      black: { fill: L ? PAL.slate : "#0c100b", rim: L ? "#0c100b" : "#6f7a62", text: PAL.sulphur, k: 1 },
      bad: { fill: PAL.red, rim: PAL.cinnamon, text: PAL.sulphur, k: 1.1 },
      hidden: { fill: PAL.olive, rim: PAL.olive, text: PAL.sulphur, k: 0 },
    },
    edges: { base: L ? "#9c9675" : "#5d6a55", hl: PAL.cinnamon, done: L ? PAL.olive : PAL.oliveHi, dim: L ? "#ddd3ad" : "#323e2e", hidden: "#000000" },
    tag: L ? "#a35f27" : PAL.cinnamon,
    sub: L ? "#5f6450" : "#b3ad8e",
    textOnBg: L ? PAL.slate : PAL.sulphur,
  };
}

/* ------------------------------------------------------------------ scene data */
function film() {
  const st = { s: {}, e: {}, g: {}, tag: {}, lab: {}, sub: {}, h: {} };
  const frames = [];
  const copy = (o) => Object.assign({}, o);
  return {
    st, frames,
    snap(seq, cap, dur) {
      frames.push({ s: copy(st.s), e: copy(st.e), g: copy(st.g), tag: copy(st.tag), lab: copy(st.lab), sub: copy(st.sub), h: copy(st.h), seq, cap, dur: dur || 1100 });
    },
  };
}
const cap2 = (a, b) => `<span>${a}</span><span>${b || ""}</span>`;
const ek = (a, b) => `${a}-${b}`;

const BUILD = {
  tree() {
    const P = { 50: [0, 1.4], 30: [-1.8, 0.2], 70: [1.8, 0.2], 20: [-2.7, -1], 40: [-0.9, -1], 60: [0.9, -1], 80: [2.7, -1] };
    const nodes = Object.entries(P).map(([k, [x, y]]) => ({ id: k, x, y, label: k }));
    const edges = [[50, 30], [50, 70], [30, 20], [30, 40], [70, 60], [70, 80]].map(([a, b]) => ({ a: String(a), b: String(b) }));
    const f = film();
    const orders = [
      ["Preorder", [50, 30, 20, 40, 70, 60, 80], "node · left · right"],
      ["Inorder", [20, 30, 40, 50, 60, 70, 80], "left · node · right → sorted"],
      ["Postorder", [20, 40, 30, 60, 80, 70, 50], "left · right · node"],
      ["Breadth-first", [50, 30, 70, 20, 40, 60, 80], "level by level, with a queue"],
    ];
    for (const [name, order, rule] of orders) {
      f.st.s = {};
      order.forEach((k, i) => {
        if (i) f.st.s[order[i - 1]] = "done";
        f.st.s[k] = "hl";
        f.snap(`<b>${name}</b> ${order.slice(0, i + 1).join(" ")} <span>${order.slice(i + 1).map(() => "·").join(" ")}</span>`, cap2(rule, `visit ${i + 1} of 7`), 750);
      });
      f.st.s[order[6]] = "done";
      f.snap(`<b>${name}</b> ${order.join(" ")}`, cap2(rule, "done"), 1700);
    }
    return { nodes, edges, frames: f.frames, still: 13 };
  },

  python() {
    const a = [3, 8, 1, 9, 4, 7, 2, 6];
    const nodes = a.map((v, i) => ({ id: "p" + i, x: (i - 3.5) * 1.02, y: 0, label: String(v), kind: "cell", sub: String(i) }));
    const f = film();
    const ops = [
      ["a[2:5]", [2, 3, 4], "start at 2, stop <b>before</b> 5"],
      ["a[::2]", [0, 2, 4, 6], "step 2: every second item"],
      ["a[-3:]", [5, 6, 7], "−3 means len(a) − 3 = 5"],
      ["a[::-1]", [7, 6, 5, 4, 3, 2, 1, 0], "step −1 walks backwards"],
      ["a[1:7:3]", [1, 4], "start 1, step 3, stop before 7"],
    ];
    f.st.s = {};
    f.snap(`<b>a</b> = [${a.join(", ")}]`, cap2("index under each box", "list slicing"), 1500);
    for (const [ex, idx, why] of ops) {
      f.st.s = {}; f.st.tag = {};
      f.snap(`&gt;&gt;&gt; <b>${ex}</b>`, cap2(why, ""), 900);
      idx.forEach((i, n) => {
        if (n) f.st.s["p" + idx[n - 1]] = "done";
        f.st.s["p" + i] = "hl";
        f.st.tag["p" + i] = String(n);
        f.snap(`&gt;&gt;&gt; <b>${ex}</b> <span>→ [${idx.slice(0, n + 1).map((j) => a[j]).join(", ")}</span>`, cap2(why, `take index ${i}`), 520);
      });
      a.forEach((_, i) => { f.st.s["p" + i] = idx.includes(i) ? "done" : "dim"; });
      f.snap(`&gt;&gt;&gt; <b>${ex}</b> <span>→</span> [${idx.map((j) => a[j]).join(", ")}]`, cap2(why, "a new list; a is unchanged"), 1700);
    }
    return { nodes, edges: [], frames: f.frames, still: 18 };
  },

  growth() {
    const fns = [["1", () => 1], ["log n", (n) => Math.log2(n)], ["n", (n) => n], ["n log n", (n) => n * Math.log2(n)], ["n²", (n) => n * n], ["2ⁿ", (n) => 2 ** n]];
    const base = -1.7, per = 3.4 / 256, top = 3.7;
    const nodes = fns.map(([name], i) => ({ id: "g" + i, x: (i - 2.5) * 1.2, y: base, label: "", kind: "bar", sub: name }));
    const f = film();
    for (const n of [1, 2, 4, 8, 16, 32]) {
      fns.forEach(([, fn], i) => {
        const v = fn(n), hh = v * per;
        f.st.h["g" + i] = Math.max(0.05, Math.min(hh, top));
        f.st.s["g" + i] = hh > top ? "bad" : i >= 4 ? "hl" : "base";
        f.st.tag["g" + i] = hh > top ? "off the chart" : Number.isInteger(v) ? String(v) : v.toFixed(1);
      });
      f.snap(`<b>n = ${n}</b> <span>basic operations at each growth rate</span>`, cap2(n === 1 ? "start small: everything looks the same" : n < 16 ? "double n …" : "the curve that matters is the one that wins at large n", "Big-O"), n >= 16 ? 2200 : 1500);
    }
    return { nodes, edges: [], frames: f.frames, bounds: [-3.8, 3.8, base - 0.6, base + top + 0.7], still: 4 };
  },

  recursion() {
    const nodes = [], edges = [];
    let leaf = 0, uid = 0;
    function build(n, d) {
      const id = "r" + uid++;
      const node = { id, n, d, label: `f(${n})`, kids: [] };
      nodes.push(node);
      if (n >= 2) { for (const m of [n - 1, n - 2]) { const c = build(m, d + 1); node.kids.push(c); edges.push({ a: id, b: c.id }); } node.x = node.kids.reduce((s, c) => s + c.x, 0) / node.kids.length; }
      else node.x = leaf++;
      return node;
    }
    const root = build(4, 0);
    const mid = (leaf - 1) / 2;
    for (const nd of nodes) { nd.x = (nd.x - mid) * 1.25; nd.y = 1.6 - nd.d * 1.2; nd.state = "dim"; }
    const f = film();
    const stack = [];
    let calls = 0;
    const label = () => stack.map((s) => `fib(${s.n})`).join(" › ");
    function run(nd) {
      calls++;
      if (stack.length) f.st.s[stack[stack.length - 1].id] = "new";
      stack.push(nd); f.st.s[nd.id] = "hl";
      f.snap(`<b>stack</b> ${label()}`, cap2(nd.n < 2 ? `base case: n = ${nd.n} &lt; 2` : `fib(${nd.n}) = fib(${nd.n - 1}) + fib(${nd.n - 2})`, `call ${calls}`), 750);
      let v = nd.n;
      if (nd.kids.length) { f.st.e[ek(nd.id, nd.kids[0].id)] = "hl"; v = run(nd.kids[0]); f.st.e[ek(nd.id, nd.kids[1].id)] = "hl"; v += run(nd.kids[1]); f.st.s[nd.id] = "hl"; }
      stack.pop();
      f.st.s[nd.id] = "done"; f.st.tag[nd.id] = "= " + v;
      for (const c of nd.kids) f.st.e[ek(nd.id, c.id)] = "done";
      f.snap(`<b>stack</b> ${label() || "(empty)"}`, cap2(`fib(${nd.n}) returns ${v}`, `call ${calls}`), 650);
      return v;
    }
    run(root);
    f.snap(`<b>fib(4) = 3</b> <span>after ${calls} calls</span>`, cap2("T(n) = T(n−1) + T(n−2) + c", "≈ doubles each level → O(2ⁿ)"), 2600);
    return { nodes, edges, frames: f.frames, still: f.frames.length - 1 };
  },

  list() {
    const vals = [12, 7, 31, 5];
    const nodes = vals.map((v, i) => ({ id: "L" + i, x: -1.9 + i * 1.65, y: 0, label: String(v), kind: "cell" }));
    nodes.push({ id: "N", x: -3.55, y: 0, label: "9", kind: "cell", state: "hidden" });
    nodes.push({ id: "none", x: 4.55, y: 0, label: "None", kind: "text" });
    const edges = [];
    for (let i = 0; i < 3; i++) { edges.push({ a: "L" + i, b: "L" + (i + 1), arrow: true, off: 0.16 }); edges.push({ a: "L" + (i + 1), b: "L" + i, arrow: true, off: -0.16, state: "dim" }); }
    edges.push({ a: "L3", b: "none", arrow: true, off: 0.16 });
    edges.push({ a: "N", b: "L0", arrow: true, off: 0.16, state: "hidden" });
    edges.push({ a: "L0", b: "N", arrow: true, off: -0.16, state: "hidden" });
    const f = film();
    f.st.sub = { L0: "front", L3: "back" };
    f.snap(`<b>doubly linked list</b> <span>next →, ← prev</span>`, cap2("each node: data, next, prev", "LinkedList"), 1500);
    const walk = [0, 1, 2];
    walk.forEach((i, n) => {
      if (n) { f.st.s["L" + walk[n - 1]] = "done"; f.st.e[ek("L" + walk[n - 1], "L" + i)] = "hl"; }
      f.st.s["L" + i] = "hl"; f.st.tag = { ["L" + i]: "curr" };
      f.snap(`&gt;&gt;&gt; <b>lst.search(31)</b>`, cap2(vals[i] === 31 ? "curr.data == 31 → found" : `${vals[i]} ≠ 31 → curr = curr.next`, `${n + 1} node${n ? "s" : ""} visited`), 1050);
    });
    f.snap(`&gt;&gt;&gt; <b>lst.search(31)</b> <span>→ node</span>`, cap2("walking the chain is O(n)", ""), 1400);
    f.st.s = {}; f.st.e = {}; f.st.tag = {};
    f.st.s.N = "new"; f.st.tag.N = "nn";
    f.snap(`&gt;&gt;&gt; <b>lst.push_front(9)</b>`, cap2("nn = Node(9, self.front)", "1 / 3"), 1300);
    f.st.e[ek("N", "L0")] = "hl";
    f.snap(`&gt;&gt;&gt; <b>lst.push_front(9)</b>`, cap2("nn.next is the old front", "1 / 3"), 1100);
    f.st.e[ek("L0", "N")] = "hl";
    f.snap(`&gt;&gt;&gt; <b>lst.push_front(9)</b>`, cap2("self.front.prev = nn", "2 / 3"), 1300);
    f.st.sub = { N: "front", L3: "back" }; f.st.s.N = "done"; f.st.e[ek("N", "L0")] = "base"; f.st.e[ek("L0", "N")] = "dim"; f.st.tag = {};
    f.snap(`&gt;&gt;&gt; <b>lst.push_front(9)</b> <span>done</span>`, cap2("self.front = nn", "O(1): no walking"), 2200);
    return { nodes, edges, frames: f.frames, bounds: [-4.3, 5.2, -1.2, 1.3], still: 3 };
  },

  hash() {
    const M = 11, R = 2.55;
    const nodes = [];
    for (let i = 0; i < M; i++) {
      const a = Math.PI / 2 - (i * 2 * Math.PI) / M;
      nodes.push({ id: "s" + i, x: Math.cos(a) * R, y: Math.sin(a) * R, label: "", kind: "cell", sub: String(i), subOut: true, state: "dim" });
    }
    nodes.push({ id: "key", x: 0, y: 0, label: "", kind: "node" });
    const edges = nodes.filter((n) => n.id !== "key").map((n) => ({ a: "key", b: n.id, state: "hidden", arrow: true }));
    const f = film();
    const table = new Array(M).fill(null);
    f.st.s = {};
    f.snap(`<b>linear probing</b> <span>table size 11</span>`, cap2("h(k) = k % 11", "empty table"), 1400);
    for (const k of [22, 13, 35, 46, 11, 24]) {
      const home = k % M;
      f.st.lab.key = String(k); f.st.s.key = "hl"; f.st.tag.key = `${k} % 11 = ${home}`;
      let j = home, probes = 1;
      for (;;) {
        f.st.e = { [ek("key", "s" + j)]: "hl" };
        if (table[j] == null) {
          table[j] = k; f.st.lab["s" + j] = String(k); f.st.s["s" + j] = "new";
          f.snap(`<b>insert ${k}</b>`, cap2(`slot ${j} is empty → store ${k}`, `${probes} probe${probes > 1 ? "s" : ""}`), 1300);
          f.st.s["s" + j] = "done";
          break;
        }
        const was = f.st.s["s" + j];
        f.st.s["s" + j] = "bad";
        f.snap(`<b>insert ${k}</b>`, cap2(`slot ${j} holds ${table[j]} → try ${(j + 1) % M}`, `${probes} probe${probes > 1 ? "s" : ""}`), 950);
        f.st.s["s" + j] = was;
        j = (j + 1) % M; probes++;
      }
    }
    f.st.e = {}; f.st.lab.key = "λ"; f.st.s.key = "base"; f.st.tag.key = "6 / 11";
    f.snap(`<b>load factor</b> λ = 6/11 ≈ 0.55`, cap2("keys pile into a cluster at 0–5", "clusters make probing slow"), 2600);
    return { nodes, edges, frames: f.frames, bounds: [-3.6, 3.6, -3.5, 3.4], still: f.frames.length - 1 };
  },

  graph() {
    const P = { A: [-3.1, 0.2], B: [-1.2, 1.6], C: [-1.2, -1.3], D: [1.1, 1.3], E: [1.2, -1.2], F: [3.1, 0.1] };
    const W = [["A", "B", 4], ["A", "C", 2], ["C", "B", 1], ["B", "D", 5], ["C", "E", 10], ["D", "E", 2], ["D", "F", 6], ["E", "F", 3]];
    const nodes = Object.entries(P).map(([k, [x, y]]) => ({ id: k, x, y, label: k }));
    const edges = W.map(([a, b, w]) => ({ a, b, w: String(w) }));
    const adj = {}; for (const k in P) adj[k] = [];
    for (const [a, b, w] of W) { adj[a].push([b, w]); adj[b].push([a, w]); }
    const dist = {}, prev = {}, done = new Set();
    for (const k in P) dist[k] = Infinity;
    dist.A = 0;
    const f = film();
    const show = (v) => (v === Infinity ? "∞" : String(v));
    for (const k in P) f.st.tag[k] = show(dist[k]);
    f.st.s.A = "new";
    f.snap(`<b>dijkstra(A)</b>`, cap2("dist[A] = 0, every other dist = ∞", "start"), 1500);
    const edgeKey = (a, b) => (W.find(([x, y]) => x === a && y === b) ? ek(a, b) : ek(b, a));
    while (done.size < 6) {
      let u = null;
      for (const k in P) if (!done.has(k) && (u == null || dist[k] < dist[u])) u = k;
      f.st.s[u] = "hl";
      f.snap(`<b>pick ${u}</b> <span>smallest unvisited dist</span>`, cap2(`dist[${u}] = ${dist[u]} is now final`, `${done.size + 1} / 6`), 1000);
      for (const [v, w] of adj[u]) {
        if (done.has(v)) continue;
        const key = edgeKey(u, v);
        const before = f.st.e[key];
        f.st.e[key] = "hl";
        const nd = dist[u] + w;
        if (nd < dist[v]) {
          const old = show(dist[v]);
          if (prev[v]) f.st.e[edgeKey(prev[v], v)] = "base";
          dist[v] = nd; prev[v] = u; f.st.tag[v] = show(nd); f.st.s[v] = "new";
          f.snap(`<b>relax ${u}→${v}</b>`, cap2(`${dist[u]} + ${w} = ${nd} &lt; ${old} → update`, `prev[${v}] = ${u}`), 1000);
          f.st.e[key] = "done";
        } else {
          f.snap(`<b>relax ${u}→${v}</b>`, cap2(`${dist[u]} + ${w} = ${nd} ≥ ${show(dist[v])} → keep`, ""), 850);
          f.st.e[key] = before;
        }
      }
      done.add(u); f.st.s[u] = "done";
    }
    for (const [a, b] of W) { const key = ek(a, b); if (f.st.e[key] !== "done") f.st.e[key] = "dim"; }
    f.snap(`<b>shortest paths from A</b> <span>${Object.keys(P).map((k) => k + "=" + dist[k]).join(" ")}</span>`, cap2("the highlighted edges form the shortest-path tree", "O((V + E) log V) with a heap"), 3000);
    return { nodes, edges, frames: f.frames, bounds: [-3.9, 3.9, -2.1, 2.4], still: f.frames.length - 1 };
  },

  rb() {
    const T = { 13: [0, 1.75, "black"], 8: [-2, 0.6, "red"], 17: [2, 0.6, "red"], 1: [-3, -0.55, "black"], 11: [-1, -0.55, "black"], 15: [1, -0.55, "black"], 25: [3, -0.55, "black"], 6: [-2.5, -1.7, "red"], 22: [2.5, -1.7, "red"], 27: [3.5, -1.7, "red"] };
    const nodes = Object.entries(T).map(([k, [x, y, c]]) => ({ id: k, x, y, label: k, state: c }));
    const E = [[13, 8], [13, 17], [8, 1], [8, 11], [17, 15], [17, 25], [1, 6], [25, 22], [25, 27]];
    const edges = E.map(([a, b]) => ({ a: String(a), b: String(b) }));
    const f = film();
    f.snap(`<b>red-black tree</b>`, cap2("every node is red or black", "4 rules"), 1600);
    f.st.g = { 13: true };
    f.snap(`<b>rule: the root is black</b>`, cap2("13 is black", "✓"), 1400);
    f.st.g = { 8: true, 1: true, 11: true };
    f.snap(`<b>rule: no red node has a red child</b>`, cap2("red 8 → children 1 and 11 are black", "✓"), 1600);
    f.st.g = {};
    const paths = [[13, 8, 1], [13, 8, 1, 6], [13, 8, 11], [13, 17, 25, 22], [13, 17, 15]];
    for (const p of paths) {
      f.st.g = {}; f.st.e = {}; f.st.tag = {};
      let blacks = 0;
      p.forEach((k, i) => {
        f.st.g[k] = true;
        if (i) f.st.e[ek(String(p[i - 1]), String(k))] = "hl";
        if (T[k][2] === "black") { blacks++; f.st.tag[k] = "●" + blacks; }
        f.snap(`<b>path</b> ${p.slice(0, i + 1).join(" → ")}${i === p.length - 1 ? " → None" : ""}`, cap2(`black nodes so far: ${blacks}`, ""), 560);
      });
      f.snap(`<b>path</b> ${p.join(" → ")} → None`, cap2(`black nodes: ${blacks}`, "same on every path ✓"), 1200);
    }
    f.st.g = {}; f.st.e = {}; f.st.tag = { 13: "bh = 2" };
    f.snap(`<b>black-height = 2</b> <span>on every root-to-None path</span>`, cap2("so the height is at most 2·log₂(n + 1)", "search, insert, delete: O(log n)"), 2800);
    return { nodes, edges, frames: f.frames, bounds: [-4.1, 4.4, -2.3, 2.5], still: f.frames.length - 1 };
  },

  heap() {
    const arr = [90, 70, 80, 30, 50, 60, 20];
    const TP = [[0, 2.05], [-1.9, 1.05], [1.9, 1.05], [-2.85, 0.05], [-0.95, 0.05], [0.95, 0.05], [2.85, 0.05], [-3.4, -0.95]];
    const nodes = TP.map(([x, y], i) => ({ id: "t" + i, x, y, label: i < 7 ? String(arr[i]) : "85", state: i < 7 ? "base" : "hidden" }));
    for (let i = 0; i < 8; i++) nodes.push({ id: "c" + i, x: (i - 3.5) * 0.95, y: -2.25, label: i < 7 ? String(arr[i]) : "85", kind: "cell", sub: String(i), state: i < 7 ? "base" : "hidden" });
    const edges = [];
    for (let i = 1; i < 8; i++) edges.push({ a: "t" + ((i - 1) >> 1), b: "t" + i, state: i < 7 ? "base" : "hidden" });
    const f = film();
    const both = (i, s) => { f.st.s["t" + i] = s; f.st.s["c" + i] = s; };
    f.st.s = { t7: "hidden", c7: "hidden" }; f.st.e = { [ek("t3", "t7")]: "hidden" };
    f.snap(`<b>max-heap</b> <span>stored in a plain list</span>`, cap2("children 2i+1, 2i+2 · parent (i−1)//2", "no pointers needed"), 1700);
    for (const i of [0, 1, 2]) {
      for (let j = 0; j < 7; j++) both(j, "dim");
      both(i, "hl"); both(2 * i + 1, "new"); both(2 * i + 2, "new");
      f.st.tag = { ["c" + (2 * i + 1)]: `2·${i}+1`, ["c" + (2 * i + 2)]: `2·${i}+2` };
      f.snap(`<b>i = ${i}</b> left = ${2 * i + 1}, right = ${2 * i + 2}`, cap2(`children of ${arr[i]}: ${arr[2 * i + 1]} and ${arr[2 * i + 2]}`, "parent ≥ children"), 1500);
    }
    for (let j = 0; j < 7; j++) both(j, "dim");
    both(5, "hl"); both(2, "new"); f.st.tag = { c2: "(5−1)//2" };
    f.snap(`<b>i = 5</b> parent = (5 − 1) // 2 = 2`, cap2(`the parent of 60 is 80`, ""), 1600);
    for (let j = 0; j < 7; j++) both(j, "base");
    f.st.tag = {};
    both(7, "hl"); f.st.e[ek("t3", "t7")] = "base"; f.st.lab = { t7: "85", c7: "85" };
    f.snap(`&gt;&gt;&gt; <b>insert(85)</b>`, cap2("append at index 7 (the next free spot)", "then sift up"), 1500);
    const cur = arr.concat([85]);
    let i = 7;
    while (i > 0) {
      const p = (i - 1) >> 1;
      both(p, "new"); f.st.e[ek("t" + p, "t" + i)] = "hl";
      if (cur[p] >= cur[i]) {
        f.snap(`&gt;&gt;&gt; <b>insert(85)</b>`, cap2(`${cur[i]} &lt; parent ${cur[p]} → stop`, `index ${i}`), 1500);
        both(p, "base"); f.st.e[ek("t" + p, "t" + i)] = "base";
        break;
      }
      f.snap(`&gt;&gt;&gt; <b>insert(85)</b>`, cap2(`${cur[i]} &gt; parent ${cur[p]} (index ${p}) → swap`, `index ${i}`), 1200);
      [cur[i], cur[p]] = [cur[p], cur[i]];
      f.st.lab["t" + i] = f.st.lab["c" + i] = String(cur[i]);
      f.st.lab["t" + p] = f.st.lab["c" + p] = String(cur[p]);
      both(i, "base"); both(p, "hl"); f.st.e[ek("t" + p, "t" + i)] = "base";
      f.snap(`&gt;&gt;&gt; <b>insert(85)</b>`, cap2("swapped", `index ${p}`), 900);
      i = p;
    }
    both(i, "done");
    f.snap(`<b>heap again</b> [${cur.join(", ")}]`, cap2("at most one swap per level", "O(log n)"), 2600);
    return { nodes, edges, frames: f.frames, bounds: [-4, 4, -2.95, 2.55], still: 3 };
  },
};

/* ------------------------------------------------------------------ text-only fallback */
function textOnly(el, spec) {
  el.classList.add("flat");
  const seq = document.createElement("div"); seq.className = "seq";
  const cap = document.createElement("div"); cap.className = "cap";
  el.append(seq, cap);
  let i = reduced() ? spec.still || 0 : 0;
  const show = () => { const fr = spec.frames[i]; seq.innerHTML = fr.seq; cap.innerHTML = fr.cap; };
  show();
  if (reduced()) { el.addEventListener("click", () => { i = (i + 1) % spec.frames.length; show(); }); return; }
  const step = () => { if (!el.isConnected) return; i = (i + 1) % spec.frames.length; show(); setTimeout(step, spec.frames[i].dur + 300); };
  setTimeout(step, spec.frames[0].dur + 300);
}

/* ------------------------------------------------------------------ the renderer */
const live = new Set();
let loopOn = false;

function webglOK() {
  try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); }
  catch (e) { return false; }
}

const textCache = new Map();
function textTexture(text, color, weight) {
  const key = `${text}|${color}|${weight}`;
  if (textCache.has(key)) return textCache.get(key);
  const fs = 64, lines = String(text).split("\n");
  const c = document.createElement("canvas"), ctx = c.getContext("2d");
  const font = `${weight || 600} ${fs}px "IBM Plex Mono", ui-monospace, monospace`;
  ctx.font = font;
  const w = Math.ceil(Math.max(...lines.map((l) => ctx.measureText(l).width)) + 20);
  c.width = Math.max(w, 8); c.height = Math.ceil(fs * 1.25 * lines.length + 8);
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  lines.forEach((l, i) => ctx.fillText(l, c.width / 2, 4 + fs * 1.25 * (i + 0.5)));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const out = { tex, aspect: c.width / c.height, lines: lines.length };
  textCache.set(key, out);
  return out;
}
function makeSprite() {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false }));
  s.renderOrder = 10; s.visible = false; s.userData.key = "";
  return s;
}
function setText(sprite, text, color, height, weight) {
  if (text == null || text === "") { sprite.visible = false; sprite.userData.key = ""; return; }
  const key = `${text}|${color}|${height}|${weight}`;
  sprite.visible = true;
  if (sprite.userData.key === key) return;
  const t = textTexture(text, color, weight);
  sprite.material.map = t.tex; sprite.material.needsUpdate = true;
  const hh = height * t.lines;
  sprite.scale.set(hh * t.aspect, hh * (1 + 0.02), 1);
  sprite.userData.key = key;
}
const labelSize = (txt, kind) => { const n = String(txt).length; const s = n <= 2 ? 0.4 : n === 3 ? 0.33 : n === 4 ? 0.27 : 0.22; return kind === "cell" ? s * 0.95 : s; };

function Scene(el, spec) {
  const P = palette();
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  el.append(renderer.domElement);
  const seqEl = document.createElement("div"); seqEl.className = "seq";
  const capEl = document.createElement("div"); capEl.className = "cap";
  el.append(seqEl, capEl);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight(0xfff6dc, 0x253122, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(-3, 5, 8); scene.add(sun);
  const root = new THREE.Group(); scene.add(root);
  const disposables = [];
  const geo = (g) => (disposables.push(g), g);
  const G = {
    disc: geo(new THREE.CylinderGeometry(0.42, 0.42, 0.16, 44).rotateX(Math.PI / 2)),
    ring: geo(new THREE.TorusGeometry(0.43, 0.038, 10, 56)),
    cell: geo(new THREE.BoxGeometry(0.84, 0.84, 0.22)),
    cellRim: geo(new THREE.BoxGeometry(0.94, 0.94, 0.12)),
    bar: geo(new THREE.BoxGeometry(0.72, 1, 0.72).translate(0, 0.5, 0)),
    edge: geo(new THREE.CylinderGeometry(0.032, 0.032, 1, 10)),
    cone: geo(new THREE.ConeGeometry(0.095, 0.24, 18)),
  };

  // a faint field of dots behind the diagram for depth
  {
    const n = 140, pts = new Float32Array(n * 3);
    let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) { pts[i * 3] = (r() - 0.5) * 16; pts[i * 3 + 1] = (r() - 0.5) * 10; pts[i * 3 + 2] = -2.5 - r() * 4; }
    const g = geo(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.BufferAttribute(pts, 3));
    const m = new THREE.PointsMaterial({ color: P.dots, size: 0.05, transparent: true, opacity: 0.45 });
    disposables.push(m);
    root.add(new THREE.Points(g, m));
  }

  const byId = {};
  const mat = (c) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.05 }); disposables.push(m); return m; };
  for (const n of spec.nodes) {
    const kind = n.kind || "node";
    const g = new THREE.Group();
    g.position.set(n.x, n.y, 0);
    const o = { n, kind, g, cur: { k: 1, h: 0.05 }, fill: null, rim: null };
    if (kind === "node") { o.fill = mat(PAL.olive); o.rim = mat(PAL.oliveHi); g.add(new THREE.Mesh(G.disc, o.fill), new THREE.Mesh(G.ring, o.rim)); }
    else if (kind === "cell") { o.fill = mat(PAL.olive); o.rim = mat(PAL.oliveHi); const rim = new THREE.Mesh(G.cellRim, o.rim); rim.position.z = -0.06; g.add(new THREE.Mesh(G.cell, o.fill), rim); }
    else if (kind === "bar") { o.fill = mat(PAL.olive); o.bar = new THREE.Mesh(G.bar, o.fill); o.bar.scale.y = 0.05; g.add(o.bar); }
    o.body = g.children.slice();
    o.label = makeSprite(); o.label.position.z = 0.2;
    o.tag = makeSprite(); o.sub = makeSprite();
    g.add(o.label, o.tag, o.sub);
    root.add(g);
    byId[n.id] = o;
  }
  const edges = spec.edges.map((e) => {
    const A = byId[e.a].n, B = byId[e.b].n;
    const a = new THREE.Vector3(A.x, A.y + (e.off || 0), -0.02), b = new THREE.Vector3(B.x, B.y + (e.off || 0), -0.02);
    const dir = b.clone().sub(a); const len = dir.length(); dir.normalize();
    const rA = byId[e.a].kind === "text" ? 0.45 : 0.47, rB = byId[e.b].kind === "text" ? 0.55 : 0.47;
    const s = a.clone().addScaledVector(dir, rA), t = b.clone().addScaledVector(dir, -rB - (e.arrow ? 0.2 : 0));
    const m = new THREE.MeshStandardMaterial({ color: P.edges.base, roughness: 0.7 }); disposables.push(m);
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(G.edge, m);
    shaft.position.copy(s.clone().add(t).multiplyScalar(0.5));
    shaft.scale.y = Math.max(0.01, s.distanceTo(t));
    shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    g.add(shaft);
    if (e.arrow) { const c = new THREE.Mesh(G.cone, m); c.position.copy(t.clone().addScaledVector(dir, 0.12)); c.quaternion.copy(shaft.quaternion); g.add(c); }
    let w = null;
    if (e.w) { w = makeSprite(); const mid = a.clone().add(b).multiplyScalar(0.5); const nrm = new THREE.Vector3(-dir.y, dir.x, 0).multiplyScalar(0.22); w.position.copy(mid.add(nrm)); w.position.z = 0.1; g.add(w); }
    root.add(g);
    return { e, g, m, w, key: ek(e.a, e.b), k: 1, len };
  });

  // camera framing
  let bounds = spec.bounds;
  if (!bounds) {
    const xs = spec.nodes.map((n) => n.x), ys = spec.nodes.map((n) => n.y);
    bounds = [Math.min(...xs) - 0.8, Math.max(...xs) + 0.8, Math.min(...ys) - 0.9, Math.max(...ys) + 0.9];
  }
  const cx = (bounds[0] + bounds[1]) / 2, cy = (bounds[2] + bounds[3]) / 2;
  root.position.set(-cx, -cy, 0);
  function fit() {
    const w = el.clientWidth || 400, h = el.clientHeight || 300;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    const bw = bounds[1] - bounds[0], bh = bounds[3] - bounds[2] + 1.3; // room for the two caption lines
    const d = Math.max(bh / 2 / tan, bw / 2 / (tan * camera.aspect)) * 1.04;
    camera.position.set(0, -0.08, d);
    camera.lookAt(0, -0.08, 0);
    camera.updateProjectionMatrix();
  }
  fit();
  const ro = new ResizeObserver(fit); ro.observe(el);

  let pal = P;
  const target = new Map();
  let fi = reduced() ? spec.still || 0 : 0, ft = 0, paused = false, visible = true;
  function apply(fr) {
    for (const id in byId) {
      const o = byId[id], n = o.n;
      if (o.kind === "text") { setText(o.label, n.label, pal.sub, 0.3, 500); continue; }
      const sname = fr.s[id] || n.state || "base";
      const st = pal.states[sname] || pal.states.base;
      const glow = !!fr.g[id];
      target.set(id, { fill: new THREE.Color(st.fill), rim: new THREE.Color(glow ? PAL.cinnamon : st.rim), k: st.k * (glow ? 1.16 : 1), h: fr.h[id] });
      const lab = fr.lab[id] != null ? fr.lab[id] : n.label;
      if (o.kind === "bar") { setText(o.label, "", "", 0); }
      else setText(o.label, sname === "hidden" ? "" : lab, st.text, labelSize(lab, o.kind), 600);
      const sub = fr.sub[id] != null ? fr.sub[id] : n.sub;
      setText(o.sub, sname === "hidden" ? "" : sub, pal.sub, o.kind === "bar" ? 0.3 : 0.25, 500);
      setText(o.tag, sname === "hidden" ? "" : fr.tag[id], pal.tag, 0.27, 600);
    }
    for (const E of edges) {
      const s = fr.e[E.key] || E.e.state || "base";
      E.target = { c: new THREE.Color(pal.edges[s] || pal.edges.base), k: s === "hidden" ? 0 : 1 };
      if (E.w) setText(E.w, E.e.w, s === "hl" ? pal.tag : pal.sub, 0.24, 600);
    }
    seqEl.innerHTML = fr.seq || ""; capEl.innerHTML = fr.cap || "";
  }
  function place(o) {
    // positions for sub (below) / tag (above) labels depend on the shape and size
    if (o.kind === "bar") {
      o.sub.position.set(0, -0.3, 0.3);
      o.tag.position.set(0, o.cur.h + 0.28, 0.3);
    } else if (o.n.subOut) {
      const v = new THREE.Vector2(o.n.x, o.n.y).normalize();
      o.sub.position.set(v.x * 0.78, v.y * 0.78, 0.2);
      o.tag.position.set(0, 0.68, 0.3);
    } else {
      o.sub.position.set(0, o.kind === "cell" ? -0.7 : -0.72, 0.2);
      o.tag.position.set(0, o.kind === "cell" ? 0.7 : 0.74, 0.3);
    }
  }
  apply(spec.frames[fi]);
  // snap straight to the first frame (no easing in from nothing)
  for (const id in byId) { const o = byId[id], tg = target.get(id); if (!tg) continue; o.fill && o.fill.color.copy(tg.fill); o.rim && o.rim.color.copy(tg.rim); o.cur.k = tg.k; if (tg.h != null) o.cur.h = tg.h; }
  for (const E of edges) { E.m.color.copy(E.target.c); E.k = E.target.k; }

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); mouse.tx = ((e.clientX - r.left) / r.width - 0.5) * 2; mouse.ty = ((e.clientY - r.top) / r.height - 0.5) * 2; });
  el.addEventListener("pointerleave", () => { mouse.tx = mouse.ty = 0; });
  el.addEventListener("click", () => {
    if (reduced()) { fi = (fi + 1) % spec.frames.length; apply(spec.frames[fi]); return; }
    paused = !paused; el.classList.toggle("paused", paused);
  });
  el.title = reduced() ? "Click to step through" : "Click to pause or resume";
  const io = new IntersectionObserver((ents) => { visible = ents[0].isIntersecting; }); io.observe(el);

  let time = 0;
  const self = {
    el,
    tick(dt) {
      if (!visible || document.hidden) return;
      const still = reduced();
      if (!still && !paused) {
        ft += dt;
        if (ft > spec.frames[fi].dur) { ft = 0; fi = (fi + 1) % spec.frames.length; apply(spec.frames[fi]); }
        time += dt / 1000;
      }
      const k = 1 - Math.pow(0.001, dt / 1000 * 2.2); // frame-rate independent easing
      for (const id in byId) {
        const o = byId[id], tg = target.get(id);
        if (tg) {
          o.fill && o.fill.color.lerp(tg.fill, k); o.rim && o.rim.color.lerp(tg.rim, k);
          o.cur.k += (tg.k - o.cur.k) * k;
          if (tg.h != null) o.cur.h += (tg.h - o.cur.h) * k;
        }
        const sc = Math.max(0.0001, o.cur.k);
        for (const b of o.body) b.scale.set(sc, b === o.bar ? Math.max(0.01, o.cur.h) : sc, sc);
        if (o.bar) o.bar.scale.x = o.bar.scale.z = Math.max(0.0001, o.cur.k);
        o.label.material.opacity = Math.min(1, o.cur.k);
        place(o);
      }
      for (const E of edges) {
        E.m.color.lerp(E.target.c, k);
        E.k += (E.target.k - E.k) * k;
        E.g.visible = E.k > 0.03;
        for (const c of E.g.children) if (c.isMesh) c.material.opacity = E.k;
        E.m.transparent = E.k < 0.98; E.m.opacity = E.k;
      }
      mouse.x += (mouse.tx - mouse.x) * k; mouse.y += (mouse.ty - mouse.y) * k;
      const sway = still ? 0 : 1;
      root.rotation.y = sway * 0.2 * Math.sin(time * 0.33) + mouse.x * 0.16;
      root.rotation.x = sway * 0.06 * Math.sin(time * 0.25) + mouse.y * 0.09;
      renderer.render(scene, camera);
    },
    retheme() {
      pal = palette();
      for (const d of disposables) if (d.isPointsMaterial) d.color.set(pal.dots);
      for (const id in byId) { byId[id].label.userData.key = byId[id].sub.userData.key = byId[id].tag.userData.key = ""; }
      for (const E of edges) if (E.w) E.w.userData.key = "";
      apply(spec.frames[fi]);
    },
    dispose() {
      ro.disconnect(); io.disconnect();
      for (const d of disposables) d.dispose();
      scene.traverse((o) => { if (o.isSprite) o.material.dispose(); });
      renderer.dispose();
      renderer.forceContextLoss && renderer.forceContextLoss();
    },
  };
  return self;
}

function loop() {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(64, now - last); last = now;
    for (const s of [...live]) {
      if (!s.el.isConnected) { s.dispose(); live.delete(s); continue; }
      try { s.tick(dt); } catch (e) { console.error(e); s.dispose(); live.delete(s); }
    }
    if (live.size) requestAnimationFrame(frame); else loopOn = false;
  };
  requestAnimationFrame(frame);
}

DSA.hero3d = {
  kinds: Object.keys(BUILD),
  build: (kind) => (BUILD[kind] || BUILD.tree)(),
  mount(el, kind) {
    if (!el || el.dataset.mounted) return;
    el.dataset.mounted = "1";
    const spec = (BUILD[kind] || BUILD.tree)();
    if (!THREE || !webglOK()) return textOnly(el, spec);
    let s;
    try { s = Scene(el, spec); } catch (e) { console.warn("WebGL scene failed; showing text instead.", e); el.replaceChildren(); return textOnly(el, spec); }
    live.add(s);
    if (!loopOn) { loopOn = true; loop(); }
  },
  retheme() { textCache.forEach((t) => t.tex.dispose()); textCache.clear(); for (const s of live) s.retheme(); },
};
for (const [el, kind] of DSA.pending3d || []) DSA.hero3d.mount(el, kind);
DSA.pending3d = [];
