// SVG drawings for the trainer: the same pictures as the guides' diagrams.typ, built from plain data.
//   DSA.draw(spec) -> an Element (usually <div class="fig"> wrapping an <svg>)
// Specs (see CONTRIBUTING.md, "Drawings inside questions"):
//   {kind:"tree", tree:[v, left, right], hl:[values], notes:{value:"+1"}}   node: v | {v, c:"r"|"b"|"hl"|"new"|"dim", note}
//   {kind:"heap", cells:[...], idx:true, hl:[i], array:true}
//   {kind:"array", cells:[...], hl:[i], ok:[i], dim:[i], ptrs:[[i,"front"]], label, start}
//   {kind:"list", items:[...], double, sentinels, front, back, labels:[[i,"curr"]], hl:[i]}
//   {kind:"graph", nodes:{A:[x,y]}, edges:[[a,b,w,bend]], directed, hl:[[a,b]], hlnodes:[..], dim:[..], dist:{A:"0"}}
//   {kind:"ttt", tree:[[keys], child, ...], hl:key}
//   {kind:"chain", buckets:[[...], ...]}
//   {kind:"stack", items:[...]}
//   {kind:"table", head:[...], rows:[[...]], hl:[[r,c]]}
//   {kind:"group", items:[spec...], captions:[...]}
// Every function is defensive: a bad spec draws a small error note instead of throwing.
(function (root) {
  const DSA = (root.DSA = root.DSA || {});
  const NS = "http://www.w3.org/2000/svg";

  function s(tag, attrs, ...kids) {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v != null && v !== false) el.setAttribute(k, v);
    for (const kid of kids.flat()) if (kid != null) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    return el;
  }
  function svg(w, h, ...kids) {
    return s("svg", { class: "dsa", viewBox: `0 0 ${w} ${h}`, width: w, height: h, role: "img" }, ...kids);
  }
  function div(cls, ...kids) {
    const d = document.createElement("div");
    if (cls) d.className = cls;
    for (const k of kids.flat()) if (k != null) d.append(k.nodeType ? k : document.createTextNode(String(k)));
    return d;
  }
  const str = (v) => (v == null ? "" : String(v));
  function trim(ax, ay, bx, by, r1, r2) {
    const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1;
    return [ax + (dx * r1) / d, ay + (dy * r1) / d, bx - (dx * r2) / d, by - (dy * r2) / d];
  }
  function arrowHead(x, y, ang, cls, size = 8) {
    const a1 = ang + Math.PI * 0.85, a2 = ang - Math.PI * 0.85;
    return s("path", { d: `M${x},${y} L${x + size * Math.cos(a1)},${y + size * Math.sin(a1)} L${x + size * Math.cos(a2)},${y + size * Math.sin(a2)} Z`, class: cls, style: "fill:currentColor;stroke:none" });
  }

  // ---------------------------------------------------------------- binary trees
  function bnorm(t) {
    if (t == null) return null;
    if (Array.isArray(t)) {
      const v = t[0];
      const base = v && typeof v === "object" && !Array.isArray(v) ? Object.assign({}, v) : { v };
      base.l = bnorm(t.length > 1 ? t[1] : null);
      base.r = bnorm(t.length > 2 ? t[2] : null);
      return base;
    }
    if (typeof t === "object") return Object.assign({}, t, { l: bnorm(t.l || null), r: bnorm(t.r || null) });
    return { v: t, l: null, r: null };
  }
  function blayout(t, depth, x0, out) {
    if (!t) return [x0, null];
    const [x1, lp] = blayout(t.l, depth + 1, x0, out);
    const x = x1;
    const [x2, rp] = blayout(t.r, depth + 1, x + 1, out);
    const me = { x, y: depth, n: t };
    out.nodes.push(me);
    if (lp) out.edges.push([me, lp]);
    if (rp) out.edges.push([me, rp]);
    return [x2, me];
  }
  function tree(spec) {
    const t = bnorm(spec.tree);
    if (!t) return div("cap", "(empty tree)");
    const out = { nodes: [], edges: [] };
    blayout(t, 0, 0, out);
    const R = spec.r || 17, DX = spec.dx || 36, DY = spec.dy || 58, PAD = 26;
    const hl = new Set((spec.hl || []).map(String));
    const notes = spec.notes || {};
    const maxX = Math.max(...out.nodes.map((n) => n.x)), maxY = Math.max(...out.nodes.map((n) => n.y));
    const W = maxX * DX + PAD * 2, H = maxY * DY + PAD * 2 + (out.nodes.some((n) => n.n.below != null) ? 12 : 0);
    const P = (n) => [PAD + n.x * DX, PAD + n.y * DY];
    const g = [];
    for (const [a, b] of out.edges) {
      const [ax, ay] = P(a), [bx, by] = P(b);
      const [x1, y1, x2, y2] = trim(ax, ay, bx, by, R, R);
      g.push(s("line", { x1, y1, x2, y2, class: "edge" }));
    }
    for (const n of out.nodes) {
      const [x, y] = P(n);
      let c = n.n.c || "";
      if (c === "red") c = "r";
      if (c === "black") c = "b";
      if (hl.has(str(n.n.v))) c = "hl";
      if (n.n.hl) c = "hl";
      g.push(s("circle", { cx: x, cy: y, r: R, class: "node " + c }));
      g.push(s("text", { x, y, class: "lbl " + c }, str(n.n.v)));
      const note = n.n.note != null ? n.n.note : notes[str(n.n.v)];
      if (note != null) g.push(s("text", { x: x + R * 0.8, y: y - R * 0.9, class: "note" }, str(note)));
      if (n.n.below != null) g.push(s("text", { x, y: y + R + 11, class: "ix" }, str(n.n.below)));
    }
    return svg(W, H, g);
  }

  // ---------------------------------------------------------------- heap (tree + array)
  function heap(spec) {
    const cells = spec.cells || [];
    const hl = new Set(spec.hl || []);
    const dim = new Set(spec.dim || []);
    const build = (i) => {
      if (i >= cells.length || cells[i] == null || dim.has(i) && spec.hideDim) return null;
      const node = { v: cells[i] };
      if (hl.has(i)) node.c = "hl";
      else if (dim.has(i)) node.c = "dim";
      if (spec.idx) node.below = i;
      return [node, build(2 * i + 1), build(2 * i + 2)];
    };
    const wrapEl = div("figrow");
    const t = build(0);
    if (t) wrapEl.append(tree({ tree: t, r: 16, dx: 32 }));
    if (spec.array !== false) wrapEl.append(array({ cells, hl: spec.hl, dim: spec.dim, ptrs: spec.ptrs }));
    return wrapEl;
  }

  // ---------------------------------------------------------------- arrays
  function array(spec) {
    const cells = spec.cells || [];
    const longest = Math.max(1, ...cells.map((v) => str(v).length));
    const CW = spec.w || Math.max(40, longest * 9 + 16), CH = 36;
    const hasPtr = (spec.ptrs || []).length > 0;
    const top = hasPtr ? 34 : 4;
    const left = spec.label ? Math.max(40, str(spec.label).length * 7.5 + 12) : 4;
    const W = left + cells.length * CW + 6, H = top + CH + 20;
    const hl = new Set(spec.hl || []), ok = new Set(spec.ok || []), dim = new Set(spec.dim || []);
    const g = [];
    if (spec.label) g.push(s("text", { x: left - 8, y: top + CH / 2, class: "ix", style: "text-anchor:end;dominant-baseline:central;font-weight:700" }, spec.label));
    cells.forEach((v, i) => {
      const x = left + i * CW;
      const tomb = v === "T" || v === "tomb";
      const cls = hl.has(i) ? "hl" : ok.has(i) ? "ok" : dim.has(i) || tomb ? "dim" : v == null || v === "" ? "" : "full";
      g.push(s("rect", { x, y: top, width: CW, height: CH, class: "cellr " + cls }));
      if (v != null && v !== "") g.push(s("text", { x: x + CW / 2, y: top + CH / 2, class: "cellt" + (tomb ? " tomb" : hl.has(i) ? " on" : "") }, tomb ? "T" : str(v)));
      if (spec.idx !== false) g.push(s("text", { x: x + CW / 2, y: top + CH + 14, class: "ix" }, String((spec.start || 0) + i)));
    });
    for (const [i, name] of spec.ptrs || []) {
      const x = left + i * CW + CW / 2;
      g.push(s("text", { x, y: 12, class: "ptr" }, name));
      g.push(s("line", { x1: x, y1: 17, x2: x, y2: top - 3, class: "ptrl" }));
      g.push(s("path", { d: `M${x - 4},${top - 8} L${x},${top - 2} L${x + 4},${top - 8}`, class: "ptrl", fill: "none" }));
    }
    return svg(W, H, g);
  }

  // ---------------------------------------------------------------- linked lists
  function list(spec) {
    const items = spec.items || [];
    const sent = !!spec.sentinels, dbl = !!spec.double;
    const cells = sent ? [null, ...items, null] : items.slice();
    const DW = Math.max(40, Math.max(1, ...items.map((v) => str(v).length)) * 9 + 14), PW = 18;
    const NW = dbl ? DW + 2 * PW : DW + PW, GAP = dbl ? 40 : 34, H = 32;
    const top = 40, left = dbl ? 46 : 12;
    const hl = new Set(spec.hl || []);
    const W = left + Math.max(1, cells.length) * (NW + GAP) + 30, HT = top + H + 46;
    const g = [];
    const X = (i) => left + i * (NW + GAP);
    if (!cells.length) {
      g.push(s("text", { x: 10, y: top + H / 2, class: "none", style: "font-size:13px;dominant-baseline:central" }, `${spec.frontName || "front"} = None${spec.back ? `   ${spec.backName || "back"} = None` : ""}`));
      return svg(260, top + H + 10, g);
    }
    cells.forEach((v, i) => {
      const x = X(i);
      const isSent = sent && (i === 0 || i === cells.length - 1);
      const di = sent ? i - 1 : i;
      g.push(s("rect", { x, y: top, width: NW, height: H, rx: 3, class: "cellr " + (isSent ? "dim" : hl.has(di) ? "hl" : "full") }));
      const dx0 = dbl ? x + PW : x;
      if (dbl) g.push(s("line", { x1: x + PW, y1: top, x2: x + PW, y2: top + H, class: "edge" }));
      g.push(s("line", { x1: dx0 + DW, y1: top, x2: dx0 + DW, y2: top + H, class: "edge" }));
      if (!isSent) g.push(s("text", { x: dx0 + DW / 2, y: top + H / 2, class: "cellt" + (hl.has(di) ? " on" : "") }, str(v)));
      else g.push(s("text", { x: x + NW / 2, y: top + H + 14, class: "ix" }, "sentinel"));
      const ny = top + H * 0.38, py = top + H * 0.68;
      const nx = dx0 + DW + PW / 2;
      if (i < cells.length - 1) {
        g.push(s("line", { x1: nx, y1: ny, x2: X(i + 1) - 2, y2: ny, class: "arrow" }));
        g.push(s("g", { style: "color:var(--ink)" }, arrowHead(X(i + 1) - 1, ny, 0, "")));
      } else {
        g.push(s("line", { x1: nx, y1: ny, x2: x + NW + 8, y2: ny, class: "arrow", style: "stroke:var(--muted)" }));
        g.push(s("text", { x: x + NW + 10, y: ny, class: "none", style: "dominant-baseline:central" }, "None"));
      }
      if (dbl) {
        const px = x + PW / 2;
        if (i > 0) {
          g.push(s("line", { x1: px, y1: py, x2: X(i - 1) + NW + 2, y2: py, class: "arrow prev" }));
          g.push(s("g", { style: "color:var(--olive-hi)" }, arrowHead(X(i - 1) + NW + 1, py, Math.PI, "")));
        } else {
          g.push(s("line", { x1: px, y1: py, x2: x - 8, y2: py, class: "arrow", style: "stroke:var(--muted)" }));
          g.push(s("text", { x: x - 10, y: py, class: "none", style: "dominant-baseline:central;text-anchor:end" }, "None"));
        }
      }
    });
    const ptr = (i, name, up) => {
      const x = X(i) + NW / 2;
      if (up) {
        g.push(s("text", { x, y: 12, class: "ptr" }, name));
        g.push(s("line", { x1: x, y1: 17, x2: x, y2: top - 3, class: "ptrl" }));
        g.push(s("path", { d: `M${x - 4},${top - 8} L${x},${top - 2} L${x + 4},${top - 8}`, class: "ptrl", fill: "none" }));
      } else {
        const y0 = top + H + 40;
        g.push(s("text", { x, y: y0, class: "ptr" }, name));
        g.push(s("line", { x1: x, y1: y0 - 12, x2: x, y2: top + H + 3, class: "ptrl" }));
        g.push(s("path", { d: `M${x - 4},${top + H + 8} L${x},${top + H + 2} L${x + 4},${top + H + 8}`, class: "ptrl", fill: "none" }));
      }
    };
    if (spec.front !== false) ptr(0, spec.frontName || "front", true);
    if (spec.back) ptr(cells.length - 1, spec.backName || "back", true);
    for (const [i, name] of spec.labels || []) ptr(sent ? i + 1 : i, name, false);
    return svg(W, HT, g);
  }

  // ---------------------------------------------------------------- graphs
  function graph(spec) {
    const nodes = spec.nodes || {};
    const names = Object.keys(nodes);
    if (!names.length) return div("cap", "(empty graph)");
    const U = spec.unit || 62, R = 17, PAD = 30;
    const xs = names.map((n) => nodes[n][0]), ys = names.map((n) => nodes[n][1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const P = (n) => [PAD + (nodes[n][0] - minX) * U, PAD + (maxY - nodes[n][1]) * U];
    const W = (maxX - minX) * U + PAD * 2, H = (maxY - minY) * U + PAD * 2;
    const dir = !!spec.directed;
    const hlE = (a, b) => (spec.hl || []).some(([p, q]) => (p === a && q === b) || (!dir && p === b && q === a));
    const dim = new Set(spec.dim || []), hln = new Set(spec.hlnodes || []);
    const g = [], labels = [];
    for (const e of spec.edges || []) {
      const [a, b, w, bend] = e;
      if (!nodes[a] || !nodes[b]) continue;
      const [ax, ay] = P(a), [bx, by] = P(b);
      const on = hlE(a, b);
      const cls = "edge" + (on ? " hl" : dim.has(a) || dim.has(b) ? " dim" : "");
      let mx, my, endX, endY, ang;
      if (!bend) {
        const [x1, y1, x2, y2] = trim(ax, ay, bx, by, R, R + (dir ? 2 : 0));
        g.push(s("line", { x1, y1, x2, y2, class: cls }));
        mx = (ax + bx) / 2; my = (ay + by) / 2; endX = x2; endY = y2; ang = Math.atan2(by - ay, bx - ax);
      } else {
        const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1;
        const cx = (ax + bx) / 2 + (dy / d) * bend * 2 * U, cy = (ay + by) / 2 - (dx / d) * bend * 2 * U;
        const [x1, y1] = trim(ax, ay, cx, cy, R, 0);
        const [, , x2, y2] = trim(cx, cy, bx, by, 0, R + (dir ? 2 : 0));
        g.push(s("path", { d: `M${x1},${y1} Q${cx},${cy} ${x2},${y2}`, class: cls }));
        mx = 0.25 * ax + 0.5 * cx + 0.25 * bx; my = 0.25 * ay + 0.5 * cy + 0.25 * by; endX = x2; endY = y2; ang = Math.atan2(by - cy, bx - cx);
      }
      if (dir) g.push(s("g", { style: `color:${on ? "var(--accent)" : "var(--muted)"}` }, arrowHead(endX, endY, ang, "", 10)));
      if (w != null && w !== "") {
        const tw = str(w).length * 8 + 8;
        labels.push(s("rect", { x: mx - tw / 2, y: my - 9, width: tw, height: 18, rx: 4, class: "wbg" }));
        labels.push(s("text", { x: mx, y: my, class: "w", style: on ? "fill:var(--accent)" : null }, str(w)));
      }
    }
    for (const n of names) {
      const [x, y] = P(n);
      const c = hln.has(n) ? "hl" : dim.has(n) ? "dim" : "";
      g.push(s("circle", { cx: x, cy: y, r: R, class: "node " + c }));
      g.push(s("text", { x, y, class: "lbl " + c }, n));
      if (spec.dist && spec.dist[n] != null) {
        const t = str(spec.dist[n]), tw = t.length * 7 + 8;
        labels.push(s("rect", { x: x + R * 0.55, y: y - R - 13, width: tw, height: 15, rx: 3, class: "distbg" }));
        labels.push(s("text", { x: x + R * 0.55 + tw / 2, y: y - R - 5.5, class: "dist" }, t));
      }
    }
    return svg(W, H, g, labels);
  }

  // ---------------------------------------------------------------- 2-3 trees
  function ttt(spec) {
    const KW = 30, GAP = 16, DY = 62, H = 28, PAD = 14;
    const norm = (t) => ({ keys: t[0] || [], kids: (t.slice(1) || []).map(norm) });
    const t = norm(spec.tree || [[]]);
    const nodes = [], edges = [];
    const lay = (n, depth, x0) => {
      const w = Math.max(1, n.keys.length) * KW;
      if (!n.kids.length) { nodes.push({ x: x0 + w / 2, y: depth, n, w }); return [x0 + w + GAP, x0 + w / 2]; }
      let x = x0; const cs = [];
      for (const k of n.kids) { const [nx, c] = lay(k, depth + 1, x); cs.push(c); x = nx; }
      const mx = (cs[0] + cs[cs.length - 1]) / 2;
      cs.forEach((c, i) => edges.push({ px: mx, py: depth, w, i, n: n.kids.length, cx: c, cy: depth + 1 }));
      nodes.push({ x: mx, y: depth, n, w });
      return [x, mx];
    };
    const [endX] = lay(t, 0, 0);
    const maxY = Math.max(...nodes.map((n) => n.y));
    const W = endX - GAP + PAD * 2, HT = maxY * DY + H + PAD * 2;
    const g = [];
    for (const e of edges) {
      const sx = PAD + e.px - e.w / 2 + (e.w * e.i) / Math.max(1, e.n - 1);
      g.push(s("line", { x1: sx, y1: PAD + e.py * DY + H, x2: PAD + e.cx, y2: PAD + e.cy * DY, class: "edge" }));
    }
    for (const n of nodes) {
      const x0 = PAD + n.x - n.w / 2, y = PAD + n.y * DY;
      g.push(s("rect", { x: x0, y, width: n.w, height: H, rx: 4, class: "keyr" }));
      n.n.keys.forEach((k, j) => {
        if (spec.hl != null && String(k) === String(spec.hl)) g.push(s("rect", { x: x0 + j * KW + 2, y: y + 2, width: KW - 4, height: H - 4, rx: 2, class: "keyr hl", style: "stroke:none" }));
        if (j > 0) g.push(s("line", { x1: x0 + j * KW, y1: y, x2: x0 + j * KW, y2: y + H, class: "edge", style: "stroke:var(--ink)" }));
        g.push(s("text", { x: x0 + j * KW + KW / 2, y: y + H / 2, class: "cellt" }, str(k)));
      });
    }
    return svg(W, HT, g);
  }

  // ---------------------------------------------------------------- chaining
  function chain(spec) {
    const b = spec.buckets || [];
    const KW = Math.max(46, Math.max(1, ...b.flat().map((k) => str(k).length)) * 9 + 14), H = 28, ROW = 36, left = 26;
    const maxLen = Math.max(0, ...b.map((c) => (c || []).length));
    const W = left + 34 + 26 + maxLen * (KW + 22) + 10, HT = b.length * ROW + 6;
    const g = [];
    b.forEach((c, i) => {
      const y = 3 + i * ROW;
      g.push(s("text", { x: left - 8, y: y + H / 2, class: "ix", style: "text-anchor:end;dominant-baseline:central" }, String(i)));
      g.push(s("rect", { x: left, y, width: 30, height: H, class: "cellr full" }));
      if (!c || !c.length) { g.push(s("line", { x1: left, y1: y + H, x2: left + 30, y2: y, class: "edge" })); return; }
      let x = left + 30 + 22;
      g.push(s("line", { x1: left + 15, y1: y + H / 2, x2: x - 2, y2: y + H / 2, class: "arrow" }));
      g.push(s("g", { style: "color:var(--ink)" }, arrowHead(x - 1, y + H / 2, 0, "", 7)));
      c.forEach((k, j) => {
        g.push(s("rect", { x, y, width: KW, height: H, rx: 3, class: "cellr full" }));
        g.push(s("text", { x: x + KW / 2, y: y + H / 2, class: "cellt" }, str(k)));
        if (j < c.length - 1) {
          g.push(s("line", { x1: x + KW, y1: y + H / 2, x2: x + KW + 20, y2: y + H / 2, class: "arrow" }));
          g.push(s("g", { style: "color:var(--ink)" }, arrowHead(x + KW + 21, y + H / 2, 0, "", 7)));
        }
        x += KW + 22;
      });
    });
    return svg(W, HT, g);
  }

  // ---------------------------------------------------------------- stack
  function stack(spec) {
    const items = spec.items || [];
    const CW = Math.max(60, Math.max(1, ...items.map((v) => str(v).length)) * 9 + 20), CH = 30;
    const H = Math.max(1, items.length) * CH + 12, W = CW + 70;
    const g = [s("path", { d: `M4,4 L4,${H - 4} L${CW + 4},${H - 4} L${CW + 4},4`, class: "edge", style: "stroke:var(--ink);stroke-width:2" })];
    items.forEach((v, i) => {
      const y = H - 6 - (i + 1) * CH;
      const top = i === items.length - 1;
      g.push(s("rect", { x: 8, y: y + 2, width: CW - 8, height: CH - 4, rx: 2, class: "cellr " + (top ? "hl" : "full") }));
      g.push(s("text", { x: 4 + CW / 2, y: y + CH / 2, class: "cellt" + (top ? " on" : "") }, str(v)));
      if (top) {
        g.push(s("text", { x: CW + 30, y: y + CH / 2 + 4, class: "ptr", style: "text-anchor:start" }, "top"));
        g.push(s("line", { x1: CW + 27, y1: y + CH / 2, x2: CW + 9, y2: y + CH / 2, class: "ptrl" }));
      }
    });
    return svg(W, H, g);
  }

  // ---------------------------------------------------------------- tables
  function table(spec) {
    const t = document.createElement("table");
    t.className = "dtable";
    const hl = new Set((spec.hl || []).map(([r, c]) => r + ":" + c));
    if (spec.head) {
      const tr = document.createElement("tr");
      for (const hd of spec.head) { const th = document.createElement("th"); th.textContent = str(hd); tr.append(th); }
      t.append(tr);
    }
    (spec.rows || []).forEach((row, r) => {
      const tr = document.createElement("tr");
      row.forEach((cell, c) => {
        const td = document.createElement("td");
        td.innerHTML = str(cell);
        if (hl.has(r + ":" + c)) td.className = "hl";
        tr.append(td);
      });
      t.append(tr);
    });
    return t;
  }

  function group(spec) {
    const row = div("figrow");
    (spec.items || []).forEach((it, i) => {
      const cell = div(null, inner(it));
      if (spec.captions && spec.captions[i]) cell.append(div("cap", spec.captions[i]));
      row.append(cell);
    });
    return row;
  }

  const KINDS = { tree, heap, array, list, graph, ttt, chain, stack, table, group };
  function inner(spec) {
    try {
      const f = KINDS[spec && spec.kind];
      if (!f) return div("cap", `(can't draw "${spec && spec.kind}")`);
      return f(spec);
    } catch (e) {
      return div("cap", "(drawing error: " + e.message + ")");
    }
  }
  // public: wraps the drawing in a .fig box, with an optional caption
  DSA.draw = function (spec, caption) {
    if (!spec) return null;
    const box = div("fig", inner(spec));
    const cap = caption || spec.caption;
    if (cap) box.append(div("cap", cap));
    return box;
  };
  DSA.drawInner = inner;
})(typeof window !== "undefined" ? window : globalThis);
