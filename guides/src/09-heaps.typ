#import "template.typ": *

#show: guide.with(
  title: "Heaps & Heap Sort",
  subtitle: "Priority queues, binary heaps in an array, percolate up and down, heapify, and heap sort",
  accent: c-unit-b,
  assessment: "Final",
  intro: callout("The test format", c-key)[
    The final is on paper, worth 30%, and covers everything after the midterm. Heap questions look like this: *"insert these values into a min-heap and draw the heap after each insertion"*, *"remove three times and draw the results"*, *"draw the complete tree for this list, then heapify it in place and give the final list"*, and *"why does heap sort use a max-heap to sort in ascending order?"*. You may also write a heap method by hand.

    *On the reference sheet:* "complete binary tree in an array, root at `[0]`, left child `2i+1`, right child `2i+2`, parent `(i-1)//2`". *Not on it, so you must know it:* the percolate up and down rules, which child to pick, where heapify starts, how heap sort works, and every run time.

    #text(size: 8.5pt, fill: c-muted)[Adapted in part from the Seneca DSA course notes (CC BY 2.5 Canada), rewritten with new examples.]
  ],
)

// ---- helpers for this guide ----
// one heap state: the tree on top, the array under it, a caption below.
//   n: only draw the first n cells as the tree (heap sort: the active heap)
#let hcell(a, hl: (), ok: (), cap: none, scale: 0.85, n: none) = {
  let t = if n == none { a } else { a.slice(0, n) }
  align(center, stack(
    spacing: 6pt,
    heaptree(t, hl: hl, scale: scale),
    arr(a, hl: hl, ok: ok, scale: scale),
    if cap != none { text(font: sans, size: 8pt, fill: c-muted, cap) },
  ))
}
// a grid of heap states, kept on one page
#let hgrid(cols: 3, ..cells) = block(width: 100%, breakable: false, above: 12pt, below: 14pt, grid(
  columns: cols * (1fr,),
  column-gutter: 8pt,
  row-gutter: 16pt,
  align: center + bottom,
  ..cells.pos(),
))
#let pyop(s) = raw(s, lang: "python")
// keep short callouts and code in one piece; keep headings with what follows
#let keep(body) = block(breakable: false, width: 100%, body)
#show heading: it => block(sticky: true, it)
#show raw.where(block: true): it => block(breakable: false, width: 100%, it)

= Priority queues

A normal queue is *first in, first out*: whoever arrived first leaves first. A *priority queue* orders items by *priority* instead. The item that leaves next is the one with the *highest priority*, no matter when it arrived.

Think of a hospital emergency room. A patient with a heart attack is seen before a patient with a sprained wrist who arrived an hour earlier.

#table(
  columns: (auto, 1fr),
  table.header[Operation][What it does],
  [`insert(x)`], [Add `x` to the priority queue.],
  [`remove()`], [Remove and return the item with the *highest priority*. The notes also call this *delete* or *dequeue*.],
  [`front()`], [Look at the highest-priority item without removing it.],
)

A priority queue is an *ADT* (abstract data type), like a stack or a queue. It says *what* the operations do, not *how* they are stored.

== Why not a sorted list?

You could keep a Python list sorted by priority:

- `insert` must find the right place and shift items over: $O(n)$.
- `remove` takes the item at the "front". Depending on which end you use, that can also be $O(n)$.

A sort built on that structure would be no faster than the simple sorts. The trick is to notice what we *don't* need. We only care where the *highest-priority* item is. Every other item can be anywhere, as long as we can find the next one quickly. A *binary heap* gives us exactly that.

#key[A priority queue only promises one thing: the highest-priority item comes out next. A binary heap keeps that item at the root and keeps everything else only loosely ordered, which is why its operations are fast.]

#selftest[
  #q[How is a priority queue different from a normal queue?][A normal queue removes items in the order they arrived (FIFO). A priority queue removes the item with the highest priority first, whenever it arrived.]
  #q[If a priority queue is stored as a sorted Python list, what is the run time of `insert`? Why?][$O(n)$. You have to find the right spot in the sorted list and shift the later items over to make room.]
  #q[Give a real-world example of a priority queue.][An emergency room (most severe patient first). Others: a printer queue where short jobs go first, an operating system choosing which process runs next, Dijkstra's algorithm choosing the closest unknown vertex.]
]

= Binary heaps: shape and order

#keep[#remember[A *binary heap* is a *complete binary tree* where the *heap order property* is always maintained.]]

Both halves of that sentence matter. The *shape* rule (complete) and the *order* rule (heap order) are checked separately.

== Complete binary trees

A *binary tree* is either empty, or a root node with two children that are both binary trees.

A *complete binary tree* has no missing nodes on any level except the bottom one. On the bottom level, the missing nodes must all be to the *right* of the nodes that are there. In other words, you fill the tree *level by level, left to right*, like reading a page.

#side(
  fig(bintree((1, (2, 4, 5), (3, 6, none)), scale: 0.85), caption: [Complete: bottom level filled from the left]),
  fig(bintree((1, (2, 4, 5), 3), scale: 0.85), caption: [Complete]),
  fig(bintree((1, (2, 4, none), (3, 6, 7)), scale: 0.85), caption: [*Not* complete: a gap at the 5th spot]),
  fig(bintree((1, 2, (3, 6, 7)), scale: 0.85), caption: [*Not* complete: level 2 is missing nodes on the left]),
)

#key[A complete binary tree with $n$ nodes has *exactly one possible shape*. If you know how many values the heap holds, you know its shape. That's why insert always adds the new node in one place and remove always deletes one particular node.]

== The heap order property

*Heap order:* every node has a *higher priority than its children*. That's the only rule. There is no order between siblings, or between a left subtree and a right subtree.

So the highest-priority item is always at the *root*.

#side(
  fig(bintree((3, (8, 12, 9), (5, 7, none)), scale: 0.9), caption: [A min-heap: every parent is smaller than its children]),
  fig(bintree((3, (8, 12, 9), (5, 4, none)), scale: 0.9), caption: [Not a heap: 5 has a smaller child, 4]),
)

#keep[#trap[A heap is *not* a binary search tree. In the min-heap above, 8 is on the left and 5 on the right, and 12 sits on the left of 8 even though it's bigger. Siblings can be in any order. Never "search" a heap by going left or right: only the root has a known position.]]

== Min-heaps and max-heaps

What "higher priority" means is up to you:

#table(
  columns: (auto, 1fr, 1fr),
  table.header[][*Min-heap*][*Max-heap*],
  [Higher priority means], [*smaller* value], [*bigger* value],
  [The root holds], [the smallest value], [the biggest value],
  [Every parent is], [$<=$ its children], [$>=$ its children],
  [Percolate up while the new value is], [*smaller* than its parent], [*bigger* than its parent],
  [Percolate down by moving up the], [*smaller* child], [*bigger* child],
  [Heap sort with it gives], [descending order (in place)], [*ascending* order (in place)],
)

Everything in this guide works for both. Swap every "smaller" for "bigger" to go from one to the other.

#tip[Test questions always say which kind they want: "min-heap (smaller value, higher priority)". Underline it before you start. Half the marks lost on heap questions come from building the wrong kind.]

#selftest[
  #q[State the two properties a binary heap must have.][(1) It is a complete binary tree. (2) It keeps the heap order property: every node has a higher priority than its children.]
  #q[Is this a min-heap? #fig(bintree((2, (6, 9, 7), (4, 5, 8)), scale: 0.8))][Yes. It's complete (the bottom level is full) and every parent is smaller than its children. The left child (6) being bigger than the right child (4) doesn't matter: siblings aren't ordered.]
  #q[Where is the largest value in a *min*-heap?][Somewhere in a *leaf*. A node with children is smaller than them, so it can't be the largest. You can't tell which leaf without looking at all of them.]
  #q[A tree has 6 nodes. Describe the shape of the only complete binary tree with 6 nodes.][Root; two children; on level 2, three nodes: both children of the left child and the left child of the right child.]
]

= Storing a heap in an array

We *could* build a heap from nodes with `left` and `right` pointers. But a node with small data would spend more memory on pointers than on data. And because the tree is *complete*, we don't need pointers at all.

*Idea:* store the values in an array (a Python list), *level by level, left to right*. The index tells you where a node's children and parent are.

#keep[#remember[
  For the value at index `i` (this is on the reference sheet):
  - root: index `0`
  - left child: `2*i + 1`
  - right child: `2*i + 2`
  - parent: `(i - 1) // 2` (not for the root)
]]

#fig(side(heaptree((3, 8, 5, 12, 9, 7), idx: true), arr((3, 8, 5, 12, 9, 7))), caption: [The same heap as a tree (index under each node) and as an array])

#table(
  columns: (auto, auto, auto, auto, auto),
  table.header[Index `i`][Value][Left `2i+1`][Right `2i+2`][Parent `(i-1)//2`],
  [0], [3], [1 (8)], [2 (5)], [none: root],
  [1], [8], [3 (12)], [4 (9)], [0 (3)],
  [2], [5], [5 (7)], [6: doesn't exist], [0 (3)],
  [3], [12], [7: doesn't exist], [8: doesn't exist], [1 (8)],
  [5], [7], [11: doesn't exist], [12: doesn't exist], [2 (5)],
)

A child index that is $>= n$ (the number of values) means *there is no child*.

Why this works so well:

- *No gaps.* The tree is complete, so the values fill indexes $0$ to $n - 1$ with no empty cells.
- *Adding a node* at the leftmost open spot of the bottom level is just `append` at the end of the list.
- *Removing the last node* (the rightmost node on the bottom level) is just `pop()` from the end.
- No pointers, and no creating node objects as we go.

#table(
  columns: (auto, 1fr),
  table.header[You want][Rule for a heap with $n$ values],
  [The last node], [index $n - 1$],
  [Is `i` a leaf?], [yes when $2i + 1 >= n$ (no left child)],
  [The leaves], [indexes `n//2` to $n - 1$: about half the nodes],
  [The last non-leaf], [the parent of the last node: `(n - 2) // 2`],
)

#keep[#trap[
  - The notes write the parent as "(i−1)/2". In Python you must use *integer* division, `(i - 1) // 2`. With `/` you get a float, and `list[2.0]` is a `TypeError`.
  - Other textbooks start the root at index 1 and use `2i`, `2i+1`, `i//2`. This course starts at *0*. Use the formulas on the reference sheet.
]]

#selftest[
  #q[A heap is stored in an array. What are the indexes of the children and the parent of index 4?][Left child $2(4)+1 = 9$, right child $2(4)+2 = 10$, parent `(4-1)//2` $= 1$.]
  #q[Draw the tree for the array `[2, 7, 4, 9, 8, 6]`. Is it a min-heap?][
    #fig(heaptree((2, 7, 4, 9, 8, 6), idx: true, scale: 0.85))
    Yes: 2 < 7, 4; 7 < 9, 8; 4 < 6.
  ]
  #q[A heap holds 11 values. Which indexes are leaves? What is the index of the last non-leaf?][Leaves: indexes 5 to 10 (`11 // 2 = 5`). Last non-leaf: `(11 - 2) // 2 = 4`. Check: index 4's left child is $9 < 11$, index 5's left child is $11$, which doesn't exist.]
  #q[Why are there never empty cells in the middle of a heap's array?][Because a heap is a complete binary tree: levels fill left to right with no gaps, so the values fill indexes $0$ to $n-1$ exactly.]
]

= Insertion: percolate up

Insertion must keep *both* properties: the shape stays complete, and heap order holds.

== The procedure

#keep[#remember[
  + Create a new *empty node* in the *leftmost open spot of the bottom level* (in the array: one past the end).
  + If the value can go into the empty node without breaking heap order, put it there. Done.
  + Otherwise, *pull the parent's value down* into the empty node. The empty node is now where the parent was.
  + Repeat steps 2–3 until the value can be placed (at the latest, at the root).
]]

The empty node moves *up* toward the root, so this is called *percolate up* (some books say "bubble up" or "sift up").

== Worked example: building a min-heap by inserting

Insert 12, 7, 15, 4, 9, 20, 6, 1 into an empty *min-heap*. Here is insert 4 in slow motion, with the empty node shown in orange:

#hgrid(cols: 4,
  hcell((7, 12, 15, ""), hl: (3,), cap: [Empty node at index 3. Is 4 < parent 12? Yes]),
  hcell((7, "", 15, 12), hl: (1,), cap: [Pull 12 down. Is 4 < parent 7? Yes]),
  hcell(("", 7, 15, 12), hl: (0,), cap: [Pull 7 down. The empty node is at the root]),
  hcell((4, 7, 15, 12), hl: (0,), cap: [Place 4]),
)

And here is the heap after *each* insertion (the orange node is where the new value ended up):

#hgrid(
  hcell((12,), hl: (0,), cap: [Insert 12: the root]),
  hcell((7, 12), hl: (0,), cap: [Insert 7: 7 < 12, so 12 moves down]),
  hcell((7, 12, 15), hl: (2,), cap: [Insert 15: 15 > 7, stays]),
  hcell((4, 7, 15, 12), hl: (0,), cap: [Insert 4: up two levels to the root]),
  hcell((4, 7, 15, 12, 9), hl: (4,), cap: [Insert 9: 9 > 7, stays]),
  hcell((4, 7, 15, 12, 9, 20), hl: (5,), cap: [Insert 20: 20 > 15, stays]),
  hcell((4, 7, 6, 12, 9, 20, 15), hl: (2,), cap: [Insert 6: 6 < 15 (15 moves down), 6 > 4 stop]),
  hcell((1, 4, 6, 7, 9, 20, 15, 12), hl: (0,), cap: [Insert 1: all the way to the root]),
)

#tip[On a test, draw the *tree* after every insertion; the array is just the tree read level by level. To check a step, compare the new value only with its *ancestors* (the path up to the root). Nothing else moves.]

== The code

```python
class MinHeap:
    def __init__(self):
        self.data = []                 # the complete tree, level by level

    def is_empty(self):
        return len(self.data) == 0

    def front(self):                   # the highest priority value, not removed
        if len(self.data) == 0:
            return None
        return self.data[0]

    def insert(self, data):
        self.data.append(data)         # new empty spot: leftmost open spot, bottom level
        hole = len(self.data) - 1
        parent = (hole - 1) // 2
        while hole > 0 and data < self.data[parent]:
            self.data[hole] = self.data[parent]   # pull the parent's value down
            hole = parent                          # the empty spot moves up
            parent = (hole - 1) // 2
        self.data[hole] = data         # the value fits here
```

For a *max-heap*, change `data < self.data[parent]` to `data > self.data[parent]`.

#compare(
  ```python
  # stops too late: hole 0 has no parent
  while data < self.data[(hole-1)//2]:
      ...
  ```,
  ```python
  # stop at the root OR when it fits
  while hole > 0 and data < self.data[parent]:
      ...
  ```,
)

Why the left version is wrong: at the root, `hole = 0` and `(0 - 1) // 2` is `-1`, which in Python is the *last* element. The loop compares the root with a leaf and can loop forever or put values in the wrong place.

#extra[Many people write insert with *swaps*: append the value, then swap it with its parent while it's smaller. The arrays after each insertion are exactly the same. The "empty node" version from the notes just saves work: each step copies one value instead of swapping two.]

#selftest[
  #q[Insert 10 into this min-heap and give the array after: `[3, 8, 5, 12, 9, 7]`.][The new spot is index 6, whose parent is index 2 (5). 10 > 5, so it stays: `[3, 8, 5, 12, 9, 7, 10]`.]
  #q[Insert 2 into the min-heap `[3, 8, 5, 12, 9, 7]`. Show each move.][Empty spot at index 6, parent index 2 holds 5: 2 < 5, pull 5 down. Empty spot at 2, parent index 0 holds 3: 2 < 3, pull 3 down. Empty spot at the root: place 2. Result: `[2, 8, 3, 12, 9, 7, 5]`.]
  #q[What's the most levels a new value can move up in a heap of $n$ values? So what's the run time of insert?][At most the height of the tree, about $log_2 n$ levels (all the way to the root). Insert is $O(log n)$.]
  #q[Insert 40, 25, 60, 10, 30 into an empty *max*-heap. Give the array after each insertion.][
    `[40]` → `[40, 25]` → `[60, 25, 40]` → `[60, 25, 40, 10]` → `[60, 30, 40, 10, 25]` (30 > 25, so 25 moves down; 30 < 60, stop).
  ]
]

= Removal: percolate down

`remove()` always removes the *root*: the highest-priority value. Finding it is easy. The hard part is repairing the heap.

Just deleting the root would leave two separate subtrees. Instead, the notes reason like this:

- The heap will have one fewer node, and a complete tree with $n - 1$ nodes has only one shape. So the node that disappears is the *last* node (rightmost on the bottom level).
- That node's value is now homeless, and the root is now an empty spot. We have to put the homeless value somewhere.

== The procedure

#keep[#remember[
  + Save the root's value (to return it). The root is now an *empty spot*.
  + Take the *last node* out of the tree. Its value is the one we must re-insert.
  + If that value can go into the empty spot without breaking heap order (it has higher priority than both children of the spot), put it there. Done.
  + Otherwise, move the *child with the higher priority* up into the empty spot. The empty spot moves *down*. In a min-heap that's the *smaller* child; in a max-heap, the *bigger* one.
  + Repeat steps 3–4 until the value is placed (at the latest, in a leaf).
]]

Moving the empty spot down is called *percolate down* (or "sift down").

== Worked example: three removals

Start with the min-heap we just built, `[1, 4, 6, 7, 9, 20, 15, 12]`. First removal in slow motion:

#hgrid(cols: 4,
  hcell(("", 4, 6, 7, 9, 20, 15), hl: (0,), cap: [Remove 1. Take out the last node: 12 must be re-placed. Children of the spot: 4, 6]),
  hcell((4, "", 6, 7, 9, 20, 15), hl: (1,), cap: [Smaller child 4 < 12: move 4 up. Children now: 7, 9]),
  hcell((4, 7, 6, "", 9, 20, 15), hl: (3,), cap: [Smaller child 7 < 12: move 7 up. The spot is a leaf now]),
  hcell((4, 7, 6, 12, 9, 20, 15), hl: (3,), cap: [Place 12]),
)

The next two removals, shown as before and after:

#hgrid(cols: 3,
  hcell((4, 7, 6, 12, 9, 20, 15), hl: (0,), cap: [Before: remove 4. Last value: 15]),
  hcell(("", 7, 6, 12, 9, 20), hl: (0,), cap: [Children 7 and 6: the smaller is 6. 6 < 15, move 6 up]),
  hcell((6, 7, 15, 12, 9, 20), hl: (2,), cap: [Spot at index 2: only child 20. 15 < 20, so 15 goes here]),
  hcell((6, 7, 15, 12, 9, 20), hl: (0,), cap: [Before: remove 6. Last value: 20]),
  hcell((7, "", 15, 12, 9), hl: (1,), cap: [7 moves up (7 < 15). Then children 12 and 9: 9 is smaller, 9 < 20, so 9 moves up]),
  hcell((7, 9, 15, 12, 20), hl: (4,), cap: [The spot is a leaf: place 20]),
)

#keep[#trap[
  *Move up the higher-priority child, not just any child.* In the second removal, the spot's children are 7 (left) and 6 (right).
  #compare(
    [Move the *left* child 7 up: the root is 7 and its right child is 6. 7 > 6 breaks heap order.],
    [Move the *smaller* child 6 up. It's smaller than its sibling 7 too, so it can sit above it.],
  )
]]

#keep[#trap[
  - Don't remove the root with `self.data.pop(0)`. That shifts every value one place left, which is $O(n)$, and scrambles the tree: children become siblings and parents.
  - Don't forget the case where the spot has *only a left child*. Check that `2*i + 2 < n` before you read the right child.
  - Compare the *homeless last value* with the child, not the old root.
]]

== The code

```python
    def remove(self):
        if len(self.data) == 0:
            return None
        rc = self.data[0]              # the highest priority value
        last = self.data.pop()         # take out the last node: the shape stays complete
        n = len(self.data)
        if n > 0:
            hole = 0                   # the empty spot starts at the root
            child = 1                  # its left child
            while child < n:           # the spot has at least one child
                if child + 1 < n and self.data[child + 1] < self.data[child]:
                    child = child + 1  # the right child has the higher priority
                if self.data[child] < last:
                    self.data[hole] = self.data[child]   # move the child up
                    hole = child                         # the spot moves down
                    child = 2 * hole + 1
                else:
                    break              # last fits in the spot
            self.data[hole] = last
        return rc
```

For a max-heap, flip the two `<` comparisons that involve `self.data` to `>`.

#selftest[
  #q[Remove once from the min-heap `[2, 5, 3, 9, 6, 4]`. Give the array after.][Take out 2; the last value is 4. Children of the root: 5 and 3. The smaller is 3, and 3 < 4, so 3 moves up. The spot is now index 2; its children would be at indexes 5 and 6, which don't exist ($n = 5$). Place 4: `[3, 5, 4, 9, 6]`.]
  #q[In a *max*-heap, the empty spot's children are 30 and 45 and the homeless value is 40. What happens?][Pick the *bigger* child, 45. Since 45 > 40, 45 moves up and the spot moves down to 45's old place.]
  #q[Why does removal take the *last* node out of the tree, instead of the root's node?][The tree must stay complete. A complete tree with $n - 1$ nodes has exactly one shape, the current shape minus the last node. So the last node is the one that has to disappear; its value is then re-placed by percolating down from the root.]
  #q[What's wrong with removing from a heap using `self.data.pop(0)`?][It's $O(n)$ (every value shifts left) and it breaks the heap: each value moves to a different position in the tree, so parent/child relationships are scrambled.]
]

= Max-heaps step by step

Max-heaps work the same way with the comparisons flipped. You need them for heap sort, so here is one worked example.

*Insert* 30, 50, 20, 60, 40, 70 into an empty max-heap:

#hgrid(
  hcell((30, 50), hl: (0,), cap: [After 30, 50: 50 > 30, so 50 goes up]),
  hcell((50, 30, 20), hl: (2,), cap: [Insert 20: 20 < 50, stays]),
  hcell((60, 50, 20, 30), hl: (0,), cap: [Insert 60: past 30, then past 50]),
  hcell((60, 50, 20, 30, 40), hl: (4,), cap: [Insert 40: 40 < 50, stays]),
  hcell((70, 50, 60, 30, 40, 20), hl: (0,), cap: [Insert 70: past 20, then past 60]),
  hcell((60, 50, 20, 30, 40), hl: (2,), cap: [*Remove* (70 out): last value 20. Bigger child 60 moves up; 20 lands at index 2]),
)

#selftest[
  #q[Remove once from the max-heap `[60, 50, 20, 30, 40]`. Give the array.][Take out 60; the last value is 40. Children of the root: 50 and 20. The bigger is 50, and 50 > 40, so 50 moves up. The spot at index 1 has children at 3 and 4, but $n = 4$ now, so only index 3 (30) exists. 30 < 40, so 40 goes into the spot: `[50, 40, 20, 30]`.]
  #q[Insert 55 into the max-heap `[50, 40, 20, 30]`. Give the array.][Spot at index 4, parent index 1 (40): 55 > 40, pull 40 down. Spot at 1, parent 0 (50): 55 > 50, pull 50 down. Place at the root: `[55, 50, 20, 30, 40]`.]
]

= Heapify: making a heap in place

Sometimes you already have all the values in a list and want to turn that list into a heap *without a second list*. You could insert them one at a time, but the faster way is *heapify*, also called *make heap*.

== The heapify step

`heapify(i)` fixes *one* node, under one assumption:

#keep[#remember[
  *Given* a node whose left and right subtrees are both already proper heaps:
  - If the node has *higher priority than both children*, stop: the whole subtree is a heap.
  - Otherwise *swap* the node with its *higher-priority child*, then *heapify that child's subtree* (the value that went down might be out of place there).
]]

That's percolate down again. The value at `i` sinks until it is in the right spot.

== Building the whole heap: last non-leaf first

The assumption "both subtrees are already heaps" tells us the order:

- Every *leaf* is already a heap (one node, nothing to compare). Skip them.
- Start at the *last non-leaf*, index `(n - 2) // 2` (the parent of the last node), and call `heapify` on every index *going backwards* to `0`.
- By the time you reach a node, both of its subtrees have already been fixed.

#keep[#trap[
  - Going *forward* from the root doesn't work: when you fix the root, its subtrees aren't heaps yet, so a big value can end up stuck under a smaller one.
  - Starting at index `n // 2` or `n - 1` isn't *wrong*, just wasted work (those are leaves). Start at `(n - 2) // 2`.
  - After a swap, keep going *down* with the same value. Don't stop after one swap.
]]

== Worked example: a max-heap

Heapify `[3, 9, 2, 1, 4, 8, 5, 7, 6]` into a *max*-heap. There are $n = 9$ values, so start at index `(9 - 2) // 2 = 3`. The node being fixed is orange; leaves are already heaps.

#hgrid(
  hcell((3, 9, 2, 1, 4, 8, 5, 7, 6), hl: (3,), cap: [Start. heapify(3): 1 vs children 7, 6. Swap with 7]),
  hcell((3, 9, 2, 7, 4, 8, 5, 1, 6), hl: (2,), cap: [heapify(2): 2 vs 8, 5. Swap with 8]),
  hcell((3, 9, 8, 7, 4, 2, 5, 1, 6), hl: (1,), cap: [heapify(1): 9 vs 7, 4. 9 is bigger: no change]),
  hcell((3, 9, 8, 7, 4, 2, 5, 1, 6), hl: (0,), cap: [heapify(0): 3 vs 9, 8. Swap with 9]),
  hcell((9, 3, 8, 7, 4, 2, 5, 1, 6), hl: (1,), cap: [3 kept sinking: 3 vs 7, 4. Swap with 7]),
  hcell((9, 7, 8, 3, 4, 2, 5, 1, 6), hl: (3,), cap: [3 vs 1, 6. Swap with 6]),
)

#fig(hcell((9, 7, 8, 6, 4, 2, 5, 1, 3), hl: (8,)), caption: [Done: the max-heap `[9, 7, 8, 6, 4, 2, 5, 1, 3]`. heapify(0) moved 3 three levels down])

== Worked example: a min-heap (as a table)

On a test you may only need the *final list*. Keep track of each heapify call in a table. Heapify `[18, 11, 16, 9, 8, 13, 4, 2, 6]` into a *min*-heap ($n = 9$, start at index 3):

#table(
  columns: (auto, 1fr, auto),
  table.header[Call][What happens][List after the call],
  [heapify(3)], [9 vs children 2, 6: swap with 2], [`[18, 11, 16, 2, 8, 13, 4, 9, 6]`],
  [heapify(2)], [16 vs 13, 4: swap with 4], [`[18, 11, 4, 2, 8, 13, 16, 9, 6]`],
  [heapify(1)], [11 vs 2, 8: swap with 2. Then 11 vs 9, 6: swap with 6], [`[18, 2, 4, 6, 8, 13, 16, 9, 11]`],
  [heapify(0)], [18 vs 2, 4: swap with 2. 18 vs 6, 8: swap with 6. 18 vs 9, 11: swap with 9], [`[2, 6, 4, 9, 8, 13, 16, 18, 11]`],
)

#fig(heaptree((2, 6, 4, 9, 8, 13, 16, 18, 11), scale: 0.85), caption: [The final min-heap])

== The code

The notes describe `heapify` recursively. Here it is for a max-heap stored in the first `size` cells of a list (the `size` parameter is what lets heap sort reuse it):

```python
def heapify(mylist, i, size):
    # mylist[0:size] is the heap; both subtrees of i are already max-heaps
    largest = i
    left = 2 * i + 1
    right = 2 * i + 2
    if left < size and mylist[left] > mylist[largest]:
        largest = left
    if right < size and mylist[right] > mylist[largest]:
        largest = right
    if largest != i:                          # a child has higher priority
        mylist[i], mylist[largest] = mylist[largest], mylist[i]
        heapify(mylist, largest, size)        # fix the subtree we disturbed

def make_heap(mylist):
    n = len(mylist)
    for i in range((n - 2) // 2, -1, -1):     # last non-leaf back to the root
        heapify(mylist, i, n)
```

For a min-heap, rename `largest` to `smallest` and flip the two `>` to `<`.

== Why heapify is $O(n)$

Building a heap by inserting $n$ values is $O(n log n)$: each insert can climb $log n$ levels. Heapify is faster, $O(n)$, and the reason is *where the nodes are*.

- About *half* the nodes are leaves. They aren't touched at all.
- About a *quarter* are one level above the leaves. Each can sink at most *1* level.
- About an *eighth* can sink at most *2* levels, and so on. Only the root can sink the full $log n$.

Most nodes are near the bottom, and in heapify the nodes near the bottom do almost no work. Adding it up for a full tree with $n = 15$ nodes:

#table(
  columns: (auto, auto, auto, auto),
  table.header[Level][Nodes][Most swaps each][Total],
  [3 (leaves)], [8], [0], [0],
  [2], [4], [1], [4],
  [1], [2], [2], [4],
  [0 (root)], [1], [3], [3],
  [*All*], [*15*], [], [*11* swaps (less than $n$)],
)

Compare inserting the same 15 values one by one in the worst case: a value inserted at level $d$ climbs $d$ levels, so it's $0 + 2(1) + 4(2) + 8(3) = 34$ moves. With insertion it's the *many* bottom nodes that do the *long* trips; with heapify they do the short ones.

#extra[In general the total is at most $n/4 dot 1 + n/8 dot 2 + n/16 dot 3 + dots.c$, which adds up to less than $n$. That sum is why heapify is $O(n)$.]

#selftest[
  #q[A list has 12 values. At which index does heapify start, and in what order does it visit the nodes?][At `(12 - 2) // 2 = 5`, then 4, 3, 2, 1, 0 (backwards to the root).]
  #q[Why does heapify start at the last non-leaf and go *backwards*?][`heapify(i)` assumes both subtrees of `i` are already heaps. Leaves are heaps already. Going backwards from the last non-leaf guarantees that every node's children have been fixed before the node itself.]
  #q[Draw the complete tree for `[5, 3, 8, 1, 9, 2, 7]`, then heapify it into a *max*-heap. Give the final list.][
    $n = 7$, start at index 2. heapify(2): 8 vs 2, 7, no change. heapify(1): 3 vs 1, 9, swap with 9 → `[5, 9, 8, 1, 3, 2, 7]`. heapify(0): 5 vs 9, 8, swap with 9 → `[9, 5, 8, 1, 3, 2, 7]`; then 5 vs 1, 3, no change. Final: `[9, 5, 8, 1, 3, 2, 7]`.
    #fig(heaptree((9, 5, 8, 1, 3, 2, 7), scale: 0.8))
  ]
  #q[Heapify `[11, 4, 15, 2, 9, 7, 1, 8]` into a *min*-heap. Give the list after each heapify call.][
    $n = 8$, start at 3. heapify(3): 2 vs 8, no change: `[11, 4, 15, 2, 9, 7, 1, 8]`. heapify(2): 15 vs 7, 1, swap with 1: `[11, 4, 1, 2, 9, 7, 15, 8]`. heapify(1): 4 vs 2, 9, swap with 2: `[11, 2, 1, 4, 9, 7, 15, 8]` (4 vs 8: stop). heapify(0): 11 vs 2, 1, swap with 1; then 11 vs 7, 15, swap with 7: `[1, 2, 7, 4, 9, 11, 15, 8]`.
  ]
  #q[Which is faster for turning a list of $n$ values into a heap: $n$ inserts, or heapify? Give both run times.][Heapify, $O(n)$. Inserting one value at a time is $O(n log n)$.]
]

= Heap sort

== The idea

Heap sort = *build a heap, then destroy it*. Every removal gives the next value in priority order.

The simplest version uses a separate heap object, the way the notes first show it:

```python
def simple_heap_sort(mylist):          # works, but not how we really do it
    the_heap = MinHeap()
    for x in mylist:
        the_heap.insert(x)             # n inserts: O(n log n)
    for i in range(len(mylist)):
        mylist[i] = the_heap.remove()  # n removes: O(n log n)
```

It works, but it has two problems:

- It needs a *second array* as big as the data (the heap's list), the same drawback as merge sort.
- Building the heap by $n$ inserts is slower than heapify.

The real heap sort works *in place*, inside the list itself:

#flow[1. make a *max*-heap][2. swap root and last heap cell][3. shrink heap, percolate down][repeat 2–3]

Each removal frees the last cell of the heap, and that's exactly where the removed value goes. The list ends up as two parts: a heap at the front that shrinks, and a *sorted* part at the back that grows.

== Why a max-heap for ascending order

This is a classic final question.

#keep[#remember[
  To sort in *ascending* order (small to big), heap sort uses a *max-heap*.
  - Each removal frees the *last* cell of the heap, and the removed value goes into that cell, at the *back* of the list.
  - The back of an ascending list must hold the *biggest* values, and they must come out *first*.
  - So bigger values need higher priority: a *max-heap*. Its root is always the biggest value still in the heap.
]]

With a *min*-heap, the smallest value would come out first and be put in the last cell, so you'd get *descending* order. To get ascending order with a min-heap you'd have to copy values into a second list, which loses the "in place" advantage.

== Worked example

Sort `[4, 8, 2, 9, 5, 1, 7]` in ascending order.

*Phase 1: heapify into a max-heap* ($n = 7$, start at index 2):

#table(
  columns: (auto, 1fr, auto),
  table.header[Call][What happens][List after],
  [heapify(2)], [2 vs 1, 7: swap with 7], [`[4, 8, 7, 9, 5, 1, 2]`],
  [heapify(1)], [8 vs 9, 5: swap with 9], [`[4, 9, 7, 8, 5, 1, 2]`],
  [heapify(0)], [4 vs 9, 7: swap with 9. Then 4 vs 8, 5: swap with 8], [`[9, 8, 7, 4, 5, 1, 2]`],
)

*Phase 2: remove six times.* Each round swaps the root with the last cell of the heap, then percolates the new root down inside the smaller heap. The green cells are sorted and no longer part of the heap; the tree shows only the heap part.

#hgrid(
  hcell((9, 8, 7, 4, 5, 1, 2), n: 7, cap: [The max-heap. Heap size 7]),
  hcell((8, 5, 7, 4, 2, 1, 9), ok: (6,), n: 6, cap: [Round 1: swap 9 and 2. 2 sinks: past 8, then past 5]),
  hcell((7, 5, 1, 4, 2, 8, 9), ok: (5, 6), n: 5, cap: [Round 2: swap 8 and 1. 1 sinks past 7]),
  hcell((5, 4, 1, 2, 7, 8, 9), ok: (4, 5, 6), n: 4, cap: [Round 3: swap 7 and 2. 2 sinks past 5, then past 4]),
  hcell((4, 2, 1, 5, 7, 8, 9), ok: (3, 4, 5, 6), n: 3, cap: [Round 4: swap 5 and 2. 2 sinks past 4]),
  hcell((2, 1, 4, 5, 7, 8, 9), ok: (2, 3, 4, 5, 6), n: 2, cap: [Round 5: swap 4 and 1. 1 sinks past 2]),
)

#fig(arr((1, 2, 4, 5, 7, 8, 9), ok: (0, 1, 2, 3, 4, 5, 6)), caption: [Round 6: swap 2 and 1. One value left in the heap: the list is sorted])

#tip[When a test says "show the list after each step" of heap sort, show it *after the build* and then *after each round* (swap + percolate down). Mark where the heap ends, e.g. with a vertical bar: `[8, 5, 7, 4, 2, 1 | 9]`.]

== The code

```python
def heap_sort(mylist):
    make_heap(mylist)                              # 1. max-heap, in place
    for last in range(len(mylist) - 1, 0, -1):
        mylist[0], mylist[last] = mylist[last], mylist[0]   # 2. biggest to the back
        heapify(mylist, 0, last)                   # 3. heap is now mylist[0:last]
```

The third argument of `heapify` is the *heap size*. Passing `last` is what stops the sorted values at the back from being pulled back into the heap.

#keep[#trap[Calling `heapify(mylist, 0, len(mylist))` inside the loop is the classic bug: the heap "sees" the sorted values at the back and pulls the biggest one straight back up to the root.]]

#selftest[
  #q[Explain why heap sort uses a max-heap to sort a list into ascending order.][Each removal takes the root out and puts it in the cell the heap just gave up, the last cell of the heap, at the back of the list. In ascending order the back holds the biggest values, so the biggest must come out first: bigger values must have higher priority, which is a max-heap.]
  #q[What order do you get if heap sort uses a *min*-heap, done in place?][Descending order: the smallest value comes out first and goes to the back.]
  #q[Heap sort `[3, 8, 5, 9, 1, 6]` into ascending order. Give the list after the build and after each round.][
    Build: `[9, 8, 6, 3, 1, 5]`. Rounds: `[8, 5, 6, 3, 1 | 9]`, `[6, 5, 1, 3 | 8, 9]`, `[5, 3, 1 | 6, 8, 9]`, `[3, 1 | 5, 6, 8, 9]`, `[1 | 3, 5, 6, 8, 9]`.
  ]
  #q[Name two reasons the "insert everything into a `MinHeap` object, then remove everything" version is worse than the in-place heap sort.][It needs a second array as big as the data (extra $O(n)$ memory), and building the heap by $n$ inserts ($O(n log n)$) is slower than heapify ($O(n)$).]
  #q[What is the run time of heap sort in the best, average and worst case?][$O(n log n)$ in all three: the build is $O(n)$ and the $n - 1$ rounds are $O(log n)$ each.]
]

= Run times

A complete binary tree with $n$ nodes has about $log_2 n$ levels. Percolate up and percolate down move one level per step, so they can never take more than $log_2 n$ steps.

#table(
  columns: (auto, auto, 1fr),
  table.header[Operation][Run time][Why],
  [`front()`], [#bigo[1]], [The highest priority value is always at index 0],
  [`insert(x)`], [#bigo[log n]], [Percolate up: at most one step per level],
  [`remove()`], [#bigo[log n]], [Percolate down: at most one step per level],
  [Build a heap with $n$ inserts], [#bigo[n log n]], [$n$ inserts, each $O(log n)$],
  [Heapify (make heap in place)], [#bigo[n]], [Most nodes are near the bottom and sink only a little],
  [Heap sort], [#bigo[n log n]], [$O(n)$ build, then $n - 1$ removals of $O(log n)$. Same in every case],
  [Search for any value], [#bigo[n]], [A heap is not a BST: you may have to check every cell],
)

Here is the worst-case analysis of `insert` with the course's 5 steps. The worst case is a new value that has the highest priority of all, so it climbs all the way to the root.

#analysis(
  vars: [Let $n$ represent the number of values in the heap. Let $h$ represent the number of times the loop body runs; in the worst case the value climbs to the root, so $h = log_2 n$. Let $T(n)$ represent the number of operations `insert` performs in the worst case.],
  code: ```python
  def insert(self, data):
      self.data.append(data)                # 1
      hole = len(self.data) - 1             # 3   (len call, -, =)
      parent = (hole - 1) // 2              # 3   (-, //, =)
      while hole > 0 and data < self.data[parent]:   # 3(h + 1)   (>, and, <)
          self.data[hole] = self.data[parent]        # 1h
          hole = parent                               # 1h
          parent = (hole - 1) // 2                    # 3h
      self.data[hole] = data                # 1
  ```,
  expr: [$T(n) = 1 + 3 + 3 + 3(h + 1) + h + h + 3h + 1$],
  simplify: [$ T(n) &= 8h + 11 \ &= 8 log_2 n + 11 $],
  result: [$T(n)$ is $O(log n)$],
)

#tip[The pattern to remember: anything that walks *one root-to-leaf path* of a complete tree is $O(log n)$. Anything that touches *every* node is at least $O(n)$.]

#selftest[
  #q[What is the run time of `front()`, `insert()` and `remove()` on a binary heap with $n$ values?][$O(1)$, $O(log n)$, $O(log n)$.]
  #q[Why are insert and remove $O(log n)$ and not $O(n)$?][They only move values along one path between the root and a leaf, and a complete binary tree with $n$ nodes is about $log_2 n$ levels tall.]
  #q[You need the smallest value in a *max*-heap. What's the run time, and why?][$O(n)$. The smallest value is in one of the leaves (about $n/2$ of them) and heap order doesn't tell you which, so you must check them all.]
]

= Test-style practice

Do these on paper, drawing every tree, before you look at the answers.

#selftest[
  #q[Create a *min*-heap by inserting 35, 20, 50, 10, 25, 40, 5, 30, 15 in that order. Give the array after each insertion and draw the final heap.][
    `[35]`, `[20, 35]`, `[20, 35, 50]`, `[10, 20, 50, 35]`, `[10, 20, 50, 35, 25]`, `[10, 20, 40, 35, 25, 50]`, `[5, 20, 10, 35, 25, 50, 40]`, `[5, 20, 10, 30, 25, 50, 40, 35]`, `[5, 15, 10, 20, 25, 50, 40, 35, 30]`.
    #fig(heaptree((5, 15, 10, 20, 25, 50, 40, 35, 30), scale: 0.8))
  ]
  #q[Call `remove()` three times on the heap from the previous question. Give the array after each removal.][
    Remove 5 (last value 30): `[10, 15, 30, 20, 25, 50, 40, 35]`. Remove 10 (last value 35): `[15, 20, 30, 35, 25, 50, 40]`. Remove 15 (last value 40): `[20, 25, 30, 35, 40, 50]`.
  ]
  #q[Draw the complete binary tree for the list `[6, 3, 9, 1, 7, 4]`, then heap sort it into ascending order. Give the list after the build and after every round.][
    Build (max-heap): heapify(2) no change; heapify(1) swaps 3 and 7; heapify(0) swaps 6 and 9: `[9, 7, 6, 1, 3, 4]`. Rounds: `[7, 4, 6, 1, 3 | 9]`, `[6, 4, 3, 1 | 7, 9]`, `[4, 1, 3 | 6, 7, 9]`, `[3, 1 | 4, 6, 7, 9]`, `[1 | 3, 4, 6, 7, 9]`.
  ]
  #q[Write a function `is_min_heap(mylist)` that returns `True` if the list is a valid min-heap.][
    ```python
    def is_min_heap(mylist):
        n = len(mylist)
        for i in range(1, n):                 # every node except the root
            if mylist[i] < mylist[(i - 1) // 2]:
                return False                  # smaller than its parent
        return True
    ```
    Checking each node against its *parent* covers every parent/child pair exactly once, and an empty or one-value list is a heap. $O(n)$.
  ]
]

#summary[
#table(
  columns: (auto, 1fr),
  table.header[Concept][Remember],
  [Priority queue], [ADT: `insert`, `remove` (highest priority out), `front`. Sorted list = $O(n)$ insert. Heap = $O(log n)$.],
  [Binary heap], [Complete binary tree + heap order (every parent has higher priority than its children). Siblings are not ordered; it's not a BST.],
  [Complete tree], [Filled level by level, left to right. $n$ nodes → exactly one shape.],
  [Min / max], [Min-heap: smallest at the root. Max-heap: biggest at the root. Read the question!],
  [Array storage], [Root `[0]`, left `2i+1`, right `2i+2`, parent `(i-1)//2`. No gaps. Leaves: `n//2` … $n-1$. Last non-leaf: `(n-2)//2`.],
  [Insert], [Empty node at the end (leftmost open spot, bottom level). While the value beats its parent, pull the parent down. Place it. *Percolate up*, $O(log n)$.],
  [Remove], [Take the root. Take out the last node; its value must be re-placed. Starting at the root, move the *higher-priority child* up (smaller in a min-heap, bigger in a max-heap) until the value fits. *Percolate down*, $O(log n)$.],
  [Heapify(i)], [Children already heaps. If `i` beats both children, stop; else swap with the higher-priority child and heapify that child.],
  [Make heap], [heapify from `(n-2)//2` *backwards* to 0. $O(n)$, faster than $n$ inserts ($O(n log n)$).],
  [Heap sort], [Make a *max*-heap. Repeat: swap root with the last heap cell, shrink the heap, percolate down. $O(n log n)$ every case, in place.],
  [Why max-heap], [Removed values go to the back. Ascending order needs the biggest at the back first → biggest = highest priority.],
  [Traps], [`//` not `/`. Pick the higher-priority *child*. Check the right child exists. Heap size in heap sort shrinks. Never `pop(0)`.],
)
]
