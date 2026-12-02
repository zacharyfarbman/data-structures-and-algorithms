// Simulation engines, part 2: binary search trees, traversals, AVL, red-black, 2-3 trees, graphs.
// Conventions follow the Seneca DSA course notes:
//  - height = number of nodes on the longest path from the root down to a leaf (an empty tree has height 0)
//  - BST removal of a node with two children promotes the inorder successor (right once, then left all the way)
//  - AVL balance = height(right) − height(left)
//  - red-black insertion is bottom-up: insert red; red parent with red sibling → colour swap; black sibling → rotation
(function (root) {
  "use strict";
  const DSA = (root.DSA = root.DSA || {});
  DSA.engines = DSA.engines || {};
  const E = DSA.E;

  /* ---------------------------------------------------------------- binary tree helpers */
  const node = (v) => ({ v, l: null, r: null, c: "r", p: null });
  const height = (n) => (n ? 1 + Math.max(height(n.l), height(n.r)) : 0);
  function walk(n, order, out = []) {
    if (!n) return out;
    if (order === "pre") out.push(n);
    walk(n.l, order, out);
    if (order === "in") out.push(n);
    walk(n.r, order, out);
    if (order === "post") out.push(n);
    return out;
  }
  function bfs(n) { const out = [], q = n ? [n] : []; while (q.length) { const x = q.shift(); out.push(x); if (x.l) q.push(x.l); if (x.r) q.push(x.r); } return out; }
  const leaves = (n) => walk(n, "pre").filter((x) => !x.l && !x.r);
  // to the nested [node, left, right] drawSpec format
  function toDraw(n, opt = {}) {
    if (!n) return null;
    const me = { v: n.v };
    if (opt.colors) me.c = n.c === "r" ? "r" : "b";
    if (opt.hl != null && n.v === opt.hl) me.c = "hl";
    if (opt.notes) { const b = height(n.r) - height(n.l); me.note = b > 0 ? "+" + b : String(b); }
    const l = toDraw(n.l, opt), r = toDraw(n.r, opt);
    return l || r ? [me, l, r] : [me];
  }
  function fromNested(t) {
    if (t == null) return null;
    if (!Array.isArray(t)) return node(t);
    const n = node(t[0]);
    n.l = fromNested(t.length > 1 ? t[1] : null);
    n.r = fromNested(t.length > 2 ? t[2] : null);
    return n;
  }
  function bstInsert(rootN, v) {
    const nn = node(v);
    if (!rootN) return { root: nn, path: [], nn };
    let c = rootN; const path = [];
    for (;;) {
      path.push(c.v);
      if (v < c.v) { if (!c.l) { c.l = nn; break; } c = c.l; }
      else { if (!c.r) { c.r = nn; break; } c = c.r; }
    }
    nn.p = c;
    return { root: rootN, path, nn };
  }
  function bstRemove(rootN, v) {
    let parent = null, c = rootN;
    while (c && c.v !== v) { parent = c; c = v < c.v ? c.l : c.r; }
    if (!c) return { root: rootN, text: `${v} isn't in the tree; nothing changes.` };
    const link = (child) => { if (!parent) rootN = child; else if (parent.l === c) parent.l = child; else parent.r = child; };
    if (!c.l && !c.r) { link(null); return { root: rootN, text: `${v} is a leaf: just unlink it from its parent.` }; }
    if (!c.l || !c.r) { const ch = c.l || c.r; link(ch); return { root: rootN, text: `${v} has one child (${ch.v}): its parent now points straight to ${ch.v}.` }; }
    let sp = c, s = c.r;
    while (s.l) { sp = s; s = s.l; }
    if (sp === c) sp.r = s.r; else sp.l = s.r;
    const old = c.v; c.v = s.v;
    return { root: rootN, text: `${old} has two children: its inorder successor is <b>${s.v}</b> (right once, then left as far as possible). ${s.v} takes ${old}'s place, and the successor's old parent adopts its right child${s.r ? ` (${s.r.v})` : " (none)"}.` };
  }
  const vals = (arr) => arr.map((x) => String(x.v));
  const ASK = {
    pre: ["Preorder", (t) => vals(walk(t, "pre"))],
    in: ["Inorder", (t) => vals(walk(t, "in"))],
    post: ["Postorder", (t) => vals(walk(t, "post"))],
    bfs: ["Breadth-first (level order)", (t) => vals(bfs(t))],
  };
  function askParts(t, ask) {
    const parts = [];
    for (const a of ask) {
      if (ASK[a]) parts.push({ type: "seq", label: ASK[a][0], expected: ASK[a][1](t), format: "Space-separated" });
      else if (a === "height") parts.push({ type: "value", label: "Height (nodes on the longest root-to-leaf path)", expected: String(height(t)) });
      else if (a === "leaves") parts.push({ type: "seq", label: "The leaves (any order)", expected: vals(leaves(t)), match: "set" });
    }
    return parts;
  }

  /* ================================================================ bst */
  DSA.engines.bst = {
    title: "Binary search tree",
    build(p) {
      let t = null;
      const steps = [];
      for (const v of p.values) {
        const r = bstInsert(t, v); t = r.root;
        steps.push({ text: `<p>Insert <b>${v}</b>: ${r.path.length ? r.path.map((x) => `${v} ${v < x ? "&lt;" : "≥"} ${x} → go ${v < x ? "left" : "right"}`).join("; ") + "." : "the tree is empty, so it becomes the root."}</p>`, draw: { kind: "tree", tree: toDraw(t, { hl: v }) } });
      }
      for (const v of p.remove || []) {
        const r = bstRemove(t, v); t = r.root;
        steps.push({ text: `<p>Remove <b>${v}</b>: ${r.text}</p>`, draw: t ? { kind: "tree", tree: toDraw(t) } : null });
      }
      const ask = p.ask || ["pre", "in"];
      return {
        prompt: `<p>Insert these values, in order, into an empty <b>binary search tree</b> (smaller values go left, others go right):</p><p><code>${p.values.join(", ")}</code></p>${(p.remove || []).length ? `<p>Then remove <code>${p.remove.join(", ")}</code> (a node with two children is replaced by its <b>inorder successor</b>).</p>` : ""}`,
        draw: null, parts: askParts(t, ask), steps,
        note: "<p>Inorder traversal of a BST always gives the values in sorted order: a quick way to check your tree.</p>",
      };
    },
    random(rng, p) {
      const values = E.distinct(rng, E.ri(rng, 7, 9), 1, 99);
      const out = Object.assign({}, p, { values });
      if (p.remove && p.remove.length) {
        // remove one value with two children when possible
        let t = null; for (const v of values) t = bstInsert(t, v).root;
        const two = walk(t, "pre").filter((n) => n.l && n.r).map((n) => n.v);
        out.remove = [two.length ? E.pick(rng, two) : E.pick(rng, values)];
      }
      return out;
    },
  };

  /* ================================================================ traversal */
  DSA.engines.traversal = {
    title: "Tree traversals",
    build(p) {
      const t = fromNested(p.tree);
      const ask = p.ask || ["pre", "in", "post", "bfs"];
      const steps = ask.filter((a) => ASK[a]).map((a) => ({
        text: `<p><b>${ASK[a][0]}</b>: ${{ pre: "visit the node, then the left subtree, then the right subtree", in: "left subtree, then the node, then the right subtree", post: "left subtree, right subtree, then the node", bfs: "use a queue: dequeue a node, print it, enqueue its left then right child" }[a]}.</p><p><code>${ASK[a][1](t).join(" ")}</code></p>`,
        draw: { kind: "tree", tree: toDraw(t) },
      }));
      return { prompt: "<p>Give the requested traversals of this tree.</p>", draw: { kind: "tree", tree: toDraw(t) }, parts: askParts(t, ask), steps };
    },
    random(rng, p) {
      let t = null;
      for (const v of E.distinct(rng, E.ri(rng, 7, 9), 1, 99)) t = bstInsert(t, v).root;
      const nest = (n) => (n ? (n.l || n.r ? [n.v, nest(n.l), nest(n.r)] : n.v) : null);
      return Object.assign({}, p, { tree: nest(t) });
    },
  };

  /* ================================================================ avl */
  function avlInsert(t, v, log) {
    const h = (n) => (n ? n.h : 0);
    const fix = (n) => { n.h = 1 + Math.max(h(n.l), h(n.r)); return n; };
    const bal = (n) => h(n.r) - h(n.l);
    const rotR = (a) => { const b = a.l; a.l = b.r; b.r = a; fix(a); return fix(b); };
    const rotL = (a) => { const b = a.r; a.r = b.l; b.l = a; fix(a); return fix(b); };
    function ins(n) {
      if (!n) { const x = node(v); x.h = 1; return x; }
      if (v < n.v) n.l = ins(n.l); else n.r = ins(n.r);
      fix(n);
      const b = bal(n);
      if (b === -2) {
        if (bal(n.l) <= 0) { log.push(`${n.v} has balance −2 and its left child ${n.l.v} leans left: single rotation right at ${n.v} (${n.l.v} moves up)`); return rotR(n); }
        log.push(`${n.v} has balance −2 but its left child ${n.l.v} leans right: double rotation (left at ${n.l.v}, then right at ${n.v}); ${n.l.r.v} moves up`);
        n.l = rotL(n.l); return rotR(n);
      }
      if (b === 2) {
        if (bal(n.r) >= 0) { log.push(`${n.v} has balance +2 and its right child ${n.r.v} leans right: single rotation left at ${n.v} (${n.r.v} moves up)`); return rotL(n); }
        log.push(`${n.v} has balance +2 but its right child ${n.r.v} leans left: double rotation (right at ${n.r.v}, then left at ${n.v}); ${n.r.l.v} moves up`);
        n.r = rotR(n.r); return rotL(n);
      }
      return n;
    }
    return ins(t);
  }
  DSA.engines.avl = {
    title: "AVL tree",
    build(p) {
      let t = null;
      const steps = [];
      for (const v of p.values) {
        const log = [];
        t = avlInsert(t, v, log);
        steps.push({ text: `<p>Insert <b>${v}</b> as in a BST, then go back up the path updating balances.</p><ul>${log.map((x) => `<li>${x}</li>`).join("") || "<li>every balance is −1, 0 or +1: no rotation</li>"}</ul>`, draw: { kind: "tree", tree: toDraw(t, { notes: true, hl: v }) } });
      }
      const parts = [{ type: "seq", label: "Preorder of the final tree", expected: vals(walk(t, "pre")), format: "Space-separated" }];
      if (p.balances) parts.push({ type: "seq", label: "Balance of each node, in preorder", expected: walk(t, "pre").map((n) => String(height(n.r) - height(n.l))), format: "e.g. 0 -1 1 0" });
      return {
        prompt: `<p>Insert these values, in order, into an empty <b>AVL tree</b>. Balance = height(right) − height(left); rotate whenever a balance becomes ±2.</p><p><code>${p.values.join(", ")}</code></p>`,
        draw: null, parts, steps,
        note: "<p>Check: the inorder traversal is still sorted, and every balance is −1, 0 or +1.</p>",
      };
    },
    random(rng, p) {
      // bias toward runs so rotations happen
      const base = E.distinct(rng, E.ri(rng, 7, 8), 1, 99);
      const vals2 = rng() < 0.5 ? base.slice(0, 3).sort((a, b) => a - b).concat(base.slice(3)) : base;
      return Object.assign({}, p, { values: vals2 });
    },
  };

  /* ================================================================ red-black */
  function rbInsert(T, v, log) {
    const x = node(v);
    if (!T.root) { T.root = x; x.c = "b"; log.push(`${v} becomes the root. The root must be black: colour it black.`); return; }
    let c = T.root, par = null;
    while (c) { par = c; c = v < c.v ? c.l : c.r; }
    x.p = par;
    if (v < par.v) par.l = x; else par.r = x;
    const rot = (a, dir) => { // dir "L": a.r moves up; "R": a.l moves up
      const b = dir === "L" ? a.r : a.l;
      if (dir === "L") { a.r = b.l; if (b.l) b.l.p = a; b.l = a; } else { a.l = b.r; if (b.r) b.r.p = a; b.r = a; }
      b.p = a.p;
      if (!a.p) T.root = b; else if (a.p.l === a) a.p.l = b; else a.p.r = b;
      a.p = b;
      return b;
    };
    let n = x;
    if (par.c === "b") log.push(`${v} is inserted red; its parent ${par.v} is black, so no rule is broken.`);
    while (n.p && n.p.c === "r") {
      const P = n.p, G = P.p, S = G.l === P ? G.r : G.l;
      if (S && S.c === "r") {
        P.c = "b"; S.c = "b"; G.c = "r";
        log.push(`Two reds in a row (${P.v} → ${n.v}). P = ${P.v}, G = ${G.v}, parent's sibling = ${S.v} is <b>red</b>: colour swap. ${P.v} and ${S.v} become black, ${G.v} becomes red. Check again from ${G.v}.`);
        n = G; continue;
      }
      const sName = S ? S.v : "None (black)";
      let top;
      if (G.l === P && P.l === n) { top = rot(G, "R"); log.push(`Two reds (${P.v} → ${n.v}). Parent's sibling ${sName} is <b>black</b>. G → P → C (${G.v} → ${P.v} → ${n.v}) is a straight line (left, left): single rotation right at ${G.v}.`); }
      else if (G.r === P && P.r === n) { top = rot(G, "L"); log.push(`Two reds (${P.v} → ${n.v}). Parent's sibling ${sName} is <b>black</b>. G → P → C (${G.v} → ${P.v} → ${n.v}) is a straight line (right, right): single rotation left at ${G.v}.`); }
      else if (G.l === P) { rot(P, "L"); top = rot(G, "R"); log.push(`Two reds (${P.v} → ${n.v}). Parent's sibling ${sName} is <b>black</b>. G → P → C (${G.v} → ${P.v} → ${n.v}) bends (left, right): double rotation (left at ${P.v}, then right at ${G.v}).`); }
      else { rot(P, "R"); top = rot(G, "L"); log.push(`Two reds (${P.v} → ${n.v}). Parent's sibling ${sName} is <b>black</b>. G → P → C (${G.v} → ${P.v} → ${n.v}) bends (right, left): double rotation (right at ${P.v}, then left at ${G.v}).`); }
      top.c = "b"; G.c = "r";
      log.push(`Exchange colours: ${top.v} (now in G's spot) becomes black, ${G.v} becomes red.`);
      break;
    }
    if (T.root.c === "r") { T.root.c = "b"; log.push(`The root ${T.root.v} is red: make it black.`); }
  }
  const rbPre = (t) => walk(t, "pre").map((n) => n.v + (n.c === "r" ? "r" : ""));
  DSA.engines.rb = {
    title: "Red-black tree",
    build(p) {
      const T = { root: null };
      const steps = [], parts = [];
      for (const v of p.values) {
        const log = [];
        rbInsert(T, v, log);
        steps.push({ text: `<p>Insert <b>${v}</b>:</p><ul>${log.map((x) => `<li>${x}</li>`).join("")}</ul>`, draw: { kind: "tree", tree: toDraw(T.root, { colors: true }) } });
        if (p.show === "each") parts.push({ type: "seq", label: `Preorder after inserting ${v}`, expected: rbPre(T.root), format: "Add r after a red node: 40 20r 60r" });
      }
      if (p.show !== "each") parts.push({ type: "seq", label: "Preorder of the final tree", expected: rbPre(T.root), format: "Space-separated. Add r after a red node: 40 20r 60r" });
      return {
        prompt: `<p>Insert these values, in order, into an empty <b>red-black tree</b> using bottom-up insertion:</p><p><code>${p.values.join(", ")}</code></p>`,
        draw: null, parts, steps,
        note: "<p>Check the rules: root black, no red node with a red child, and the same number of black nodes on every path from the root to a None.</p>",
      };
    },
    random(rng, p) {
      const n = E.ri(rng, 6, 8);
      let values = E.distinct(rng, n, 1, 99);
      if (rng() < 0.5) values = values.slice(0, 3).sort((a, b) => (rng() < 0.5 ? a - b : b - a)).concat(values.slice(3));
      return Object.assign({}, p, { values });
    },
  };

  /* ================================================================ 2-3 tree */
  function tttInsert(T, v, log) {
    if (!T.root) { T.root = { keys: [v], kids: [] }; log.push(`${v} becomes the root.`); return; }
    const path = [];
    let n = T.root;
    while (n.kids.length) { path.push(n); let i = 0; while (i < n.keys.length && v > n.keys[i]) i++; n = n.kids[i]; }
    n.keys.push(v); n.keys.sort((a, b) => a - b);
    log.push(`Insert ${v} into the leaf [${n.keys.filter((k) => k !== v).join(" ")}] → [${n.keys.join(" ")}].`);
    while (n.keys.length === 3) {
      const [a, mid, b] = n.keys;
      const L = { keys: [a], kids: n.kids.slice(0, 2) }, R = { keys: [b], kids: n.kids.slice(2) };
      log.push(`[${n.keys.join(" ")}] has 3 keys: split into [${a}] and [${b}]; ${mid} moves up.`);
      const par = path.pop();
      if (!par) { T.root = { keys: [mid], kids: [L, R] }; log.push(`${mid} becomes the new root: the tree grows one level taller.`); return; }
      const i = par.kids.indexOf(n);
      par.kids.splice(i, 1, L, R);
      par.keys.splice(i, 0, mid);
      n = par;
    }
  }
  const tttDraw = (n) => [n.keys.slice(), ...n.kids.map(tttDraw)];
  function tttLevels(rootN) {
    const out = []; let lvl = [rootN];
    while (lvl.length) { out.push(lvl.map((n) => `[${n.keys.join(" ")}]`).join(" ")); lvl = lvl.flatMap((n) => n.kids); }
    return out.join(" / ");
  }
  DSA.engines.ttt = {
    title: "2-3 tree",
    build(p) {
      const T = { root: null }, steps = [];
      for (const v of p.values) { const log = []; tttInsert(T, v, log); steps.push({ text: `<p>Insert <b>${v}</b>:</p><ul>${log.map((x) => `<li>${x}</li>`).join("")}</ul>`, draw: { kind: "ttt", tree: tttDraw(T.root), hl: v } }); }
      return {
        prompt: `<p>Insert these values, in order, into an empty <b>2-3 tree</b>:</p><p><code>${p.values.join(", ")}</code></p>`,
        draw: null,
        parts: [{ type: "seq", label: "The final tree, level by level", expected: tttLevels(T.root), format: "Nodes in brackets, levels separated by /, e.g. [40] / [20] [60 70]" }],
        steps,
        note: "<p>All leaves of a 2-3 tree are always on the same level: the tree only grows taller when the root splits.</p>",
      };
    },
    random(rng, p) { return Object.assign({}, p, { values: E.distinct(rng, E.ri(rng, 7, 9), 1, 99) }); },
  };

  /* ================================================================ graphs */
  const edgeName = (a, b) => `(${a}, ${b})`;
  function adjOf(p) {
    const adj = {};
    for (const n of Object.keys(p.nodes)) adj[n] = [];
    for (const [a, b, w] of p.edges) { adj[a].push([b, w == null ? 1 : w]); if (!p.directed) adj[b].push([a, w == null ? 1 : w]); }
    for (const k in adj) adj[k].sort((x, y) => (x[0] < y[0] ? -1 : 1));
    return adj;
  }
  const gdraw = (p, extra) => Object.assign({ kind: "graph", nodes: p.nodes, edges: p.edges, directed: !!p.directed }, extra || {});
  const LAYOUT = { A: [0, 1], B: [2, 2], C: [2, 0], D: [4, 2], E: [4, 0], F: [6, 1], G: [6, -0.6] };
  const CAND = [["A", "B"], ["A", "C"], ["B", "C"], ["B", "D"], ["C", "E"], ["D", "E"], ["D", "F"], ["E", "F"], ["B", "E"], ["C", "D"]];
  function randomGraph(rng, p, weighted = true) {
    const names = ["A", "B", "C", "D", "E", "F"];
    const nodes = {}; names.forEach((n) => (nodes[n] = LAYOUT[n]));
    let chosen;
    for (let tries = 0; tries < 50; tries++) {
      chosen = CAND.filter(() => rng() < 0.72);
      const seen = new Set(["A"]); let grew = true;
      while (grew) { grew = false; for (const [a, b] of chosen) { if (seen.has(a) !== seen.has(b)) { seen.add(a); seen.add(b); grew = true; } } }
      if (seen.size === names.length && chosen.length >= 7) break;
    }
    const ws = E.shuffle(rng, Array.from({ length: 14 }, (_, i) => i + 1));
    const edges = chosen.map(([a, b], i) => (weighted ? [a, b, ws[i % ws.length]] : [a, b]));
    return Object.assign({}, p, { nodes, edges, start: p.start || "A" });
  }

  DSA.engines.dijkstra = {
    title: "Dijkstra's algorithm",
    build(p) {
      const adj = adjOf(p), names = Object.keys(p.nodes).sort();
      const start = p.start || names[0];
      const dist = {}, prev = {}, known = new Set(), order = [], steps = [];
      for (const n of names) { dist[n] = Infinity; prev[n] = "-"; }
      dist[start] = 0;
      const show = (d) => (d === Infinity ? "∞" : String(d));
      while (known.size < names.length) {
        let u = null;
        for (const n of names) if (!known.has(n) && dist[n] !== Infinity && (u == null || dist[n] < dist[u])) u = n;
        if (u == null) break;
        known.add(u); order.push(u);
        const upd = [];
        for (const [v, w] of adj[u]) {
          if (known.has(v)) continue;
          if (dist[u] + w < dist[v]) { upd.push(`${v}: ${show(dist[v])} → ${dist[u] + w} (via ${u})`); dist[v] = dist[u] + w; prev[v] = u; }
          else upd.push(`${v}: ${dist[u]} + ${w} = ${dist[u] + w} is not better than ${show(dist[v])}`);
        }
        const hl = names.filter((n) => prev[n] !== "-").map((n) => [prev[n], n]);
        steps.push({
          text: `<p>Pick <b>${u}</b> (smallest distance among the unknown vertices: ${dist[u]}). It's now known. Update its neighbours:</p><ul>${upd.map((x) => `<li>${x}</li>`).join("") || "<li>no unknown neighbours</li>"}</ul>`,
          draw: gdraw(p, { hl, hlnodes: [...known], dist: Object.fromEntries(names.map((n) => [n, show(dist[n])])) }),
        });
      }
      return {
        prompt: `<p>Run <b>Dijkstra's algorithm</b> from <b>${start}</b> on this ${p.directed ? "directed" : "undirected"} weighted graph. When two vertices tie for the smallest distance, take the one that comes first alphabetically.</p>`,
        draw: gdraw(p),
        parts: [
          { type: "grid", label: "Final table", cols: ["Vertex", "Distance", "Previous"], rows: names.map((n) => [n, show(dist[n]), prev[n]]), fixed: [0] },
          { type: "seq", label: "Order in which vertices become known", expected: order, format: "e.g. A C B D" },
        ],
        steps,
        note: "<p>Follow the Previous column backwards to read off any shortest path.</p>",
      };
    },
    random(rng, p) { return randomGraph(rng, p); },
  };

  function findSet(par, x) { while (par[x] !== x) x = par[x]; return x; }
  DSA.engines.kruskal = {
    title: "Kruskal's algorithm",
    build(p) {
      const names = Object.keys(p.nodes).sort();
      const es = p.edges.map(([a, b, w]) => [a < b ? a : b, a < b ? b : a, w]).sort((x, y) => x[2] - y[2] || (x[0] + x[1] < y[0] + y[1] ? -1 : 1));
      const par = {}; names.forEach((n) => (par[n] = n));
      const added = [], steps = [];
      let total = 0;
      for (const [a, b, w] of es) {
        if (added.length === names.length - 1) break;
        const ra = findSet(par, a), rb = findSet(par, b);
        const sets = () => { const g = {}; names.forEach((n) => { const r = findSet(par, n); (g[r] = g[r] || []).push(n); }); return Object.values(g).map((s) => `{${s.join(",")}}`).join(" "); };
        if (ra !== rb) {
          par[ra] = rb; added.push([a, b]); total += w;
          steps.push({ text: `<p>Edge ${edgeName(a, b)} weight ${w}: ${a} and ${b} are in different sets → <b>add it</b>. Sets: ${sets()}</p>`, draw: gdraw(p, { hl: added.slice() }) });
        } else steps.push({ text: `<p>Edge ${edgeName(a, b)} weight ${w}: ${a} and ${b} are already connected (it would make a cycle) → skip.</p>`, draw: gdraw(p, { hl: added.slice() }) });
      }
      return {
        prompt: "<p>Find a minimum spanning tree with <b>Kruskal's algorithm</b>. Consider edges from lightest to heaviest (ties: alphabetical by edge name).</p>",
        draw: gdraw(p),
        parts: [
          { type: "seq", label: "Edges in the order they're added", expected: added, match: "edge", format: "e.g. AC, BD, CE" },
          { type: "value", label: "Total weight", expected: String(total) },
        ],
        steps, note: `<p>A spanning tree of ${names.length} vertices always has ${names.length - 1} edges.</p>`,
      };
    },
    random(rng, p) { return randomGraph(rng, p); },
  };

  DSA.engines.prim = {
    title: "Prim's algorithm",
    build(p) {
      const adj = adjOf(p), names = Object.keys(p.nodes).sort();
      const start = p.start || names[0];
      const key = {}, par = {}, inT = new Set(), added = [], steps = [];
      names.forEach((n) => { key[n] = Infinity; par[n] = null; });
      key[start] = 0;
      let total = 0;
      while (inT.size < names.length) {
        let u = null;
        for (const n of names) if (!inT.has(n) && key[n] !== Infinity && (u == null || key[n] < key[u])) u = n;
        if (u == null) break;
        inT.add(u);
        if (par[u]) { added.push([par[u], u]); total += key[u]; }
        const upd = [];
        for (const [v, w] of adj[u]) if (!inT.has(v) && w < key[v]) { key[v] = w; par[v] = u; upd.push(`${v}: cheapest link now ${w} (from ${u})`); }
        steps.push({ text: `<p>${par[u] ? `Take <b>${u}</b>, the closest vertex outside the tree (edge ${edgeName(par[u], u)}, weight ${key[u]}).` : `Start the tree at <b>${u}</b>.`} Update the vertices next to it:</p><ul>${upd.map((x) => `<li>${x}</li>`).join("") || "<li>nothing changes</li>"}</ul>`, draw: gdraw(p, { hl: added.slice(), hlnodes: [...inT] }) });
      }
      return {
        prompt: `<p>Find a minimum spanning tree with <b>Prim's algorithm</b>, starting at <b>${start}</b>. Ties: take the vertex that comes first alphabetically.</p>`,
        draw: gdraw(p),
        parts: [
          { type: "seq", label: "Edges in the order they're added", expected: added, match: "edge", format: "e.g. AB, BE, EC" },
          { type: "value", label: "Total weight", expected: String(total) },
        ],
        steps, note: "<p>Prim and Kruskal give the same total weight (the MST may differ only when weights tie).</p>",
      };
    },
    random(rng, p) { return randomGraph(rng, p); },
  };

  DSA.engines["graph-rep"] = {
    title: "Graph representations",
    build(p) {
      const names = Object.keys(p.nodes).sort();
      const weighted = p.edges.some((e) => e[2] != null);
      const M = {}; names.forEach((a) => { M[a] = {}; names.forEach((b) => (M[a][b] = "0")); });
      for (const [a, b, w] of p.edges) { M[a][b] = weighted ? String(w) : "1"; if (!p.directed) M[b][a] = weighted ? String(w) : "1"; }
      const adj = adjOf(p);
      const ask = p.ask || ["matrix", "list"];
      const parts = [];
      if (ask.includes("matrix")) parts.push({ type: "grid", label: `Adjacency matrix (row = from, column = to; ${weighted ? "the weight" : "1"} for an edge, 0 for none)`, cols: ["", ...names], rows: names.map((a) => [a, ...names.map((b) => M[a][b])]), fixed: [0] });
      if (ask.includes("list")) parts.push({ type: "grid", label: "Adjacency list (neighbours in any order)", cols: ["Vertex", "Adjacent vertices"], rows: names.map((a) => [a, adj[a].map((x) => x[0]).join(" ")]), fixed: [0], setCols: [1] });
      return {
        prompt: `<p>Write the requested representation(s) of this ${p.directed ? "directed" : "undirected"} graph.</p>`,
        draw: gdraw(p),
        parts,
        steps: [{ text: `<p>${p.directed ? "Directed: an edge A→B only appears in row A." : "Undirected: every edge appears twice (row A col B and row B col A), so the matrix is symmetric."} The matrix uses V² space; the lists use V + E.</p>`, draw: gdraw(p) }],
      };
    },
    random(rng, p) {
      const g = randomGraph(rng, p, !!p.weighted);
      if (p.directed) g.edges = g.edges.map((e) => (rng() < 0.5 ? [e[1], e[0], ...e.slice(2)] : e));
      return g;
    },
  };

  // exported for tests
  E.tree = { node, height, walk, bfs, leaves, toDraw, fromNested, bstInsert, bstRemove, avlInsert, rbInsert, rbPre, tttInsert, tttLevels };
})(typeof window !== "undefined" ? window : globalThis);
