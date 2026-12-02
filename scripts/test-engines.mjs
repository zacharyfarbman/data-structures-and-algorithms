// Property tests for the simulation engines: node scripts/test-engines.mjs
// Builds every engine on hundreds of random problems and checks the invariants each data structure must keep,
// plus a few hand-checked examples from the course notes.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = { console };
ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of ["core.js", "engines-lists.js", "engines-trees.js"]) vm.runInContext(fs.readFileSync(path.join(ROOT, "trainer/js", f), "utf8"), ctx, { filename: f });
const { DSA } = ctx;
const E = DSA.E, Tr = E.tree;
let fails = 0, checks = 0;
const ok = (cond, msg) => { checks++; if (!cond) { fails++; console.log("FAIL:", msg); } };
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), `${msg}\n   got  ${JSON.stringify(a)}\n   want ${JSON.stringify(b)}`);

// ---- every engine builds, on its own random problems, with sane output
const SAMPLE = {
  "hash-linear": [{ size: 10, tombstones: true }, { size: 10, tombstones: false }, { size: 11, tombstones: false, show: "each" }],
  "hash-chain": [{ size: 7 }, { size: 5, at: "front" }],
  heap: [{ kind: "min", mode: "insert" }, { kind: "max", mode: "insert" }, { kind: "min", mode: "remove", count: 3 }, { kind: "max", mode: "heapify" }, { kind: "min", mode: "heapify" }, { mode: "sort" }],
  "list-ops": [{ kind: "stack" }, { kind: "queue" }, { kind: "list" }],
  "circular-queue": [{ capacity: 5 }, { capacity: 6 }],
  sort: [{ alg: "bubble" }, { alg: "selection" }, { alg: "insertion" }],
  "binary-search": [{}],
  bst: [{ ask: ["pre", "in", "post", "bfs", "height", "leaves"] }, { ask: ["pre"], remove: [1] }],
  traversal: [{ ask: ["pre", "in", "post", "bfs", "height", "leaves"] }],
  avl: [{ balances: true }],
  rb: [{}, { show: "each" }],
  ttt: [{}],
  dijkstra: [{}, { directed: true }],
  kruskal: [{}],
  prim: [{}],
  "graph-rep": [{}, { directed: true }, { weighted: true }],
};
for (const [name, list] of Object.entries(SAMPLE)) {
  const eng = DSA.engines[name];
  ok(!!eng, `engine ${name} exists`);
  if (!eng) continue;
  for (const base of list) for (let s = 0; s < 150; s++) {
    let params, out;
    try { params = eng.random(DSA.rng(name + s), base); out = eng.build(params); }
    catch (e) { ok(false, `${name} seed ${s} threw: ${e.stack}`); continue; }
    ok(out.prompt && out.parts.length && out.steps.length, `${name} seed ${s}: prompt/parts/steps present`);
    for (const p of out.parts) ok(["cells", "seq", "grid", "value"].includes(p.type), `${name}: part type ${p.type}`);
  }
}

// ---- heaps keep the heap property; heap sort sorts
const isHeap = (a, kind) => a.every((v, i) => i === 0 || (kind === "max" ? a[(i - 1) >> 1] >= v : a[(i - 1) >> 1] <= v));
for (let s = 0; s < 300; s++) {
  for (const kind of ["min", "max"]) {
    const p = DSA.engines.heap.random(DSA.rng("h" + s), { kind, mode: "insert" });
    const out = DSA.engines.heap.build(p);
    ok(isHeap(out.parts[0].expected.map(Number), kind), `insert ${kind}-heap property, seed ${s}`);
    const r = DSA.engines.heap.random(DSA.rng("r" + s), { kind, mode: "remove", count: 3 });
    const ro = DSA.engines.heap.build(r);
    ok(isHeap(ro.parts[0].expected.map(Number), kind), `remove keeps ${kind}-heap, seed ${s}`);
    const sorted = r.array.slice().sort((a, b) => (kind === "min" ? a - b : b - a)).slice(0, 3).map(String);
    eq(ro.parts[1].expected, sorted, `removed values in priority order (${kind}), seed ${s}`);
    const h = DSA.engines.heap.build(DSA.engines.heap.random(DSA.rng("y" + s), { kind, mode: "heapify" }));
    ok(isHeap(h.parts[0].expected.map(Number), kind), `heapify makes a ${kind}-heap, seed ${s}`);
  }
  const hs = DSA.engines.heap.random(DSA.rng("s" + s), { mode: "sort", count: 100 });
  const ho = DSA.engines.heap.build(hs);
  eq(ho.parts[ho.parts.length - 1].expected.map(Number), hs.array.slice().sort((a, b) => a - b), `heap sort sorts, seed ${s}`);
}
// course notes example: min-heap from 10, 6, 20, 5, 16, 17, 13, 2
eq(DSA.engines.heap.build({ kind: "min", mode: "insert", values: [10, 6, 20, 5, 16, 17, 13, 2] }).parts[0].expected, ["2", "5", "13", "6", "16", "20", "17", "10"], "notes min-heap example");

// ---- hash-linear: every key still findable; tombstone/no-tombstone results
function findable(table, H, key) {
  const m = table.length;
  for (let j = H[key], n = 0; n < m; n++, j = (j + 1) % m) { if (table[j] === key) return true; if (table[j] === "") return false; }
  return false;
}
for (let s = 0; s < 400; s++) for (const tomb of [true, false]) {
  const p = DSA.engines["hash-linear"].random(DSA.rng("lp" + s), { size: 10, tombstones: tomb });
  const out = DSA.engines["hash-linear"].build(p);
  const table = out.parts[0].expected, H = {}, live = new Set();
  for (const op of p.ops) { if (op[0] === "insert") { H[op[1]] = op[2]; live.add(op[1]); } else if (op[0] === "remove") live.delete(op[1]); }
  for (const k of live) ok(findable(table, H, k), `linear probing (tomb=${tomb}) seed ${s}: ${k} findable in ${JSON.stringify(table)}`);
  ok(table.filter((x) => x && x !== "T").length === live.size, `linear probing seed ${s}: right number of keys`);
  if (!tomb) ok(!table.includes("T"), "no tombstones when tombstones are off");
}
eq(DSA.engines["hash-linear"].build({ size: 10, tombstones: false, ops: [["insert", "a", 2], ["insert", "b", 2], ["insert", "c", 3], ["insert", "d", 2], ["remove", "a"]] }).parts[0].expected,
  ["", "", "b", "c", "d", "", "", "", "", ""], "method 1 removal moves the cluster back");
eq(DSA.engines["hash-linear"].build({ size: 10, tombstones: false, ops: [["insert", "a", 2], ["insert", "b", 3], ["insert", "c", 3], ["remove", "a"]] }).parts[0].expected,
  ["", "", "", "b", "c", "", "", "", "", ""], "method 1: b (hash 3) doesn't move into 2");
eq(DSA.engines["hash-linear"].build({ size: 10, tombstones: true, ops: [["insert", "a", 2], ["insert", "b", 2], ["remove", "a"], ["insert", "c", 2]] }).parts[0].expected,
  ["", "", "c", "b", "", "", "", "", "", ""], "tombstone reused by insert");
eq(DSA.engines["hash-linear"].build({ size: 10, tombstones: true, ops: [["insert", "a", 9], ["insert", "b", 9]] }).parts[0].expected,
  ["b", "", "", "", "", "", "", "", "", "a"], "wraps around");

// ---- BST / AVL / RB / 2-3
const inorderSorted = (t) => { const v = Tr.walk(t, "in").map((n) => n.v); return v.every((x, i) => i === 0 || v[i - 1] <= x); };
for (let s = 0; s < 400; s++) {
  const rng = DSA.rng("t" + s);
  const values = E.distinct(rng, E.ri(rng, 5, 14), 1, 99);
  // BST remove keeps order and count
  let t = null; for (const v of values) t = Tr.bstInsert(t, v).root;
  const rm = E.pick(rng, values);
  t = Tr.bstRemove(t, rm).root;
  ok(inorderSorted(t) && Tr.walk(t, "in").length === values.length - 1 && !Tr.walk(t, "in").some((n) => n.v === rm), `bst remove seed ${s}`);
  // AVL
  let a = null; for (const v of values) a = Tr.avlInsert(a, v, []);
  ok(inorderSorted(a), `avl order seed ${s}`);
  ok(Tr.walk(a, "pre").every((n) => Math.abs(Tr.height(n.r) - Tr.height(n.l)) <= 1), `avl balanced seed ${s}`);
  // RB
  const T = { root: null }; for (const v of values) Tr.rbInsert(T, v, []);
  ok(inorderSorted(T.root) && T.root.c === "b", `rb order + black root seed ${s}`);
  ok(Tr.walk(T.root, "pre").every((n) => n.c === "b" || ((!n.l || n.l.c === "b") && (!n.r || n.r.c === "b"))), `rb no red-red seed ${s}`);
  const bh = (n) => { if (!n) return 1; const l = bh(n.l), r = bh(n.r); if (l < 0 || r < 0 || l !== r) return -1; return l + (n.c === "b" ? 1 : 0); };
  ok(bh(T.root) > 0, `rb equal black-height seed ${s}`);
  ok(Tr.walk(T.root, "pre").every((n) => !n.l || n.l.p === n) && Tr.walk(T.root, "pre").every((n) => !n.r || n.r.p === n), `rb parent links seed ${s}`);
  // 2-3
  const Q = { root: null }; for (const v of values) Tr.tttInsert(Q, v, []);
  const depths = new Set(); const keys = [];
  const visit = (n, d) => { if (!n.kids.length) depths.add(d); ok(n.keys.length >= 1 && n.keys.length <= 2 && (n.kids.length === 0 || n.kids.length === n.keys.length + 1), `2-3 node shape seed ${s}`); n.kids.forEach((k, i) => { if (i < n.keys.length) keys.push(n.keys[i]); visit(k, d + 1); }); if (!n.kids.length) keys.push(...n.keys); };
  visit(Q.root, 0);
  ok(depths.size === 1, `2-3 leaves on one level seed ${s}`);
}
// course notes red-black example: insert 30, 50, 40, 20, 10
{
  const T = { root: null }; for (const v of [30, 50, 40, 20, 10]) Tr.rbInsert(T, v, []);
  eq(Tr.rbPre(T.root), ["40", "20", "10r", "30r", "50"], "notes red-black example 30 50 40 20 10");
}
// AVL single and double rotations
{ let a = null; for (const v of [10, 20, 30]) a = Tr.avlInsert(a, v, []); eq(Tr.walk(a, "pre").map((n) => n.v), [20, 10, 30], "avl single left rotation"); }
{ let a = null; for (const v of [30, 10, 20]) a = Tr.avlInsert(a, v, []); eq(Tr.walk(a, "pre").map((n) => n.v), [20, 10, 30], "avl double rotation"); }
// BST remove with two children uses the inorder successor
{ let t = null; for (const v of [50, 30, 70, 60, 80, 65]) t = Tr.bstInsert(t, v).root; t = Tr.bstRemove(t, 50).root; eq(Tr.walk(t, "pre").map((n) => n.v), [60, 30, 70, 65, 80], "bst remove via inorder successor"); }
// height convention
{ let t = null; for (const v of [5]) t = Tr.bstInsert(t, v).root; eq(Tr.height(t), 1, "single node has height 1 (nodes on the path)"); }

// ---- graphs: Dijkstra vs brute force, MST weights agree
for (let s = 0; s < 300; s++) {
  const p = DSA.engines.dijkstra.random(DSA.rng("g" + s), {});
  const out = DSA.engines.dijkstra.build(p);
  const names = Object.keys(p.nodes);
  const d = {}; names.forEach((n) => (d[n] = Infinity)); d[p.start] = 0;
  for (let k = 0; k < names.length; k++) for (const [a, b, w] of p.edges) { if (d[a] + w < d[b]) d[b] = d[a] + w; if (d[b] + w < d[a]) d[a] = d[b] + w; }
  for (const row of out.parts[0].rows) ok(String(d[row[0]]) === row[1], `dijkstra distance ${row[0]} seed ${s}`);
  const k = DSA.engines.kruskal.build(p), pr = DSA.engines.prim.build(p);
  ok(k.parts[1].expected === pr.parts[1].expected, `kruskal and prim agree on MST weight seed ${s}`);
  ok(k.parts[0].expected.length === names.length - 1, `kruskal V-1 edges seed ${s}`);
}

// ---- simple sorts end sorted; binary search finds the key
for (let s = 0; s < 200; s++) {
  for (const alg of ["bubble", "selection", "insertion"]) {
    const p = DSA.engines.sort.random(DSA.rng("so" + s), { alg, passes: 99 });
    const out = DSA.engines.sort.build(p);
    eq(out.parts[out.parts.length - 1].expected.map(Number), p.array.slice().sort((a, b) => a - b), `${alg} sort ends sorted seed ${s}`);
  }
  const b = DSA.engines["binary-search"].random(DSA.rng("bs" + s), {});
  const bo = DSA.engines["binary-search"].build(b);
  eq(bo.parts[1].expected, String(b.array.indexOf(b.key)), `binary search result seed ${s}`);
}

// ---- circular queue
{
  const out = DSA.engines["circular-queue"].build({ capacity: 4, ops: [["enqueue", 1], ["enqueue", 2], ["enqueue", 3], ["dequeue"], ["dequeue"], ["enqueue", 4], ["enqueue", 5]] });
  eq(out.parts[0].expected, ["5", "", "3", "4"], "circular queue cells");
  eq([out.parts[1].expected, out.parts[2].expected], ["2", "1"], "circular queue front/back");
}

console.log(`${checks} checks, ${fails} failed`);
process.exit(fails ? 1 : 0);
