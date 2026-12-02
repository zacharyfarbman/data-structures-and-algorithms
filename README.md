# Data Structures & Algorithms: Study Kit

Free, student-made study material for **DSA301, Data Structures and Algorithms in Python**:

- **12 printable study guides**: one PDF per unit, with diagrams, self-tests and an answer key.
- **An interactive trainer** with a tab for every quiz and test, which runs in your browser.

<p align="center">
  <a href="https://zacharyfarbman.github.io/data-structures-and-algorithms/trainer/"><b>▶&nbsp; Open the DSA Trainer</b></a>
  &nbsp;·&nbsp;
  <a href="#study-guides"><b>📄&nbsp; Download the study guides</b></a>
</p>

<p align="center">
  <a href="https://zacharyfarbman.github.io/data-structures-and-algorithms/trainer/"><img src="docs/images/trainer.png" alt="The DSA Trainer home page: a tab for each quiz, the midterm and the final, and an animated 3D binary search tree" width="820"></a>
</p>

> [!NOTE]
> This is an unofficial, student-made resource. It is not affiliated with or endorsed by Seneca Polytechnic or any instructor. Always check against your own course materials and announcements. The guides adapt the [Seneca DSA course notes](https://seneca-ictoer.github.io/data-structures-and-algorithms) (CC BY 2.5 Canada) with new examples. No lab handouts, lab solutions or real test questions are included.

---

## Contents

- [What's inside](#whats-inside)
- [How to study with this kit](#how-to-study-with-this-kit)
- [Study guides](#study-guides)
- [The DSA Trainer](#the-dsa-trainer)
- [Repository layout](#repository-layout)
- [Building and testing](#building-and-testing)
- [Contributing](#contributing)
- [License](#license)

## What's inside

| | What it is | Best for |
|---|---|---|
| 📄 **[Study guides](#study-guides)** | Typst-built PDFs: concise notes, highlighted Python, trees, lists, tables and graphs drawn step by step, "common trap" boxes, worked 5-step analyses, a self-test after every section and a summary sheet | Learning a unit and reviewing it the night before |
| 🧪 **[DSA Trainer](https://zacharyfarbman.github.io/data-structures-and-algorithms/trainer/)** | A single-page web app with **819 practice items** in eight tabs (Quiz 1 … Final). It runs your Python against real tests, generates endless hand-simulation problems, and has 16 timed mock tests | Turning "I recognize it" into "I can do it on paper" |

## How to study with this kit

The kit is built around **retrieval practice**: recalling something from memory, rather than re-reading it, is one of the best-supported ways to make it stick. Every part of the kit makes you answer before it shows you the answer.

1. **Read a guide section**, including every code block and diagram. Say out loud what each line does.
2. **Close the guide and do its ✎ Self-test** on paper. Then check the answer key at the back of the PDF.
3. **Practise in the trainer.** Open the tab for your next quiz. Levels 1–3 are *open book*: every question names the guide section that covers it (for example `LL §4.2`) and links to the PDF.
4. **Do it by hand.** Levels 4–5 are the paper-test skills: run an algorithm by hand (hash tables, heaps, red-black trees, Dijkstra…) and do the 5-step analysis. Press **New problem ↻** for endless fresh ones.
5. **Go closed book.** Levels 6–8 make you explain, code from memory and sit a timed mock, then mark yourself against a grader's key points.
6. **Space it out.** Come back the next day and redo whatever isn't green yet. The trainer's *"Only ones not yet right"* filter is made for this.

## Study guides

Click a guide to read or download the PDF.

| # | Guide | Covers | For | Pages | Self-test Qs |
|:-:|---|---|---|:-:|:-:|
| 1 | 🐍 **[Python](guides/01-python.pdf)** | Types, strings, lists, dictionaries, loops and `range`, functions, classes with a nested `Node`, exceptions; a C++ → Python table | Quiz 1 | 41 | 46 |
| 2 | ⏱️ **[Analysis of Algorithms](guides/02-analysis.pdf)** | Counting operations, T(n), growth rates, Big-O / Ω / Θ, the 5-step analysis of loops, nested loops, halving loops, linear and binary search | Quiz 2 | 32 | 42 |
| 3 | 🔁 **[Recursion](guides/03-recursion.pdf)** | Base cases, the run-time stack, wrapper + helper functions, recurrences and the expansion method, drawbacks of recursion | Quiz 3 | 27 | 31 |
| 4 | 🔎 **[Searching & Sorting](guides/04-searching-sorting.pdf)** | Linear and binary search, bubble / selection / insertion sort, merge sort, quick sort: code, hand traces and run times | Quiz 3 | 21 | 34 |
| 5 | 🔗 **[Linked Lists](guides/05-lists.pdf)** | The list ADT, singly and doubly linked lists, the course's `LinkedList`, sentinels, iterators, stacks and queues | Quiz 4 | 40 | 53 |
| 6 | #️⃣ **[Tables & Hashing](guides/06-tables.pdf)** | The table ADT, simple tables, hash functions, chaining, linear probing with and without tombstones, load factor, rehashing | Midterm | 28 | 39 |
| 7 | 🕸️ **[Graphs](guides/07-graphs.pdf)** | Graph vocabulary, adjacency matrices and lists, Dijkstra's algorithm, minimum spanning trees with Kruskal and Prim | Quiz 5 | 34 | 34 |
| 8 | 🌳 **[Trees](guides/08-trees.pdf)** | Tree vocabulary, binary tree shapes, the four traversals, recursive tree functions | Final | 27 | 41 |
| 9 | ⛰️ **[Heaps & Heap Sort](guides/09-heaps.pdf)** | Priority queues, binary heaps in an array, percolate up and down, heapify, heap sort | Final | 26 | 38 |
| 10 | 🌲 **[Binary Search Trees](guides/10-bst.pdf)** | The BST rule, search, insert, remove with the inorder successor, iterative and recursive methods | Final | 26 | 38 |
| 11 | ⚖️ **[Balanced Trees](guides/11-balanced-trees.pdf)** | Augmented data structures, rotations, AVL trees, red-black trees (bottom-up insertion), 2-3 trees | Quiz 6 · Final | 34 | 40 |
| 12 | 🧩 **[Complexity Theory](guides/12-complexity.pdf)** | Decision problems, the halting problem, tractable vs intractable, P, NP, NP-complete, NP-hard | Final | 11 | 14 |

<p align="center">
  <img src="docs/images/guide-page.png" alt="A page from the Binary Search Trees guide: removing a node with the inorder successor, drawn before and after, with key-idea and common-trap boxes" width="560">
</p>

Every guide has:

- **Key idea**, **Common trap**, **Exam tip** and **Memorize this** boxes
- **✗ Wrong / ✓ Right** code comparisons, showing the mistakes that cost marks on a paper test
- Every **diagram drawn with Typst** (CeTZ) in the same colours as the trainer: trees, heaps, linked lists, hash tables, graphs, call trees
- Full **5-step analyses** laid out the way the tests ask for them
- A **✎ Self-test** after each section, with all the answers collected in an **answer key** at the back
- A one-page **summary sheet** for a last look before a quiz

## The DSA Trainer

**[Open it here →](https://zacharyfarbman.github.io/data-structures-and-algorithms/trainer/)** It needs no install and no account. Your progress is saved in your browser.

Each tab is one assessment. **Midterm** also contains every Quiz 1–4 item, and **Final** contains every Quiz 5–6 item, so the big tests' tabs are complete on their own.

| Tab | Covers | Own items |
|---|---|:-:|
| **Quiz 1** | Python refresher | 96 |
| **Quiz 2** | Time complexity of iterative programs | 97 |
| **Quiz 3** | Recursion, complexity of recursive programs, searching & sorting | 108 |
| **Quiz 4** | Linked lists, stacks and queues | 90 |
| **Midterm** | Everything above, plus tables and hashing | 71 + Quizzes 1–4 |
| **Quiz 5** | Graphs | 99 |
| **Quiz 6** | Red-black trees (with AVL and 2-3 trees) | 86 |
| **Final** | Trees, BSTs, heaps, augmented data structures, complexity theory | 172 + Quizzes 5–6 |

Every tab climbs the same eight levels (a level only appears when the tab has items for it):

| Level | Name | What you do | Items |
|:-:|---|---|:-:|
| 1 | **Recognize** | Multiple choice, each with an explanation | 312 |
| 2 | **Trace** | Predict *exactly* what Python prints | 122 |
| 3 | **Complete** | Fill in the missing pieces of real code | 84 |
| 4 | **Simulate** | Run an algorithm by hand: hash tables, heaps, BST/AVL/red-black/2-3 inserts, Dijkstra, Kruskal, Prim, sorts. Endless **New problem ↻** and a step-by-step worked solution | 88 |
| 5 | **Analyze** | The 5-step analysis: counts beside each line, T(n), Big-O (auto-checked), compared with a model | 49 |
| 6 | **Explain** | Long-answer theory, marked against a grader's key points | 71 |
| 7 | **Write** | Write Python that runs in the browser (Pyodide) against real tests | 77 |
| 8 | **Mock test** | Timed and closed book; nothing runs until you hand in, then you mark yourself with a rubric | 16 |

<p align="center">
  <img src="docs/images/trainer-simulate.png" alt="The Simulate level: a red-black tree insertion problem with an endless New problem button" width="820">
</p>

Other features:

- **Green / yellow / red** progress: green means right without help, yellow right after a hint or a second try, red missed
- **Readiness by topic** on each tab's home page, with your weakest topics flagged *Focus*
- Every simulation follows the **course notes' conventions** (inorder successor, balance = height(right) − height(left), bottom-up red-black insertion, the notes' linear-probing removal)
- **Light and dark** themes, and an animated three.js scene per tab (it holds still if you prefer reduced motion)

## Repository layout

```text
.
├── guides/
│   ├── 01-python.pdf … 12-complexity.pdf   the study guides
│   └── src/
│       ├── template.typ        page style, callout boxes, self-tests, 5-step analysis blocks
│       ├── diagrams.typ        trees, heaps, lists, arrays, hash tables, graphs, growth curves
│       └── 01-python.typ …     one source file per guide
├── trainer/
│   ├── index.html              the trainer (GitHub Pages serves it at /trainer/)
│   ├── styles.css
│   ├── js/                     app, cards, drawings, Python runner, simulation engines, 3D scenes
│   └── banks/                  the questions: one file per tab
├── scripts/
│   ├── build-guides.sh         compile every guide to PDF
│   ├── check-banks.mjs         validate every question (runs traces and model answers with Python)
│   └── test-engines.mjs        property tests for the simulation engines
├── docs/images/                screenshots for this README
└── CONTRIBUTING.md             how to add guides, questions and engines
```

## Building and testing

The PDFs are committed, so you only need this if you change a guide or a question.

```bash
brew install typst                 # Typst 0.13 or newer (Windows: winget install --id Typst.Typst)
./scripts/build-guides.sh          # all guides  (or: ./scripts/build-guides.sh 05-lists)

node scripts/check-banks.mjs       # every question bank; needs Node 18+ and python3. Ends with "0 problems"
node scripts/test-engines.mjs      # simulation engines: thousands of random problems against invariants
```

To try the trainer locally, serve the folder (for example `python3 -m http.server`) and open `http://localhost:8000/trainer/`. In the browser console, `__selfTest()` re-checks every answer key with the in-browser Python.

## Contributing

Corrections and new questions are welcome. See **[CONTRIBUTING.md](CONTRIBUTING.md)** for the guide template, the question formats, the simulation engines and the checklist.

## License

The code and original material are under the [MIT License](LICENSE). Material adapted from the Seneca DSA course notes remains under its [CC BY 2.5 Canada](https://creativecommons.org/licenses/by/2.5/ca/) licence.
