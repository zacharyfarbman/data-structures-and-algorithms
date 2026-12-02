#import "template.typ": *
#import "@preview/cetz:0.4.2"

#show: guide.with(
  title: "Graphs",
  subtitle: "Graph words, adjacency matrices and lists, Dijkstra's shortest paths, and minimum spanning trees with Kruskal and Prim",
  accent: c-unit-b,
  assessment: "Quiz 5 & Final",
  intro: callout("The quiz and the final", c-key)[
    *Quiz 5* is on paper, about 20 minutes. Expect to use the graph words correctly, draw the adjacency matrix and adjacency list of a graph, run *Dijkstra's algorithm as a table*, and build a *minimum spanning tree* with Kruskal's or Prim's algorithm, showing every step. The *final exam* asks the same kinds of questions. Its reference sheet prints the one-line summaries that appear in the "Memorize this" boxes in sections 5 and 6, so practise *using* them until they're automatic.

    Adapted in part from the Seneca DSA course notes (CC BY 2.5 Canada). The graphs and worked examples here are new.
  ],
)

// ---------------------------------------------------------------------
// Helpers for this guide
// ---------------------------------------------------------------------
// a crossed-out value, the way you update a table on paper
#let xo(body) = strike(stroke: 0.9pt + c-trap, body)

// Dijkstra table: rows are (vertex, distance, previous, known)
#let dtab(origin: "A", ..rows) = table(
  columns: (auto, auto, auto, auto),
  align: center + horizon,
  table.header[Vertex][Shortest distance from #origin][Previous vertex][Known],
  ..rows.pos().flatten(),
)

// a figure on the left, explanation on the right (left-aligned)
#let besides(a, b) = grid(columns: (auto, 1fr), column-gutter: 16pt, align: (center + horizon, left + horizon), a, b)

// small label text for hand-made drawings
#let lbl(body, size: 8pt, fill: c-slate, weight: "bold", font: sans) = text(font: font, size: size, fill: fill, weight: weight, [#body])

// An adjacency list drawn as an array of linked lists.
//   rows: (("A", ("B", "C")), ("B", ()), ...)       unweighted
//   rows: (("A", (("B", 2), ("C", 7))), ...)          weighted: each node holds (vertex, weight)
#let adjdiag(rows, kw: 0.5, ww: 0.42, h: 0.46, scale: 1, idx: true) = cetz.canvas(length: scale * 1cm, {
  import cetz.draw: *
  for (i, row) in rows.enumerate() {
    let (v, chain) = row
    let y = -i * (h + 0.16)
    if idx { content((-0.12, y + h / 2), anchor: "east", lbl(str(i), size: 7pt, fill: luma(120), weight: "regular")) }
    rect((0, y), (0.62, y + h), fill: c-sulphur, stroke: 0.8pt + c-slate)
    content((0.31, y + h / 2), lbl(v, size: 8.5pt))
    if chain.len() == 0 {
      content((0.75, y + h / 2), anchor: "west", lbl("None", size: 7pt, fill: luma(110), weight: "regular", font: ("JetBrainsMono NF", "JetBrains Mono", "Menlo", "DejaVu Sans Mono")))
    } else {
      let x = 0.62 + 0.4
      line((0.5, y + h / 2), (x, y + h / 2), stroke: 0.7pt + c-slate, mark: (end: "stealth", fill: c-slate, scale: 0.5))
      for (j, item) in chain.enumerate() {
        let weighted = type(item) == array
        let w = if weighted { kw + ww } else { kw }
        rect((x, y), (x + w, y + h), fill: white, stroke: 0.8pt + c-slate, radius: 0.04)
        if weighted {
          line((x + kw, y), (x + kw, y + h), stroke: 0.5pt + c-slate)
          content((x + kw / 2, y + h / 2), lbl(item.at(0), size: 8pt))
          content((x + kw + ww / 2, y + h / 2), lbl(str(item.at(1)), size: 7.5pt, fill: c-olive-ink))
        } else {
          content((x + w / 2, y + h / 2), lbl(item, size: 8pt))
        }
        if j < chain.len() - 1 {
          line((x + w, y + h / 2), (x + w + 0.3, y + h / 2), stroke: 0.7pt + c-slate, mark: (end: "stealth", fill: c-slate, scale: 0.5))
        }
        x += w + 0.3
      }
    }
  }
})

// adjacency matrix as a table, labels like the notes: A-0, B-1, ...
#let mtab(labels, rows, hl: ()) = {
  let head = ([],) + labels.enumerate().map(((i, l)) => [#l\-#i])
  let cells = ()
  for (i, r) in rows.enumerate() {
    cells.push(table.cell(fill: c-sulphur, text(font: sans, weight: "bold", size: 9pt, fill: c-slate)[#labels.at(i)\-#i]))
    for (j, v) in r.enumerate() {
      let on = hl.contains((i, j))
      cells.push(table.cell(fill: if on { c-cinnamon.lighten(40%) } else { none }, if v == 0 { text(fill: luma(150))[0] } else { strong(str(v)) }))
    }
  }
  table(columns: labels.len() + 1, align: center + horizon, inset: (x: 6pt, y: 4.5pt), table.header(..head), ..cells)
}

// ---- the graphs used in this guide ----
// G0: undirected, unweighted (sections 1, 2, 4)
#let g0n = (A: (0, 0), B: (1.6, 1), C: (1.6, -1), D: (3.4, 1), E: (3.4, -1), F: (5, 0), G: (6.6, 0))
#let g0e = (("A", "B"), ("A", "C"), ("B", "C"), ("B", "D"), ("C", "E"), ("D", "E"), ("D", "F"), ("E", "F"), ("F", "G"))
// W: four cities, undirected and directed
#let wn = (A: (0, 0), B: (2, 0.9), C: (2, -0.9), D: (4, 0))
// V1: a small digraph for paths, cycles and degrees
#let v1n = (A: (0, 0), B: (2, 1), C: (2, -1), D: (4, 1), E: (4, -1))
#let v1e = (("A", "B"), ("B", "C"), ("C", "A"), ("B", "D"), ("D", "E"), ("C", "E"))
// U: undirected, unweighted (representation)
#let un = (A: (0, 0), B: (2, 1), C: (2, -1), D: (4, 1), E: (4, -1))
#let ue = (("A", "B"), ("A", "C"), ("B", "C"), ("B", "D"), ("C", "E"), ("D", "E"))
// R: directed, weighted (representation)
#let rn = (A: (0, 0), B: (2, 1.2), C: (2, -1.2), D: (4, 1.2), E: (4, -1.2))
#let re = (("A", "B", 2), ("A", "C", 7), ("B", "C", 3), ("B", "D", 4), ("C", "D", 6), ("C", "E", 1), ("E", "D", 5))
// D1: Dijkstra's main worked example (undirected)
#let d1n = (A: (0, 0), B: (2, 1.2), C: (2, -1.2), D: (4, 1.2), E: (4, -1.2), F: (6, 0))
#let d1e = (("A", "B", 4), ("A", "C", 1), ("B", "C", 2), ("B", "D", 5), ("C", "E", 8), ("D", "E", 3), ("D", "F", 6), ("E", "F", 2))
#let d1(known: (), prev: (), dist: (:), scale: 0.9) = graph(nodes: d1n, edges: d1e, hlnodes: known, hl: prev, dist: dist, scale: scale)
// D2: a directed Dijkstra example
#let d2n = (A: (0, 0), B: (2, 1.2), C: (2, -1.2), D: (4, 1.2), E: (4, -1.2), F: (6, 0), G: (0, -2.2))
#let d2e = (("A", "B", 6), ("A", "C", 2), ("C", "B", 3), ("B", "D", 4), ("D", "C", 1), ("C", "E", 8), ("D", "F", 3), ("E", "F", 1), ("G", "A", 2), ("G", "C", 1))
// M1: the MST worked example (Kruskal and Prim)
#let m1n = (A: (0, 0), B: (1.8, 1.4), C: (1.8, -1.4), G: (3.4, 0), D: (5.0, 1.4), E: (5.0, -1.4), F: (6.8, 0))
#let m1e = (("A", "B", 6), ("A", "C", 3), ("B", "C", 9), ("B", "G", 5), ("C", "G", 2), ("B", "D", 11), ("C", "E", 7), ("G", "E", 1), ("D", "E", 10), ("D", "F", 4), ("E", "F", 8))
#let m1(hl: (), hlnodes: (), scale: 1, r: 0.32) = graph(nodes: m1n, edges: m1e, hl: hl, hlnodes: hlnodes, scale: scale, r: r)
#let m1s(hl: (), hlnodes: ()) = m1(hl: hl, hlnodes: hlnodes, scale: 0.6, r: 0.44)
// P1, P2, P3: practice graphs (section 7)
#let p1n = (A: (0, 0), B: (2, 1.3), C: (2, -1.3), D: (4, 1.3), E: (4, -1.3), F: (6, 1.3), G: (6, -1.3))
#let p1e = (("A", "B", 2), ("A", "C", 6), ("B", "C", 3), ("B", "D", 8), ("C", "E", 4), ("D", "E", 1), ("B", "E", 9), ("D", "F", 3), ("E", "G", 7), ("F", "G", 2))
#let p2n = (A: (0, 1.2), B: (2.2, 1.2), C: (4.4, 1.2), D: (0, -1), E: (2.2, -1), F: (4.4, -1))
#let p2e = (("A", "B", 5), ("B", "C", 2), ("D", "E", 7), ("E", "F", 1), ("A", "D", 6), ("B", "E", 3), ("C", "F", 4), ("A", "E", 8), ("C", "E", 9))
#let p3n = (A: (0, 0), B: (2, 0.9), C: (2, -0.9), D: (4, 0.9), E: (4, -0.9))
#let p3e = (("A", "B"), ("A", "C"), ("C", "B"), ("B", "D"), ("D", "C"), ("D", "E"), ("E", "C"))

= What a graph is

A *graph* is a set of *vertices* (the things) and a set of *edges* (the connections between them). Graphs model data where the *relationships* matter: flight routes between airports, who follows whom on social media, roads between towns, which courses are prerequisites for which.

#fig(graph(nodes: g0n, edges: g0e), caption: [A graph with 7 vertices and 9 edges])

#key[
  Formally, a graph is $G = (V, E)$: a set of vertices $V = {v_1, v_2, v_3, ...}$ and a set of edges $E = {e_1, e_2, e_3, ...}$. Each edge connects a pair of vertices $(u, v)$ with $u, v in V$.

  For the graph above: $V = {A, B, C, D, E, F, G}$ and $E = {(A,B), (A,C), (B,C), (B,D), (C,E), (D,E), (D,F), (E,F), (F,G)}$. We write $|V| = 7$ and $|E| = 9$ for the number of vertices and edges.
]

== Vertices and edges

A *vertex* (plural *vertices*; some people say *node*) represents an object. If you model an airline, each airport is a vertex. The labels A, B, C are only names for the drawing. In a program, vertices are usually just numbered $0, 1, 2, ...$, and the rest of the information about each object (airport code, city, ...) is stored in a separate table.

An *edge* represents a connection between two vertices: a flight route between two airports.

== Weights and directions

Edges can carry two extra pieces of information.

- A *weight* (or *cost*): a number on the edge, such as the distance between two cities or the price of a flight. A graph with weights is a *weighted graph*.
- A *direction*: an arrow. A graph whose edges have directions is a *directed graph*, or *digraph*. An edge $(u, v)$ in a digraph goes *from* $u$ *to* $v$ only.

#side(
  fig(graph(nodes: wn, edges: (("A", "B", 5), ("A", "C", 3), ("B", "C", 1), ("B", "D", 4), ("C", "D", 6)), scale: 0.9), caption: [Weighted, undirected: every road works both ways]),
  fig(graph(nodes: wn, edges: (("A", "B", 5), ("C", "A", 3), ("B", "C", 1), ("B", "D", 4), ("D", "C", 6)), directed: true, scale: 0.9), caption: [Weighted and directed (a digraph): one-way roads]),
)

In the undirected graph you can travel A to C and C to A, both costing 3. In the digraph there is an edge from C to A, but *no* edge from A to C.

#trap[
  In a digraph, $(u, v)$ and $(v, u)$ are *different* edges. Only follow an arrow in the direction it points. Reading arrows backwards is the most common mistake in matrices, lists and Dijkstra tables.
]

#selftest[
  #q[What two sets make up a graph $G = (V, E)$, and what does each element of $E$ describe?][$V$ is the set of vertices and $E$ is the set of edges. Each edge is a pair $(u, v)$ of vertices from $V$ that it connects.]
  #q[You model a city's bus network: stops, and the bus trips between neighbouring stops, which take different numbers of minutes. Some streets are one-way. What are the vertices, the edges and the weights? Is the graph directed?][Vertices: the bus stops. Edges: the trips between neighbouring stops. Weights: minutes for each trip. It's directed, because one-way streets mean a trip from X to Y doesn't guarantee a trip from Y to X.]
  #q[In the digraph in section 1.2, list every edge that leaves B, and every edge that arrives at C.][Leaving B: $(B, C)$ weight 1 and $(B, D)$ weight 4. Arriving at C: $(B, C)$ weight 1 and $(D, C)$ weight 6.]
]

= Graph vocabulary

Tests use these words without explaining them. Learn each one with a picture.

#fig(graph(nodes: v1n, edges: v1e, directed: true), caption: [The digraph used for the examples in this section])

== Adjacent, paths and cycles

#table(
  columns: (auto, 1fr, 1fr),
  table.header[Word][Meaning][Example in the digraph above],
  [*adjacent*], [B is adjacent to A if there is an edge *from A to B*. In a digraph, B adjacent to A does not mean A is adjacent to B.], [B is adjacent to A. A is *not* adjacent to B (no edge B → A).],
  [*edge weight* / *edge cost*], [The value stored on an edge.], [This graph has no weights.],
  [*path*], [An ordered sequence of vertices where an edge exists between each consecutive pair.], [A, B, D, E is a path. A, D, E is *not*: there's no edge A → D.],
  [*simple path*], [A path where every vertex is distinct (no repeats).], [A, B, D, E is simple. A, B, C, A, B is not.],
  [*path length*], [The number of *edges* in the path.], [A, B, D, E has length 3.],
  [*cycle*], [A path that starts and ends at the same vertex.], [A, B, C, A is a cycle of length 3.],
)

#trap[
  *Path length counts edges, not weights.* A path A, B, D in a weighted graph has length 2 whatever its weights add up to. When a question wants the sum of the weights, it says *cost*, *weight* or *distance* of the path.
]

== Degree

The *degree* of a vertex in an undirected graph is the number of edges that touch it. In a digraph, we count the two directions separately:

- *in-degree*: the number of edges coming *into* the vertex (arrows pointing at it)
- *out-degree*: the number of edges going *out of* the vertex (arrows leaving it)

#side(
  table(
    columns: 3, align: center,
    table.header[Vertex][In-degree][Out-degree],
    [A], [1], [1],
    [B], [1], [2],
    [C], [1], [2],
    [D], [1], [1],
    [E], [2], [0],
    [*Total*], [*6*], [*6*],
  ),
  table(
    columns: 2, align: center,
    table.header[Vertex (graph in §1)][Degree],
    [A], [2], [B], [3], [C], [3], [D], [3], [E], [3], [F], [3], [G], [1],
    [*Total*], [*18*],
  ),
)

#tip[
  A quick check for your counts. In a digraph, every edge adds 1 to one in-degree and 1 to one out-degree, so *both columns add up to $|E|$* (6 above). In an undirected graph, every edge touches two vertices, so *the degrees add up to $2|E|$* (18 = 2 × 9 above).
]

== Connected graphs

- An *undirected* graph is *connected* if there is a path between every pair of vertices.
- A digraph is *strongly connected* if there is a path from every vertex to every other vertex, following the arrows.
- A digraph is *weakly connected* if it would be connected after you remove the directions (treat every arrow as a two-way edge).

The digraph at the top of this section is *weakly* connected but *not strongly* connected: E has out-degree 0, so you can't get from E to anywhere.

#fig(graph(nodes: (A: (0, 0.8), B: (1.4, 0.8), C: (0.7, -0.5), D: (2.8, 0.8), E: (2.8, -0.5), F: (4.2, 0.15)), edges: (("A", "B"), ("B", "C"), ("C", "A"), ("D", "E"))), caption: [Not connected: three separate pieces, {A, B, C}, {D, E} and {F}])

Each separate piece is called a *connected component*. The graph above has 3 components. (F, with degree 0, is a component on its own.)

== Special kinds of graph

The notes use the words *sparse* and *dense* when choosing how to store a graph (section 3). The other words below are standard and make questions shorter.

#side(
  fig(graph(nodes: (A: (0, 0), B: (1.6, 0.9), C: (1.6, -0.9), D: (3.2, 0), E: (4.8, 0)), edges: (("A", "B"), ("A", "C"), ("B", "D"), ("C", "D"), ("D", "E")), directed: true, scale: 0.85), caption: [A DAG: no way to follow arrows back to where you started]),
  fig(graph(nodes: (A: (0, 0), B: (2.4, 0), C: (1.2, 2.0), D: (1.2, 0.7)), edges: (("A", "B"), ("A", "C"), ("A", "D"), ("B", "C"), ("B", "D"), ("C", "D")), scale: 0.85), caption: [The complete graph on 4 vertices: 6 edges]),
)

#table(
  columns: (auto, 1fr),
  table.header[Word][Meaning],
  [*DAG*], [*Directed acyclic graph*: a digraph with no cycles. Course prerequisites form a DAG (if A must come before B, B can't also come before A).],
  [*complete graph*], [Every pair of vertices is joined by an edge. An undirected complete graph on $n$ vertices has $n(n-1)/2$ edges. That's the most an undirected graph can have (without loops or repeated edges). A digraph can have up to $n(n-1)$.],
  [*sparse*], [Few edges compared with the maximum: $|E|$ is closer to $|V|$ than to $|V|^2$. Road maps and social networks are sparse.],
  [*dense*], [Many edges, close to the maximum: $|E|$ is close to $|V|^2$.],
  [*tree*], [A connected undirected graph with no cycles. A tree on $n$ vertices has exactly $n - 1$ edges (section 6).],
)

#selftest[
  #q[In the digraph at the top of section 2, is C, E a path? Is A, C, E? Give the length of the longest *simple* path that starts at A.][C, E is a path (edge C → E). A, C, E is *not* a path: there's no edge A → C (the edge goes C → A). Longest simple path from A: A, B, C, E or A, B, D, E, both of length 3.]
  #q[Give the in-degree and out-degree of every vertex of the digraph in section 1.2 (the one-way roads).][A: in 1 (from C), out 1. B: in 1, out 2. C: in 2 (from B and D), out 1. D: in 1, out 1. Each column adds up to 5 = $|E|$.]
  #q[An undirected graph has 6 vertices with degrees 3, 2, 2, 1, 3, 3. How many edges does it have?][The degrees add up to $2|E|$: $3+2+2+1+3+3 = 14$, so $|E| = 7$.]
  #q[What is the maximum number of edges in an undirected graph with 10 vertices? In a digraph with 10 vertices?][Undirected: $10 dot 9 / 2 = 45$. Directed: $10 dot 9 = 90$.]
  #q[In the DAG of section 2.4, would adding the edge E → B keep it a DAG? What about adding A → E?][E → B creates the cycle B, D, E, B, so it's no longer a DAG. A → E doesn't create a cycle (nothing leads back to A), so it stays a DAG.]
  #q[Explain the difference between strongly and weakly connected using a two-vertex example.][With only the edge A → B: you can go from A to B but not back, so it's not strongly connected. Ignoring the direction there's a path between them, so it's weakly connected. Adding B → A makes it strongly connected.]
]

= Storing a graph

There are two standard ways to store a graph in a program: an *adjacency matrix* and an *adjacency list*. You must be able to draw both by hand, for directed and undirected, weighted and unweighted graphs.

#side(
  fig(graph(nodes: un, edges: ue, scale: 0.85), caption: [U: undirected, unweighted]),
  fig(graph(nodes: rn, edges: re, directed: true, scale: 0.85), caption: [R: directed, weighted]),
)

== Adjacency matrix

An adjacency matrix is a 2-dimensional array with one row and one column per vertex. Give each vertex an index (A-0, B-1, C-2, ...). Then `matrix[i][j]` says whether there's an edge *from* vertex `i` *to* vertex `j`: *1* for an edge and *0* for no edge.

#besides(
  mtab(("A", "B", "C", "D", "E"), ((0, 1, 1, 0, 0), (1, 0, 1, 1, 0), (1, 1, 0, 0, 1), (0, 1, 0, 0, 1), (0, 0, 1, 1, 0))),
  [
    The matrix for *U*.
    - Row B: B touches A, C and D, so columns A, C, D hold 1.
    - An undirected edge goes both ways, so $(B, D)$ puts a 1 in row B column D *and* in row D column B. The matrix of an undirected graph is *symmetric* about its diagonal.
    - The diagonal is 0: no vertex has an edge to itself.
  ],
)

#key[
  *Is there an edge from u to v?* Look at one cell: `matrix[u][v]`. That's $O(1)$, the matrix's big strength.
]

== Adjacency list

An adjacency list is an *array of linked lists*, one list per vertex. Vertex `i`'s list holds a node for every vertex adjacent to `i`. (In Python, a list of lists or a dictionary of lists does the same job.)

#besides(
  adjdiag((("A", ("B", "C")), ("B", ("A", "C", "D")), ("C", ("A", "B", "E")), ("D", ("B", "E")), ("E", ("C", "D")))),
  [
    The adjacency list for *U*.
    - Each undirected edge appears *twice*: $(B, D)$ is in B's list and in D's list.
    - The order inside a list doesn't matter. Write them alphabetically on a test so they're easy to mark.
    - The length of a vertex's list is its degree.
  ],
)

#key[
  *Which vertices can I reach directly from v?* Walk v's list: you only touch v's real neighbours. With a matrix you'd scan a whole row of $|V|$ cells, mostly zeros.
]

== Weighted and directed versions

For a *weighted* graph, the matrix cell holds the *weight* instead of 1, and each list node stores the weight *as well as* the vertex. For a *directed* graph, an edge $(u, v)$ goes in row u (or u's list) *only*.

#side(
  mtab(("A", "B", "C", "D", "E"), ((0, 2, 7, 0, 0), (0, 0, 3, 4, 0), (0, 0, 0, 6, 1), (0, 0, 0, 0, 0), (0, 0, 0, 5, 0))),
  fig(adjdiag((("A", (("B", 2), ("C", 7))), ("B", (("C", 3), ("D", 4))), ("C", (("D", 6), ("E", 1))), ("D", ()), ("E", (("D", 5),))))),
)

Both of these store graph *R*. Read row C of the matrix as "from C": C → D costs 6 and C → E costs 1. Column D lists the edges *into* D (from B, C and E), so D's in-degree is 3. D has an empty list: no edges leave D.

#trap[
  - *Rows are "from", columns are "to".* For the edge B → D, the 4 goes in row B, column D, *not* row D. Only an undirected graph gets both.
  - *A row sum is not always the degree.* In an unweighted matrix, row i's sum is the out-degree of i (the degree, if undirected). In a weighted matrix, you count the *non-zero* cells instead.
  - With weights, a 0 cell means "no edge". That's fine as long as no real edge has weight 0. (Some books store ∞ or `None` instead for that reason.)
]

== Matrix or list?

#table(
  columns: (auto, 1fr, 1fr),
  table.header[][Adjacency matrix][Adjacency list],
  [Memory], [$O(|V|^2)$, even if there are few edges], [$O(|V| + |E|)$],
  [Is there an edge u → v?], [$O(1)$: one cell], [$O("out-degree of" u)$: walk u's list, up to $O(|V|)$],
  [List all neighbours of v], [$O(|V|)$: scan the whole row], [$O("degree of" v)$: only the real neighbours],
  [Add an edge], [$O(1)$], [$O(1)$ (add a node to the front of the list)],
  [Best for], [*dense* graphs, many "are these connected?" questions], [*sparse* graphs, algorithms that visit neighbours (Dijkstra, Prim, BFS, DFS)],
)

#key[
  The notes put it in one line each. A matrix is a good representation if the graph is *dense*, and gives an $O(1)$ answer to "are these two connected?". It's bad for a *sparse* graph, because most of its cells are 0. A list is much better for a *sparse* graph and answers "which vertices are directly reachable from this one?" well, but it takes longer to check whether two given vertices are connected.
]

*Example.* A social network has 1 000 000 users, each with about 200 friends. A matrix needs $10^6 times 10^6 = 10^12$ cells, almost all of them 0. An adjacency list needs about $10^6 + 2 times 10^8$ entries (each friendship stored twice). The list is about 5 000 times smaller.

The 5-step analysis shows where the matrix's $|V|^2$ comes from. Counting the edges of a digraph means checking every cell:

#analysis(
  vars: [Let $n$ represent the number of vertices (the matrix is $n times n$). Let $T(n)$ represent the number of operations to count the edges, in the worst case (every cell non-zero).],
  code: ```python
def count_edges(matrix):
    n = len(matrix)                 # 2   (call + assignment)
    count = 0                       # 1
    for i in range(n):              # n + 1
        for j in range(n):          # n(n + 1)
            if matrix[i][j] != 0:   # n^2
                count += 1          # 2n^2  (worst case: always true)
    return count                    # 1
```,
  expr: $T(n) = 2 + 1 + (n + 1) + n(n + 1) + n^2 + 2n^2 + 1$,
  simplify: $ T(n) &= 3 + n + 1 + n^2 + n + n^2 + 2n^2 + 1 \ &= 4n^2 + 2n + 5 $,
  result: [$T(n)$ is $O(n^2)$. With an adjacency list, the same job only walks the real edges: $O(|V| + |E|)$.],
)

== Graphs in Python

The course notes describe the two structures but don't fix one Python version. These are the simplest ones, and the trainer's coding questions use them.

```python
# adjacency list: a dictionary, vertex -> list of neighbours
graph_u = {
    "A": ["B", "C"],
    "B": ["A", "C", "D"],
    "C": ["A", "B", "E"],
    "D": ["B", "E"],
    "E": ["C", "D"],
}
# weighted and directed: each entry is a (neighbour, weight) tuple
graph_r = {
    "A": [("B", 2), ("C", 7)],
    "B": [("C", 3), ("D", 4)],
    "C": [("D", 6), ("E", 1)],
    "D": [],
    "E": [("D", 5)],
}
```

Building an adjacency list from a list of edges:

```python
def build_adj_list(vertices, edges, directed=False):
    adj = {}
    for v in vertices:
        adj[v] = []                 # every vertex gets a list, even with no edges
    for (u, v) in edges:
        adj[u].append(v)
        if not directed:
            adj[v].append(u)        # undirected: store the edge both ways
    return adj
```

Building an adjacency matrix, and the two "is there an edge?" checks:

```python
def build_matrix(vertices, edges):  # edges are (u, v, weight); directed
    n = len(vertices)
    matrix = [[0] * n for i in range(n)]
    index = {}
    for i in range(n):
        index[vertices[i]] = i      # "A" -> 0, "B" -> 1, ...
    for (u, v, w) in edges:
        matrix[index[u]][index[v]] = w
    return matrix

def has_edge_matrix(matrix, i, j):  # O(1)
    return matrix[i][j] != 0

def has_edge_list(adj, u, v):       # O(out-degree of u)
    for x in adj[u]:
        if x == v:
            return True
    return False
```

#compare(
  ```python
  matrix = [[0] * n] * n
  matrix[0][1] = 5
  # every row changed: the n rows
  # are the SAME list object
  ```,
  ```python
  matrix = [[0] * n for i in range(n)]
  matrix[0][1] = 5
  # only row 0 changed: the
  # comprehension makes n new lists
  ```,
)

Degree and in-degree from an adjacency list:

```python
def degree(adj, v):          # undirected: degree; directed: out-degree
    return len(adj[v])

def in_degree(adj, v):       # directed: count the lists that contain v
    count = 0
    for u in adj:
        for x in adj[u]:
            if x == v:
                count += 1
    return count
```

#selftest[
  #q[Draw the adjacency matrix and the adjacency list of the *weighted, undirected* city graph in section 1.2 (A–B 5, A–C 3, B–C 1, B–D 4, C–D 6).][
    #mtab(("A", "B", "C", "D"), ((0, 5, 3, 0), (5, 0, 1, 4), (3, 1, 0, 6), (0, 4, 6, 0)))
    #adjdiag((("A", (("B", 5), ("C", 3))), ("B", (("A", 5), ("C", 1), ("D", 4))), ("C", (("A", 3), ("B", 1), ("D", 6))), ("D", (("B", 4), ("C", 6)))))
    The matrix is symmetric and every edge appears in two lists.
  ]
  #q[In the matrix of graph R (section 3.3), what does column C tell you? What does row D tell you?][Column C lists the edges *into* C: from A (7) and from B (3), so C's in-degree is 2. Row D is all zeros: no edges leave D (out-degree 0).]
  #q[A road map of Ontario has 5 000 towns, and each town connects to 3 or 4 others. Which representation would you use, and why?][An adjacency list. The graph is sparse ($|E|$ is about 9 000, far below $5000^2 = 25$ million cells), so a matrix wastes almost all its memory on zeros. A list uses $O(|V| + |E|)$ memory, and it lists a town's neighbours in time proportional to its degree.]
  #q[What is the run time of "is there an edge from u to v?" with each representation?][Matrix: $O(1)$, one cell lookup. List: walk u's list, $O("out-degree of" u)$, which is $O(|V|)$ in the worst case.]
  #q[What's wrong with `matrix = [[0] * n] * n`?][It creates *one* row list and `n` references to it. Setting `matrix[0][1] = 5` changes "every row". Use `[[0] * n for i in range(n)]`.]
  #q[Write `out_degrees(adj)` that returns a dictionary mapping each vertex of a directed adjacency list to its out-degree.][
    ```python
    def out_degrees(adj):
        result = {}
        for v in adj:
            result[v] = len(adj[v])
        return result
    ```
  ]
]

= Visiting every vertex: BFS and DFS

The graph notes only name these two walks (Kruskal's section mentions using a BFS or DFS to find connected components). They are here because they're the simplest real code on an adjacency list, and breadth-first uses the same queue idea as `breadth_first_print` on the final reference sheet. We use graph G0 from section 1, with every list in alphabetical order:

#side(
  fig(graph(nodes: g0n, edges: g0e, scale: 0.75)),
  fig(adjdiag((("A", ("B", "C")), ("B", ("A", "C", "D")), ("C", ("A", "B", "E")), ("D", ("B", "E", "F")), ("E", ("C", "D", "F")), ("F", ("D", "E", "G")), ("G", ("F",))), scale: 0.85, idx: false)),
)

== Breadth-first search (BFS)

Visit the start, then everything 1 edge away, then everything 2 edges away, and so on. A *queue* (FIFO) holds the vertices waiting to be visited. Mark a vertex as visited when you *put it in* the queue, so it never goes in twice.

```python
import queue

def breadth_first(adj, start):
    visited = {start: True}
    the_queue = queue.Queue()
    the_queue.put(start)
    while not the_queue.empty():
        curr = the_queue.get()
        print(curr, end=" ")
        for nb in adj[curr]:
            if nb not in visited:
                visited[nb] = True
                the_queue.put(nb)
```

#table(
  columns: (auto, auto, 1fr, auto),
  align: (center, center, left, left),
  table.header[Take out][Print][Neighbours (new ones go in the queue)][Queue afterwards],
  [–], [], [start: put A], [A],
  [A], [A], [B new, C new], [B C],
  [B], [B], [A seen, C seen, D new], [C D],
  [C], [C], [A, B seen, E new], [D E],
  [D], [D], [B, E seen, F new], [E F],
  [E], [E], [C, D, F seen], [F],
  [F], [F], [D, E seen, G new], [G],
  [G], [G], [F seen], [(empty)],
)

BFS from A prints `A B C D E F G`.

== Depth-first search (DFS)

Go as deep as you can along one path before backing up, like a preorder walk of a tree. The recursion (the call stack) remembers where to back up to. The course style uses a public function that calls a recursive helper:

```python
def depth_first(adj, start):
    visited = {}
    dfs_visit(adj, start, visited)

def dfs_visit(adj, v, visited):
    visited[v] = True
    print(v, end=" ")
    for nb in adj[v]:
        if nb not in visited:
            dfs_visit(adj, nb, visited)
```

From A: visit A, then A's first unvisited neighbour B, then B's first unvisited neighbour C, then C's: E, then E's: D, then D's: F, then F's: G. Every call then returns. DFS from A prints `A B C E D F G`.

#trap[
  BFS and DFS orders depend on the *order of the neighbours in each list*. A test will tell you the order (usually alphabetical). With a different order you get a different, equally valid, answer.
]

== Counting connected components

Start a DFS (or BFS) from any unvisited vertex: it marks that vertex's whole component. Count how many times you have to start one.

```python
def count_components(adj):
    visited = {}
    count = 0
    for v in adj:
        if v not in visited:
            count += 1
            mark(adj, v, visited)   # marks everything reachable from v
    return count

def mark(adj, v, visited):
    visited[v] = True
    for nb in adj[v]:
        if nb not in visited:
            mark(adj, nb, visited)
```

Each vertex is visited once and each list is walked once, so both walks and the component count are $O(|V| + |E|)$ with an adjacency list.

#selftest[
  #q[Give the BFS order and the DFS order of G0 starting at D (lists in alphabetical order).][BFS from D: `D B E F A C G` (D's neighbours B, E, F go in first, then B adds A and C, then F adds G). DFS from D: `D B A C E F G` (D → B → A → C (A's next unvisited) → E (C's next unvisited) → F (E's next unvisited) → G).]
  #q[Why does BFS mark a vertex visited when it goes *into* the queue, not when it comes out?][Otherwise a vertex can be added to the queue several times, once by each neighbour that sees it before it's taken out. It would then be printed more than once.]
  #q[How many times does `count_components` return for the graph in section 2.3 (A–B, B–C, C–A, D–E, and F alone)?][3: one DFS starts at A (marks A, B, C), one at D (marks D, E), one at F.]
]

= Dijkstra's shortest path

== The idea

Dijkstra's algorithm finds the *shortest path from one vertex (the origin) to every other vertex* in a weighted graph. It is a *greedy* algorithm: at every step it makes the choice that looks best right now (the closest vertex it hasn't finished yet) and builds on it. It never goes back to change a finished vertex.

#remember[
  *Dijkstra's Shortest Path* (final reference sheet):
  - Finds shortest path from an origin node to every other node
  - Always use *total weight to origin node* when determining cost
]

In words, the notes describe it like this:
+ Start at the chosen vertex (the origin, $v_1$).
+ Store the cost of travelling to each vertex that can be reached directly from $v_1$.
+ Next, look at the vertex that is least costly to reach from $v_1$ (call it $v_2$).
+ For each vertex reachable from $v_2$, find the *total* cost to it starting from $v_1$ (not just the cost from $v_2$). Update the stored cost if this one is lower.
+ Pick the next lowest cost and continue.

== The table

You track the algorithm in a table with *one row per vertex* and four columns:

#table(
  columns: (auto, 1fr),
  table.header[Column][What it holds],
  [*Vertex*], [The vertex's name.],
  [*Shortest distance from A*], [The *total* distance from the origin along the best path found *so far*. Starts at ∞ (no path known yet), except the origin, which is 0.],
  [*Previous vertex*], [The vertex just before this one on that best path. Follow these back to rebuild the path.],
  [*Known*], [`true` once the vertex's shortest distance is final. Starts `false` everywhere.],
)

At the start, we don't know which vertices are reachable from A, so every distance is ∞ except A's:

#align(center, dtab(
  ([A], [0], [], [false]),
  ([B], [∞], [], [false]),
  ([C], [∞], [], [false]),
  ([D], [∞], [], [false]),
  ([E], [∞], [], [false]),
  ([F], [∞], [], [false]),
))

== The algorithm

Repeat until every reachable vertex is known:

+ Pick the *unknown* vertex with the *smallest* distance. Call it u.
+ Mark u *known*.
+ For each *unknown* neighbour v of u, work out the total $"new" = "dist"(u) + w(u, v)$.
+ If $"new" < "dist"(v)$: cross out dist(v) and write new; cross out previous(v) and write u.

#key[
  - The vertex you pick is the one with the smallest distance among those still marked `false`. Its distance is now *final*: every other route to it would go through a vertex that's at least as far away already.
  - You only *update* when the new total is *strictly smaller*. Equal or bigger: leave the row alone.
  - Known vertices are never updated again.
  - The notes say that in a real implementation you'd keep the unknown vertices in a *priority queue* (a min-heap) and remove the smallest each time, skipping it if it's already known.
]

== Worked example

Find the shortest distance from A to every vertex of this undirected graph.

#fig(graph(nodes: d1n, edges: d1e), caption: [Graph D1])

In the pictures below, *orange vertices are known*, the *black tags* show the current distance, and *thick edges* show each vertex's current "previous" link.

=== Step 1: expand A (distance 0)

A is the only vertex with a finite distance. Its neighbours are B and C.
- B: $0 + 4 = 4 < infinity$, so B becomes 4 with previous A.
- C: $0 + 1 = 1 < infinity$, so C becomes 1 with previous A.
Mark A known.

#block(breakable: false, side(
  d1(known: ("A",), prev: (("A", "B"), ("A", "C")), dist: (A: "0", B: "4", C: "1")),
  dtab(([A], [0], [], [*true*]), ([B], [*4*], [*A*], [false]), ([C], [*1*], [*A*], [false]), ([D], [∞], [], [false]), ([E], [∞], [], [false]), ([F], [∞], [], [false])),
))

=== Step 2: expand C (distance 1)

The unknown vertices are B (4), C (1), D, E, F (∞). The smallest is C. Its unknown neighbours are B and E (A is known: skip it).
- B: $1 + 2 = 3 < 4$, so B *drops to 3*, previous C. Going A → C → B is cheaper than the direct edge A → B.
- E: $1 + 8 = 9 < infinity$, so E becomes 9, previous C.
Mark C known.

#block(breakable: false, side(
  d1(known: ("A", "C"), prev: (("A", "C"), ("C", "B"), ("C", "E")), dist: (A: "0", B: "3", C: "1", E: "9")),
  dtab(([A], [0], [], [true]), ([B], [*3*], [*C*], [false]), ([C], [1], [A], [*true*]), ([D], [∞], [], [false]), ([E], [*9*], [*C*], [false]), ([F], [∞], [], [false])),
))

=== Step 3: expand B (distance 3)

Unknown: B (3), D (∞), E (9), F (∞). Smallest: B. Its only unknown neighbour is D (A and C are known).
- D: $3 + 5 = 8 < infinity$, so D becomes 8, previous B.
Mark B known.

#block(breakable: false, side(
  d1(known: ("A", "C", "B"), prev: (("A", "C"), ("C", "B"), ("C", "E"), ("B", "D")), dist: (A: "0", B: "3", C: "1", D: "8", E: "9")),
  dtab(([A], [0], [], [true]), ([B], [3], [C], [*true*]), ([C], [1], [A], [true]), ([D], [*8*], [*B*], [false]), ([E], [9], [C], [false]), ([F], [∞], [], [false])),
))

=== Step 4: expand D (distance 8)

Unknown: D (8), E (9), F (∞). Smallest: D. Its unknown neighbours are E and F.
- E: $8 + 3 = 11$. That is *not* smaller than 9, so E stays 9 with previous C.
- F: $8 + 6 = 14 < infinity$, so F becomes 14, previous D.
Mark D known.

#block(breakable: false, side(
  d1(known: ("A", "C", "B", "D"), prev: (("A", "C"), ("C", "B"), ("C", "E"), ("B", "D"), ("D", "F")), dist: (A: "0", B: "3", C: "1", D: "8", E: "9", F: "14")),
  dtab(([A], [0], [], [true]), ([B], [3], [C], [true]), ([C], [1], [A], [true]), ([D], [8], [B], [*true*]), ([E], [9], [C], [false]), ([F], [*14*], [*D*], [false])),
))

=== Step 5: expand E (distance 9)

Unknown: E (9), F (14). Smallest: E. Its only unknown neighbour is F.
- F: $9 + 2 = 11 < 14$, so F *drops to 11*, previous E.
Mark E known.

#block(breakable: false, side(
  d1(known: ("A", "C", "B", "D", "E"), prev: (("A", "C"), ("C", "B"), ("C", "E"), ("B", "D"), ("E", "F")), dist: (A: "0", B: "3", C: "1", D: "8", E: "9", F: "11")),
  dtab(([A], [0], [], [true]), ([B], [3], [C], [true]), ([C], [1], [A], [true]), ([D], [8], [B], [true]), ([E], [9], [C], [*true*]), ([F], [*11*], [*E*], [false])),
))

=== Step 6: expand F (distance 11)

F is the only unknown vertex left. It has no unknown neighbours. Mark F known. Every vertex is known, so we're done.

#block(breakable: false, side(
  d1(known: ("A", "B", "C", "D", "E", "F"), prev: (("A", "C"), ("C", "B"), ("C", "E"), ("B", "D"), ("E", "F")), dist: (A: "0", B: "3", C: "1", D: "8", E: "9", F: "11")),
  dtab(([A], [0], [], [true]), ([B], [3], [C], [true]), ([C], [1], [A], [true]), ([D], [8], [B], [true]), ([E], [9], [C], [true]), ([F], [11], [E], [*true*])),
))

The vertices became known in the order *A, C, B, D, E, F*: always in increasing order of distance (0, 1, 3, 8, 9, 11). The thick edges in the last picture form the *shortest-path tree* from A.

== On paper: one table, crossing out

On a test you don't redraw the table six times. Draw it *once* and, when a value changes, *cross out the old value and write the new one beside it*. When a vertex becomes known, cross out `false` and write `true` (or a tick). The marker can see every step.

#align(center, dtab(
  ([A], [0], [], [#xo[false] true]),
  ([B], [#xo[∞] #xo[4] 3], [#xo[A] C], [#xo[false] true]),
  ([C], [#xo[∞] 1], [A], [#xo[false] true]),
  ([D], [#xo[∞] 8], [B], [#xo[false] true]),
  ([E], [#xo[∞] 9], [C], [#xo[false] true]),
  ([F], [#xo[∞] #xo[14] 11], [#xo[D] E], [#xo[false] true]),
))

#align(center)[Order the vertices became known: *A, C, B, D, E, F*]

#tip[
  - Write the *order* in which the vertices became known under the table, or number the ticks (1, 2, 3, ...). Many markers ask for it, and it shows you picked the smallest unknown vertex every time.
  - Cross out with a *single line* so the old value stays readable. Never erase: the old values are your working.
  - When you check a neighbour and *don't* update (like E in step 4), nothing changes in the table. Say so in a short note if the question asks you to explain each step.
]

== Reading the path from the table

The table gives the shortest *distance* directly. For the shortest *path*, start at the destination and follow the *Previous vertex* column *backwards* until you reach the origin. Then reverse it.

*Shortest path from A to F:* F's previous is E, E's previous is C, C's previous is A. Backwards that's F, E, C, A, so the path is *A → C → E → F*, with total distance 11 ($1 + 8 + 2$).

#table(
  columns: (auto, auto, 1fr),
  table.header[To][Distance][Path (following previous backwards, then reversed)],
  [B], [3], [B ← C ← A, so A → C → B],
  [C], [1], [A → C],
  [D], [8], [D ← B ← C ← A, so A → C → B → D],
  [E], [9], [A → C → E],
  [F], [11], [A → C → E → F],
)

#trap[
  The previous column gives only the *last step*, not the whole path. "Previous of F = E" does not mean the path is A → E → F (there isn't even an edge A–E). Keep following previous links until you reach the origin.
]

== A directed example

In a digraph, follow the arrows only. Here is Dijkstra from A on graph D2, written the paper way.

#side(
  fig(graph(nodes: d2n, edges: d2e, directed: true, hl: (("A", "C"), ("C", "B"), ("B", "D"), ("C", "E"), ("E", "F")), hlnodes: ("A", "B", "C", "D", "E", "F"), dist: (A: "0", B: "5", C: "2", D: "9", E: "10", F: "11"), scale: 0.8), caption: [Graph D2 with the final shortest-path tree]),
  dtab(
    ([A], [0], [], [#xo[false] true]),
    ([B], [#xo[∞] #xo[6] 5], [#xo[A] C], [#xo[false] true]),
    ([C], [#xo[∞] 2], [A], [#xo[false] true]),
    ([D], [#xo[∞] 9], [B], [#xo[false] true]),
    ([E], [#xo[∞] 10], [C], [#xo[false] true]),
    ([F], [#xo[∞] #xo[12] 11], [#xo[D] E], [#xo[false] true]),
    ([G], [∞], [], [false]),
  ),
)

+ *Expand A (0):* edges out of A go to B (6) and C (2).
+ *Expand C (2):* C → B gives $2 + 3 = 5 < 6$, update. C → E gives $2 + 8 = 10$.
+ *Expand B (5):* B → D gives $5 + 4 = 9$.
+ *Expand D (9):* D → C leads to a known vertex, so skip it. D → F gives $9 + 3 = 12$.
+ *Expand E (10):* E → F gives $10 + 1 = 11 < 12$, update.
+ *Expand F (11):* no edges leave F.
+ Only G is left, and its distance is still ∞. *G can't be reached from A* (its edges point out of G, not in), so it stays ∞ with no previous vertex, and the algorithm stops.

Order known: A, C, B, D, E, F.

#trap[
  - The edge between C and D points *from D to C*. Treating it as two-way would give D a distance of $2 + 1 = 3$. That's wrong: you can't drive the wrong way down a one-way street.
  - A vertex that stays at ∞ is *unreachable*. Leave its row at ∞ with no previous vertex. Don't invent a path.
]

== Total distance, and why negative weights break it

The reference sheet line "always use total weight to origin node" is there because of one very common mistake: comparing *edge weights* instead of *total distances*.

#compare(
  [In step 5 above (graph D1), F's entry is 14 and the edge E–F has weight 2. "2 < 6 (the edge D–F), so F's distance becomes *2*." ✗ That is the cost from E, not from A.],
  [F's new candidate is the *total*: $"dist"(E) + w(E, F) = 9 + 2 = 11$. Compare 11 with the stored 14: smaller, so write *11*, previous E.],
)

*Negative weights.* Dijkstra's algorithm assumes that extending a path never makes it shorter. That's why a known vertex is final. A negative edge breaks this.

#besides(
  graph(nodes: (A: (0, 0), B: (2, 1), C: (2, -1), D: (4, 1)), edges: (("A", "B", 2), ("A", "C", 4), ("C", "B", "−3"), ("B", "D", 1)), directed: true, scale: 0.9),
  [
    - Expand A: B = 2, C = 4.
    - Expand B (2, the smallest): B is now *known*. D = 3.
    - Expand D (3), then C (4): C → B would give $4 + (-3) = 1$, but B is already known, so it's never updated.
    - Dijkstra answers B = 2 and D = 3. The real shortest distances are B = 1 (A → C → B) and D = 2.
  ],
)

#key[
  *Dijkstra's algorithm only works when no edge weight is negative.* Once a vertex is known, the algorithm trusts that no later path can beat it. With a negative edge, a path through a farther vertex can come back cheaper.
]

== Run time and code

A simple version keeps the table in three dictionaries and finds the smallest unknown vertex by scanning them all (no heap needed):

```python
def dijkstra(graph, start):          # graph: vertex -> [(neighbour, weight), ...]
    dist = {}
    prev = {}
    known = {}
    for v in graph:
        dist[v] = float("inf")
        prev[v] = None
        known[v] = False
    dist[start] = 0
    for i in range(len(graph)):
        u = None                     # the unknown vertex with the smallest distance
        for v in graph:
            if not known[v] and (u is None or dist[v] < dist[u]):
                u = v
        if dist[u] == float("inf"):
            break                    # everything left is unreachable
        known[u] = True
        for (v, w) in graph[u]:
            if not known[v] and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w    # TOTAL distance from the origin
                prev[v] = u
    return dist, prev

def get_path(prev, start, end):      # follow previous links backwards
    path = []
    curr = end
    while curr is not None:
        path.insert(0, curr)
        curr = prev[curr]
    if path[0] != start:
        return []                    # end can't be reached from start
    return path
```

#table(
  columns: (1fr, 1fr, 1fr),
  table.header[Part][Scan for the smallest (code above)][Min-heap (as the notes suggest)],
  [Pick the smallest unknown vertex, $|V|$ times], [$O(|V|)$ each: $O(|V|^2)$], [$O(log |V|)$ each],
  [Check every edge once (twice if undirected)], [$O(|E|)$], [$O(|E| log |V|)$ (each update is a heap insert)],
  [*Total*], [$O(|V|^2 + |E|) = O(|V|^2)$], [$O((|V| + |E|) log |V|)$],
)

The heap version wins on sparse graphs. On a dense graph ($|E|$ near $|V|^2$) the simple scan is just as good.

#selftest[
  #q[What three values does the Dijkstra table keep for each vertex, and what are they at the start?][Shortest distance from the origin (0 for the origin, ∞ for the rest), previous vertex (empty), and known (`false` for every vertex).]
  #q[Mid-way through Dijkstra from A, the unknown vertices are D (12), E (9) and F (15). E has an edge to D of weight 2 and an edge to F of weight 7. What happens next? Show the new values.][Pick E (9), the smallest unknown, and mark it known. D: $9 + 2 = 11 < 12$, so D becomes 11 with previous E. F: $9 + 7 = 16$, not smaller than 15, so F stays 15.]
  #q[Using the final table of the D1 example, give the shortest path from A to D and its cost.][D ← B ← C ← A, so A → C → B → D, cost 8.]
  #q[Run Dijkstra from *D* on graph D1. Give the final table and the order the vertices became known.][
    #dtab(origin: "D", ([A], [#xo[∞] #xo[9] 8], [#xo[B] C], [true]), ([B], [#xo[∞] 5], [D], [true]), ([C], [#xo[∞] #xo[11] 7], [#xo[E] B], [true]), ([D], [0], [], [true]), ([E], [#xo[∞] 3], [D], [true]), ([F], [#xo[∞] #xo[6] 5], [#xo[D] E], [true]))
    Expand D (0): B 5, E 3, F 6. Expand E (3): C $3 + 8 = 11$, F $3 + 2 = 5 < 6$. Now B and F are tied at 5: either may go first (we take B). Expand B (5): A $5 + 4 = 9$, C $5 + 2 = 7 < 11$. Expand F (5): no unknown neighbour improves. Expand C (7): A $7 + 1 = 8 < 9$. Expand A (8). Order: D, E, B, F, C, A.
  ]
  #q[Why can't Dijkstra's algorithm handle negative edge weights?][It marks the closest unknown vertex as known and never changes it again. That's only safe if adding edges to a path can never make it shorter. With a negative edge, a path through a vertex that's farther away can come back cheaper, after the vertex has already been fixed.]
  #q[What is the run time of the simple scanning version of Dijkstra's algorithm, and where does each part come from?][$O(|V|^2)$. Each of the $|V|$ rounds scans all vertices to find the smallest unknown one ($O(|V|)$), and over the whole run every edge is checked a constant number of times ($O(|E|)$, which is at most $O(|V|^2)$).]
]

= Minimum spanning trees

== Spanning trees and MSTs

A *spanning tree* of a connected graph $G = (V, E)$ is a subset of its edges that connects *every* vertex and has *no cycles*. (If $G$ isn't connected, the same idea gives a *spanning forest*: one tree per component.)

A *minimum spanning tree (MST)* of a weighted graph is a spanning tree whose total weight is as *small as possible*. Think of the cheapest set of cables that still connects every building.

#side(
  fig(graph(nodes: wn, edges: (("A", "B", 5), ("A", "C", 3), ("B", "C", 1), ("B", "D", 4), ("C", "D", 6)), hl: (("A", "B"), ("A", "C"), ("C", "D")), scale: 0.75), caption: [A spanning tree, total 14]),
  fig(graph(nodes: wn, edges: (("A", "B", 5), ("A", "C", 3), ("B", "C", 1), ("B", "D", 4), ("C", "D", 6)), hl: (("B", "C"), ("A", "C"), ("B", "D")), scale: 0.75), caption: [The MST, total 8]),
  fig(graph(nodes: wn, edges: (("A", "B", 5), ("A", "C", 3), ("B", "C", 1), ("B", "D", 4), ("C", "D", 6)), hl: (("A", "B"), ("A", "C"), ("B", "C")), scale: 0.75), caption: [Not spanning: a cycle, and D is left out]),
)

#remember[
  *Minimum Spanning Trees* (final reference sheet): number of edges = number of vertices − 1, that is $|E_T| = |V| - 1$.
]

*Why $|V| - 1$?* Build the tree one edge at a time. Start with one vertex and no edges. An edge that doesn't create a cycle must bring in exactly *one* new vertex. To bring in the other $|V| - 1$ vertices, you need exactly $|V| - 1$ edges. With fewer, some vertex is left out. With more, two vertices would already be connected when you add an edge between them, which makes a cycle.

#tip[
  Use $|V| - 1$ to check your answer, and to know when to *stop*. In a 7-vertex graph the MST has exactly 6 edges. Once you have 6, you're done, even if there are edges you haven't looked at yet.
]

*How do you find one?* The notes mention two directions.
- *Remove edges:* start with every edge and delete the heaviest ones, as long as you don't disconnect a vertex. That isn't practical: a graph with $n$ vertices can have $n(n-1)/2$ edges, so this approach takes $Omega(n^2)$ time in the worst case.
- *Build the tree:* start with an empty set of edges $T$ and repeatedly add an edge that is *safe* (one that keeps $T$ part of some MST). Kruskal's and Prim's algorithms are both built this way, and both are *greedy*.

```
greedyMST(G = (V, E)):
    T = []                      # empty set of edges
    while T is not an MST:
        find an edge e in E that is safe for T
        add e to T
```

The theorem behind both (proved in the textbook, not needed for the test): if $T$ is part of some MST, then *a minimum-weight edge joining two different connected pieces of $T$ is safe to add*.

== Kruskal's algorithm

Kruskal's algorithm looks at *all the edges, from lightest to heaviest*. It adds an edge to $T$ only if its two ends are in *different* connected pieces. If they're already in the same piece, the edge would make a cycle, so it's rejected.

#remember[
  *Kruskal's* (final reference sheet): connects nodes by selecting from all remaining edges from lowest to highest weight till all vertices are connected into one set.
]

To check "same piece?" quickly, Kruskal's algorithm uses *disjoint sets*: every vertex belongs to exactly one set, and two vertices are in the same set exactly when $T$ already connects them.

- `makeSet(v)`: put v in a set of its own. Done for every vertex at the start.
- `findSet(v)`: return the *representative* of v's set (a name for the set).
- `union(a, b)`: merge two sets into one.

```
KruskalsMST(G = (V, E)):
    T = []                            # edges of the MST, initially empty
    sort the edges in E by weight
    for each vertex v in V:
        makeSet(v)                    # every vertex in its own set
    for each edge e = (u, v) in E, smallest first:
        ep1 = findSet(u)              # representative of u's set
        ep2 = findSet(v)
        if ep1 != ep2:                # different sets: no cycle
            union(ep1, ep2)
            add e to T
```

#trap[
  - Rejecting an edge is about *sets*, not about *vertices*. An edge whose ends are both already *in* T can still be needed, if the two ends are in *different* sets.
  - Sort *all* the edges first. Kruskal's algorithm never looks at "the edges next to what I have", that's Prim's.
]

== Kruskal worked example

Find an MST of graph M1 with Kruskal's algorithm.

#fig(m1(), caption: [Graph M1: 7 vertices, 11 edges. The MST will have 6 edges.])

Sorted by weight, the edges are: (E,G) 1, (C,G) 2, (A,C) 3, (D,F) 4, (B,G) 5, (A,B) 6, (C,E) 7, (E,F) 8, (B,C) 9, (D,E) 10, (B,D) 11.

#{
  set text(size: 8.3pt)
  table(
    columns: (auto, auto, auto, 1fr, 1fr, 1fr),
    align: (center + horizon, center + horizon, center + horizon, left + horizon, left + horizon, left + horizon),
    inset: (x: 5pt, y: 5pt),
    table.header[Step][Graph (T in orange)][Edge][T][Disjoint sets][Why],
    [Initial], m1s(), [–], [T = {}], [{A} {B} {C} {D} {E} {F} {G}], [Every vertex is in its own set. T is empty.],
    [1], m1s(hl: (("E", "G"),)), [(E,G) 1], [{(E,G)}], [{A} {B} {C} {D} {E,G} {F}], [E and G are in different sets: *add*. Union their sets.],
    [2], m1s(hl: (("E", "G"), ("C", "G"))), [(C,G) 2], [{(E,G), (C,G)}], [{A} {B} {C,E,G} {D} {F}], [C and G are in different sets: *add*.],
    [3], m1s(hl: (("E", "G"), ("C", "G"), ("A", "C"))), [(A,C) 3], [{(E,G), (C,G), (A,C)}], [{A,C,E,G} {B} {D} {F}], [Different sets: *add*.],
    [4], m1s(hl: (("E", "G"), ("C", "G"), ("A", "C"), ("D", "F"))), [(D,F) 4], [{(E,G), (C,G), (A,C), (D,F)}], [{A,C,E,G} {B} {D,F}], [Different sets: *add*. T is now two separate pieces. That's normal for Kruskal.],
    [5], m1s(hl: (("E", "G"), ("C", "G"), ("A", "C"), ("D", "F"), ("B", "G"))), [(B,G) 5], [{(E,G), (C,G), (A,C), (D,F), (B,G)}], [{A,B,C,E,G} {D,F}], [Different sets: *add*.],
    [6], m1s(hl: (("E", "G"), ("C", "G"), ("A", "C"), ("D", "F"), ("B", "G"))), [(A,B) 6], [no change], [{A,B,C,E,G} {D,F}], [A and B are in the *same* set: *reject*. It would make the cycle A, B, G, C, A.],
    [7], m1s(hl: (("E", "G"), ("C", "G"), ("A", "C"), ("D", "F"), ("B", "G"))), [(C,E) 7], [no change], [{A,B,C,E,G} {D,F}], [Same set: *reject* (cycle C, E, G, C).],
    [8], m1s(hl: (("E", "G"), ("C", "G"), ("A", "C"), ("D", "F"), ("B", "G"), ("E", "F"))), [(E,F) 8], [{(E,G), (C,G), (A,C), (D,F), (B,G), (E,F)}], [{A,B,C,D,E,F,G}], [Different sets: *add*. One set, 6 = 7 − 1 edges: *done*.],
  )
}

The edges (B,C) 9, (D,E) 10 and (B,D) 11 are never needed: their ends are all in the one remaining set, so they'd be rejected anyway.

*Answer:* T = {(E,G), (C,G), (A,C), (D,F), (B,G), (E,F)}, total weight $1 + 2 + 3 + 4 + 5 + 8 = 23$.

#tip[
  On a test, write the sorted edge list first, then one line per edge: the edge, *add* or *reject*, and the sets after it. Stop when you have $|V| - 1$ edges and say so.
]

== Prim's algorithm

Prim's algorithm grows *one* tree from a chosen start vertex (the "root"). At every step it adds the *cheapest edge that joins a vertex already in the tree to a vertex not yet in it* (an "isolated" vertex).

#remember[
  *Prim's* (final reference sheet): connects nodes by considering edges from already connected vertices to add unconnected vertices.
]

To find that cheapest edge, Prim's algorithm keeps a *min-heap* (a priority list) with one entry per vertex not yet in the tree:

#align(center)[*(vertex, parent, weight to parent)*]

- *weight to parent* is the weight of the cheapest edge found so far from the tree to this vertex, and *parent* is the tree vertex at the other end of that edge.
- A vertex with no edge to the tree yet has parent `NIL` and weight `-`, meaning ∞.
- Entries are listed by priority: the smallest weight first.

Each step:

+ Take out the vertex with the *smallest* weight.
+ Add the edge (parent, vertex) to T (the root has no parent, so nothing is added for it).
+ For each neighbour still in the heap: if the edge from the vertex you just took out is *lighter* than the neighbour's weight, update its weight and its parent.

#key[
  Prim's weights are *one edge* to the tree, not a total distance from the start. That's the big difference from Dijkstra's table, which looks almost the same.
]

== Prim worked example

Find an MST of graph M1 with Prim's algorithm, starting at A. Orange vertices are in the tree.

#{
  set text(size: 8.3pt)
  table(
    columns: (auto, auto, 1fr, 1.25fr, 1.25fr),
    align: (center + horizon, center + horizon, left + horizon, left + horizon, left + horizon),
    inset: (x: 5pt, y: 5pt),
    table.header[Step][Graph][T][Heap: (vertex, parent, weight to parent), by priority][Comments],
    [Initial], m1s(), [T = {}], [(A,NIL,0), (B,NIL,-), (C,NIL,-), (D,NIL,-), (E,NIL,-), (F,NIL,-), (G,NIL,-)], [Initial state. Pick A as the root (weight 0).],
    [1], m1s(hlnodes: ("A",)), [T = {}], [(C,A,3), (B,A,6), (D,NIL,-), (E,NIL,-), (F,NIL,-), (G,NIL,-)], [Take out A. It's the root, so there's no edge to add. Update A's neighbours: C gets (A, 3), B gets (A, 6).],
    [2], m1s(hl: (("A", "C"),), hlnodes: ("A", "C")), [{(A,C)}], [(G,C,2), (B,A,6), (E,C,7), (D,NIL,-), (F,NIL,-)], [Take out C (3), add (A,C). C's neighbours: G gets (C, 2), E gets (C, 7). B: 9 is not lighter than 6, keep.],
    [3], m1s(hl: (("A", "C"), ("C", "G")), hlnodes: ("A", "C", "G")), [{(A,C), (C,G)}], [(E,G,1), (B,G,5), (D,NIL,-), (F,NIL,-)], [Take out G (2), add (C,G). E: $1 < 7$, update to (G, 1). B: $5 < 6$, update to (G, 5).],
    [4], m1s(hl: (("A", "C"), ("C", "G"), ("G", "E")), hlnodes: ("A", "C", "G", "E")), [{(A,C), (C,G), (G,E)}], [(B,G,5), (F,E,8), (D,E,10)], [Take out E (1), add (G,E). F gets (E, 8), D gets (E, 10).],
    [5], m1s(hl: (("A", "C"), ("C", "G"), ("G", "E"), ("G", "B")), hlnodes: ("A", "C", "G", "E", "B")), [{(A,C), (C,G), (G,E), (G,B)}], [(F,E,8), (D,E,10)], [Take out B (5), add (G,B). D: 11 is not lighter than 10, keep.],
    [6], m1s(hl: (("A", "C"), ("C", "G"), ("G", "E"), ("G", "B"), ("E", "F")), hlnodes: ("A", "C", "G", "E", "B", "F")), [{(A,C), (C,G), (G,E), (G,B), (E,F)}], [(D,F,4)], [Take out F (8), add (E,F). D: $4 < 10$, update to (F, 4): cheaper through F than through E.],
    [7], m1s(hl: (("A", "C"), ("C", "G"), ("G", "E"), ("G", "B"), ("E", "F"), ("F", "D")), hlnodes: ("A", "B", "C", "D", "E", "F", "G")), [{(A,C), (C,G), (G,E), (G,B), (E,F), (F,D)}], [empty], [Take out D (4), add (F,D). The heap is empty: done.],
  )
}

*Answer:* T = {(A,C), (C,G), (G,E), (G,B), (E,F), (F,D)}, total weight $3 + 2 + 1 + 5 + 8 + 4 = 23$. It's the same tree Kruskal found, with the edges added in a different order.

#trap[
  - Prim's edges are *not* added in increasing weight order. (E,F) 8 went in before (F,D) 4, because D couldn't be reached cheaply until F was in the tree.
  - When you take a vertex out, the edge you add is (*parent*, vertex) from its heap entry, not the lightest edge you can see in the picture.
  - Only update a heap entry when the new edge is *lighter*. Don't add weights together: that's Dijkstra.
]

== Kruskal vs Prim

#table(
  columns: (auto, 1fr, 1fr),
  table.header[][Kruskal][Prim],
  [Starts from], [All the edges, sorted by weight], [One start vertex (the root)],
  [Each step adds], [The lightest remaining edge whose ends are in *different sets*], [The lightest edge from the tree to a vertex *not yet in* the tree],
  [What grows], [A *forest*: several pieces that merge into one], [*One tree* that is always connected],
  [Bookkeeping], [Disjoint sets], [A min-heap of (vertex, parent, weight to parent)],
  [Rejects edges?], [Yes: an edge inside one set would make a cycle], [Never sees them: it only looks at edges leaving the tree],
  [Stops when], [It has $|V| - 1$ edges (everything is in one set)], [The heap is empty (every vertex is in the tree)],
  [Result], [An MST], [An MST, with the same total weight],
)

#key[
  If all edge weights are *different*, the MST is *unique*: Kruskal, and Prim from any start vertex, give the same tree. With equal weights there may be several MSTs, but they all have the same total weight.
]

#trap[
  *An MST is not a shortest-path tree.* In graph D1, the MST uses the edge D–E (3), but Dijkstra from A reaches D through B (A → C → B → D) and never uses D–E. The MST minimizes the *total weight of all the edges*. Dijkstra minimizes the *distance from one origin* to each vertex.
]

#extra[
  Run times: Kruskal's is dominated by sorting the edges, $O(|E| log |E|)$. Prim's with a binary heap is $O(|E| log |V|)$.
]

#selftest[
  #q[A connected graph has 12 vertices and 30 edges. How many edges are in its MST? How many of the 30 are left out?][$12 - 1 = 11$ edges in the MST. $30 - 11 = 19$ are left out.]
  #q[Kruskal's algorithm on M1 rejected (A,B) 6. Both A and B had already been looked at. Why exactly was it rejected?][Because A and B were in the *same disjoint set* {A, B, C, E, G}: T already connected them (A–C–G–B), so adding (A,B) would make a cycle.]
  #q[Run Prim's algorithm on M1 starting at *D*. List the edges in the order they're added, and the total.][(D,F) 4, (F,E) 8, (E,G) 1, (G,C) 2, (C,A) 3, (G,B) 5. Total 23. (Heap after D: (F,D,4), (E,D,10), (B,D,11), then F updates E to (F, 8), E gives G (E, 1) and C (E, 7), G updates C to (G, 2) and B to (G, 5), C gives A (C, 3).)]
  #q[Give two differences between Kruskal's and Prim's algorithms.][Any two: Kruskal sorts all the edges and picks the lightest remaining one anywhere, while Prim only looks at edges leaving the current tree. Kruskal grows a forest that merges, while Prim grows one connected tree. Kruskal uses disjoint sets, while Prim uses a heap of (vertex, parent, weight). Kruskal needs no start vertex, while Prim does.]
  #q[In Prim's heap, D has the entry (D, E, 10). The vertex just added to the tree is F, and the edge F–D weighs 4. What happens to D's entry? What would Dijkstra do differently?][It becomes (D, F, 4): the edge 4 is lighter than 10, and Prim compares single edge weights. Dijkstra would compare *total* distances from the origin: dist(F) + 4 against D's stored distance.]
]

= Test-style practice

Do these on paper, timed, before you look at the answer key: about 20 minutes for the set, like the quiz.

#side(
  fig(graph(nodes: p1n, edges: p1e, scale: 0.8), caption: [P1]),
  fig(graph(nodes: p2n, edges: p2e, scale: 0.8), caption: [P2]),
  fig(graph(nodes: p3n, edges: p3e, directed: true, scale: 0.8), caption: [P3]),
)

#selftest[
  #q[*Dijkstra.* Use Dijkstra's algorithm to find the shortest distance from A to every vertex of P1. Show the table, crossing out values as they change, and the order the vertices become known. Then give the shortest path from A to G.][
    #dtab(
      ([A], [0], [], [true (1)]),
      ([B], [#xo[∞] 2], [A], [true (2)]),
      ([C], [#xo[∞] #xo[6] 5], [#xo[A] B], [true (3)]),
      ([D], [#xo[∞] 10], [B], [true (5)]),
      ([E], [#xo[∞] #xo[11] 9], [#xo[B] C], [true (4)]),
      ([F], [#xo[∞] 13], [D], [true (6)]),
      ([G], [#xo[∞] #xo[16] 15], [#xo[E] F], [true (7)]),
    )
    Order: A, B, C, E, D, F, G. When E (9) is expanded, D would be $9 + 1 = 10$, which equals the stored 10, so no update (previous stays B). Path to G: G ← F ← D ← B ← A, so *A → B → D → F → G*, cost 15.
  ]
  #q[*Kruskal.* Find an MST of P2 with Kruskal's algorithm. For each edge you consider, say whether it's added or rejected and show the disjoint sets.][
    Sorted: (E,F) 1, (B,C) 2, (B,E) 3, (C,F) 4, (A,B) 5, (A,D) 6, (D,E) 7, (A,E) 8, (C,E) 9.
    #table(columns: (auto, auto, 1fr), table.header[Edge][Result][Disjoint sets after],
      [(E,F) 1], [add], [{A} {B} {C} {D} {E,F}],
      [(B,C) 2], [add], [{A} {B,C} {D} {E,F}],
      [(B,E) 3], [add], [{A} {B,C,E,F} {D}],
      [(C,F) 4], [reject: same set], [{A} {B,C,E,F} {D}],
      [(A,B) 5], [add], [{A,B,C,E,F} {D}],
      [(A,D) 6], [add: 5 edges = 6 − 1, done], [{A,B,C,D,E,F}],
    )
    T = {(E,F), (B,C), (B,E), (A,B), (A,D)}, total 17.
  ]
  #q[*Prim.* Find an MST of P2 with Prim's algorithm starting at D. Show the heap after each step.][
    #table(columns: (auto, 1fr, 1fr), table.header[Take out][Edge added][Heap afterwards],
      [D], [– (root)], [(A,D,6), (E,D,7), (B,NIL,-), (C,NIL,-), (F,NIL,-)],
      [A (6)], [(D,A)], [(B,A,5), (E,D,7), (C,NIL,-), (F,NIL,-)  (E: 8 not lighter than 7)],
      [B (5)], [(A,B)], [(C,B,2), (E,B,3), (F,NIL,-)  (E: 3 < 7, update)],
      [C (2)], [(B,C)], [(E,B,3), (F,C,4)  (E: 9 not lighter)],
      [E (3)], [(B,E)], [(F,E,1)  (F: 1 < 4, update)],
      [F (1)], [(E,F)], [empty],
    )
    T = {(D,A), (A,B), (B,C), (B,E), (E,F)}, total $6 + 5 + 2 + 3 + 1 = 17$: the same tree as Kruskal.
  ]
  #q[*Representation.* For the digraph P3, draw the adjacency matrix and the adjacency list, and give the in-degree and out-degree of every vertex. Is P3 strongly connected? Is it a DAG?][
    #mtab(("A", "B", "C", "D", "E"), ((0, 1, 1, 0, 0), (0, 0, 0, 1, 0), (0, 1, 0, 0, 0), (0, 0, 1, 0, 1), (0, 0, 1, 0, 0)))
    #adjdiag((("A", ("B", "C")), ("B", ("D",)), ("C", ("B",)), ("D", ("C", "E")), ("E", ("C",))))
    In / out: A 0 / 2, B 2 / 1, C 3 / 1, D 1 / 2, E 1 / 1 (each column sums to 7 = $|E|$). Not strongly connected: A's in-degree is 0, so nothing can reach A. Not a DAG: B → D → C → B is a cycle.
  ]
  #q[*Short answer.* (a) Why does an MST of a 9-vertex graph have 8 edges? (b) Would you store a graph of 200 airports with 15 000 routes as a matrix or a list?][(a) A tree on $n$ vertices has $n - 1$ edges: each edge added without making a cycle brings in exactly one new vertex, and the first vertex needs no edge. (b) The maximum is $200 dot 199 = 39\,800$ directed routes, so 15 000 is fairly *dense* (over a third of all possible edges). A $200 times 200$ matrix is only 40 000 cells and gives $O(1)$ route lookups, so a matrix is a good choice. (A list also works. The point is to argue from dense vs sparse.)]
]

#summary[
#table(
  columns: (auto, 1fr),
  table.header[Concept][Remember],
  [Graph], [$G = (V, E)$: vertices plus edges $(u, v)$. Weighted: a number on each edge. Directed (digraph): $(u, v)$ means u → v only.],
  [Words], [adjacent (edge from A to B), path, simple path (no repeated vertex), path length (number of *edges*), cycle (starts and ends at the same vertex)],
  [Degree], [Undirected: edges touching the vertex, sum $= 2|E|$. Digraph: in-degree (arrows in), out-degree (arrows out), each sums to $|E|$.],
  [Connected], [Undirected: a path between every pair. Digraph: *strongly* (follow arrows, every vertex to every vertex), *weakly* (connected once directions are ignored).],
  [Kinds], [DAG = directed, no cycles. Complete: every pair joined, $n(n-1)/2$ edges. Sparse: $|E|$ near $|V|$. Dense: $|E|$ near $|V|^2$.],
  [Adjacency matrix], [`matrix[from][to]` = 1 or the weight, 0 = no edge. Symmetric if undirected. $O(|V|^2)$ memory, $O(1)$ edge check. Good for *dense*.],
  [Adjacency list], [Array of linked lists: each vertex lists its neighbours (and weights). Undirected edges appear twice. $O(|V| + |E|)$ memory, fast "neighbours of v". Good for *sparse*.],
  [BFS / DFS], [BFS: queue, mark when queued, level by level. DFS: recursion, go deep first. Order depends on list order. $O(|V| + |E|)$.],
  [Dijkstra], [Shortest paths from an origin to every vertex. Table: Vertex · Shortest distance · Previous · Known. Start: origin 0, others ∞. Repeat: pick the unknown vertex with the smallest distance, mark known, update each unknown neighbour if $"dist"(u) + w < "dist"(v)$. *Total* weight to the origin.],
  [Dijkstra on paper], [One table, cross out old values. Write the order the vertices become known. Path: follow Previous backwards, then reverse. Unreachable stays ∞.],
  [Dijkstra limits], [No negative weights (known vertices are final). $O(|V|^2)$ with a scan, $O((|V| + |E|) log |V|)$ with a heap.],
  [MST], [Spanning tree: connects every vertex, no cycles. MST: smallest total weight. *Edges = vertices − 1.*],
  [Kruskal], [Sort all edges. Lowest to highest: add if the ends are in different disjoint sets (then union), reject if in the same set. Stop at $|V| - 1$ edges / one set.],
  [Prim], [Start vertex. Heap of (vertex, parent, weight to parent). Take out the smallest, add (parent, vertex), update neighbours if the *single edge* is lighter. Stop when the heap is empty.],
  [Kruskal vs Prim], [Kruskal: global lightest edge, forest that merges, disjoint sets. Prim: lightest edge leaving one growing tree, heap. Same total weight.],
)
]
