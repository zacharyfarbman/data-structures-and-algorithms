# Contributing

Thanks for helping. Fixing a typo, adding a question, or writing a whole new guide all make this more useful for the next student.

- [Quick fixes](#quick-fixes)
- [Adding a study guide](#adding-a-study-guide)
- [Writing style](#writing-style)
- [Diagrams](#diagrams)
- [How the trainer is organized](#how-the-trainer-is-organized)
- [Question formats](#question-formats)
- [Simulation engines](#simulation-engines)
- [Drawings inside questions](#drawings-inside-questions)
- [Testing your questions](#testing-your-questions)
- [Checklist before you open a pull request](#checklist-before-you-open-a-pull-request)

---

## Quick fixes

Found a mistake? Open an issue, or edit the file directly on GitHub and open a pull request.

- For a guide, edit the **`.typ` source** in `guides/src/`, not the PDF, then rebuild the PDF.
- For the trainer, questions live in `trainer/banks/*.js`.

> [!IMPORTANT]
> **Never paste lab handouts, lab solutions, or test questions into this repo.** The course labs say they may not be reposted. Every question here is original. The [course notes](https://seneca-ictoer.github.io/data-structures-and-algorithms/) are licensed CC BY 2.5 Canada, so the guides may adapt them with credit.

---

## Adding a study guide

### 1. Create the source file

Name it `NN-topic.typ` in `guides/src/`. The number sets the reading order, and the build script picks up every file that matches this pattern.

````typst
#import "template.typ": *

#show: guide.with(
  title: "Linked Lists",
  subtitle: "One line saying what the guide covers",
  accent: c-unit-a,            // c-unit-a (midterm units), c-unit-b (after the midterm), c-unit-c (theory)
  assessment: "Quiz 4",        // the quiz/test this guide prepares you for (a small badge on the cover)
)

= First big section

Short explanation in plain words.

```python
class LinkedList:
    class Node:
        def __init__(self, data, next=None):
            self.data = data
            self.next = next
```

#key[The one idea to remember from this section.]
#trap[The mistake people actually make.]
#tip[Advice for the test.]
#remember[Something worth memorizing word for word.]
#extra[Something beyond the course, clearly labelled.]

#selftest[
  #q[A question to answer from memory.][Its answer. Answers are collected into the answer key automatically.]
]

#summary[
  #table(columns: (auto, 1fr), table.header[Concept][Remember], [Thing], [What to remember])
]
````

> **Careful with `<`, `@`, `#`, `$`, `*` and `_` in normal text.** Typst treats them as markup: `*x*` becomes **bold**, `$x$` becomes maths, `_x_` becomes italic. Put code in backticks: `` `my_list` ``, `` `self.front` ``. Use `$ ... $` on purpose for maths: `$T(n) = 3n + 1$`, `$O(n log n)$`, `$n^2$`, `$log_2 n$`.

### 2. What the template gives you

| Function | What it makes |
|---|---|
| `guide.with(title:, subtitle:, accent:, assessment:, intro:)` | Title banner, the "How to use this guide" box, contents, headers, and the answer key at the end |
| `#key[…]` `#trap[…]` `#tip[…]` `#remember[…]` `#extra[…]` | Callout boxes |
| `#callout("Title", colour)[…]` | A callout with your own title and colour |
| `#selftest[ #q[question][answer] … ]` | A self-test box. Every `#q` is numbered, and its answer goes to the answer key |
| `#compare(wrong, right)` | A side-by-side ✗ Wrong / ✓ Right comparison |
| `#flow[step][step][step]` | A horizontal "A → B → C" process |
| `#analysis(vars:, code:, expr:, simplify:, result:)` | The course's **5-step analysis** in a box with each step labelled |
| `#recanalysis(vars:, code:, base:, recurrence:, expand:, closed:, result:)` | A recursive-function analysis: base case, recurrence, expansion, closed form, Big-O |
| `#fig(diagram, caption: [...])` | A centred diagram with a caption |
| `#side(a, b, ...)` | Figures side by side |
| `#tag[text]`, `#bigo[n log n]` | Small inline badges |
| `#summary[…]` | Starts the summary sheet on a fresh page |

### 3. Build it

```bash
./scripts/build-guides.sh 05-lists     # just one guide
./scripts/build-guides.sh              # everything
```

The first build downloads the CeTZ drawing package from Typst Universe (once, then it's cached). "unknown font family" warnings are harmless.

Commit both the `.typ` source **and** the rebuilt `.pdf`.

---

## Writing style

The guides are written for someone revising under time pressure, the night before a paper test.

- **Short sentences and plain words.** Explain a term the first time you use it.
- **Show, then tell.** A small code example or a diagram beats a paragraph.
- **Every section ends with a `#selftest`.** Aim for 2–6 questions per section, mixing "what does this print?", "what's the run time?", "draw the table after…", "what's wrong with this?", and "write the function…".
- **Name the real mistakes** in `#trap` boxes and `#compare` blocks.
- **Stick to what the course teaches.** If you add something extra, put it in `#extra[...]`.
- **Write Python the way the course does:**
  - classes with a nested `Node` class, e.g. `LinkedList.Node`, `BST.Node`
  - linked lists use `self.front` / `self.back`, nodes use `data`, `next`, `prev`
  - BST nodes use `data`, `left`, `right` and the tree uses `self.root`
  - compare with `None` using `is None` / `is not None`
  - recursive methods use a public wrapper that calls a private helper with extra parameters
- **Analysis follows the course's 5 steps** (from the reference sheet): (1) establish variables and functions, (2) count your operations, (3) establish the mathematical expression for T(n), (4) simplify, (5) state the final result. Count operations the way the course notes do: each operator, assignment, comparison, function call and `return` counts as 1; a `for i in range(...)` line counts the loop iterations plus 1 for the `range` call plus 1 per operator in its arguments.

---

## Diagrams

**Every diagram is drawn in Typst, never Mermaid or pasted images.** `guides/src/diagrams.typ` has helpers for everything the course draws:

```typst
#fig(bintree((50, (30, 20, 40), (70, none, 80))), caption: [A BST])
#fig(bintree(((v: 30, c: "b"), (v: 20, c: "r"), (v: 40, c: "r")), nulls: true))  // red-black, with null leaves
#fig(bintree(((v: 50, note: "+1"), 30, (70, (v: 60, c: "new"), none))))           // AVL balances; "new" = just inserted
#fig(heaptree((5, 10, 8, 20, 15), idx: true, hl: (0,)))                           // the tree a heap array represents
#fig(ntree(("A", ("B", "E", "F"), "C", ("D", "G"))))                              // general trees
#fig(ntree(("fib(3)", ("fib(2)", "fib(1)", "fib(0)"), "fib(1)"), box: true, w: 1.1, dx: 1.25))  // recursion trees
#fig(ttt(((30, 60), ((10, 20),), ((40,),), ((70, 80),)), hl: 40))                 // 2-3 trees
#fig(llist((10, 20, 30)))                                                         // singly linked
#fig(llist((10, 20, 30), double: true, back: true, labels: ((1, "curr"),)))      // doubly linked + a pointer
#fig(llist((10, 20), double: true, sentinels: true, back: true))                  // with sentinels
#fig(arr(("beta", none, "T", 8), hl: (3,), ptrs: ((0, "front"),)))                // arrays; "T" = tombstone
#fig(chaintable(((), ("cat",), (), ("dog", "emu"))))                              // hash table with chaining
#fig(stackdiag((1, 2, 3)))                                                        // a stack (3 on top)
#fig(graph(
  nodes: (A: (0, 0), B: (2, 1), C: (2, -1)),
  edges: (("A", "B", 4), ("A", "C", 2), ("B", "C", 1)),
  directed: false, hl: (("A", "C"),), hlnodes: ("A",), dist: (A: "0"),
))
#fig(growth())                                                                    // growth-rate curves
```

Node colours: `c: "r"` red, `c: "b"` black, `c: "hl"` highlighted, `c: "new"` just inserted, `c: "dim"` faded. Use the palette colours `c-sulphur`, `c-cinnamon`, `c-olive`, `c-slate` (plus `c-olive-ink`, `c-cinnamon-ink`, `c-red`) for anything else you draw with CeTZ directly.

---

## How the trainer is organized

```text
trainer/
├── index.html          the page: tabs, layout
├── styles.css
├── js/
│   ├── app.js          routing, progress, every level's UI, mock tests
│   ├── python.js       runs Python in the browser (Pyodide, loaded on first use, in a Web Worker)
│   ├── engines-lists.js  simulation engines: hash tables, heaps, lists, queues, sorts, searches
│   ├── engines-trees.js  simulation engines: BST, AVL, red-black, 2-3 trees, graphs
│   ├── draw.js         SVG drawings of trees, lists, arrays, graphs (same look as the guides)
│   └── hero3d.js       the three.js scene on the home page
└── banks/
    ├── quiz1.js … quiz6.js, midterm.js, final-*.js
```

Each **tab** (Quiz 1 … Quiz 6, Midterm, Final) is a **bank**. A bank file registers itself:

```js
DSA.addBank("quiz4", {
  tab: "Quiz 4",                         // the tab label
  title: "Linked Lists",                 // the topic title shown on the tab's home
  blurb: "Singly and doubly linked lists, sentinels, iterators, stacks and queues.",
  guides: [["05-lists", "Linked Lists"]],   // guide PDFs for this tab: [file name without .pdf, label]
  refCodes: { LL: "05-lists" },          // ref prefixes → guide, used to link "LL §3.2" to the PDF
  format: [["Format", "Paper, pencil"], ["Time", "About 20 minutes"], ["Covers", "Linked lists"]],
  mockMinutes: 20,                       // default length of this tab's mock tests
  includes: [],                          // other banks whose items also appear here (the midterm includes quiz1–quiz4)
  topics: [["sll", "Singly linked lists"], ["dll", "Doubly linked lists"], …],
  mcq: [ … ], trace: [ … ], fill: [ … ], sim: [ … ], analyze: [ … ], explain: [ … ], code: [ … ], mock: [ … ],
});
```

Calling `DSA.addBank` twice with the same id **merges** the two (topics and every item list are concatenated, other fields are filled in if missing). So a big bank can be split over several files (`final-trees.js`, `final-heaps.js`, …).

Each tab shows the levels that have at least one item:

| Level | Name | Item list | What the student does |
|:-:|---|---|---|
| 1 | **Recognize** | `mcq` | Multiple choice with explanations (open book) |
| 2 | **Trace** | `trace` | Predict exactly what Python prints (open book) |
| 3 | **Complete** | `fill` | Fill the blanks in real code (try closed book) |
| 4 | **Simulate** | `sim` | Run an algorithm by hand (tables, heaps, trees, Dijkstra…), enter the result, see a step-by-step solution. Many have a **New problem ↻** button |
| 5 | **Analyze** | `analyze` | Do the 5-step / recursive analysis on paper, write the operation counts and T(n), pick the Big-O, then compare with the model |
| 6 | **Explain** | `explain` | Long-answer theory marked against a grader's key points |
| 7 | **Write** | `code` | Write Python; it runs in the browser against tests |
| 8 | **Mock test** | `mock` | Timed, paper-style, self-marked against a rubric |

> [!IMPORTANT]
> Progress is saved under each item's `id`. **ids must be unique across all banks** and must never be renamed. Use a bank prefix: `q4-m07`, `mid-s03`, `fin-c12`.

Text fields marked *HTML* can contain `<code>`, `<strong>`, `<em>`, `<sub>`, `<sup>`. Write a literal `<` as `&lt;`. Fields marked *code* are plain Python: no escaping, highlighted automatically.

`ref` points to the guide section that teaches the idea: `"LL §3.2"`. The prefix is a key of the bank's `refCodes`, the numbers match the guide's headings.

Guide codes: `PY` 01-python · `AN` 02-analysis · `REC` 03-recursion · `SS` 04-searching-sorting · `LL` 05-lists · `TBL` 06-tables · `GR` 07-graphs · `TR` 08-trees · `HP` 09-heaps · `BST` 10-bst · `BAL` 11-balanced-trees · `CX` 12-complexity.

---

## Question formats

### Level 1: `mcq`

```js
{
  id: "q4-m01", topic: "sll", ref: "LL §2.1",
  q: "What is the run time of <code>push_front()</code> on a singly linked list with a front pointer?",   // HTML
  code: "",                                   // optional Python shown under the question
  draw: null,                                 // optional drawing (see "Drawings inside questions")
  opts: ["<em>O</em>(1)", "<em>O</em>(log n)", "<em>O</em>(n)", "<em>O</em>(n<sup>2</sup>)"],   // HTML, usually 4
  a: 0,                                       // index of the correct option; options are shuffled on screen
  why: "Only the new node and <code>front</code> change, no matter how long the list is."      // HTML
}
```

### Level 2: `trace` (predict the output)

```js
{
  id: "q1-t03", topic: "lists", ref: "PY §4.2",
  code: "nums = [3, 1, 4]\nnums.append(1)\nprint(nums[1:3])\nprint(len(nums))",
  answer: ["[1, 4]", "4"],                    // one entry per printed line, exactly as Python prints it
  why: "Slices exclude the end index…"        // HTML
}
```

Answers are compared line by line, ignoring case and runs of spaces. `scripts/check-banks.mjs` runs every trace with real Python and fails if `answer` is wrong.

### Level 3: `fill` (fill the blanks)

```js
{
  id: "q4-f02", topic: "sll", ref: "LL §3.3",
  title: "push_front",
  task: "Complete <code>push_front</code> for a singly linked list.",      // HTML
  tpl: "def push_front(self, data):\n    nn = self.Node(data, ⟦0⟧)\n    ⟦1⟧ = nn",
  blanks: [["self.front"], ["self.front"]],   // accepted answers for ⟦0⟧, ⟦1⟧, …
  distinct: []                                // optional: indexes of blanks that must differ
}
```

Whitespace is ignored, `'` counts as `"`. List each genuinely different correct spelling.

### Level 4: `sim` (run an algorithm by hand)

```js
{
  id: "mid-s01", topic: "probing", ref: "TBL §4.2",
  title: "Linear probing with tombstones",
  engine: "hash-linear",                      // see "Simulation engines"
  params: { size: 10, tombstones: true, ops: [["insert", "beta", 9], ["insert", "alpha", 8], ["remove", "beta"]] },
  random: true,                               // show a "New problem ↻" button that generates fresh params
  intro: "Optional extra instructions (HTML) shown above the engine's own prompt."
}
```

The engine writes the prompt, draws the starting state, decides what the student fills in (cells, a sequence, a table), checks it, and shows a worked solution step by step.

### Level 5: `analyze` (5-step analysis)

```js
{
  id: "q2-a01", topic: "loops", ref: "AN §5",
  title: "Halving loop",
  kind: "iterative",                          // "iterative" or "recursive"
  wrt: "<code>n</code>",                      // HTML: "with respect to …"
  case: "",                                   // optional, e.g. "worst case: key not in the list"
  code: "def f(n):\n    rc = 0\n    i = n\n    while i > 1:\n        rc += 1\n        i = i // 2\n    return rc",
  counted: "def f(n):\n    rc = 0              # 1\n    …",          // the code with the course-style counts as comments
  tn: "4*log2(n) + 4",                        // optional: the model T(n) as a JS-style expression in n (log2, n**2 allowed)
  bigO: "log n",                              // one of: "1", "log n", "n", "n log n", "n^2", "n^3", "2^n", "n!"
  model: "<p>Step 1 … Step 5 …</p>",          // HTML: the full model analysis (use <pre> for equation lines)
  points: [ { t: "States what n and T(n) represent", kw: ["represent"], min: 1 }, … ]   // self-marking points
}
```

The student writes counts beside each line, writes T(n), and picks the Big-O (auto-checked). If `tn` is given and their T(n) gives different values, they're told to compare counts line by line with the model (different counting conventions are possible, so it's a warning, not a fail).

### Level 6: `explain` (long answer)

```js
{
  id: "q4-e01", topic: "stack", ref: "LL §7.1",
  q: "When a singly linked list implements a stack, should push/pop happen at the front or the back? Why?",   // HTML
  code: "",                                   // optional
  draw: null,                                 // optional
  marks: 3,
  points: [
    { t: "Front", kw: ["front"], min: 1 },
    { t: "pop_front is O(1) (no need to find the node before the last)", kw: ["o\\(1\\)|constant", "pop|remov"], min: 2 },
    { t: "pop_back is O(n) on a singly linked list", kw: ["o\\(n\\)|linear|travers|walk"], min: 1 }
  ],
  model: "<p>…</p>"                           // HTML
}
```

`kw` entries are case-insensitive regular expressions. A point is "spotted" when at least `min` of them match. Spotting is only a suggestion: students tick points themselves.

### Level 7: `code` (write Python)

```js
{
  id: "q4-c01", topic: "sll", ref: "LL §3",
  level: "Core",                              // "Warm-up", "Core" or "Stretch"
  title: "count(value)",
  task: "<p>Add a method <code>count(self, value)</code> that returns how many nodes hold <code>value</code>.</p>",   // HTML
  starter: "class LinkedList:\n    class Node:\n        …\n    def count(self, value):\n        pass",   // code given to the student
  hints: ["Walk with <code>curr = self.front</code> …", "<pre>…</pre>"],   // HTML
  rubric: ["Walks the list once: O(n)", "Handles the empty list"],
  model: "class LinkedList:\n    …",          // full working solution (code)
  note: "",                                   // optional HTML under the model answer
  mustRecurse: "",                            // optional: name of a function that must call itself
  forbid: [["\\.sort\\(|sorted\\(", "Don't use built-in sorting"]],   // optional: [regex, message] pairs checked against the code
  tests: [
    { name: "Empty list", code: "ll = LinkedList()\nassert ll.count(5) == 0" },
    { name: "Three matches", code: "ll = LinkedList()\nfor x in [5, 1, 5, 5]:\n    ll.push_front(x)\nassert ll.count(5) == 3, f'got {ll.count(5)}'" }
  ]
}
```

Each test runs the student's code fresh, then the test's code. A test passes when it raises nothing. Put a helpful message on asserts: `assert got == 3, f"expected 3, got {got}"`. Tests run with a time limit, so an infinite loop fails instead of freezing the page. Include at least one edge case (empty, one item, not found) and at least one test with bigger data.

### Level 8: `mock` (timed mock test)

```js
{
  id: "q4-mockA", title: "Mock Quiz 4 · A", minutes: 20,   // minutes overrides the bank's mockMinutes
  parts: [
    { name: "Part A · Short answer", items: [
      { q: "…", code: "", draw: null, marks: 2,
        points: [ { t: "…", kw: ["…"], min: 1 } ],      // OR rubric: [{ t: "…", m: 1 }]
        model: "<p>…</p>" }                              // HTML model answer
    ]},
    { name: "Part B · Coding", items: [
      { q: "<p>Write …</p>", starter: "…", marks: 6,
        rubric: [ { t: "…", m: 2 }, … ],
        modelCode: "…",                                  // Python model answer
        tests: [ … ] }                                   // optional: same as level 7; runnable after hand-in
    ]}
  ]
}
```

Nothing runs and no answers show until the student hands in. Then they mark themselves point by point. Keep a quiz mock to about 20 minutes and a midterm/final mock to about 90–110 minutes.

---

## Simulation engines

Engines live in `trainer/js/engines-*.js` as `DSA.engines[name] = { title, build(params), random(rng, params) }`. `build` returns:

```js
{
  prompt: "<p>HTML</p>",
  draw: drawSpec | null,                      // the starting picture
  parts: [                                    // what the student fills in
    { type: "cells", label: "Final table", expected: ["", "alpha", "T", …], start: 0 },
    { type: "seq",   label: "Preorder", expected: ["40", "20r", "60"], format: "Space-separated. Add r after a red node: 40 20r 60" },
    { type: "grid",  label: "Dijkstra table", cols: ["Vertex", "Distance", "Previous"], rows: [["A", "0", "-"], …], fixed: [0] },
    { type: "value", label: "Height", expected: "3", accept: ["3"] }
  ],
  steps: [ { text: "<p>Insert 40: …</p>", draw: drawSpec } ],   // the worked solution, one picture per step
  note: "<p>optional HTML shown after checking</p>"
}
```

Checking ignores case and extra spaces. In `cells` and `grid`, an empty cell matches `""`, and `-`, `none`, `null` all count as "nothing". Tombstones are written `T`.

| Engine | `params` | Student enters |
|---|---|---|
| `hash-linear` | `size`, `ops: [["insert", key, hashIndex], ["remove", key]]`, `tombstones: true/false`, `show: "final"/"each"` | The table (cells) at the end, or after each operation |
| `hash-chain` | `size`, `ops` (same), `show` | Each bucket's chain, front to back |
| `heap` | `kind: "min"/"max"`, `mode: "insert"/"remove"/"heapify"/"sort"`, `values` (insert) or `array` (the others), `count` (removes), `show: "final"/"each"` | The heap array |
| `bst` | `values` (insert order), `remove: [...]` (optional), `ask: ["pre","in","post","bfs","height","leaves"]`, `show` | Traversals / values |
| `traversal` | `tree` (nested `[v, left, right]`), `ask` | Traversals, height, leaves |
| `avl` | `values`, `show` | Preorder (+ optionally balances) |
| `rb` | `values`, `show` | Preorder with `r` after red nodes |
| `ttt` | `values`, `show` | Each level as bracketed nodes: `[40] / [20] [60 70]` |
| `dijkstra` | `nodes: {A: [x, y]}`, `edges: [["A","B",4]]`, `directed`, `start` | Table: distance and previous for every vertex, plus the order vertices become known |
| `kruskal` | `nodes`, `edges` | Edges in the order they're added, total weight |
| `prim` | `nodes`, `edges`, `start` | Edges in the order they're added, total weight |
| `graph-rep` | `nodes`, `edges`, `directed`, `ask: ["matrix","list"]` | Adjacency matrix / adjacency lists |
| `list-ops` | `kind: "stack"/"queue"/"list"`, `ops` (`push`/`pop` for stacks, `enqueue`/`dequeue` for queues, `push_front`/`push_back`/`pop_front`/`pop_back` for lists) | Final contents (front first / top last) and the values returned |
| `circular-queue` | `capacity`, `ops: [["enqueue", x], ["dequeue"]]` | Array cells, `front` index, `back` index |
| `sort` | `alg: "bubble"/"selection"/"insertion"/"merge"/"quick"`, `array` | The array after each pass / partition / merge |
| `binary-search` | `array` (sorted), `key` | Indices checked as `mid`, and the result |

Every engine also supports `random: true` on the item: `random(rng, params)` keeps the item's settings (size, kind, tombstones…) and makes new values.

---

## Drawings inside questions

Any `mcq`, `explain`, `sim` or mock item can carry `draw`, rendered as SVG in the guides' style:

```js
{ kind: "tree",  tree: [50, [30, 20, 40], [70, null, 80]] }       // node can be {v: 30, c: "r"|"b"|"hl", note: "+1"}
{ kind: "heap",  cells: [5, 10, 8, 20], idx: true }                // tree drawn from an array, plus the array
{ kind: "array", cells: ["beta", null, "T", 8], hl: [3], ptrs: [[0, "front"]] }
{ kind: "list",  items: [10, 20, 30], double: true, sentinels: false, back: true, labels: [[1, "curr"]] }
{ kind: "graph", nodes: { A: [0, 0], B: [2, 1] }, edges: [["A", "B", 4]], directed: false, hl: [["A", "B"]], dist: { A: "0" } }
{ kind: "ttt",   tree: [[30, 60], [[10, 20]], [[40]], [[70, 80]]] }
{ kind: "chain", buckets: [[], ["cat"], [], ["dog", "emu"]] }
{ kind: "stack", items: [1, 2, 3] }
{ kind: "table", head: ["Vertex", "Dist"], rows: [["A", "0"]] }
{ kind: "group", items: [ drawSpec, drawSpec ], captions: ["before", "after"] }
```

Graph coordinates use a y-up grid in "units" (about 60px each).

---

## Testing your questions

```bash
node scripts/check-banks.mjs            # everything
node scripts/check-banks.mjs quiz4      # one bank
```

It checks ids, topics and required fields; runs every `trace` with Python 3 and compares the output; runs every `code` model answer (and mock items with tests) against its own tests; checks `mustRecurse` and `forbid` against the model; and builds every `sim` item with its engine. A clean run ends with `0 problems`.

In the browser, open `trainer/index.html` and run `__selfTest()` in the console to do the same checks with Pyodide.

---

## Checklist before you open a pull request

- [ ] Guide edits are in the `.typ` source **and** the rebuilt PDF is committed
- [ ] New guide: named `NN-topic.typ`, a self-test after every section, added to the README table
- [ ] New questions: unique `id`s, valid `topic` keys, `ref` points at the right guide section
- [ ] `node scripts/check-banks.mjs` reports `0 problems`
- [ ] No lab handouts, lab solutions or real test questions
