#import "template.typ": *
#import "@preview/cetz:0.4.2"

// keep the ✗/✓ labels on the same page as their code
#let _compare = compare
#let compare(..args) = block(breakable: false, width: 100%, _compare(..args))

#show: guide.with(
  title: "Linked Lists",
  subtitle: "Lists, singly and doubly linked lists, sentinels, iterators, stacks and queues",
  accent: c-unit-a,
  assessment: "Quiz 4 & Midterm",
  intro: callout("The test format", c-key)[
    *Quiz 4* is on paper, about 20 minutes, pencil only. Expect to *write linked-list methods by hand*, *draw the list* after some code runs, give *run times*, and explain choices such as "which end of the list should a stack use?". Linked lists come back on the *midterm*, together with everything else before it.

    The *reference sheet* printed with the midterm has the course's doubly linked `LinkedList` (nested `Node(data, next=None, prev=None)`, `self.front`, `self.back`), its `push_front` and `pop_front` (no sentinels), and the line "Stack – FILO, Queue – FIFO". So you can *copy* the class skeleton and those two methods, but you must *know* everything else: `push_back`, `pop_back`, inserting and removing in the middle, sentinels, and how stacks and queues are built.

    Adapted in part from the Seneca DSA course notes (CC BY 2.5 Canada). All examples and questions are original.
  ],
)

// pointer-surgery diagram: nodes placed by hand, every pointer drawn explicitly.
//   nodes: array of (id:, x:, y:, v:, n:, p:, hl:, st:)
//     x, y   slot / row (y = 1 is one row ABOVE the list)
//     n, p   id of the node that next / prev points at; none = None; "" = not drawn
//     hl     ("n",) / ("p",) / ("n", "p"): pointers that this step CHANGES (drawn thick, cinnamon)
//     st     "new" (dashed outline), "hl" (highlighted), "gone" (unlinked, faded), "sent" (sentinel)
//   ptrs: ((name, id), (name, id, "down"), (name, id, "up", true)): outside pointers; true = changed
//   ghost: ((id, "n"|"p", target),): an old pointer, drawn dashed grey
#let pd(nodes, ptrs: (), ghost: (), double: true, gap: 0.95, rowh: 1.35, scale: 1) = {
  let dw = 0.75
  let pw = 0.32
  let nw = if double { dw + 2 * pw } else { dw + pw }
  let h = 0.5
  let slot = nw + gap
  let pos = (:)
  for n in nodes { pos.insert(n.id, (n.x * slot, n.at("y", default: 0) * rowh)) }
  let hlc = c-cinnamon-ink
  let tx(body, size: 8.5pt, fill: c-slate, weight: "bold", font: ("Avenir Next", "Helvetica Neue", "Helvetica", "Libertinus Sans")) = text(font: font, size: size, fill: fill, weight: weight, [#body])
  let mono = ("JetBrainsMono NF", "JetBrains Mono", "Menlo", "DejaVu Sans Mono")
  cetz.canvas(length: scale * 1cm, {
    import cetz.draw: *
    let arrow(s, e, col, th, dashed: false) = line(s, e, stroke: (paint: col, thickness: th, dash: if dashed { "dashed" } else { none }), mark: (end: "stealth", fill: col, scale: 0.6))
    // a next arrow ends on the target's left edge, a prev arrow on its right edge
    let next-end(x, y, t) = { let (a, b) = pos.at(t); (a, b + 0.62 * h) }
    let prev-end(x, y, t) = { let (a, b) = pos.at(t); (a + nw, b + 0.3 * h) }
    for n in nodes {
      let (x, y) = pos.at(n.id)
      let st = n.at("st", default: none)
      let fill = if st == "sent" { luma(225) } else if st == "hl" { c-cinnamon } else if st == "gone" { white } else { c-sulphur }
      let stroke = if st == "new" { (paint: hlc, thickness: 1.4pt, dash: "dashed") } else if st == "gone" { (paint: luma(140), thickness: 0.8pt, dash: "dashed") } else { 0.9pt + c-slate }
      rect((x, y), (x + nw, y + h), fill: fill, stroke: stroke, radius: 0.04)
      let dx0 = if double { x + pw } else { x }
      if double { line((x + pw, y), (x + pw, y + h), stroke: 0.6pt + c-slate) }
      line((dx0 + dw, y), (dx0 + dw, y + h), stroke: 0.6pt + c-slate)
      let v = n.at("v", default: "")
      content((dx0 + dw / 2, y + h / 2), tx(if st == "sent" { "" } else { str(v) }, fill: if st == "gone" { luma(120) } else { c-slate }))
      if st == "sent" { content((x + nw / 2, y - 0.18), anchor: "north", tx("sentinel", size: 6.5pt, fill: luma(110), weight: "regular")) }
      let hls = n.at("hl", default: ())
      // next
      let nt = n.at("n", default: none)
      let ncol = if "n" in hls { hlc } else if st == "gone" { luma(140) } else { c-slate }
      let nth = if "n" in hls { 1.5pt } else { 0.8pt }
      let s = (dx0 + dw + pw / 2, y + 0.62 * h)
      if nt == none {
        line(s, (x + nw + 0.1, y + 0.62 * h), stroke: if "n" in hls { 1.4pt + hlc } else { 0.6pt + luma(130) })
        content((x + nw + 0.12, y + 0.62 * h), anchor: "west", tx("None", size: 7pt, fill: if "n" in hls { hlc } else { luma(110) }, font: mono, weight: "regular"))
      } else if nt == n.id {
        // a node whose next points back at itself: draw a loop over the top
        bezier((s.at(0), y + h), (x + 0.2, y + h + 0.02), (s.at(0) + 0.35, y + h + 0.8), (x - 0.15, y + h + 0.8), stroke: nth + ncol, mark: (end: "stealth", fill: ncol, scale: 0.6))
      } else if nt != "" {
        arrow(s, next-end(x, y, nt), ncol, nth, dashed: st == "gone")
      }
      // prev
      if double {
        let pt = n.at("p", default: none)
        let pcol = if "p" in hls { hlc } else if st == "gone" { luma(140) } else { c-olive-ink }
        let pth = if "p" in hls { 1.5pt } else { 0.8pt }
        let s = (x + pw / 2, y + 0.3 * h)
        if pt == none {
          line(s, (x - 0.1, y + 0.3 * h), stroke: if "p" in hls { 1.4pt + hlc } else { 0.6pt + luma(130) })
          content((x - 0.12, y + 0.3 * h), anchor: "east", tx("None", size: 7pt, fill: if "p" in hls { hlc } else { luma(110) }, font: mono, weight: "regular"))
        } else if pt != "" {
          arrow(s, prev-end(x, y, pt), pcol, pth, dashed: st == "gone")
        }
      }
    }
    for (id, kind, t) in ghost {
      let (x, y) = pos.at(id)
      let dx0 = if double { x + pw } else { x }
      if kind == "n" { arrow((dx0 + dw + pw / 2, y + 0.62 * h), next-end(x, y, t), luma(150), 0.7pt, dashed: true) }
      else { arrow((x + pw / 2, y + 0.3 * h), prev-end(x, y, t), luma(150), 0.7pt, dashed: true) }
    }
    // outside pointers (front, back, curr, nn, rm): spread out when several share a node and side
    let groups = (:)
    for p in ptrs {
      let side = if p.len() > 2 { p.at(2) } else { "up" }
      let k = p.at(1) + side
      groups.insert(k, groups.at(k, default: ()) + (p,))
    }
    for (k, ps) in groups {
      for (j, p) in ps.enumerate() {
        let (name, id) = (p.at(0), p.at(1))
        let side = if p.len() > 2 { p.at(2) } else { "up" }
        let changed = p.len() > 3 and p.at(3)
        let col = if changed { hlc } else { c-slate.lighten(10%) }
        let (x, y) = pos.at(id)
        let cx = x + nw * (j + 1) / (ps.len() + 1)
        // label position: spread several labels apart so they don't overlap
        let lx = if ps.len() == 1 { cx } else { x + nw / 2 + (j - (ps.len() - 1) / 2) * 1.25 }
        let th = if changed { 1.4pt } else { 0.9pt }
        if side == "up" {
          content((lx, y + h + 0.62), anchor: "south", tx(name, size: 7.5pt, fill: col, font: mono))
          line((lx, y + h + 0.6), (cx, y + h + 0.04), stroke: th + col, mark: (end: "stealth", fill: col, scale: 0.6))
        } else {
          content((lx, y - 0.62), anchor: "north", tx(name, size: 7.5pt, fill: col, font: mono))
          line((lx, y - 0.6), (cx, y - 0.04), stroke: th + col, mark: (end: "stealth", fill: col, scale: 0.6))
        }
      }
    }
  })
}



= Lists and the list ADT

== What a list is

A *list* is a sequence of values with an *ordering*: there is a first item, a second item, and so on. Ordering is *not* the same as sorted. `[30, 10, 20]` is ordered (30 is first) but not sorted. Where a value sits in the list can matter as much as the value itself.

A list is an *ADT* (Abstract Data Type): it says *what* you can do, not *how* it's stored. The "list" in this unit is the general idea, not Python's built-in `list`.

#table(
  columns: (auto, 1fr),
  table.header[Typical list operation][What it does],
  [initialize], [create an empty list],
  [add / remove], [put an item in, take an item out (at the front, the back, or a given spot)],
  [search], [is a value in the list? where?],
  [sort], [put the items in order],
  [iterate], [visit every item, one at a time],
)

A real list usually supports only some of these. The linked list in this course uses these names:

#table(
  columns: (auto, 1fr),
  table.header[Linked list operation][Meaning],
  [`push_front(data)` / `push_back(data)`], [add an item at the front / back],
  [`pop_front()` / `pop_back()`], [remove the frontmost / backmost item],
  [`insert`], [given a spot in the list, add an item just before (or after) it],
  [`erase`], [remove the node at a given spot],
  [traversal], [do something to every node (print, count, sum…)],
)

== Two ways to build a list

There are two standard ways to *implement* a list.

#side(
  fig(arr((10, 20, 30, 40, 50)), caption: [Array: values side by side in memory, found by index]),
  fig(llist((10, 20, 30, 40, 50), scale: 0.8), caption: [Linked list: each value in its own node, chained by pointers]),
)

#table(
  columns: (auto, 1fr, 1fr),
  table.header[][Array-based list][Linked list],
  [Good], [
    - Any item by index in $O(1)$: `a[4]` is one calculation.
    - When sorted, you can use *binary search*.
    - A full array uses less memory than a linked list.
  ], [
    - Grows and shrinks easily: a node exists only when it holds data.
    - No big block of memory needed.
    - Insert or remove at a *known* spot is $O(1)$: a few pointers change and nothing moves.
  ],
  [Bad], [
    - Space is wasted: arrays are made bigger than needed.
    - Insert or remove anywhere but the end *shifts* everything after it: $O(n)$.
    - When full it must grow (copy everything). Always *double* the size, so the cost averages out (amortized $O(1)$ per add), but that one grow is still $O(n)$.
  ], [
    - Every item costs at least one extra pointer.
    - No direct access: to reach node 5 you walk from node 1.
    - No binary search (you can't jump to the middle).
    - Nodes are scattered in memory, so hardware caching doesn't help.
  ],
)

#key[
  *Arrays win at access by index. Linked lists win at adding and removing* (once you are at the right spot), because nothing has to shift.
]

#tip[
  Python's built-in `list` is *array-based*, not a linked list. C++'s `std::list` is a linked list.
]

#remember[
  *Memory:* a pointer takes about as much room as an integer. So a singly linked list of integers uses about *twice* the memory of the same integers in a full array. An array that is *more than 50% full* stores integers more compactly than a singly linked list.
]

== Run times: array vs linked list

$n$ is the number of items. "Known node" means you already have a reference to the node (for example from a search you just did).

#table(
  columns: (1.5fr, 1fr, 1fr, 1fr, 1fr),
  table.header[Operation][Array (with size)][Singly, `front` only][Singly, `front` + `back`][Doubly, `front` + `back`],
  [get item $i$], [$O(1)$], [$O(n)$], [$O(n)$], [$O(n)$],
  [add at front], [$O(n)$ (shift)], [$O(1)$], [$O(1)$], [$O(1)$],
  [add at back], [$O(1)$ amortized], [$O(n)$ (walk)], [$O(1)$], [$O(1)$],
  [remove front], [$O(n)$ (shift)], [$O(1)$], [$O(1)$], [$O(1)$],
  [remove back], [$O(1)$], [$O(n)$], [*$O(n)$*], [$O(1)$],
  [insert / remove at a known node], [$O(n)$ (shift)], [after it: $O(1)$, before it or the node itself: $O(n)$], [same as left], [$O(1)$],
  [search (unsorted)], [$O(n)$], [$O(n)$], [$O(n)$], [$O(n)$],
  [search (sorted)], [$O(log n)$ binary search], [$O(n)$], [$O(n)$], [$O(n)$],
)

#trap[
  *Remove back on a singly linked list is $O(n)$ even with a `back` pointer.* After removing the last node, `back` must move to the node *before* it, and a singly linked node has no `prev`. You have to walk from the front to find it.
]

#selftest[
  #q[What does it mean for a list to have an "ordering"? Is an ordered list always sorted?][There is a first item, a second item, and so on, and position matters. No: `[30, 10, 20]` is ordered but not sorted.]
  #q[Give two advantages of an array-based list and two of a linked list.][Array: $O(1)$ access by index; binary search when sorted; less memory when nearly full. Linked list: grows/shrinks node by node with no wasted space; insert/remove at a known spot is $O(1)$ with no shifting; no big contiguous block needed.]
  #q[Why can't you use binary search on a linked list?][Binary search jumps to the middle item. A linked list has no direct access: reaching the middle means walking $n/2$ nodes, so the "jump" itself is $O(n)$.]
  #q[An array of integers is 70% full. Does it use more or less memory than a singly linked list holding the same integers?][Less. The linked list stores a pointer with every integer (about double the space). Any array more than 50% full beats it.]
  #q[An array-based list is full. Should it grow by 10 cells or double? Why?][Double. Doubling makes the copying cost average out to $O(1)$ per add (amortized). Growing by a constant amount means copying everything again every few adds, which gives poor performance.]
  #q[What is the run time of removing the last item of a singly linked list that has both `front` and `back`? Why?][$O(n)$. You must find the node before the last one so it can become the new back, and the only way is to walk from the front.]
]

= Nodes and the course's LinkedList

== Singly vs doubly linked

The building block is a *node*: one piece of data plus one or more pointers to other nodes.

- *Singly linked*: each node has `data` and `next` (one pointer out of each node).
- *Doubly linked*: each node has `data`, `next` *and* `prev`.

#side(
  fig(llist((4, 8, 15)), caption: [Singly linked: `next` only. The last `next` is `None`.]),
  fig(llist((4, 8, 15), double: true, back: true), caption: [Doubly linked: `next` (top arrows) and `prev` (bottom arrows)]),
)

"Singly" describes the links *between nodes*. Whether the list object also keeps a `back` pointer is a separate choice.

== The LinkedList class

This is the class from the course notes and the midterm reference sheet. It is *doubly linked*, with *no sentinels*.

```python
class LinkedList:
    class Node:
        def __init__(self, data, next=None, prev=None):
            self.data = data
            self.next = next
            self.prev = prev

    def __init__(self):
        self.front = None    # first node (None when the list is empty)
        self.back = None     # last node  (None when the list is empty)
```

- `Node` is declared *inside* `LinkedList`, so code outside the list doesn't need to know nodes exist. Inside the class you create one with `self.Node(...)`.
- `Node(data, next=None, prev=None)`: the argument order is *data, next, prev*. `self.Node(7)` makes a node with both pointers `None`. `self.Node(7, self.front)` sets `next` only.
- The list object holds *no data itself*, only `front` and `back`. `back` is optional (a list could keep only `front`), but it makes work at the back fast.
- `None` means "refers to nothing". An *empty* list has `front` and `back` both `None`.

#fig(llist((), back: true), caption: [An empty `LinkedList`])

== Following pointers

Many test questions are "what is `ll.front.next.data`?". Read the chain left to right, one hop at a time.

#fig(llist((4, 8, 15, 16), double: true, back: true))

#table(
  columns: (1fr, auto, 1.4fr),
  table.header[Expression][Value][Why],
  [`ll.front.data`], [`4`], [first node],
  [`ll.front.next.next.data`], [`15`], [two hops forward],
  [`ll.back.prev.data`], [`15`], [one hop back from the last node],
  [`ll.front.prev`], [`None`], [nothing before the first node],
  [`ll.back.next`], [`None`], [nothing after the last node],
  [`ll.front.next.prev is ll.front`], [`True`], [forward then back returns to the same node],
  [`ll.back.next.data`], [crash], [`AttributeError: 'NoneType' object has no attribute 'data'`],
)

#remember[
  `None.anything` crashes with `AttributeError`. Before you follow a pointer (`x.next`, `x.prev`, `x.data`), make sure `x` is not `None`. This is the source of almost every special case in this unit.
]

== The rules every method must keep

A doubly linked list is *valid* only when all of these are true. After writing any method, check them on the *before* and *after* pictures.

#remember[
  + *Empty list:* `front is None` *and* `back is None` (never just one of them).
  + *Ends:* `front.prev is None` and `back.next is None`.
  + *Links agree:* for every node `x`, if `x.next` is a node then `x.next.prev is x`, and if `x.prev` is a node then `x.prev.next is x`.
  + *Both walks match:* walking `next` from `front` visits the same nodes as walking `prev` from `back`, in reverse.
]

The code checks in the trainer do exactly this: they walk forwards *and* backwards after every operation.

#selftest[
  #q[Write the `Node` class for a *singly* linked list, in course style.][
    ```python
    class Node:
        def __init__(self, data, next=None):
            self.data = data
            self.next = next
    ```
  ]
  #q[`ll` holds 3 ⇄ 6 ⇄ 9 (doubly linked). Give: (a) `ll.front.next.data` (b) `ll.back.prev.prev.data` (c) `ll.front.next.next.next` (d) `ll.back.prev.next.data`][(a) `6` (b) `3` (c) `None` (d) `9`]
  #q[What are `front` and `back` in an empty `LinkedList`? In a list with exactly one node?][Empty: both `None`. One node: both refer to *the same node*, and that node's `next` and `prev` are both `None`.]
  #q[Why is `Node` declared inside `LinkedList`?][To hide it. Users of the list work with data (and iterators), not nodes. Other classes (like trees) can have their own `Node` without a clash.]
  #q[A list has `front` pointing at a node, but `back` is `None`. Which rule is broken? Give one method that would crash because of it.][Rule 1: a list is empty only when *both* are `None`. `push_back` would see `back is None`, think the list is empty, and set `front` to the new node, losing every existing node. (`pop_back` would do nothing.)]
]

= Traversal, search and counting

== Walking the list

Almost every method walks the list with a local pointer, usually called `curr`. *Never walk with `self.front` itself*: moving it would throw the nodes away.

```python
def print_forward(self):
    curr = self.front              # start at the first node
    while curr is not None:        # stop after the last node
        print(curr.data, end=" ")
        curr = curr.next           # hop to the next node
    print()
```

#fig(pd((
  (id: "a", x: 0, v: 4, n: "b", p: none),
  (id: "b", x: 1, v: 8, n: "c", p: "a"),
  (id: "c", x: 2, v: 15, n: none, p: "b"),
), ptrs: (("front", "a"), ("back", "c"), ("curr", "b", "down"))), caption: [Halfway through the walk: `curr` is on the second node. `curr = curr.next` moves it to 15, then to `None`.])

Walking *backwards* is the same with `prev`, starting at `back`:

```python
def print_backward(self):
    curr = self.back
    while curr is not None:
        print(curr.data, end=" ")
        curr = curr.prev
    print()
```

#key[
  *The walk pattern:* `curr = self.front`, then `while curr is not None:` do something with `curr`, then `curr = curr.next`. It visits every node once, works on an empty list (the loop runs 0 times), and is $O(n)$.
]

== Search, count and friends

Same pattern, different body:

```python
def search(self, value):         # is value in the list?
    curr = self.front
    while curr is not None:
        if curr.data == value:
            return True          # found: stop early
        curr = curr.next
    return False                 # walked off the end: not found

def count(self, value):          # how many nodes hold value?
    total = 0
    curr = self.front
    while curr is not None:
        if curr.data == value:
            total += 1
        curr = curr.next
    return total

def get(self, i):                # data in node number i (0 = front)
    curr = self.front
    for _ in range(i):
        if curr is None:
            raise IndexError("index out of range")
        curr = curr.next
    if curr is None:
        raise IndexError("index out of range")
    return curr.data
```

Inside the class, a search often returns the *node* (or `None`) instead of `True`/`False`, so another method can then insert or remove there.

#compare(
  ```python
  curr = self.front
  while curr.next is not None:
      if curr.data == value:
          return True
      curr = curr.next
  return False
  ```,
  ```python
  curr = self.front
  while curr is not None:
      if curr.data == value:
          return True
      curr = curr.next
  return False
  ```,
)

The left version *never checks the last node*, and it *crashes on an empty list* (`None.next`). Use `while curr.next is not None` only when you *want* to stop *on* the last node (for example in a singly linked `push_back` with no `back` pointer).

#trap[
  - Forgetting `curr = curr.next` gives an *infinite loop*.
  - Putting `curr = curr.next` inside the `if` (wrong indentation) also loops forever when the first node doesn't match.
  - `return False` *inside* the loop (in an `else:`) stops after checking only the first node.
]

== Analysing a walk

Count the way the course notes do: each assignment, comparison, arithmetic operator, function call and `return` is 1 operation. (Attribute access with `.` is not counted here. Counting it is fine too, as long as you are consistent.) The worst case for `search` is an *unsuccessful* search: every node is checked.

#analysis(
  vars: [Let $n$ represent the number of nodes in the list. Let $T(n)$ represent the number of operations for an unsuccessful search.],
  code: ```python
  def search(self, value):
      curr = self.front              # 1
      while curr is not None:        # n + 1  (n trues, then 1 false)
          if curr.data == value:     # n
              return True            # 0      (never found)
          curr = curr.next           # n
      return False                   # 1
  ```,
  expr: $T(n) = 1 + (n + 1) + n + n + 1$,
  simplify: $ T(n) = 3n + 3 $,
  result: [$T(n)$ is $O(n)$],
)

#tip[
  A `while` condition is checked *one more time* than the loop body runs (the last check is the one that fails). That's where the $n + 1$ comes from.
]

#selftest[
  #q[What does this print for the list 5 ⇄ 2 ⇄ 7?
    ```python
    curr = ll.back
    while curr.prev is not None:
        print(curr.data, end=" ")
        curr = curr.prev
    ```
  ][`7 2 ` (with spaces). The loop stops when `curr` is the front node, so 5 is never printed.]
  #q[Write `total(self)`, which returns the sum of the data in all nodes (0 for an empty list).][
    ```python
    def total(self):
        rc = 0
        curr = self.front
        while curr is not None:
            rc += curr.data
            curr = curr.next
        return rc
    ```
  ]
  #q[A student writes `while self.front is not None: ...; self.front = self.front.next` to print the list. What goes wrong?][It prints correctly once, but it moves the list's own `front` to `None`. Every node is lost and the list now looks empty (with `back` still pointing at the old last node, so the list is also invalid). Always walk with a local `curr`.]
  #q[What is the run time of `count(value)`? Is there a best case that's faster?][$O(n)$. No: `count` must look at every node even if the first one matches, so best and worst are both linear.]
  #q[Write `length(self)` that returns the number of nodes by walking the list. If the list kept a `self.size` counter instead, what would the run time be, and what extra work would every other method need?][
    ```python
    def length(self):
        n = 0
        curr = self.front
        while curr is not None:
            n += 1
            curr = curr.next
        return n
    ```
    The walk is $O(n)$. With `self.size`, `length` is $O(1)$, but every push and pop must add or subtract 1.
  ]
]

= Adding nodes

Every insertion follows the same two steps from the notes:

#flow[create `nn` with the data][set `nn`'s own pointers][fix the neighbours][fix `front` / `back` if needed]

In the pictures below, *thick orange arrows are the pointers the step changes*. A dashed outline marks the new node.

== push_front

*General case* (the list is not empty). Push 5 onto 10 ⇄ 20:

#grid(
  columns: (1fr, 1fr),
  row-gutter: 6pt,
  fig(pd((
    (id: "a", x: 1, v: 10, n: "b", p: none),
    (id: "b", x: 2, v: 20, n: none, p: "a"),
  ), ptrs: (("front", "a"), ("back", "b"))), caption: [Before]),
  fig(pd((
    (id: "nn", x: 0, v: 5, n: "a", p: none, st: "new", hl: ("n",)),
    (id: "a", x: 1, v: 10, n: "b", p: none),
    (id: "b", x: 2, v: 20, n: none, p: "a"),
  ), ptrs: (("front", "a"), ("back", "b"), ("nn", "nn", "down"))), caption: [Step 1: `nn = self.Node(data, self.front)`]),
  fig(pd((
    (id: "nn", x: 0, v: 5, n: "a", p: none, st: "new"),
    (id: "a", x: 1, v: 10, n: "b", p: "nn", hl: ("p",)),
    (id: "b", x: 2, v: 20, n: none, p: "a"),
  ), ptrs: (("front", "a"), ("back", "b"), ("nn", "nn", "down"))), caption: [Step 2: `self.front.prev = nn`]),
  fig(pd((
    (id: "nn", x: 0, v: 5, n: "a", p: none, st: "new"),
    (id: "a", x: 1, v: 10, n: "b", p: "nn"),
    (id: "b", x: 2, v: 20, n: none, p: "a"),
  ), ptrs: (("front", "nn", "up", true), ("back", "b"))), caption: [Step 3: `self.front = nn`]),
)

*Special case: the list is empty.* Step 2 would run `None.prev = nn` and crash. Skip it, and instead make `back` point at the new node too: it is both the first and the last node.

#side(
  fig(llist((), back: true), caption: [Before: empty]),
  fig(pd((
    (id: "nn", x: 0, v: 5, n: none, p: none, st: "new"),
  ), ptrs: (("front", "nn", "up", true), ("back", "nn", "up", true))), caption: [After: `front` and `back` both point at `nn`]),
)

This is exactly the version on the reference sheet:

```python
def push_front(self, data):
    nn = self.Node(data, self.front)   # nn.next = old front (None if empty), nn.prev = None
    if self.front is None:             # empty list: nn is also the last node
        self.back = nn
    else:
        self.front.prev = nn           # old front points back at nn
    self.front = nn                    # nn is the new front
```

== push_back

The mirror image of `push_front`: swap `front`↔`back` and `next`↔`prev`.

#side(
  fig(pd((
    (id: "a", x: 0, v: 10, n: "b", p: none),
    (id: "b", x: 1, v: 20, n: none, p: "a"),
  ), ptrs: (("front", "a"), ("back", "b"))), caption: [Before]),
  fig(pd((
    (id: "a", x: 0, v: 10, n: "b", p: none),
    (id: "b", x: 1, v: 20, n: "nn", p: "a", hl: ("n",)),
    (id: "nn", x: 2, v: 30, n: none, p: "b", st: "new", hl: ("p",)),
  ), ptrs: (("front", "a"), ("back", "nn", "up", true))), caption: [After `push_back(30)`: three pointers set]),
)

```python
def push_back(self, data):
    nn = self.Node(data, None, self.back)   # nn.prev = old back, nn.next = None
    if self.back is None:                   # empty list: nn is also the first node
        self.front = nn
    else:
        self.back.next = nn                 # old back points forward at nn
    self.back = nn
```

#tip[
  On a test you can *derive* `push_back` from the `push_front` on the reference sheet: copy it, swap every `front`↔`back` and `next`↔`prev`, and fix the `Node(...)` call so the old back goes in the `prev` slot: `self.Node(data, None, self.back)`.
]

=== push_back on a singly linked list with no back pointer

Without `back`, you must walk to the last node first, so it's $O(n)$:

```python
def push_back(self, data):          # singly linked, front only
    nn = self.Node(data)
    if self.front is None:
        self.front = nn
    else:
        curr = self.front
        while curr.next is not None:   # stop ON the last node
            curr = curr.next
        curr.next = nn
```

== Inserting after a node

Given a node `node` already in the list, put a new node right after it. *Middle case:* insert 25 after the node holding 20 in 10 ⇄ 20 ⇄ 30.

#side(
  fig(pd((
    (id: "a", x: 0, v: 10, n: "b", p: none),
    (id: "b", x: 1, v: 20, n: "c", p: "a"),
    (id: "c", x: 2, v: 30, n: none, p: "b"),
  ), ptrs: (("front", "a"), ("back", "c"), ("node", "b", "down"))), caption: [Before]),
  fig(pd((
    (id: "a", x: 0, v: 10, n: "b", p: none),
    (id: "b", x: 1, v: 20, n: "nn", p: "a", hl: ("n",)),
    (id: "nn", x: 2, y: 1, v: 25, n: "c", p: "b", st: "new", hl: ("n", "p")),
    (id: "c", x: 3, v: 30, n: none, p: "nn", hl: ("p",)),
  ), ptrs: (("front", "a"), ("back", "c"), ("node", "b", "down"))), caption: [After: four pointers set (drawn lifted so you can see them)]),
)

```python
def insert_after(self, node, data):
    nn = self.Node(data, node.next, node)   # 1. nn points at both neighbours
    if node.next is None:                   # node is the back: nn becomes the new back
        self.back = nn
    else:
        node.next.prev = nn                 # 2. the node after points back at nn
    node.next = nn                          # 3. LAST: node points forward at nn
```

*Special case: `node` is the back.* There is no node after it, so `node.next.prev` would crash. Instead `back` moves to `nn`. (`node` can't be `None` here: inserting into an empty list is just `push_front`.)

#side(
  fig(pd((
    (id: "a", x: 0, v: 10, n: "b", p: none),
    (id: "b", x: 1, v: 20, n: none, p: "a"),
  ), ptrs: (("front", "a"), ("back", "b"), ("node", "b", "down"))), caption: [Before: `node` is the back]),
  fig(pd((
    (id: "a", x: 0, v: 10, n: "b", p: none),
    (id: "b", x: 1, v: 20, n: "nn", p: "a", hl: ("n",)),
    (id: "nn", x: 2, v: 25, n: none, p: "b", st: "new", hl: ("p",)),
  ), ptrs: (("front", "a"), ("back", "nn", "up", true))), caption: [After: `back` moves to `nn`]),
)

`insert_before(node, data)` is the mirror image: the special case is when `node` is the *front*, and `front` moves.

#extra[
  In the course's C++ design a user never sees a node: `insert` takes an *iterator* (section 7) that says where to insert. Inside the method, the iterator gives you the node, and the pointer work is exactly what you see here.
]

== Order matters: the lost-list bug

The new node's own pointers can be set at any time. But when you *overwrite* a pointer in the list, you lose whatever it used to point at. If you still need that node, you must have saved it somewhere first.

#compare(
  ```python
  nn = self.Node(data)
  self.front = nn      # old front lost!
  nn.next = self.front # nn.next = nn
  ```,
  ```python
  nn = self.Node(data)
  nn.next = self.front # save old front
  ...                  # prev / back
  self.front = nn      # move front LAST
  ```,
)

#fig(pd((
  (id: "nn", x: 0, v: 5, n: "nn", p: none, st: "new", hl: ("n",)),
  (id: "a", x: 1.3, v: 10, n: "b", p: none, st: "gone"),
  (id: "b", x: 2.3, v: 20, n: none, p: "a", st: "gone"),
), ptrs: (("front", "nn", "down", true),)), caption: [The wrong order: `nn.next` points at `nn` itself, and 10 and 20 can no longer be reached. Printing the list loops forever.])

The same thing happens in the middle:

#compare(
  ```python
  nn = self.Node(data)
  node.next = nn
  nn.next = node.next  # = nn: rest lost
  ```,
  ```python
  nn = self.Node(data, node.next, node)
  node.next.prev = nn
  node.next = nn       # overwrite LAST
  ```,
)

#key[
  *Read a pointer before you overwrite it.* A safe order for inserting: (1) set the new node's `next` and `prev`, (2) fix the neighbour that is still reachable *through* the pointer you are about to change, (3) change that pointer (and `front`/`back`) last.
]

#selftest[
  #q[Draw the doubly linked list (with `front` and `back`) after: `ll = LinkedList()`, `ll.push_front(3)`, `ll.push_back(7)`, `ll.push_front(1)`, `ll.push_back(9)`.][`front` → 1 ⇄ 3 ⇄ 7 ⇄ 9 ← `back`. 1's `prev` and 9's `next` are `None`.]
  #q[In `push_front`, why does the empty case set `self.back = nn`, and why does it skip `self.front.prev = nn`?][The new node is the only node, so it is the last node as well, and `back` must point at it. `self.front` is `None`, so `self.front.prev` would crash with `AttributeError`.]
  #q[Write `push_back` for the course's doubly linked list (no sentinels).][
    ```python
    def push_back(self, data):
        nn = self.Node(data, None, self.back)
        if self.back is None:
            self.front = nn
        else:
            self.back.next = nn
        self.back = nn
    ```
  ]
  #q[A student's `push_front` leaves out `self.front.prev = nn` (but handles `back`). After pushing 1, 2, 3, what does a *forward* print show, and what does a *backward* print show?][Forward: `3 2 1` (the `next` links are fine). Backward from `back` (node 1): `1` only, because 1's `prev` is still `None`. The `prev` chain is broken.]
  #q[Write `insert_before(self, node, data)` for the doubly linked list. Handle `node` being the front.][
    ```python
    def insert_before(self, node, data):
        nn = self.Node(data, node, node.prev)
        if node.prev is None:        # node is the front
            self.front = nn
        else:
            node.prev.next = nn
        node.prev = nn
    ```
  ]
]

= Removing nodes

Removal also has steps from the notes:

#flow[check the node exists][hold it in `rm`][unlink: neighbours (or `front`/`back`) skip it][let it go]

In Python you don't free memory yourself. Once nothing points at a node, Python's garbage collector reclaims it. The notes write `del rm` to show the idea. `del` only removes the *name* `rm`. It doesn't destroy the node.

== pop_front

*General case.* Remove the front of 10 ⇄ 20 ⇄ 30:

#side(
  fig(pd((
    (id: "a", x: 0, v: 10, n: "b", p: none),
    (id: "b", x: 1, v: 20, n: "c", p: "a"),
    (id: "c", x: 2, v: 30, n: none, p: "b"),
  ), ptrs: (("front", "a"), ("back", "c"), ("rm", "a", "down"))), caption: [Before (`rm = self.front`)]),
  fig(pd((
    (id: "a", x: 0, y: 1, v: 10, n: "b", p: none, st: "gone"),
    (id: "b", x: 1, v: 20, n: "c", p: none, hl: ("p",)),
    (id: "c", x: 2, v: 30, n: none, p: "b"),
  ), ptrs: (("front", "b", "up", true), ("back", "c"))), caption: [After: `front` moves on, the new front's `prev` becomes `None`]),
)

*Special case: one node left.* After `self.front = self.front.next`, `front` is `None`, so `self.front.prev = None` would crash. And `back` still points at the removed node. Set `back` to `None` instead.

#side(
  fig(pd((
    (id: "a", x: 0, v: 10, n: none, p: none),
  ), ptrs: (("front", "a"), ("back", "a"), ("rm", "a", "down"))), caption: [Before: one node]),
  fig(llist((), back: true), caption: [After: empty, *both* pointers `None`]),
)

The reference sheet version (it quietly does nothing on an empty list):

```python
def pop_front(self):
    if self.front is not None:        # 1. not empty
        rm = self.front               # 2. hold the node
        self.front = self.front.next  # 3. front moves to the second node
        if self.front is None:        # it was the only node
            self.back = None
        else:
            self.front.prev = None    # 4. new front has nothing before it
        del rm
```

== pop_back

The mirror image of `pop_front`:

#side(
  fig(pd((
    (id: "a", x: 0, v: 10, n: "b", p: none),
    (id: "b", x: 1, v: 20, n: "c", p: "a"),
    (id: "c", x: 2, v: 30, n: none, p: "b"),
  ), ptrs: (("front", "a"), ("back", "c"), ("rm", "c", "down"))), caption: [Before]),
  fig(pd((
    (id: "a", x: 0, v: 10, n: "b", p: none),
    (id: "b", x: 1, v: 20, n: none, p: "a", hl: ("n",)),
    (id: "c", x: 2, y: 1, v: 30, n: none, p: "b", st: "gone"),
  ), ptrs: (("front", "a"), ("back", "b", "up", true))), caption: [After: `back` moves back, the new back's `next` becomes `None`]),
)

```python
def pop_back(self):
    if self.back is not None:
        rm = self.back
        self.back = self.back.prev
        if self.back is None:         # it was the only node
            self.front = None
        else:
            self.back.next = None
        del rm
```

=== pop_back on a singly linked list

No `prev`, so you must walk to the node *before* the last one: $O(n)$.

```python
def pop_back(self):                       # singly linked, front and back
    if self.front is None:                # empty: nothing to do
        return
    if self.front is self.back:           # one node
        self.front = None
        self.back = None
    else:
        curr = self.front
        while curr.next is not self.back: # stop on the second-last node
            curr = curr.next
        curr.next = None
        self.back = curr
```

== Removing any node

To unlink a node `node` from anywhere, two links must skip over it: the one coming *into* it from the left, and the one coming *into* it from the right.

#side(
  fig(pd((
    (id: "a", x: 0, v: 10, n: "b", p: none),
    (id: "b", x: 1, v: 20, n: "c", p: "a"),
    (id: "c", x: 2, v: 30, n: none, p: "b"),
  ), ptrs: (("front", "a"), ("back", "c"), ("node", "b", "down"))), caption: [Before: remove the middle node]),
  fig(pd((
    (id: "a", x: 0, v: 10, n: "c", p: none, hl: ("n",)),
    (id: "b", x: 1, y: 1, v: 20, n: "c", p: "a", st: "gone"),
    (id: "c", x: 2, v: 30, n: none, p: "a", hl: ("p",)),
  ), ptrs: (("front", "a"), ("back", "c"))), caption: [After: `node.prev.next = node.next` and `node.next.prev = node.prev`]),
)

The middle case is two lines. The special cases are when there *is* no node on one side. Then `front` or `back` must be updated instead:

#table(
  columns: (auto, 1fr, 1fr),
  table.header[Case][Left side (`node.prev`)][Right side (`node.next`)],
  [middle node], [`node.prev.next = node.next`], [`node.next.prev = node.prev`],
  [the front], [`self.front = node.next`], [`node.next.prev = node.prev` (= `None`)],
  [the back], [`node.prev.next = node.next` (= `None`)], [`self.back = node.prev`],
  [the only node], [`self.front = node.next` (= `None`)], [`self.back = node.prev` (= `None`)],
)

So one method with two independent `if`s handles all four cases:

```python
def remove_node(self, node):
    if node.prev is None:              # node is the front
        self.front = node.next
    else:
        node.prev.next = node.next
    if node.next is None:              # node is the back
        self.back = node.prev
    else:
        node.next.prev = node.prev
```

And `remove(value)` is a search followed by `remove_node`:

```python
def remove(self, value):              # remove the first node holding value
    curr = self.front
    while curr is not None and curr.data != value:
        curr = curr.next
    if curr is None:
        return False                  # not found: list unchanged
    self.remove_node(curr)
    return True
```

#tip[
  Order matters in `while curr is not None and curr.data != value`. Python's `and` stops early: if `curr` is `None`, `curr.data` is never evaluated. Swapped, it crashes at the end of the list.
]

== Returning the data, and empty lists

The reference-sheet `pop_front` returns nothing and does nothing on an empty list. Tests often ask for a version that *returns* the removed data. Then you must decide what an empty list does. The Python convention (like `list.pop()` on `[]`) is to raise `IndexError`:

```python
def pop_front(self):
    if self.front is None:
        raise IndexError("pop from empty list")
    rm = self.front
    self.front = rm.next
    if self.front is None:
        self.back = None
    else:
        self.front.prev = None
    return rm.data                    # rm still holds the data
```

#trap[
  Without the empty check, `self.front.next` on an empty list crashes with `AttributeError: 'NoneType' object has no attribute 'next'`. That's a crash, not a clear error. Check first, and do what the question asks: do nothing, return `None`, or raise `IndexError`.
]

#selftest[
  #q[The list is 4 ⇄ 8. Draw it (with `front`, `back` and every `prev`/`next`) after `pop_front()`, then after another `pop_front()`.][After the first: `front` and `back` both → 8, with 8's `prev` and `next` both `None`. After the second: empty, `front = None`, `back = None`.]
  #q[What goes wrong in this `pop_front` when the list has exactly one node?
    ```python
    rm = self.front
    self.front = self.front.next
    self.front.prev = None
    ```
  ][`self.front` becomes `None`, so `self.front.prev` crashes (`AttributeError`). Even if it didn't crash, `back` would still point at the removed node.]
  #q[Write `pop_back` for the course's doubly linked list so that it *returns* the removed data and raises `IndexError` on an empty list.][
    ```python
    def pop_back(self):
        if self.back is None:
            raise IndexError("pop from empty list")
        rm = self.back
        self.back = rm.prev
        if self.back is None:
            self.front = None
        else:
            self.back.next = None
        return rm.data
    ```
  ]
  #q[In `remove_node`, which pointers change when `node` is the only node in the list?][`self.front` becomes `node.next` (`None`) and `self.back` becomes `node.prev` (`None`). No other node's pointers change, because there are none.]
  #q[Why is `pop_back` $O(1)$ on a doubly linked list but $O(n)$ on a singly linked list with a back pointer?][Doubly: the new back is `self.back.prev`, one hop. Singly: there's no `prev`, so you walk from the front to find the second-last node.]
]

= Run time of each operation

== The table

For the course's doubly linked list with `front` and `back` ($n$ = number of nodes):

#table(
  columns: (auto, auto, 1fr),
  table.header[Method][Run time][Why],
  [`push_front`, `push_back`], [$O(1)$], [a fixed number of pointer changes, no loop],
  [`pop_front`, `pop_back`], [$O(1)$], [same],
  [`insert_after(node, …)`, `remove_node(node)`], [$O(1)$], [you already have the node: only its neighbours change],
  [`search`, `count`, `remove(value)`, printing], [$O(n)$], [walk up to $n$ nodes],
  [`get(i)`], [$O(n)$], [walk $i$ nodes ($i$ can be up to $n - 1$)],
  [`length()` by walking], [$O(n)$], [$O(1)$ if you keep a `size` counter],
)

#key[
  *No loop means $O(1)$. A loop over the nodes means $O(n)$.* Linked-list methods are almost always one or the other. `remove(value)` is $O(n)$ because of the *search*: the unlinking itself is $O(1)$.
]

== Two analyses

#analysis(
  vars: [Let $n$ represent the number of nodes. Let $T(n)$ represent the number of operations `push_front` does (a non-empty list).],
  code: ```python
  def push_front(self, data):
      nn = self.Node(data, self.front)   # 2  (call, =)
      if self.front is None:             # 1
          self.back = nn                 # 0  (list not empty)
      else:
          self.front.prev = nn           # 1
      self.front = nn                    # 1
  ```,
  expr: $T(n) = 2 + 1 + 1 + 1$,
  simplify: $ T(n) = 5 $,
  result: [$T(n)$ is $O(1)$: the count doesn't depend on $n$ at all.],
)

#analysis(
  vars: [Let $n$ represent the number of nodes ($n >= 2$). Let $T(n)$ represent the number of operations the singly linked `pop_back` does.],
  code: ```python
  def pop_back(self):
      if self.front is None:                # 1
          return                            # 0
      if self.front is self.back:           # 1
          ...                               # 0  (n >= 2)
      else:
          curr = self.front                 # 1
          while curr.next is not self.back: # n - 1  (curr = nodes 1 .. n-1)
              curr = curr.next              # n - 2
          curr.next = None                  # 1
          self.back = curr                  # 1
  ```,
  expr: $T(n) = 1 + 1 + 1 + (n - 1) + (n - 2) + 1 + 1$,
  simplify: $ T(n) = 2n + 2 $,
  result: [$T(n)$ is $O(n)$],
)

#selftest[
  #q[What is the run time of `insert_after(node, data)` on a doubly linked list? Of "insert 25 after the node holding 20"?][`insert_after` with the node already in hand: $O(1)$. "After the node holding 20" first needs a search: $O(n)$ in total.]
  #q[Do the 5-step analysis of `pop_front` (reference-sheet version) for a list with at least two nodes.][Let $n$ = number of nodes, $T(n)$ = operations. Counts: `if self.front is not None` 1, `rm = self.front` 1, `self.front = self.front.next` 1, `if self.front is None` 1, `self.front.prev = None` 1, `del rm` 1 (or 0 if you don't count it). $T(n) = 6$ (or 5), so $T(n)$ is $O(1)$.]
  #q[A singly linked list keeps only `front`. What are the run times of `push_back` and `pop_back`? What changes if you add a `back` pointer?][Both $O(n)$ (walk to the end). With `back`: `push_back` becomes $O(1)$, but `pop_back` stays $O(n)$ (you still need the second-last node).]
]

= Iterators

== What an iterator is

An *iterator* lets you go through a container one item at a time *without knowing how the container is built*. The same loop works whether the container is an array or a linked list. The notes give the minimum an iterator needs:

#table(
  columns: (auto, 1fr),
  table.header[Iterator operation][Meaning],
  [first], [refer to the first item],
  [next], [move to the next item],
  [isDone], [true when the iterator refers to nothing (walked off the end)],
  [currentItem], [the data at the current position],
)

#trap[
  *An iterator is NOT a node, and not a pointer to a node.* It *hides* the nodes. To the user of the list there are no nodes, only iterators that give access to the data.
]

== begin and end

In the notes' (C++) version the list has `begin()`, which gives an iterator to the first item, and `end()`, which gives an iterator to the spot *after* the last item (internally `None`). The iterator supports `++` (move to next), `--` (move to previous), `*` (get the data) and `==` / `!=`.

#remember[
  `end()` does *not* refer to the last item. It refers to whatever is *after* the last item.
]

*Why does the iterator also store the list?* Going `++` from the last item reaches `end()` (current node `None`). Doing `--` should come back to the last item, but from `None` there is no `prev` to follow. So the iterator keeps a reference to its list and uses `the_list.back`.

== The same idea in Python

A Python translation of the notes' design:

```python
class LinkedList:
    ...                                   # Node, __init__, push_front, ...
    class Iterator:
        def __init__(self, curr, the_list):
            self.curr = curr              # current node (None = end)
            self.the_list = the_list      # needed to step back from end
        def next(self):                   # ++
            self.curr = self.curr.next
        def prev(self):                   # --
            if self.curr is not None:
                self.curr = self.curr.prev
            else:
                self.curr = self.the_list.back
        def get(self):                    # *it
            return self.curr.data
        def __eq__(self, other):
            return self.the_list is other.the_list and self.curr is other.curr

    def begin(self):
        return self.Iterator(self.front, self)
    def end(self):
        return self.Iterator(None, self)

it = ll.begin()                            # print every item
while it != ll.end():
    print(it.get())
    it.next()
```

#extra[
  Python's own iterator protocol makes `for x in ll:` work. The simplest way is a generator:
  ```python
  def __iter__(self):
      curr = self.front
      while curr is not None:
          yield curr.data
          curr = curr.next
  ```
]

#selftest[
  #q[Name the four basic iterator operations from the notes.][first, next, isDone, currentItem.]
  #q[What does `end()` refer to?][The position *after* the last item (internally `None`), not the last item.]
  #q[Why does the notes' iterator store a pointer to the list as well as the current node?][So `--` from `end()` can get back to the last node: from `None` there is no `prev`, but `the_list.back` is the last node.]
  #q[Is an iterator just another name for a node pointer? Explain.][No. It hides the nodes completely and gives uniform, limited access to the data, so the same code works for any container.]
]

= Sentinel nodes

== The idea

`push_front` and `pop_front` each needed a special case (empty list, one node), because some pointer was `None`. *Sentinels* are two extra nodes, one at each end, that *always exist* and *hold no data*. With them, every real node always has a real node on both sides, so the `None` checks disappear.

#fig(pd((
  (id: "f", x: 0, n: "t", p: none, st: "sent"),
  (id: "t", x: 1, n: none, p: "f", st: "sent"),
), ptrs: (("front", "f"), ("back", "t"))), caption: [An *empty* list with sentinels: two nodes pointing at each other])

#fig(llist((10, 20), double: true, sentinels: true, back: true), caption: [The list 10 ⇄ 20 with sentinels: `front` and `back` point at the sentinels, never at data])

```python
class LinkedList:
    class Node:
        def __init__(self, data, next=None, prev=None):
            self.data = data
            self.next = next
            self.prev = prev

    def __init__(self):
        self.front = self.Node(None)                    # front sentinel
        self.back = self.Node(None, None, self.front)   # back sentinel, prev = front
        self.front.next = self.back
```

#remember[
  With sentinels: the *first data node* is `self.front.next`, the *last* is `self.back.prev`, and the list is *empty* when `self.front.next is self.back`.
]

== push_front and pop_front, side by side

#compare(
  ```python
  def push_front(self, data):
      nn = self.Node(data, self.front)
      if self.front is None:
          self.back = nn
      else:
          self.front.prev = nn
      self.front = nn
  ```,
  ```python
  def push_front(self, data):
      nn = self.Node(data, self.front.next,
                     self.front)
      self.front.next.prev = nn
      self.front.next = nn
  ```,
  wrong-label: "Without sentinels",
  right-label: "With sentinels",
)

#side(
  fig(pd((
    (id: "f", x: 0, n: "a", p: none, st: "sent"),
    (id: "a", x: 1, v: 10, n: "t", p: "f"),
    (id: "t", x: 2, n: none, p: "a", st: "sent"),
  ), ptrs: (("front", "f"), ("back", "t"))), caption: [Before]),
  fig(pd((
    (id: "f", x: 0, n: "nn", p: none, st: "sent", hl: ("n",)),
    (id: "nn", x: 1, v: 5, n: "a", p: "f", st: "new", hl: ("n", "p")),
    (id: "a", x: 2, v: 10, n: "t", p: "nn", hl: ("p",)),
    (id: "t", x: 3, n: none, p: "a", st: "sent"),
  ), ptrs: (("front", "f"), ("back", "t"))), caption: [After `push_front(5)`. With an empty list the same 3 lines work: `a` is just the back sentinel.]),
)

#compare(
  ```python
  def pop_front(self):
      if self.front is not None:
          rm = self.front
          self.front = self.front.next
          if self.front is None:
              self.back = None
          else:
              self.front.prev = None
          del rm
  ```,
  ```python
  def pop_front(self):
      if self.front.next is not self.back:
          rm = self.front.next
          rm.next.prev = rm.prev
          rm.prev.next = rm.next
          del rm
  ```,
  wrong-label: "Without sentinels",
  right-label: "With sentinels",
)

Removing the only data node: `rm.next` is the back sentinel and `rm.prev` the front sentinel, so the two lines link the sentinels to each other. That's the empty list again, and no special case was needed.

== Everything else gets simpler

```python
def push_back(self, data):
    nn = self.Node(data, self.back, self.back.prev)
    self.back.prev.next = nn
    self.back.prev = nn

def remove_node(self, node):          # any data node: no special cases at all
    node.prev.next = node.next
    node.next.prev = node.prev

def print_forward(self):
    curr = self.front.next            # skip the front sentinel
    while curr is not self.back:      # stop at the back sentinel
        print(curr.data, end=" ")
        curr = curr.next
    print()
```

#trap[
  - With sentinels, `self.front is None` is *never* true. The empty test is `self.front.next is self.back`.
  - Walk from `self.front.next` to `self.back`, not from `self.front` to `None`. Otherwise you print the sentinels' `None` data.
  - `front` and `back` never move. Only the sentinels' `next` / `prev` change.
]

== Pros and cons

#table(
  columns: (1fr, 1fr),
  table.header[Pros][Cons],
  [
    - Removes the special cases (empty list, one node, front, back): one version of each method.
    - Shorter code, fewer bugs.
  ], [
    - Two extra nodes in every list, even an empty one (more memory).
    - Every walk must remember to skip them.
    - Code written for one style doesn't work in the other.
  ],
)

#selftest[
  #q[Write the constructor of a doubly linked list with sentinels.][
    ```python
    def __init__(self):
        self.front = self.Node(None)
        self.back = self.Node(None, None, self.front)
        self.front.next = self.back
    ```
  ]
  #q[With sentinels, how do you test for an empty list? How do you get the last data node?][`self.front.next is self.back`. The last data node is `self.back.prev` (if the list isn't empty).]
  #q[Write `pop_back` for a list with sentinels (do nothing when empty).][
    ```python
    def pop_back(self):
        if self.back.prev is not self.front:
            rm = self.back.prev
            rm.prev.next = rm.next
            rm.next.prev = rm.prev
    ```
  ]
  #q[Give one advantage and one disadvantage of sentinels.][Advantage: no special cases, so each method is one short version. Disadvantage: two extra nodes of memory, and loops must skip them.]
]

= Stacks and queues

== Two restricted lists

A *stack* and a *queue* are lists where you may only add and remove in particular places. They are about *ordering*, not general storage.

#table(
  columns: (auto, 1fr, 1fr),
  table.header[][Stack][Queue],
  [Rule], [*FILO* (first in, last out), also called LIFO: remove the *newest* item], [*FIFO* (first in, first out): remove the *oldest* item],
  [Picture], [a pile of trays: add and remove at the top], [a line-up: join at the back, leave at the front],
  [add], [`push`], [`enqueue`],
  [remove], [`pop`], [`dequeue`],
  [look at next item], [`top`], [`front`],
  [Uses], [bracket checking, infix → postfix, evaluating postfix], [breadth-first traversal, line-ups],
)

#side(
  fig(stackdiag((3, 8, 5)), caption: [Stack after push 3, 8, 5. `pop()` returns 5.]),
  fig(llist((3, 8, 5), back: true), caption: [Queue after enqueue 3, 8, 5. `dequeue()` returns 3.]),
)

#trap[
  "Front", "back" and "top" are *ideas*, not positions in memory. You choose where they live in the array or linked list. The only rule: always remove the newest (stack) or oldest (queue) item, and do it fast.
]

== Stack with a linked list

Use a *singly* linked list and do both push and pop at the *front*. Both are $O(1)$, so the newest item is always at the front.

```python
class Stack:
    class Node:
        def __init__(self, data, next=None):
            self.data = data
            self.next = next

    def __init__(self):
        self.front = None                       # the top of the stack

    def push(self, data):
        self.front = self.Node(data, self.front)

    def pop(self):
        if self.front is None:
            raise IndexError("pop from empty stack")
        rc = self.front.data
        self.front = self.front.next
        return rc

    def top(self):
        if self.front is None:
            raise IndexError("top of empty stack")
        return self.front.data

    def is_empty(self):
        return self.front is None
```

#key[
  *Why the front?* On a singly linked list, adding and removing at the front are both $O(1)$. At the back, adding can be $O(1)$ (with a `back` pointer), but *removing is $O(n)$*: you'd have to walk to the second-last node. A stack adds and removes at the same end, so pick the end where both are fast.
]

== Stack with an array

Keep the top at the *end* of the array. Track how many cells are used. Push writes at index `used`, pop just decreases `used`. Both are $O(1)$ (push is amortized $O(1)$ if the array must double).

```python
class ArrayStack:
    def __init__(self, capacity=10):
        self.data = [None] * capacity
        self.used = 0                 # number of items = next free index

    def push(self, value):
        if self.used == len(self.data):
            self.grow()               # copy into an array twice as big
        self.data[self.used] = value
        self.used += 1

    def pop(self):
        if self.used == 0:
            raise IndexError("pop from empty stack")
        self.used -= 1
        return self.data[self.used]
```

#trap[
  Top at index 0 would make every push and pop shift all the items: $O(n)$.
]

== Queue with a linked list

Use a singly linked list with *front and back*. *Enqueue at the back* ($O(1)$ thanks to `back`) and *dequeue at the front* ($O(1)$). The oldest item is then at the front.

The other way round (enqueue at the front, dequeue at the back) makes dequeue $O(n)$ on a singly linked list.

```python
class Queue:
    class Node:
        def __init__(self, data, next=None):
            self.data = data
            self.next = next

    def __init__(self):
        self.front = None             # oldest item: dequeue here
        self.back = None              # newest item: enqueue here

    def enqueue(self, data):
        nn = self.Node(data)
        if self.back is None:         # empty queue
            self.front = nn
        else:
            self.back.next = nn
        self.back = nn

    def dequeue(self):
        if self.front is None:
            raise IndexError("dequeue from empty queue")
        rc = self.front.data
        self.front = self.front.next
        if self.front is None:        # queue became empty
            self.back = None
        return rc
```

== Queue with a circular array

A plain array is a problem. Enqueue at the end and dequeue at index 0, and every dequeue shifts everything: $O(n)$. Do it the other way and every enqueue shifts.

*The fix: track two indices and treat the array as a ring.*

- `front`: index of the *oldest* item. Dequeue reads there, then moves `front` forward.
- `back`: index where the *next* item goes. Enqueue writes there, then moves `back` forward.
- Moving forward *wraps*: `i = (i + 1) % capacity`. After the last cell comes cell 0.
- Keep a `size` count too. `front == back` happens both when the queue is empty and when it is full, and `size` tells them apart.

Nothing ever shifts, so enqueue and dequeue are both $O(1)$. Without wrapping, `front` and `back` would march off the end and leave unused space at the start.

```python
class CircularQueue:
    def __init__(self, capacity):
        self.data = [None] * capacity
        self.front = 0          # index of the oldest item
        self.back = 0           # index where the next item goes
        self.size = 0           # number of items (tells full from empty)

    def enqueue(self, value):
        if self.size == len(self.data):
            raise IndexError("queue is full")      # (or grow, see below)
        self.data[self.back] = value
        self.back = (self.back + 1) % len(self.data)
        self.size += 1

    def dequeue(self):
        if self.size == 0:
            raise IndexError("dequeue from empty queue")
        value = self.data[self.front]
        self.data[self.front] = None               # optional: clear the cell
        self.front = (self.front + 1) % len(self.data)
        self.size -= 1
        return value
```

#tip[
  *Front + size works too.* Store only `front` and `size`. The back index is then calculated: `back = (front + size) % capacity`. To grow a full circular queue, copy the items *in queue order* (from `front`, wrapping) into a bigger array starting at index 0.
]

*Worked example.* Capacity 5. Dequeued cells are left blank.

#table(
  columns: (auto, auto, auto, auto, auto, 1fr),
  table.header[Operation][Array][`front`][`back`][`size`][Note],
  [start], [`[ , , , , ]`], [0], [0], [0], [empty: front = back],
  [enqueue 3], [`[3, , , , ]`], [0], [1], [1], [],
  [enqueue 8], [`[3,8, , , ]`], [0], [2], [2], [],
  [enqueue 1], [`[3,8,1, , ]`], [0], [3], [3], [],
  [dequeue → 3], [`[ ,8,1, , ]`], [1], [3], [2], [oldest leaves],
  [dequeue → 8], [`[ , ,1, , ]`], [2], [3], [1], [],
  [enqueue 6], [`[ , ,1,6, ]`], [2], [4], [2], [],
  [enqueue 4], [`[ , ,1,6,4]`], [2], [0], [3], [`back` *wraps* to 0],
  [enqueue 9], [`[9, ,1,6,4]`], [2], [1], [4], [stored at index 0],
  [dequeue → 1], [`[9, , ,6,4]`], [3], [1], [3], [queue is now 6, 4, 9],
)

#side(
  fig(arr((none, none, 1, 6, 4), ptrs: ((2, "front"), (0, "back"))), caption: [After `enqueue 4`: `back` has wrapped to 0]),
  fig(arr((9, none, none, 6, 4), ptrs: ((3, "front"), (1, "back"))), caption: [The end: front → 6, 4, 9 ← back]),
)

== Hand-simulating stacks and queues

Tests ask "show the stack/queue after each operation and what each pop returns". Write one row per operation:

#table(
  columns: (auto, 1fr, auto, 1fr, auto),
  table.header[Operation][Stack (bottom → top)][returns][Queue (front → back)][returns],
  [add 4], [4], [], [4], [],
  [add 7], [4 7], [], [4 7], [],
  [add 2], [4 7 2], [], [4 7 2], [],
  [remove], [4 7], [2], [7 2], [4],
  [add 9], [4 7 9], [], [7 2 9], [],
  [remove], [4 7], [9], [2 9], [7],
  [remove], [4], [7], [9], [2],
)

#selftest[
  #q[Stack: push 6, push 1, pop, push 5, push 2, pop, pop. What is left (bottom → top), and what did the pops return?][Left: `6`. Pops returned 1, 2, 5.]
  #q[When a singly linked list implements a stack, should pushes and pops happen at the front or the back? Why?][The front. Push and pop at the front are both $O(1)$. At the back, pop would be $O(n)$ because you must walk to the second-last node.]
  #q[When a singly linked list (with `front` and `back`) implements a queue, where do you enqueue and dequeue? Why not the other way round?][Enqueue at the back ($O(1)$ with `back`), dequeue at the front ($O(1)$). The other way, dequeue would be at the back, which is $O(n)$ on a singly linked list.]
  #q[Without code, describe what you need to implement a queue in an array with $O(1)$ enqueue and dequeue.][An array plus two indices: `front` (oldest item) and `back` (next free cell), and a count of items (or `front` + `size`). Enqueue writes at `back` and advances it. Dequeue reads at `front` and advances it. Both advance with wrap-around (`% capacity`), treating the array as a ring, so nothing ever shifts. The count tells full from empty when `front == back`.]
  #q[Capacity 4, start empty. enqueue a, b, c; dequeue; dequeue; enqueue d, e, f. Give the array, `front` and `back`.][Array `[e, f, c, d]`, `front = 2`, `back = 2` (full: size 4). Queue order: c, d, e, f.]
]

= Worked problem: the self-adjusting list

== The problem

A *self-adjusting list* is a doubly linked list where a *successful* search moves the found node to the front, so searching for it again is fast. Write `search(self, v)`: return `True` if `v` is found (and move its node to the front), `False` otherwise. It must be $O(n)$. Do it without sentinels, then with them.

#fig(llist((1, 2, 3, 4), double: true, back: true, labels: ((2, "curr"),)), caption: [Before `search(3)`: the walk stops with `curr` on 3])
#fig(pd((
  (id: "c", x: 0, v: 3, n: "a", p: none, hl: ("n", "p")),
  (id: "a", x: 1, v: 1, n: "b", p: "c", hl: ("p",)),
  (id: "b", x: 2, v: 2, n: "d", p: "a", hl: ("n",)),
  (id: "d", x: 3, v: 4, n: none, p: "b", hl: ("p",)),
), ptrs: (("front", "c", "up", true), ("back", "d"))), caption: [After: 3 is at the front. Six pointers changed: 2's `next`, 4's `prev`, 3's `next` and `prev`, 1's `prev`, and `front`.])

*List the cases before you code:*

#table(
  columns: (auto, 1fr),
  table.header[Case][What must happen],
  [empty list / not found], [return `False`, change nothing],
  [found at the front], [return `True`, change nothing],
  [found in the middle], [unlink it (its neighbours skip it), then put it before the old front],
  [found at the back], [as the middle, but there is no node after it: `back` moves to its `prev`],
)

== Without sentinels

```python
def search(self, v):
    curr = self.front
    while curr is not None and curr.data != v:
        curr = curr.next
    if curr is None:
        return False                   # not found (or empty list)
    if curr is not self.front:         # at the front already: nothing to do
        # 1. unlink curr (it has a prev, because it isn't the front)
        curr.prev.next = curr.next
        if curr is self.back:
            self.back = curr.prev
        else:
            curr.next.prev = curr.prev
        # 2. link it in before the old front
        curr.prev = None
        curr.next = self.front
        self.front.prev = curr
        self.front = curr
    return True
```

== With sentinels

```python
def search(self, v):
    curr = self.front.next
    while curr is not self.back and curr.data != v:
        curr = curr.next
    if curr is self.back:
        return False
    curr.prev.next = curr.next         # unlink
    curr.next.prev = curr.prev
    curr.next = self.front.next        # relink right after the front sentinel
    curr.prev = self.front
    self.front.next.prev = curr
    self.front.next = curr
    return True
```

The sentinel version has no "front" or "back" case. Even if `curr` is already first, unlinking and relinking it puts it back where it was.

*Run time:* the walk is at most $n$ hops ($O(n)$). The moving is a fixed number of pointer changes ($O(1)$). Total $O(n)$.

#selftest[
  #q[The list is 5 ⇄ 6 ⇄ 7. Draw it after `search(7)`, then after `search(9)`. Where are `front` and `back`?][After `search(7)`: 7 ⇄ 5 ⇄ 6, `front` → 7, `back` → 6 (6's `next` is `None`). `search(9)` returns `False` and changes nothing.]
  #q[In the no-sentinel version, why is the line `curr.prev.next = curr.next` safe without checking `curr.prev`?][It only runs when `curr is not self.front`, so `curr` has a node before it.]
  #q[What bug appears if the no-sentinel version forgets `if curr is self.back: self.back = curr.prev`?][After moving the last node to the front, `back` still points at it (now the front). Walking backwards from `back` gives just that node, and `push_back` would attach new nodes after it, in the wrong place.]
]

= Common traps

#trap[
  *Forgetting to update `back`.*
  - `push_front` into an empty list must set `back` too.
  - `pop_front` of the only node must set `back = None`, or `back` keeps pointing at a removed node.
  - Removing or moving the last node must move `back`.
]

#trap[
  *Forgetting `prev` links.* Forward printing still looks right, so the bug hides. Always check the walk *backwards* from `back` too. Every time you set `x.next = y` in a doubly linked list, ask "did I also set `y.prev = x`?"
]

#trap[
  *Losing the rest of the list.* Overwriting `self.front`, `node.next` or `curr.next` before saving what it pointed at. Set the new node's pointers first, and change the pointer you used to reach the rest of the list *last*.
]

#trap[
  *Empty lists.* `self.front.next` when `front is None` gives `AttributeError: 'NoneType' object has no attribute 'next'`. Check for empty first. If a pop must return data, raise `IndexError` (like `[].pop()`) or return `None`, whichever the question says.
]

#compare(
  ```python
  def pop_back(self):
      rm = self.back
      self.back = rm.prev
      self.back.next = None
      return rm.data
  ```,
  ```python
  def pop_back(self):
      if self.back is None:
          raise IndexError("empty")
      rm = self.back
      self.back = rm.prev
      if self.back is None:
          self.front = None
      else:
          self.back.next = None
      return rm.data
  ```,
)

The left version crashes on an empty list *and* on a one-node list (`self.back` becomes `None`), and it never resets `front`.

#trap[
  *Other favourites:*
  - Walking with `self.front = self.front.next` instead of a local `curr`.
  - `while curr.next is not None` when you meant `while curr is not None` (skips the last node, crashes on empty).
  - Storing the data in a Python `list` inside the "linked list". That's not a linked list, and tests forbid it.
  - Sentinel lists: testing `self.front is None` (never true) or printing from `self.front` (prints the sentinel).
  - Comparing nodes with `==` when you mean "the same node": use `is`.
]

#selftest[
  #q[Find the bug:
    ```python
    def push_back(self, data):
        nn = self.Node(data, None, self.back)
        self.back.next = nn
        self.back = nn
    ```
  ][It crashes on an empty list (`None.next`), and it never sets `front` in that case. Add `if self.back is None: self.front = nn` / `else: self.back.next = nn`.]
  #q[Find the bug in this `insert_after` for a doubly linked list:
    ```python
    nn = self.Node(data, node.next, node)
    node.next = nn
    if nn.next is not None:
        nn.next.prev = nn
    ```
  ][It forgets the case where `node` is the back: `back` must move to `nn`. (The order is fine: `nn.next` saved the old `node.next` before it was overwritten.)]
  #q[After some operations, a forward walk prints `1 2 3` but a backward walk prints `3 1`. Which pointer is wrong?][Node 3's `prev`: it points at 1 instead of 2. Whatever inserted 2 set the `next` links but never set node 3's `prev` to the new node.]
]

= Test-style practice

Write each answer by hand, about 5–8 minutes each, then check the answer key.

#selftest[
  #q[For the course's `LinkedList` (doubly linked, no sentinels), write `remove(self, value)`: remove the *first* node holding `value` and return `True`, or return `False` if it isn't there. Handle every case.][
    ```python
    def remove(self, value):
        curr = self.front
        while curr is not None and curr.data != value:
            curr = curr.next
        if curr is None:
            return False
        if curr.prev is None:
            self.front = curr.next
        else:
            curr.prev.next = curr.next
        if curr.next is None:
            self.back = curr.prev
        else:
            curr.next.prev = curr.prev
        return True
    ```
  ]
  #q[Write `reverse(self)` for the doubly linked list, in $O(n)$, without creating new nodes.][Swap `next` and `prev` in every node, then swap `front` and `back`.
    ```python
    def reverse(self):
        curr = self.front
        while curr is not None:
            nxt = curr.next
            curr.next = curr.prev
            curr.prev = nxt
            curr = nxt
        self.front, self.back = self.back, self.front
    ```
  ]
  #q[What does this print?
    ```python
    ll = LinkedList()
    for x in [4, 1, 7]:
        ll.push_front(x)
    ll.pop_back()
    ll.push_back(ll.front.data)
    curr = ll.back
    while curr is not None:
        print(curr.data, end=" ")
        curr = curr.prev
    ```
  ][After the pushes: 7 1 4. `pop_back` removes 4: 7 1. `push_back(7)`: 7 1 7. Backwards: `7 1 7`.]
  #q[Write `count_greater(self, x)` returning how many nodes hold data greater than `x`. Then give its Big-O.][
    ```python
    def count_greater(self, x):
        rc = 0
        curr = self.front
        while curr is not None:
            if curr.data > x:
                rc += 1
            curr = curr.next
        return rc
    ```
    $O(n)$: one walk over the list.
  ]
  #q[Explain the cost of sentinels and what they buy you, in two or three sentences.][They cost two extra nodes per list and loops must skip them. In return there are no special cases: an empty list and a one-node list are handled by the same lines as the general case, because every data node always has a node on both sides.]
]

#summary[
#table(
  columns: (auto, 1fr),
  table.header[Concept][Remember],
  [List ADT], [Ordered sequence (first, second…), not necessarily sorted. Operations: add, remove, search, sort, iterate.],
  [Array vs linked], [Array: $O(1)$ index, binary search, shifts on insert/remove, grow by doubling. Linked: $O(1)$ insert/remove at a known node, $O(n)$ to reach a position, no binary search, extra pointer per item.],
  [Course class], [`LinkedList` with nested `Node(data, next=None, prev=None)`, `self.front`, `self.back`. Empty: both `None`.],
  [Valid list], [`front.prev is None`, `back.next is None`, `x.next.prev is x`, forward and backward walks agree.],
  [Walk], [`curr = self.front` / `while curr is not None:` / … / `curr = curr.next`. $O(n)$.],
  [push_front], [`nn = Node(data, front)`; empty → `back = nn`, else `front.prev = nn`; `front = nn`.],
  [push_back], [`nn = Node(data, None, back)`; empty → `front = nn`, else `back.next = nn`; `back = nn`.],
  [pop_front], [`rm = front`; `front = front.next`; now `None` → `back = None`, else `front.prev = None`.],
  [pop_back], [`rm = back`; `back = back.prev`; now `None` → `front = None`, else `back.next = None`. Singly linked: $O(n)$.],
  [Remove a node], [`prev is None` → `front = node.next`, else `node.prev.next = node.next`; `next is None` → `back = node.prev`, else `node.next.prev = node.prev`.],
  [Order], [Set the new node's pointers first; overwrite the pointer that leads to the rest of the list last.],
  [Run times], [push/pop front/back, insert/remove at a known node: $O(1)$ (doubly). Search, count, get(i), remove(value): $O(n)$.],
  [Iterators], [first, next, isDone, currentItem. Not a node. `end()` = after the last item. Stores the list so `--` from end works.],
  [Sentinels], [Two dataless nodes. Empty: `front.next is back`. First data node `front.next`, last `back.prev`. No special cases.],
  [Stack], [FILO/LIFO: push, pop, top. Linked: front of a singly list. Array: top at the end.],
  [Queue], [FIFO: enqueue, dequeue, front. Linked: enqueue at back, dequeue at front (needs `back`). Array: circular, `front`, `back`, `size`, `% capacity`.],
  [Empty pop], [Check first. Course `pop_front` does nothing; a returning pop raises `IndexError`.],
)
]
