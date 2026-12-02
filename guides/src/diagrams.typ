// =====================================================================
// Diagram helpers for the DSA study guides. Every diagram in the guides is
// drawn here, in Typst (with CeTZ). No Mermaid, no images.
//
//   #bintree(t)       binary trees: BST, AVL (with balance notes), red-black
//   #heaptree(arr)    the complete binary tree stored in a heap array
//   #ntree(t)         general (n-ary) trees and recursion trees
//   #ttt(t)           2-3 trees (nodes hold 1 or 2 keys)
//   #llist(items)     singly / doubly linked lists, with or without sentinels
//   #arr(cells)       arrays: hash tables, heaps, queues, sorting passes
//   #chaintable(b)    hash table with chaining
//   #stackdiag(items) a vertical stack
//   #graph(..)        directed / undirected, weighted graphs
//   #growth()         growth-rate curves for the common Big-O functions
//
// See CONTRIBUTING.md ("Diagrams") for examples of every helper.
// =====================================================================

#import "@preview/cetz:0.4.2"

// ---- palette: Sanzo Wada, A Dictionary of Color Combinations, #310 ----
#let c-sulphur = rgb("#f5ecc2")    // Sulpher Yellow
#let c-cinnamon = rgb("#eeb480")   // Pinkish Cinnamon
#let c-olive = rgb("#837e31")      // Olive
#let c-slate = rgb("#253122")      // Deep Slate Olive
// darker "ink" versions, readable as text on white paper
#let c-olive-ink = rgb("#6b6624")
#let c-cinnamon-ink = rgb("#a35f27")
// red-black trees need a red that reads as RED, in print and greyscale
#let c-red = rgb("#b8412c")

#let _dsans = ("Avenir Next", "Helvetica Neue", "Helvetica", "Libertinus Sans")
#let _dmono = ("JetBrainsMono NF", "JetBrains Mono", "Menlo", "DejaVu Sans Mono")
#let _t(body, size: 8pt, fill: c-slate, weight: "regular", font: _dsans) = text(font: font, size: size, fill: fill, weight: weight, [#body])

// shorten the segment a→b by r1 at a and r2 at b (so lines stop at circle edges)
#let _trim(a, b, r1, r2) = {
  let dx = b.at(0) - a.at(0)
  let dy = b.at(1) - a.at(1)
  let d = calc.sqrt(dx * dx + dy * dy)
  if d == 0 { return (a, b) }
  ((a.at(0) + dx * r1 / d, a.at(1) + dy * r1 / d), (b.at(0) - dx * r2 / d, b.at(1) - dy * r2 / d))
}

// node style from a node dictionary
//   c: "r" (red), "b" (black), "hl" (highlight), "dim" (faded), none (plain)
#let _node-style(n) = {
  let c = n.at("c", default: none)
  if c == "r" or c == "red" { (fill: c-red, stroke: 0.9pt + c-red.darken(25%), ink: white) }
  else if c == "b" or c == "black" { (fill: c-slate, stroke: 0.9pt + c-slate, ink: c-sulphur) }
  else if c == "hl" { (fill: c-cinnamon, stroke: 1.1pt + c-cinnamon-ink, ink: c-slate) }
  else if c == "dim" { (fill: white, stroke: (paint: luma(170), thickness: 0.7pt, dash: "dashed"), ink: luma(140)) }
  else if c == "new" { (fill: c-sulphur, stroke: 1.6pt + c-cinnamon-ink, ink: c-slate) }
  else { (fill: c-sulphur, stroke: 0.9pt + c-slate, ink: c-slate) }
}

// =====================================================================
// Binary trees
//   A tree is one of:
//     none                         an empty subtree
//     42 / "A" / [x]               a leaf
//     (v: 42, c: "r", note: "+1")  a leaf with options
//     (value, left, right)         a node (value may itself be an options dictionary)
//   Examples:
//     #bintree((50, (30, 20, 40), (70, none, 80)))
//     #bintree(((v: 30, c: "b"), (v: 20, c: "r"), (v: 40, c: "r")))
//     #bintree((50, 30, 70), note-key: "bal")  // notes shown above-right
//   Options: r (node radius), dx/dy (spacing), nulls (draw None leaves), scale
// =====================================================================
#let _bnorm(t) = {
  if t == none { return none }
  if type(t) == array {
    let v = t.at(0)
    let l = if t.len() > 1 { t.at(1) } else { none }
    let r = if t.len() > 2 { t.at(2) } else { none }
    let base = if type(v) == dictionary { v } else { (v: v) }
    return base + (l: _bnorm(l), r: _bnorm(r))
  }
  if type(t) == dictionary {
    return t + (l: _bnorm(t.at("l", default: none)), r: _bnorm(t.at("r", default: none)))
  }
  (v: t, l: none, r: none)
}

// returns (nodes, edges, next-x, root-pos); x counts in-order slots
#let _blayout(t, depth, x0, nulls) = {
  if t == none {
    if nulls { return (((x: x0, y: depth, null: true),), (), x0 + 1, (x0, depth)) }
    return ((), (), x0, none)
  }
  let (ln, le, x1, lroot) = _blayout(t.l, depth + 1, x0, nulls and (t.l != none or t.r != none or true))
  let x = if t.l == none and not nulls { x0 } else { x1 }
  let (rn, re, x2, rroot) = _blayout(t.r, depth + 1, x + 1, nulls)
  let edges = le + re
  let me = (x, depth)
  if lroot != none { edges.push((me, lroot, "l")) }
  if rroot != none { edges.push((me, rroot, "r")) }
  let nodes = ln + rn
  nodes.push((x: x, y: depth, node: t))
  (nodes, edges, x2, me)
}

#let bintree(t, r: 0.36, dx: 0.62, dy: 1.05, nulls: false, scale: 1, size: 8.5pt) = {
  let root = _bnorm(t)
  if root == none { return _t[(empty tree)] }
  let (nodes, edges, _, _) = _blayout(root, 0, 0, nulls)
  cetz.canvas(length: scale * 1cm, {
    import cetz.draw: *
    let P(p) = (p.at(0) * dx, -p.at(1) * dy)
    for (a, b, side) in edges {
      let isnull = nodes.any(n => n.at("null", default: false) and n.x == b.at(0) and n.y == b.at(1))
      let (p, q) = _trim(P(a), P(b), r, if isnull { 0.12 } else { r })
      line(p, q, stroke: 0.8pt + c-slate.lighten(15%))
    }
    for n in nodes {
      let p = P((n.x, n.y))
      if n.at("null", default: false) {
        rect((p.at(0) - 0.12, p.at(1) - 0.12), (p.at(0) + 0.12, p.at(1) + 0.12), fill: c-slate, stroke: none)
      } else {
        let st = _node-style(n.node)
        circle(p, radius: r, fill: st.fill, stroke: st.stroke)
        content(p, _t(n.node.v, size: size, fill: st.ink, weight: "bold"))
        let note = n.node.at("note", default: none)
        if note != none {
          content((p.at(0) + r * 0.95, p.at(1) + r * 0.95), anchor: "south-west", _t(note, size: 6.5pt, fill: c-cinnamon-ink, weight: "bold"))
        }
        let below = n.node.at("below", default: none)
        if below != none {
          content((p.at(0), p.at(1) - r - 0.05), anchor: "north", _t(below, size: 6.5pt, fill: c-olive-ink))
        }
      }
    }
  })
}

// The complete binary tree stored in an array (index 0 = root, children 2i+1 and 2i+2).
//   #heaptree((5, 10, 8, 20, 15))     idx: true prints each node's array index under it
//   hl: indexes to highlight, e.g. hl: (0, 2)
#let heaptree(a, idx: false, hl: (), dim: (), r: 0.34, dx: 0.6, dy: 1.0, scale: 1) = {
  let build(i) = {
    if i >= a.len() or a.at(i) == none { return none }
    let d = (v: a.at(i))
    if i in hl { d.insert("c", "hl") }
    if i in dim { d.insert("c", "dim") }
    if idx { d.insert("below", str(i)) }
    (d, build(2 * i + 1), build(2 * i + 2))
  }
  bintree(build(0), r: r, dx: dx, dy: dy, scale: scale)
}

// =====================================================================
// General trees: (label, child, child, ...) or a bare label for a leaf.
//   #ntree(("A", ("B", "E", "F"), "C", ("D", "G")))
//   Node options work like bintree: ((v: "fib(3)", c: "hl"), child, ...)
//   Also good for recursion trees: ntree(("f(3)", ("f(2)", "f(1)", "f(0)"), "f(1)"), box: true)
// =====================================================================
#let _nnorm(t) = {
  if type(t) == array {
    let v = t.at(0)
    let base = if type(v) == dictionary { v } else { (v: v) }
    return base + (kids: t.slice(1).map(_nnorm))
  }
  if type(t) == dictionary { return t + (kids: t.at("kids", default: ()).map(_nnorm)) }
  (v: t, kids: ())
}
#let _nlayout(t, depth, x0) = {
  if t.kids.len() == 0 { return (((x: x0, y: depth, node: t),), (), x0 + 1, (x0, depth)) }
  let nodes = ()
  let edges = ()
  let x = x0
  let roots = ()
  for k in t.kids {
    let (kn, ke, nx, kr) = _nlayout(k, depth + 1, x)
    nodes += kn
    edges += ke
    roots.push(kr)
    x = nx
  }
  let mx = (roots.first().at(0) + roots.last().at(0)) / 2
  for kr in roots { edges.push(((mx, depth), kr)) }
  nodes.push((x: mx, y: depth, node: t))
  (nodes, edges, x, (mx, depth))
}
#let ntree(t, r: 0.36, dx: 0.9, dy: 1.05, box: false, w: 0.9, scale: 1, size: 8pt) = {
  let root = _nnorm(t)
  let (nodes, edges, _, _) = _nlayout(root, 0, 0)
  cetz.canvas(length: scale * 1cm, {
    import cetz.draw: *
    let P(p) = (p.at(0) * dx, -p.at(1) * dy)
    let h = 0.27
    for (a, b) in edges {
      if box { line((P(a).at(0), P(a).at(1) - h), (P(b).at(0), P(b).at(1) + h), stroke: 0.8pt + c-slate.lighten(15%)) }
      else {
        let (p, q) = _trim(P(a), P(b), r, r)
        line(p, q, stroke: 0.8pt + c-slate.lighten(15%))
      }
    }
    for n in nodes {
      let p = P((n.x, n.y))
      let st = _node-style(n.node)
      if box {
        rect((p.at(0) - w / 2, p.at(1) - h), (p.at(0) + w / 2, p.at(1) + h), fill: st.fill, stroke: st.stroke, radius: 0.08)
        content(p, _t(n.node.v, size: size, fill: st.ink, font: _dmono))
      } else {
        circle(p, radius: r, fill: st.fill, stroke: st.stroke)
        content(p, _t(n.node.v, size: size, fill: st.ink, weight: "bold"))
      }
      let note = n.node.at("note", default: none)
      if note != none {
        content((p.at(0) + (if box { w / 2 } else { r }), p.at(1) + 0.18), anchor: "south-west", _t(note, size: 6.5pt, fill: c-cinnamon-ink, weight: "bold"))
      }
    }
  })
}

// =====================================================================
// 2-3 trees: (keys, child, child, ...)  with keys an array of 1 or 2 values
//   #ttt(((40,), ((20,),), ((60, 70),)))
//   #ttt(((30, 60), ((10, 20),), ((40,),), ((70, 80),)))
//   hl: a key value to highlight (e.g. the key just inserted)
// =====================================================================
#let _tnorm(t) = (keys: t.at(0), kids: t.slice(1).map(_tnorm))
#let _tlayout(t, depth, x0, kw, gap) = {
  let w = t.keys.len() * kw
  if t.kids.len() == 0 {
    return (((x: x0 + w / 2, y: depth, node: t, w: w),), (), x0 + w + gap, x0 + w / 2)
  }
  let nodes = ()
  let edges = ()
  let x = x0
  let cs = ()
  for k in t.kids {
    let (kn, ke, nx, kc) = _tlayout(k, depth + 1, x, kw, gap)
    nodes += kn
    edges += ke
    cs.push(kc)
    x = nx
  }
  let mx = (cs.first() + cs.last()) / 2
  for (i, c) in cs.enumerate() { edges.push((mx, depth, w, i, t.kids.len(), c, depth + 1)) }
  nodes.push((x: mx, y: depth, node: t, w: w))
  (nodes, edges, x, mx)
}
#let ttt(t, kw: 0.55, gap: 0.35, dy: 1.1, hl: none, scale: 1) = {
  let root = _tnorm(t)
  let (nodes, edges, _, _) = _tlayout(root, 0, 0, kw, gap)
  let h = 0.25
  cetz.canvas(length: scale * 1cm, {
    import cetz.draw: *
    for (px, py, w, i, n, cx, cy) in edges {
      // edges leave from the bottom of the parent, spread across its width
      let sx = px - w / 2 + w * i / calc.max(1, n - 1)
      line((sx, -py * dy - h), (cx, -cy * dy + h), stroke: 0.8pt + c-slate.lighten(15%))
    }
    for n in nodes {
      let x0 = n.x - n.w / 2
      let y = -n.y * dy
      rect((x0, y - h), (x0 + n.w, y + h), fill: c-sulphur, stroke: 0.9pt + c-slate, radius: 0.06)
      for (j, k) in n.node.keys.enumerate() {
        if j > 0 { line((x0 + j * kw, y - h), (x0 + j * kw, y + h), stroke: 0.6pt + c-slate) }
        let cell = (x0 + j * kw + kw / 2, y)
        if hl != none and k == hl {
          rect((x0 + j * kw + 0.03, y - h + 0.03), (x0 + (j + 1) * kw - 0.03, y + h - 0.03), fill: c-cinnamon, stroke: none)
        }
        content(cell, _t(str(k), size: 8pt, weight: "bold"))
      }
    }
  })
}

// =====================================================================
// Linked lists
//   #llist((10, 20, 30))                          singly linked, front pointer, ends in None
//   #llist((10, 20, 30), double: true, back: true)  doubly linked with front and back
//   #llist((10, 20), double: true, sentinels: true) front/back sentinel nodes
//   hl: indexes of nodes to highlight;  new: index of a node drawn as "just created"
//   labels: extra pointer labels, e.g. labels: ((1, "curr"),)
// =====================================================================
#let llist(items, double: false, front: true, back: false, sentinels: false, hl: (), new: none, labels: (), scale: 1, front-name: "front", back-name: "back") = {
  let cells = if sentinels { (none,) + items + (none,) } else { items }
  let dw = 0.75   // data cell width
  let pw = 0.32   // pointer cell width
  let nw = if double { dw + 2 * pw } else { dw + pw }
  let gap = if double { 0.75 } else { 0.6 }
  let h = 0.5
  cetz.canvas(length: scale * 1cm, {
    import cetz.draw: *
    let X(i) = i * (nw + gap)
    for (i, v) in cells.enumerate() {
      let x = X(i)
      let is-sent = sentinels and (i == 0 or i == cells.len() - 1)
      let di = if sentinels { i - 1 } else { i }
      let fill = if is-sent { luma(225) } else if di in hl { c-cinnamon } else { c-sulphur }
      let stroke = if new != none and di == new and not is-sent { (paint: c-cinnamon-ink, thickness: 1.4pt, dash: "dashed") } else { 0.9pt + c-slate }
      rect((x, 0), (x + nw, h), fill: fill, stroke: stroke, radius: 0.04)
      let dx0 = if double { x + pw } else { x }
      if double { line((x + pw, 0), (x + pw, h), stroke: 0.6pt + c-slate) }
      line((dx0 + dw, 0), (dx0 + dw, h), stroke: 0.6pt + c-slate)
      content((dx0 + dw / 2, h / 2), _t(if is-sent { "" } else { str(v) }, size: 8.5pt, weight: "bold"))
      // next pointer
      let nx = dx0 + dw + pw / 2
      if i < cells.len() - 1 {
        line((nx, h * 0.62), (X(i + 1), h * 0.62), stroke: 0.8pt + c-slate, mark: (end: "stealth", fill: c-slate, scale: 0.6))
      } else {
        content((x + nw + 0.12, h * 0.62), anchor: "west", _t("None", size: 7pt, fill: luma(110), font: _dmono))
        line((nx, h * 0.62), (x + nw + 0.1, h * 0.62), stroke: 0.6pt + luma(130))
      }
      // prev pointer
      if double {
        let px = x + pw / 2
        if i > 0 {
          line((px, h * 0.3), (X(i - 1) + nw, h * 0.3), stroke: 0.8pt + c-olive-ink, mark: (end: "stealth", fill: c-olive-ink, scale: 0.6))
        } else {
          content((x - 0.12, h * 0.3), anchor: "east", _t("None", size: 7pt, fill: luma(110), font: _dmono))
          line((px, h * 0.3), (x - 0.1, h * 0.3), stroke: 0.6pt + luma(130))
        }
      }
      if is-sent {
        content((x + nw / 2, -0.18), anchor: "north", _t("sentinel", size: 6.5pt, fill: luma(110)))
      }
    }
    let ptr(i, name, up: true) = {
      let x = X(i) + nw / 2
      if up {
        content((x, h + 0.75), anchor: "south", _t(name, size: 7.5pt, fill: c-cinnamon-ink, weight: "bold", font: _dmono))
        line((x, h + 0.72), (x, h + 0.04), stroke: 0.9pt + c-cinnamon-ink, mark: (end: "stealth", fill: c-cinnamon-ink, scale: 0.6))
      } else {
        content((x, -0.75), anchor: "north", _t(name, size: 7.5pt, fill: c-cinnamon-ink, weight: "bold", font: _dmono))
        line((x, -0.72), (x, -0.04), stroke: 0.9pt + c-cinnamon-ink, mark: (end: "stealth", fill: c-cinnamon-ink, scale: 0.6))
      }
    }
    if cells.len() > 0 {
      if front { ptr(0, front-name) }
      if back { ptr(cells.len() - 1, back-name) }
    }
    for (i, name) in labels { ptr(if sentinels { i + 1 } else { i }, name, up: false) }
    if cells.len() == 0 {
      content((0, h / 2), anchor: "west", _t(front-name + " = None" + if back { "   " + back-name + " = None" } else { "" }, size: 8pt, font: _dmono))
    }
  })
}

// =====================================================================
// Arrays
//   #arr((5, 3, none, 8))                    none = empty cell
//   #arr(cells, hl: (1,), dim: (3,))        highlight / grey out cells
//   #arr(cells, ptrs: ((0, "front"), (3, "back")))   labelled arrows above cells
//   #arr(cells, idx: false)                  hide the index row
//   Use the string "T" (or "tomb") for a tombstone, shown as a hatched cell.
//   label: text placed to the left of the array, e.g. label: [pass 1]
// =====================================================================
#let arr(cells, idx: true, start: 0, hl: (), dim: (), ok: (), ptrs: (), label: none, w: auto, h: 0.52, scale: 1, size: 8.5pt) = {
  let longest = calc.max(1, ..cells.map(v => if v == none { 1 } else { str(v).len() }))
  let w = if w == auto { calc.max(0.62, longest * 0.16 + 0.24) } else { w }
  cetz.canvas(length: scale * 1cm, {
    import cetz.draw: *
    if label != none { content((-0.15, h / 2), anchor: "east", _t(label, size: 7.5pt, fill: c-olive-ink, weight: "bold")) }
    for (i, v) in cells.enumerate() {
      let x = i * w
      let tomb = v == "T" or v == "tomb"
      let fill = if i in hl { c-cinnamon } else if i in ok { c-olive.lighten(60%) } else if tomb or i in dim { luma(232) } else if v == none { white } else { c-sulphur }
      rect((x, 0), (x + w, h), fill: fill, stroke: 0.8pt + c-slate)
      if tomb {
        content((x + w / 2, h / 2), _t("T", size: size, weight: "bold", fill: c-red))
      } else if v != none {
        content((x + w / 2, h / 2), _t(str(v), size: size, weight: "bold", fill: if i in dim { luma(140) } else { c-slate }))
      }
      if idx { content((x + w / 2, -0.17), _t(str(start + i), size: 6.5pt, fill: luma(120), font: _dmono)) }
    }
    for (i, name) in ptrs {
      let x = i * w + w / 2
      content((x, h + 0.5), anchor: "south", _t(name, size: 7pt, fill: c-cinnamon-ink, weight: "bold", font: _dmono))
      line((x, h + 0.48), (x, h + 0.04), stroke: 0.8pt + c-cinnamon-ink, mark: (end: "stealth", fill: c-cinnamon-ink, scale: 0.5))
    }
  })
}

// =====================================================================
// Hash table with chaining: one array entry per bucket, each a list of keys
//   #chaintable(((), ("cat",), (), ("dog", "emu")))   newest-first order is up to you
// =====================================================================
#let chaintable(buckets, kw: 0.95, h: 0.46, scale: 1) = {
  cetz.canvas(length: scale * 1cm, {
    import cetz.draw: *
    for (i, chain) in buckets.enumerate() {
      let y = -i * (h + 0.14)
      content((-0.12, y + h / 2), anchor: "east", _t(str(i), size: 7pt, fill: luma(120), font: _dmono))
      rect((0, y), (0.5, y + h), fill: c-sulphur, stroke: 0.8pt + c-slate)
      if chain.len() == 0 {
        line((0, y), (0.5, y + h), stroke: 0.5pt + luma(150))
      } else {
        let x = 0.5 + 0.45
        line((0.25, y + h / 2), (x, y + h / 2), stroke: 0.7pt + c-slate, mark: (end: "stealth", fill: c-slate, scale: 0.5))
        for (j, k) in chain.enumerate() {
          rect((x, y), (x + kw, y + h), fill: white, stroke: 0.8pt + c-slate, radius: 0.04)
          content((x + kw / 2, y + h / 2), _t(str(k), size: 7.5pt, weight: "bold"))
          if j < chain.len() - 1 {
            line((x + kw, y + h / 2), (x + kw + 0.35, y + h / 2), stroke: 0.7pt + c-slate, mark: (end: "stealth", fill: c-slate, scale: 0.5))
          }
          x += kw + 0.35
        }
      }
    }
  })
}

// =====================================================================
// A vertical stack, top drawn at the top:  #stackdiag((1, 2, 3))  (3 is the top)
// =====================================================================
#let stackdiag(items, w: 1.0, h: 0.45, scale: 1, label: "top") = {
  cetz.canvas(length: scale * 1cm, {
    import cetz.draw: *
    let n = items.len()
    line((0, n * h + 0.1), (0, 0), (w, 0), (w, n * h + 0.1), stroke: 1pt + c-slate)
    for (i, v) in items.enumerate() {
      rect((0.05, i * h + 0.03), (w - 0.05, (i + 1) * h - 0.03), fill: if i == n - 1 { c-cinnamon } else { c-sulphur }, stroke: 0.6pt + c-slate)
      content((w / 2, i * h + h / 2), _t(str(v), size: 8pt, weight: "bold"))
    }
    if n > 0 {
      content((w + 0.5, (n - 1) * h + h / 2), anchor: "west", _t(label, size: 7.5pt, fill: c-cinnamon-ink, weight: "bold", font: _dmono))
      line((w + 0.48, (n - 1) * h + h / 2), (w + 0.05, (n - 1) * h + h / 2), stroke: 0.8pt + c-cinnamon-ink, mark: (end: "stealth", fill: c-cinnamon-ink, scale: 0.5))
    }
  })
}

// =====================================================================
// Graphs
//   #graph(
//     nodes: (A: (0, 0), B: (2, 1), C: (2, -1)),     positions in cm (before scale)
//     edges: (("A", "B", 4), ("A", "C", 2), ("B", "C")),   weight optional
//     directed: false,
//     hl: (("A", "C"),),          edges to highlight (MST / shortest-path tree)
//     hlnodes: ("A",),            vertices to highlight
//     dist: (A: "0", B: "4"),     small labels beside vertices (Dijkstra distances)
//   )
//   An edge may carry a 4th entry, a bend amount (e.g. 0.4), to draw it curved:
//   useful for a pair of opposite directed edges A→B and B→A.
// =====================================================================
#let graph(nodes: (:), edges: (), directed: false, hl: (), hlnodes: (), dim: (), dist: (:), r: 0.32, scale: 1) = {
  let is-hl(a, b) = hl.any(e => (e.at(0) == a and e.at(1) == b) or (not directed and e.at(0) == b and e.at(1) == a))
  cetz.canvas(length: scale * 1cm, {
    import cetz.draw: *
    for e in edges {
      let (a, b) = (e.at(0), e.at(1))
      let w = if e.len() > 2 { e.at(2) } else { none }
      let bend = if e.len() > 3 { e.at(3) } else { 0 }
      let pa = nodes.at(a)
      let pb = nodes.at(b)
      let on = is-hl(a, b)
      let col = if on { c-cinnamon-ink } else if dim.contains(a) or dim.contains(b) { luma(185) } else { c-slate.lighten(10%) }
      let th = if on { 2.2pt } else { 0.9pt }
      let mk = if directed { (end: "stealth", fill: col, scale: 0.8) } else { none }
      let mid = none
      if bend == 0 {
        let (p, q) = _trim(pa, pb, r, r + if directed { 0.02 } else { 0 })
        line(p, q, stroke: th + col, mark: mk)
        mid = ((pa.at(0) + pb.at(0)) / 2, (pa.at(1) + pb.at(1)) / 2)
      } else {
        let dx = pb.at(0) - pa.at(0)
        let dy = pb.at(1) - pa.at(1)
        let d = calc.sqrt(dx * dx + dy * dy)
        let ctrl = ((pa.at(0) + pb.at(0)) / 2 - dy / d * bend * 2, (pa.at(1) + pb.at(1)) / 2 + dx / d * bend * 2)
        let (p, _) = _trim(pa, ctrl, r, 0)
        let (_, q) = _trim(ctrl, pb, 0, r + 0.02)
        bezier(p, q, ctrl, stroke: th + col, mark: mk)
        mid = (0.25 * pa.at(0) + 0.5 * ctrl.at(0) + 0.25 * pb.at(0), 0.25 * pa.at(1) + 0.5 * ctrl.at(1) + 0.25 * pb.at(1))
      }
      if w != none {
        content(mid, box(fill: white, inset: 1.5pt, radius: 2pt, _t(str(w), size: 7.5pt, weight: "bold", fill: if on { c-cinnamon-ink } else { c-olive-ink })))
      }
    }
    for (name, p) in nodes {
      let fill = if hlnodes.contains(name) { c-cinnamon } else if dim.contains(name) { luma(235) } else { c-sulphur }
      circle(p, radius: r, fill: fill, stroke: 0.9pt + c-slate)
      content(p, _t(name, size: 8.5pt, weight: "bold"))
      if name in dist {
        content((p.at(0) + r * 0.75, p.at(1) + r * 0.75), anchor: "south-west", box(fill: c-slate, inset: 1.5pt, radius: 2pt, _t(dist.at(name), size: 6.5pt, fill: c-sulphur, weight: "bold")))
      }
    }
  })
}

// =====================================================================
// Growth rates: the curves from the course reference sheet on one set of axes
//   #growth()                 all six
//   #growth(only: ("n", "n^2"))
// =====================================================================
#let _growth-fns = (
  ("1", n => 1.0, rgb("#7d8a6b")),
  ("log n", n => calc.log(calc.max(n, 1), base: 2), c-olive),
  ("n", n => n, c-slate),
  ("n log n", n => n * calc.log(calc.max(n, 1), base: 2), c-cinnamon-ink),
  ("n²", n => n * n, c-red),
  ("2ⁿ", n => calc.pow(2.0, n), rgb("#6a3d7a")),
)
#let growth(only: none, w: 7.5, h: 4.6, nmax: 12, ymax: 60, scale: 1) = {
  cetz.canvas(length: scale * 1cm, {
    import cetz.draw: *
    line((0, 0), (w + 0.2, 0), stroke: 0.8pt + c-slate, mark: (end: "stealth", fill: c-slate, scale: 0.6))
    line((0, 0), (0, h + 0.2), stroke: 0.8pt + c-slate, mark: (end: "stealth", fill: c-slate, scale: 0.6))
    content((w + 0.25, 0), anchor: "west", _t[$n$ (input size)])
    content((0, h + 0.3), anchor: "south", _t[operations])
    for (name, f, col) in _growth-fns {
      if only == none or only.contains(name) or (name == "n²" and only.contains("n^2")) or (name == "2ⁿ" and only.contains("2^n")) {
        let pts = ()
        let last = none
        for k in range(0, 241) {
          let n = 0.05 + k * nmax / 240
          let y = f(n)
          if y > ymax { break }
          let p = (n / nmax * w, y / ymax * h)
          pts.push(p)
          last = p
        }
        if pts.len() > 1 { line(..pts, stroke: 1.3pt + col) }
        if last != none { content((last.at(0) + 0.08, last.at(1)), anchor: "west", _t(name, size: 7.5pt, fill: col, weight: "bold")) }
      }
    }
  })
}
