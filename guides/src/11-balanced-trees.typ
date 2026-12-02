#import "template.typ": *

#show: guide.with(
  title: "Balanced Trees",
  subtitle: "AVL, red-black and 2-3 trees: why balance matters, rotations, and insertion by hand",
  accent: c-unit-b,
  assessment: "Quiz 6 & Final",
  intro: callout("The test format", c-key)[
    *Quiz 6* is on paper, about 20 minutes, and it is about *red-black trees*: name the colouring rules, spot which rule a tree breaks, decide between a colour swap and a rotation, and *draw the tree after each insertion*. The *final* (paper, 30%) asks the same kind of red-black question and adds *AVL trees* ("draw the tree after each insertion, with balances") and *2-3 trees*.

    *What the final's reference sheet gives you:* the 4 red-black colouring rules, the red-black insertion summary ("insert as a BST; moving up, find broken rules; rule 2 broken → turn the root black; rule 3 broken → identify G, P, S, C; S red → colour swap; S black → rotation"), the AVL balance formula and the AVL insertion summary. *What it does not give you:* which rotation to use, how to recolour after a rotation, how a colour swap works, anything about 2-3 trees. Those are in this guide, and you must know them cold.

    Adapted in part from the Seneca DSA course notes (CC BY 2.5 Canada). All examples and questions here are original.
  ],
)

// ---------------------------------------------------------------------
// Helpers for this guide
// ---------------------------------------------------------------------
// red-black nodes, with an optional G/P/S/C label
#let rn(v, n: none) = if n == none { (v: v, c: "r") } else { (v: v, c: "r", note: n) }
#let bn(v, n: none) = if n == none { (v: v, c: "b") } else { (v: v, c: "b", note: n) }
// AVL node with its balance written beside it; new: true = just inserted
#let an(v, b, new: false) = if b == none { (v: v) } else if new { (v: v, note: b, c: "new") } else { (v: v, note: b) }
// a whole subtree drawn as a faded circle (X, Y, Z in rotation diagrams)
#let sub(name, h: none) = if h == none { (v: name, c: "dim") } else { (v: name, c: "dim", below: h) }
// a diagram with a small caption under it
#let cap(body, c) = box(stack(dir: ttb, spacing: 5pt, align(center, body), align(center, text(font: sans, size: 7.5pt, fill: c-muted, c))))
// diagrams in a row, joined by arrows (one step → the next)
#let row(..items, gutter: 9pt, arrow: true) = {
  let xs = items.pos()
  let cells = ()
  for (i, x) in xs.enumerate() {
    if i > 0 and arrow { cells.push(text(font: sans, size: 13pt, weight: "bold", fill: c-cinnamon-ink)[→]) }
    cells.push(x)
  }
  block(width: 100%, above: 10pt, below: 12pt, breakable: false, align(center, grid(columns: cells.len(), column-gutter: gutter, align: center + horizon, ..cells)))
}
#let ins(v) = text(font: sans, weight: "bold", fill: c-cinnamon-ink)[Insert #v]

= Why balance matters

== Same values, different shapes

A binary search tree (BST) is only fast when it is *bushy*. Its shape depends on the *order* the values arrive in. Here are the same seven values, inserted with the normal BST algorithm in two different orders:

#side(
  cap(bintree((4, (2, 1, 3), (6, 5, 7))), [Insert 4, 2, 6, 1, 3, 5, 7: height 3]),
  cap(bintree((1, none, (2, none, (3, none, (4, none, (5, none, (6, none, 7)))))), scale: 0.6), [Insert 1, 2, 3, 4, 5, 6, 7: height 7]),
)

Searching visits one node per level, so a search looks at *at most height* nodes. On the left that is 3. On the right it is 7: the tree is a "stick", which is really just a linked list. With $n$ values a bushy tree has a height of about $log_2 n$, but a stick has a height of $n$.

#table(
  columns: (auto, 1fr, 1fr),
  table.header[Values $n$][Bushy tree: about $log_2 n$ levels][Stick: $n$ levels],
  [1 000], [10], [1 000],
  [1 000 000], [20], [1 000 000],
)

Sorted (or nearly sorted) input is common in real life: IDs, timestamps, names read from a sorted file. We can't stop people using our tree that way, so the tree has to protect itself.

#key[
  Search and insert in a BST cost $O("height")$. In the best case that is $O(log n)$. In the worst case (sorted input) it is $O(n)$. A *balanced* tree keeps the height $O(log n)$ no matter what order the data arrives in.
]

== Height, the course's way

The course notes define the *height* of a tree as *the number of nodes on the longest path from the root down to a leaf*.

- An empty tree has height 0. A single node has height 1.
- The bushy tree above has height 3. The stick has height 7.
- *Depth* is different: it is a node's distance from the root. The root is at depth 0.

```python
def height(self, subtree):
    if subtree is None:
        return 0
    return 1 + max(self.height(subtree.left), self.height(subtree.right))
```

This visits every node, so it is $O(n)$. Keep that in mind: it is the reason AVL trees *store* heights instead of recalculating them.

#trap[
  Many websites count *edges* instead of nodes (so a single node has height 0 and an empty tree has height −1). Use the course's version: count *nodes*. Happily, AVL balances are differences of two heights, so they come out the same with either convention.
]

== What "balanced" means

The notes give three ways to say a tree is "tree shaped":

#table(
  columns: (auto, 1fr, auto),
  table.header[Name][Definition: for *every* node in the tree…][Used by],
  [Perfectly balanced], [the *number of nodes* in its left and right subtrees differ by at most 1], [nobody (too strict, too costly)],
  [Height balanced], [the *heights* of its left and right subtrees differ by at most 1], [AVL trees],
  [Branch lengths], [(a *branch* is every node from the root to a leaf) no branch is more than *twice as long* as any other], [red-black trees],
)

The words "for every node" matter: it isn't enough for the root to look balanced. Every subtree must pass the test too.

#side(
  cap(bintree((5, (3, (2, 1, none), 4), (7, none, 8))), [Height balanced (but not perfectly balanced: \ the root has 4 nodes on the left, 2 on the right)]),
  cap(bintree((5, (3, (2, 1, none), none), 7)), [*Not* height balanced: node 3 has a left \ subtree of height 2 and a right one of height 0]),
)

Perfect balance is too strict: a complete binary tree can fail it, yet it searches just as fast. Height balance and the branch rule are relaxed enough to be cheap to maintain, and still guarantee $O(log n)$ height.

== Augmented data structures

An *augmented data structure* stores a little *extra information* so that it can perform better. To the user it works exactly like the plain version: you still call `insert` and `search` on a BST.

- *AVL tree*: every node also stores the *height* of its subtree. From two heights we get a *balance*.
- *Red-black tree*: every node also stores a *colour*, red or black.

Both use that extra information to notice when the tree is getting lopsided, and both repair it with the same tool: the *rotation*.

#selftest[
  #q[Insert 15, 25, 35, 45, 55 (in that order) into an empty plain BST. Draw it. What is its height, and what is the worst-case run time of searching a tree built like this from $n$ sorted values?][
    A stick going right: 15 → 25 → 35 → 45 → 55. Height 5. Searching is $O(n)$, the same as a linked list.
  ]
  #q[Using the course's definition, what is the height of (a) an empty tree, (b) a tree with one node, (c) the bushy tree in §1.1?][(a) 0 (b) 1 (c) 3. Height counts nodes on the longest root-to-leaf path.]
  #q[What is the difference between "perfectly balanced" and "height balanced"?][Perfectly balanced compares the *number of nodes* in the two subtrees of every node (differ by at most 1). Height balanced compares their *heights* (differ by at most 1). Height balanced is less strict.]
  #q[What is an augmented data structure? What is the "augmentation" in an AVL tree, and in a red-black tree?][A data structure that stores extra information to perform better, while working the same for the user. AVL: each node stores its subtree's height. Red-black: each node stores a colour.]
  #q[Why doesn't an AVL tree just call `height()` whenever it needs a balance?][Computing a height visits every node of the subtree: $O(n)$. Doing that on every insertion would ruin the $O(log n)$ run time. Storing it makes it $O(1)$ to read.]
]

= Rotations

A *rotation* rearranges a parent and one of its children so that the tree gets shorter on one side and taller on the other, *without breaking the BST order*. AVL trees and red-black trees both use them.

== Single rotation

Below, A and B are nodes. X, Y and Z are whole subtrees (any size, possibly empty). Because it is a BST, we know $X < A < Y < B < Z$ (every value in X is less than A, and so on).

#row(
  cap(bintree(("A", sub("X"), ("B", sub("Y"), sub("Z")))), [Before: B is A's right child]),
  cap(bintree(("B", ("A", sub("X"), sub("Y")), sub("Z"))), [After a *left rotation* at A]),
)

A *left rotation at A* lifts A's right child B into A's place. Only three links change:

+ A's right pointer now points to *Y* (B's old left subtree).
+ B's left pointer now points to *A*.
+ Whatever pointed at A (A's parent, or `self.root`) now points at *B*.

Read the "after" tree in order: X, A, Y, B, Z. It is the same order as before, so it is still a valid BST. Z moved up a level and X moved down a level. A *right rotation* is the mirror image: A's *left* child B moves up, and B's old right subtree moves across to become A's left subtree.

#row(
  cap(bintree(("A", ("B", sub("X"), sub("Y")), sub("Z"))), [Before: B is A's left child]),
  cap(bintree(("B", sub("X"), ("A", sub("Y"), sub("Z")))), [After a *right rotation* at A]),
)

With real numbers: a stick 10 → 20 → 30 (all right children) becomes a bushy tree after one left rotation at 10.

#row(
  cap(bintree((10, none, (20, none, 30))), [A stick]),
  cap(bintree((20, 10, 30)), [Left rotation at 10: 20 moves up]),
)

#key[
  A rotation is $O(1)$: a fixed number of pointer changes no matter how big the tree is. It keeps the BST order (the inorder sequence doesn't change). It lifts one side up by a level and pushes the other side down by a level.
]

#trap[
  The middle subtree *Y* is the one people lose. It always changes parents: in a left rotation it goes from B's left to A's right. Draw it every time, even when it is empty in your example.
]

== Double rotation

A single rotation only works when the path from the top node goes *in a straight line* (right-right, or left-left). When the path *bends* (right then left, or left then right), a single rotation just bends it the other way. We need two rotations:

#row(
  cap(bintree(("A", sub("W"), ("B", ("C", sub("X"), sub("Y")), sub("Z"))), scale: 0.9), [Bent path: A → B (right) \ → C (left)]),
  cap(bintree(("A", sub("W"), ("C", sub("X"), ("B", sub("Y"), sub("Z")))), scale: 0.9), [1. Right rotation at B: \ now a straight line]),
  cap(bintree(("C", ("A", sub("W"), sub("X")), ("B", sub("Y"), sub("Z"))), scale: 0.9), [2. Left rotation at A: \ C is on top]),
)

The order is still $W < A < X < C < Y < B < Z$. Notice that *C, the middle value of the three, ends up on top*, with the smaller node (A) on its left and the larger node (B) on its right. The mirror case (left then right) does a *left* rotation at the lower node and then a *right* rotation at the top node.

#remember[
  - *Straight line* (left-left or right-right) → *single* rotation at the top node. The middle node moves up.
  - *Bent* (left-right or right-left) → *double* rotation: first rotate at the middle node (to straighten the line), then rotate at the top node. The bottom node moves up two levels.
  - Either way, the node with the *middle value* of the three ends up on top.
]

== Rotations in Python

The notes don't give rotation code, but you may be asked to write it, and it is short. Each function takes the top node of the subtree and *returns the new top*, just like `ins` on the reference sheet returns the subtree it built.

```python
def rotate_left(self, a):
    b = a.right          # B will move up
    a.right = b.left     # Y moves across (save it before B.left changes!)
    b.left = a           # A moves down to B's left
    return b             # B is the new top of this subtree

def rotate_right(self, a):
    b = a.left
    a.left = b.right
    b.right = a
    return b

def rotate_right_left(self, a):       # bent path: right child, then its left child
    a.right = self.rotate_right(a.right)
    return self.rotate_left(a)
```

The caller must *reattach* the new top, for example `subtree.right = self.rotate_left(subtree.right)` inside a recursive helper, or `self.root = self.rotate_left(self.root)` at the root.

#compare(
  ```python
  b = a.right
  b.left = a        # Y is lost here
  a.right = b.left  # a.right = a: a loop!
  return b
  ```,
  ```python
  b = a.right
  a.right = b.left  # move Y first
  b.left = a
  return b
  ```,
)

#trap[
  Writing the three lines but forgetting `return b` (or forgetting to store the result) leaves the parent still pointing at A, which is now *below* B. Half of the tree disappears.
]

#selftest[
  #q[Draw the tree after a *right* rotation at 50: #h(4pt) 50 has left child 30 (with children 20 and 40) and right child 70.][
    #bintree((30, 20, (50, 40, 70)), scale: 0.8)
    30 moves up. 40 (30's old right subtree) moves across to become 50's left child.
  ]
  #q[Draw the tree after a *left* rotation at 15: #h(4pt) 15 has left child 10 and right child 25 (with children 20 and 30).][
    #bintree((25, (15, 10, 20), 30), scale: 0.8)
    20 moves from 25's left to 15's right.
  ]
  #q[The tree is 40 with left child 20, and 20 has a right child 30 (nothing else). Which rotations make it bushy, and what is the result?][The path 40 → 20 → 30 is bent (left, then right), so a double rotation: left rotation at 20, then right rotation at 40. Result: 30 on top, 20 on the left, 40 on the right.]
  #q[Write `rotate_right(self, a)` from memory.][
    ```python
    def rotate_right(self, a):
        b = a.left
        a.left = b.right
        b.right = a
        return b
    ```
  ]
  #q[What is the run time of one rotation on a tree of $n$ nodes? Why?][$O(1)$. It changes three links no matter how big the tree is. Nothing is copied or searched.]
]

= AVL trees

An *AVL tree* is a BST that stays *height balanced*: at every node, the heights of the two subtrees differ by at most 1. A height-balanced tree is at most about 44% taller than a perfectly balanced one, so search, insert and delete are all $O(log n)$.

== Balance

Every node stores the height of its subtree (the augmentation). From the heights we get each node's *balance*:

#remember[
  #align(center)[*Node's balance = height of right subtree − height of left subtree* #h(6pt) (on the reference sheet)]
  - *Positive*: the right side is taller. *Negative*: the left side is taller.
  - In an AVL tree every balance is *−1, 0 or +1*. A balance of *+2 or −2* means the tree must be fixed.
]

#fig(bintree((an(40, "+1"), (an(20, "−1"), an(10, "0"), none), (an(60, "+1"), an(50, "0"), (an(70, "+1"), none, an(80, "0")))), scale: 0.95), caption: [An AVL tree with each node's balance. For 40: right height 3 − left height 2 = +1. A leaf is always 0.])

The notes don't give AVL code, but storing the height looks like this. A new node is a leaf, so its height is 1:

```python
class AVL:
    class Node:
        def __init__(self, data=None, left=None, right=None):
            self.data = data
            self.left = left
            self.right = right
            self.height = 1        # stored, so reading it is O(1)

    def node_height(self, node):
        if node is None:
            return 0               # empty subtree
        return node.height

    def balance(self, node):
        return self.node_height(node.right) - self.node_height(node.left)
```

#trap[
  Right minus left, not left minus right. Some websites use left − right and get the opposite signs. On this course's tests, a tree that leans *right* has a *positive* balance.
]

== Insertion

#remember[
  *AVL insertion* (reference sheet): insert in the same manner as a BST. Starting with the inserted node, go up the tree and adjust the balance of each node. If a node is off balance, fix it using a rotation.
]

In more detail, from the notes:

+ Find the empty subtree where the value belongs (like a BST) and create a new node there. It is a leaf, so its balance is 0.
+ Go back up to the parent and adjust its height and balance. Keep going up, one node at a time, towards the root. The fixing *must* happen from the bottom up.
+ The first node you meet with a balance of +2 or −2 gets a rotation. (After an insertion, one rotation always fixes the whole tree, because the rotated subtree goes back to the height it had before the insertion.)

== Which rotation?

Look at the off-balance node and its child on the *taller* side:

#table(
  columns: (auto, auto, auto, 1fr),
  table.header[Node][Taller child][Shape][Fix],
  [+2], [+1], [right-right (straight)], [*single left rotation* at the node],
  [−2], [−1], [left-left (straight)], [*single right rotation* at the node],
  [+2], [−1], [right-left (bent)], [*double*: right rotation at the child, then left rotation at the node],
  [−2], [+1], [left-right (bent)], [*double*: left rotation at the child, then right rotation at the node],
)

#tip[
  *Same signs → single rotation. Different signs → double rotation.* This is exactly the "straight line vs bent" rule from §2.2, read from the balances.
]

== Worked example

Insert 20, 40, 60, 30, 25, 70, 80 into an empty AVL tree. The number beside each node is its balance. The just-inserted node has a thick outline.

#ins(20) and #ins(40): no problems. 20 gets balance +1 (its right side is taller).

#row(
  cap(bintree(an(20, "0", new: true)), [Insert 20]),
  cap(bintree((an(20, "+1"), none, an(40, "0", new: true))), [Insert 40]),
  arrow: false, gutter: 40pt,
)

#ins(60): going up from 60, node 40 becomes +1 and node 20 becomes *+2*. Its taller child, 40, is +1. Same signs → single left rotation at 20.

#row(
  cap(bintree((an(20, "+2"), none, (an(40, "+1"), none, an(60, "0", new: true)))), [20 is off balance]),
  cap(bintree((an(40, "0"), an(20, "0"), an(60, "0", new: true))), [Left rotation at 20]),
)

#ins(30) is fine (balances −1, +1, 0, 0). #ins(25): going up, 30 becomes −1 and 20 becomes *+2*. Its taller child, 30, is −1. Different signs → double rotation: right rotation at 30, then left rotation at 20. We stop at 20, so 40's balance is only updated after the fix.

#row(
  cap(bintree((an(40, "−1"), (an(20, "+1"), none, an(30, "0", new: true)), an(60, "0")), scale: 0.9), [After inserting 30]),
  cap(bintree((an(40, none), (an(20, "+2"), none, (an(30, "−1"), an(25, "0", new: true), none)), an(60, none)), scale: 0.9), [Insert 25: 20 is +2, 30 is −1]),
  cap(bintree((40, (20, none, (25, none, 30)), 60), scale: 0.9), [Right rotation at 30]),
  cap(bintree((an(40, "−1"), (an(25, "0", new: true), an(20, "0"), an(30, "0")), an(60, "0")), scale: 0.9), [Left rotation at 20]),
)

#ins(70) is fine. #ins(80): going up, 70 becomes +1 and 60 becomes *+2*, with taller child 70 at +1. Single left rotation at 60.

#row(
  cap(bintree((an(40, none), (an(25, "0"), an(20, "0"), an(30, "0")), (an(60, "+2"), none, (an(70, "+1"), none, an(80, "0", new: true)))), scale: 0.95), [Insert 80: 60 is +2, 70 is +1]),
  cap(bintree((an(40, "0"), (an(25, "0"), an(20, "0"), an(30, "0")), (an(70, "0"), an(60, "0"), an(80, "0", new: true))), scale: 0.95), [Left rotation at 60: done]),
)

The other two shapes (leaning left) are mirror images. Start from the tree built by inserting 50, 25, 75, 10, 30:

#row(
  cap(bintree((an(50, "−1"), (an(25, "0"), an(10, "0"), an(30, "0")), an(75, "0")), scale: 0.95), [Start]),
  cap(bintree((an(50, "−2"), (an(25, "−1"), (an(10, "−1"), an(5, "0", new: true), none), an(30, "0")), an(75, "0")), scale: 0.95), [Insert 5: −2 and −1]),
  cap(bintree((an(25, "0"), (an(10, "−1"), an(5, "0", new: true), none), (an(50, "0"), an(30, "0"), an(75, "0"))), scale: 0.95), [Single right rotation at 50]),
)

#row(
  cap(bintree((an(50, "−2"), (an(25, "+1"), an(10, "0"), (an(30, "−1"), an(27, "0", new: true), none)), an(75, "0")), scale: 0.95), [Instead insert 27: \ −2 and +1 (different signs)]),
  cap(bintree((50, (30, (25, 10, 27), none), 75), scale: 0.95), [Left rotation at 25]),
  cap(bintree((an(30, "0"), (an(25, "0"), an(10, "0"), an(27, "0", new: true)), (an(50, "+1"), none, an(75, "0"))), scale: 0.95), [Right rotation at 50]),
)

== Why the rotations work

Take the single-rotation case. A has balance +2 and its right child B has +1. Say A's left subtree X has height $h$. Then B's subtree has height $h + 2$, so B's taller child Z has height $h + 1$ and Y has height $h$.

#row(
  cap(bintree((an("A", "+2"), sub("X", h: "h"), (an("B", "+1"), sub("Y", h: "h"), sub("Z", h: "h+1"))), scale: 0.95), [Before (just after the insertion)]),
  cap(bintree((an("B", "0"), (an("A", "0"), sub("X", h: "h"), sub("Y", h: "h")), sub("Z", h: "h+1")), scale: 0.95), [After a left rotation at A]),
)

After the rotation, A has two subtrees of height $h$ (balance 0) and B has two of height $h + 1$ (balance 0). The whole subtree is $h + 2$ tall, which is what it was *before* the insertion, so nothing higher up changes.

For a double rotation (A at +2, its right child B at −1, and C the left child of B), the middle node C always ends with balance 0. A and B end up depending on what C's balance was:

#table(
  columns: (auto, auto, auto),
  table.header[C's balance before][A's balance after][B's balance after],
  [−1], [0], [+1],
  [0], [0], [0],
  [+1], [−1], [0],
)

You don't need to memorize the table: just redraw the tree after the rotation and recompute balances from the heights.

== Deletion

The notes also cover AVL deletion. In short:

- Follow the normal BST deletion rules. A leaf is just removed. A node with one child is replaced by that child. A node with two children takes its *inorder successor's* value (one step right, then left as far as possible), and the successor's node is removed instead.
- In an AVL tree the node that is physically removed is always effectively a *leaf* (a node with one child must have a leaf as that child, or it wouldn't have been balanced).
- Then go back up to the root, fixing heights and balances. If a node's balance was 0, it just becomes ±1 and you can stop (the height didn't change). If a node hits ±2, rotate exactly as for insertion. Unlike insertion, a deletion may need rotations at *several* levels on the way up.

#selftest[
  #q[Write the balance of every node: 30 has left child 20 (which has a left child 10) and right child 50 (which has children 40 and 60, and 60 has a right child 70).][
    #bintree((an(30, "+1"), (an(20, "−1"), an(10, "0"), none), (an(50, "+1"), an(40, "0"), (an(60, "+1"), none, an(70, "0")))), scale: 0.8)
    30: right height 3 − left height 2 = +1. 20: 0 − 1 = −1. 50: 2 − 1 = +1. 60: +1. Leaves: 0.
  ]
  #q[A node has balance −2 and its left child has balance +1. Which rotation(s) fix it?][Different signs → double rotation: a left rotation at the left child, then a right rotation at the node.]
  #q[Insert 10, 20, 30, 40, 50, 60, 70 into an empty AVL tree. Which nodes are rotated, and what is the final tree?][
    Rotations: at 10 (when 30 is inserted), at 30 (when 50 is inserted), at 20 (when 60 is inserted), at 50 (when 70 is inserted). All are single left rotations. The final tree is perfectly balanced:
    #bintree((40, (20, 10, 30), (60, 50, 70)), scale: 0.8)
  ]
  #q[Insert 60, 30, 90, 20, 40, 35 into an empty AVL tree. Draw the tree just before the rotation and the final tree.][
    After inserting 35 (under 40), going up: 40 is −1, 30 is +1, 60 is −2. 60 is −2 and its taller child 30 is +1: different signs, so a double rotation (left at 30, then right at 60).
    #side(
      bintree((an(60, "−2"), (an(30, "+1"), an(20, "0"), (an(40, "−1"), an(35, "0"), none)), an(90, "0")), scale: 0.85),
      bintree((an(40, "0"), (an(30, "0"), an(20, "0"), an(35, "0")), (an(60, "+1"), none, an(90, "0"))), scale: 0.85),
    )
  ]
  #q[Why must the balances be fixed from the bottom up?][A node's height and balance depend on its children's heights, so the children must be correct first. Also, the lowest off-balance node is the one to rotate; after that rotation the subtree is back to its old height and the nodes above are fine.]
]

= Red-black trees: the rules

A *red-black tree* is a BST where every node is coloured *red* or *black*. The colours follow four rules, and those rules force the tree to stay short: its height is at most $2 log_2(n + 1)$.

== The four colouring rules

#remember[
  + Every node must have a colour, either *red or black*.
  + The *root* node must be *black*.
  + If a node is *red*, its *children must be black*. (So a red node can't have a red parent either: *no two reds in a row*.)
  + Every *path from the root to a null node* must have *exactly the same number of black nodes*.
]

These are printed on the final's reference sheet. Rules 1 and 2 are easy. Rule 3 is the one insertions break. Rule 4 is the one we never want to break, and it is what keeps the tree balanced.

== Null leaves and counting black nodes

A *null node* (or null leaf) isn't really a node: it is what an empty `left` or `right` pointer points to. In diagrams we draw them as small black squares. *Null leaves count as black.* Rule 4 is about every path that ends at one of them, not only the paths that end at real leaves.

#fig(bintree((bn(30), (rn(20), bn(10), bn(25)), (bn(40), none, rn(50))), nulls: true), caption: [A valid red-black tree with its 7 null leaves drawn (a tree with $n$ nodes always has $n + 1$). Every root-to-null path passes exactly 2 black nodes.])

Check rule 4 path by path. 30 → 20 → 10 → null passes black nodes 30 and 10: two. 30 → 40 → null (the empty left of 40) passes 30 and 40: two. 30 → 40 → 50 → null passes 30 and 40 (50 is red): two. All seven paths have 2.

That common number is the tree's *black-height*. Different books disagree on whether to count the root or the null leaf, but it doesn't matter for the rule: only the *equality* matters. In this guide we count the black nodes from the root down, not counting the null leaf.

#trap[
  Don't forget the paths that end at a missing child in the *middle* of the tree. In the tree above, 40 has no left child, so 30 → 40 → null is a path too. A black node with only one child, where that child is black, *always* breaks rule 4: the path through the missing side has one black node fewer.
]

== Valid or not?

Each of these small trees breaks exactly one rule (except the first, which is valid):

#side(
  cap(bintree((bn(30), rn(20), rn(40)), nulls: true, scale: 0.85), [(a) Valid: 1 black on every path]),
  cap(bintree((rn(30), bn(20), bn(40)), nulls: true, scale: 0.85), [(b) Breaks rule 2: the root is red]),
)
#side(
  cap(bintree((bn(30), (rn(20), rn(10), none), rn(40)), nulls: true, scale: 0.85), [(c) Breaks rule 3: 20 and 10 are both red]),
  cap(bintree((bn(30), bn(20), none), nulls: true, scale: 0.85), [(d) Breaks rule 4: 30 → null has 1 black, \ 30 → 20 → null has 2]),
)

A tree with *no red nodes at all* can be valid: for example 20 with black children 10 and 30. Red nodes are allowed, not required.

#tip[
  To check a tree on a test, go rule by rule: (2) look at the root. (3) look at every red node's children. (4) count black nodes down the *leftmost* path, then check that every other path to a null (including missing children in the middle) gets the same count.
]

== Why the rules keep the tree short

Take any valid red-black tree. Say every root-to-null path has $b$ black nodes (rule 4).

- The *shortest* possible branch is all black: $b$ nodes.
- The *longest* possible branch alternates black, red, black, red… (rule 3 forbids two reds in a row, and rule 2 makes the root black): at most $2b$ nodes.

So *no branch is more than twice as long as any other*. That is the "branch lengths" idea from §1.3.

#fig(bintree((bn(20), bn(10), (rn(40), bn(30), (bn(60), none, rn(70)))), scale: 0.95), caption: [Black-height 2. Shortest branch 20 → 10 (2 nodes), longest 20 → 40 → 60 → 70 (4 nodes): exactly twice.])

The notes state the result: the height of a red-black tree with $n$ nodes is *at most $2 log_2(n + 1)$*. For a million nodes that's at most about 40 levels, compared with a million levels for a plain BST built from sorted data. So search and insert are $O(log n)$.

== Checking the rules in Python

The notes don't give red-black code, but "write a function that checks the rules" is a natural test question. A node only needs one extra attribute:

```python
class RBTree:
    class Node:
        def __init__(self, data=None, left=None, right=None, colour="red"):
            self.data = data
            self.left = left
            self.right = right
            self.colour = colour        # "red" or "black"

    def __init__(self):
        self.root = None
```

Rule 4 is checked by computing the black-height of each subtree recursively. If the two sides of any node disagree, return −1:

```python
    def black_height(self, subtree):
        if subtree is None:
            return 0                            # null leaf: not counted
        left = self.black_height(subtree.left)
        right = self.black_height(subtree.right)
        if left == -1 or right == -1 or left != right:
            return -1                           # rule 4 broken below here
        if subtree.colour == "black":
            return left + 1
        return left

    def has_red_red(self, subtree):            # rule 3
        if subtree is None:
            return False
        if subtree.colour == "red":
            for child in (subtree.left, subtree.right):
                if child is not None and child.colour == "red":
                    return True
        return self.has_red_red(subtree.left) or self.has_red_red(subtree.right)

    def is_valid(self):
        if self.root is None:
            return True
        if self.root.colour != "black":         # rule 2
            return False
        return not self.has_red_red(self.root) and self.black_height(self.root) != -1
```

Each function visits every node once, so each is $O(n)$.

#selftest[
  #q[State the four red-black colouring rules.][(1) Every node is red or black. (2) The root is black. (3) A red node's children are black (no two reds in a row). (4) Every path from the root to a null node has the same number of black nodes.]
  #q[Which rule does each tree break? (a) 25 black, with left child 15 black and no right child. (b) 25 black, left child 15 red, right child 35 red, and 35 has a right child 45 red. (c) 25 red with black children 15 and 35.][(a) Rule 4: the path 25 → null on the right has 1 black node, but 25 → 15 → null has 2. (b) Rule 3: 35 and 45 are both red. (c) Rule 2: the root is red.]
  #q[Is this a valid red-black tree? 50 black, with black children 30 and 70, and no other nodes.][Yes. The root is black, there are no red nodes (so rule 3 can't fail), and every path to a null passes 2 black nodes. Red nodes are allowed, never required.]
  #q[What colour are null leaves, and why do they matter for rule 4?][Black. Rule 4 counts black nodes on every path from the root to a *null* node, so every missing child (even in the middle of the tree) is the end of a path that must have the same count.]
  #q[Why is the longest branch of a red-black tree at most twice as long as the shortest?][Every branch has the same number of black nodes, $b$. The shortest can be all black ($b$ nodes). The longest can't have two reds in a row and starts with a black root, so it alternates: at most $2b$ nodes.]
  #q[What is the maximum height of a red-black tree with $n$ nodes, and what does that make search?][$2 log_2(n + 1)$. Search is $O(log n)$.]
]

= Red-black insertion

The notes teach the *bottom-up* insertion algorithm, which is the one summarised on the reference sheet. It has two phases: insert like a BST, then walk back *up* the tree fixing any broken rule.

== Insert as a BST, colour it red

Step one is ordinary BST insertion: go left if smaller, right otherwise, and create the node at the empty spot you reach. The new node is *always red*.

#key[
  *Why red?* Rule 4 is the hard one to repair, so we never break it. A red node adds no black nodes to any path, so every path keeps the same black count. (A new black node would add one black to some paths and not others.) The price is that a red node might break rule 2 or rule 3, which are easy to fix.
]

Inserting a red node into a valid red-black tree can only break:

- *Rule 2* (root must be black), if the new node is the root.
- *Rule 3* (no red node with a red child), if the new node's parent is red.

Rule 1 holds (the node has a colour) and rule 4 holds (no black node was added). If the new node's parent is black, *nothing is broken* and you are done.

== Moving up: what can break

#remember[
  *Red-black insertion* (reference sheet):
  - Insert in the same manner as a regular BST.
  - Moving up the tree, identify the breaking of any of the colour rules.
  - If *rule 2* is broken, turn the root black.
  - If *rule 3* is broken, identify *G, P, S, C*.
  - If *S is red*, perform a *colour swap*.
  - If *S is black*, perform a *rotation* as appropriate.
]

*Rule 2 broken (the root is red):* just make it black. This is always safe: the root is on *every* path, so every path gains exactly one black node and they all stay equal.

== Naming G, P, S and C

When rule 3 is broken there are two red nodes in a row. Name four nodes:

#table(
  columns: (auto, 1fr),
  table.header[Name][Which node],
  [*C* (child)], [the *lower* of the two red nodes],
  [*P* (parent)], [the *upper* red node, C's parent],
  [*G* (grandparent)], [P's parent. It must be black (the tree was valid before, so P's parent can't also be red)],
  [*S* (sibling)], [P's *sibling*: G's other child. It is C's "uncle". The notes call it *PS* (parent's sibling). It may be a *null leaf*, which counts as *black*],
)

#side(
  cap(bintree((bn(50, n: "G"), (rn(30, n: "P"), rn(20, n: "C"), none), rn(70, n: "S"))), [S is a real red node]),
  cap(bintree((bn(50, n: "G"), (rn(30, n: "P"), none, rn(40, n: "C")), none), nulls: true), [S is the null leaf right of 50: black]),
)

The colour of *S* decides everything.

== S is red: colour swap

Exchange the colour of G with the colours of its two children: *G becomes red, and P and S become black.*

#row(
  cap(bintree((bn(50, n: "G"), (rn(30, n: "P"), rn(20, n: "C"), none), rn(70, n: "S"))), [Before: P and S are red]),
  cap(bintree((rn(50), (bn(30), rn(20), none), bn(70))), [After the colour swap]),
)

Why is this safe for rule 4? Every path that went through G used to count G's black. Now G is red, but the path goes through P or S, which just turned black. The count on every path is unchanged. And the red-red pair (P, C) is gone, because P is now black.

#trap[
  The swap may *create a new problem one level up*: G is now red. Keep moving up the tree:
  - If G is the *root*, rule 2 is broken: turn it black.
  - If G's *parent is red*, rule 3 is broken again, *higher up*. Treat G as the new C and name a new G, P, S, C from there.
  - If G's parent is black, you are done.
]

== S is black: rotation

When S is black (very often S is a null leaf), recolouring alone can't work, so we *rotate*. The rotation is always done *at G* (G is the top of the rotation). Look at the path G → P → C:

- *Straight line* (left-left or right-right), the notes call it *zig-zig*: a *single* rotation at G. P moves up into G's place.
- *Bent* (left-right or right-left), called *zig-zag*: a *double* rotation. First rotate at P (so C moves up and the path becomes straight), then rotate at G. C moves up into G's place.

After the rotation, *exchange colours between G and the node that took G's place*: the new top becomes *black*, and G becomes *red*.

#row(
  cap(bintree((bn(30, n: "G"), (rn(20, n: "P"), rn(10, n: "C"), none), none), nulls: true, scale: 0.9), [Zig-zig: left, left. \ S is the null right of 30]),
  cap(bintree((rn(20), rn(10), bn(30)), nulls: true, scale: 0.9), [Right rotation at G: \ P takes G's place]),
  cap(bintree((bn(20), rn(10), rn(30)), nulls: true, scale: 0.9), [Recolour: 20 black, \ 30 red. Done.]),
)

#row(
  cap(bintree((bn(30, n: "G"), (rn(10, n: "P"), none, rn(20, n: "C")), none), nulls: true, scale: 0.85), [Zig-zag: left, right]),
  cap(bintree((bn(30), (rn(20), rn(10), none), none), nulls: true, scale: 0.85), [1. Left rotation at P: \ now a straight line]),
  cap(bintree((rn(20), rn(10), bn(30)), nulls: true, scale: 0.85), [2. Right rotation at G: \ C takes G's place]),
  cap(bintree((bn(20), rn(10), rn(30)), nulls: true, scale: 0.85), [Recolour: 20 black, \ 30 red. Done.]),
)

#table(
  columns: (auto, auto, 1fr, auto),
  table.header[P is G's…][C is P's…][Rotation][New top (black)],
  [left], [left], [single right rotation at G], [P],
  [right], [right], [single left rotation at G], [P],
  [left], [right], [left rotation at P, then right rotation at G], [C],
  [right], [left], [right rotation at P, then left rotation at G], [C],
)

#key[
  After a rotation you are *finished*. The top of the rotated subtree is black, just like G was, so nothing above it can break, and the black count on every path through this subtree is the same as before. Only a *colour swap* can push the problem further up.
]

#compare(
  [S is a null leaf, so "there is no S" and you colour swap with just P. *Or:* after the rotation you make G black and the new top red.],
  [A null S is *black*, so you *rotate*. After the rotation the node in G's old spot is *black* and G is *red*.],
)

== The whole algorithm

Start at the new red node and move up the tree:

#table(
  columns: (1fr, 1.3fr),
  table.header[What you see][What you do],
  [The new node's parent is black], [Nothing is broken. *Stop.*],
  [The root is red (rule 2)], [Make it black. *Stop.*],
  [Two reds in a row (rule 3), *S red*], [Colour swap: G red, P and S black. Then *keep checking from G* (G is now red).],
  [Two reds in a row, *S black*, G → P → C straight], [Single rotation at G. New top black, G red. *Stop.*],
  [Two reds in a row, *S black*, G → P → C bent], [Rotate at P, then at G. New top (C) black, G red. *Stop.*],
)

In code, the fixing loop looks like this. It's a sketch: it assumes every node also has a `parent` link, and a helper `rotate_at(g, p, c)` that does the single or double rotation, fixes the links, and returns the node that took G's place.

```python
# c is the new red node
while c is not self.root and c.parent.colour == "red":
    p = c.parent
    g = p.parent
    s = g.right if g.left is p else g.left        # P's sibling
    if s is not None and s.colour == "red":        # S red: colour swap
        g.colour = "red"
        p.colour = "black"
        s.colour = "black"
        c = g                                      # keep checking higher up
    else:                                          # S black (a None S is black)
        top = self.rotate_at(g, p, c)              # P or C ends in G's place
        top.colour = "black"
        g.colour = "red"
        break                                      # finished
self.root.colour = "black"                         # rule 2
```

#selftest[
  #q[Why are new nodes always inserted red?][A red node doesn't change the number of black nodes on any path, so rule 4 can't break. Only rule 2 or rule 3 might break, and those are easy to fix.]
  #q[After inserting a red node into a valid red-black tree, which rules can be broken? Which can't, and why?][Rule 2 (if the new node is the root) and rule 3 (if its parent is red). Rule 1 can't (it has a colour) and rule 4 can't (no black node was added).]
  #q[The new node C is red and its parent P is red. G is black. G's other child S is red. What do you do, and what might happen next?][A colour swap: G becomes red, P and S become black. Then keep moving up: if G is the root, turn it black. If G's parent is red, rule 3 is broken higher up, so G becomes the new C.]
  #q[60 is black and is the root. Its left child 40 is red, with a right child 50 that was just inserted. 60 has no right child. Name G, P, S, C and draw the fix.][
    G = 60, P = 40, C = 50, S = the null leaf to the right of 60 (black). The path G → P → C goes left then right: zig-zag. Left rotation at 40, then right rotation at 60. 50 takes G's place: 50 black, 40 and 60 red.
    #bintree((bn(50), rn(40), rn(60)), scale: 0.8)
  ]
  #q[After a rotation, why don't you have to keep checking further up the tree?][The node now at the top of that subtree is black, like G was before, so it can't make a red-red pair with anything above it, and the black counts on paths through the subtree haven't changed.]
  #q[What does a colour swap do to the number of black nodes on a path through G? Why is it safe?][Nothing: the path loses G's black but gains a black at P or S. So rule 4 still holds.]
]

= Worked red-black insertions

The fastest way to learn this is to do whole sequences by hand. Draw the tree after every insertion. When a rule breaks, write which rule, the names G, P, S, C, and the fix.

== Inserting 10 to 80 in order

Insert 10, 20, 30, 40, 50, 60, 70, 80 into an empty red-black tree. In a plain BST this makes a stick of height 8.

#ins(10): the new red node is the root. Rule 2 is broken, so make it black. #ins(20): its parent 10 is black, so nothing is broken.

#row(
  cap(bintree(rn(10)), [Insert 10 (red)]),
  cap(bintree(bn(10)), [Rule 2: root → black]),
  cap(bintree((bn(10), none, rn(20))), [Insert 20: parent black, OK]),
)

#ins(30): 20 and 30 are both red (rule 3). G = 10, P = 20, C = 30, and S is the null leaf to the left of 10, which is black. The path is right-right: a single left rotation at 10, then 20 (in G's place) becomes black and 10 becomes red.

#row(
  cap(bintree((bn(10, n: "G"), none, (rn(20, n: "P"), none, rn(30, n: "C"))), nulls: true, scale: 0.9), [Rule 3. S = null (black)]),
  cap(bintree((rn(20), bn(10), rn(30)), nulls: true, scale: 0.9), [Left rotation at G]),
  cap(bintree((bn(20), rn(10), rn(30)), nulls: true, scale: 0.9), [Recolour: 20 black, 10 red]),
)

#ins(40): 30 and 40 are red. G = 20, P = 30, C = 40, S = 10, which is *red*: colour swap. 20 becomes red, 10 and 30 become black. Moving up, 20 is the root and red, so rule 2 is broken: make it black.

#row(
  cap(bintree((bn(20, n: "G"), rn(10, n: "S"), (rn(30, n: "P"), none, rn(40, n: "C")))), [Rule 3. S = 10 is red]),
  cap(bintree((rn(20), bn(10), (bn(30), none, rn(40)))), [Colour swap]),
  cap(bintree((bn(20), bn(10), (bn(30), none, rn(40)))), [Rule 2: root → black]),
)

#ins(50): 40 and 50 are red. G = 30, P = 40, C = 50, S = the null left of 30 (black). Right-right: single left rotation at 30, then 40 black and 30 red.

#row(
  cap(bintree((bn(20), bn(10), (bn(30, n: "G"), none, (rn(40, n: "P"), none, rn(50, n: "C"))))), [Rule 3. S = null (black)]),
  cap(bintree((bn(20), bn(10), (bn(40), rn(30), rn(50)))), [Left rotation at 30, recolour]),
)

#ins(60): 50 and 60 are red. G = 40, P = 50, C = 60, S = 30 (red): colour swap. 40 becomes red, 30 and 50 black. Moving up, 40's parent 20 is black, so we stop.

#row(
  cap(bintree((bn(20), bn(10), (bn(40, n: "G"), rn(30, n: "S"), (rn(50, n: "P"), none, rn(60, n: "C"))))), [Rule 3. S = 30 is red]),
  cap(bintree((bn(20), bn(10), (rn(40), bn(30), (bn(50), none, rn(60))))), [Colour swap: done (20 is black)]),
)

#ins(70): 60 and 70 are red. G = 50, P = 60, C = 70, S = the null left of 50 (black). Right-right: left rotation at 50, then 60 black and 50 red.

#row(
  cap(bintree((bn(20), bn(10), (rn(40), bn(30), (bn(50, n: "G"), none, (rn(60, n: "P"), none, rn(70, n: "C")))))), [Rule 3. S = null (black)]),
  cap(bintree((bn(20), bn(10), (rn(40), bn(30), (bn(60), rn(50), rn(70))))), [Left rotation at 50, recolour]),
)

#ins(80): this is the interesting one. 70 and 80 are red. G = 60, P = 70, C = 80, S = 50 (red): colour swap. Now 60 is red and its parent 40 is red: *rule 3 is broken again, higher up*. Name new nodes: C = 60, P = 40, G = 20, S = 10. This S is a real *black* node, so we rotate. 20 → 40 → 60 is right-right: a single left rotation at 20. Watch 30: it was 40's left child and moves across to become 20's right child (the "Y" subtree from §2.1). Finally 40 becomes black and 20 red.

#row(
  cap(bintree((bn(20), bn(10), (rn(40), bn(30), (bn(60, n: "G"), rn(50, n: "S"), (rn(70, n: "P"), none, rn(80, n: "C"))))), scale: 0.9), [Rule 3 at the bottom. S = 50 is red]),
  cap(bintree((bn(20, n: "G"), bn(10, n: "S"), (rn(40, n: "P"), bn(30), (rn(60, n: "C"), bn(50), (bn(70), none, rn(80))))), scale: 0.9), [After the swap: rule 3 higher up. \ S = 10 is black]),
)

#row(
  cap(bintree((rn(40), (bn(20), bn(10), bn(30)), (rn(60), bn(50), (bn(70), none, rn(80)))), scale: 0.9), [Left rotation at 20 \ (30 moves to 20's right)]),
  cap(bintree((bn(40), (rn(20), bn(10), bn(30)), (rn(60), bn(50), (bn(70), none, rn(80)))), scale: 0.9), [Recolour: 40 black, 20 red. \ Final tree, height 4]),
)

Every root-to-null path in the final tree passes exactly 2 black nodes. The height is 4, where a plain BST would have height 8.

#table(
  columns: (auto, 1fr, auto),
  table.header[Insert][What happened][Preorder after (r = red)],
  [10], [root red → black], [10],
  [20], [parent black: nothing], [10 20r],
  [30], [S null → single left rotation at 10], [20 10r 30r],
  [40], [S red → colour swap, then root → black], [20 10 30 40r],
  [50], [S null → single left rotation at 30], [20 10 40 30r 50r],
  [60], [S red → colour swap (stops at black 20)], [20 10 40r 30 50 60r],
  [70], [S null → single left rotation at 50], [20 10 40r 30 60 50r 70r],
  [80], [S red → colour swap; then S black → single left rotation at 20], [40 20r 10 30 60r 50 70 80r],
)

== A mixed sequence

Insert 40, 20, 60, 10, 30, 25, 27, 26. This one has a double rotation near the bottom and a colour swap that causes a double rotation at the root.

#ins(40), #ins(20) and #ins(60): 40 becomes the black root. 20 and 60 have a black parent, so they stay red.

#ins(10): 20 and 10 are red. G = 40, P = 20, C = 10, S = 60 (red): colour swap. 40 turns red, but it's the root, so it goes back to black.

#row(
  cap(bintree((bn(40), rn(20), rn(60))), [After 40, 20, 60]),
  cap(bintree((bn(40, n: "G"), (rn(20, n: "P"), rn(10, n: "C"), none), rn(60, n: "S"))), [Insert 10. S = 60 is red]),
  cap(bintree((bn(40), (bn(20), rn(10), none), bn(60))), [Colour swap, then root → black]),
)

#ins(30): parent 20 is black, so nothing breaks. #ins(25): it goes left of 30. 30 and 25 are red. G = 20, P = 30, C = 25, S = 10 (red): colour swap. 20 turns red, and its parent 40 is black, so we stop.

#row(
  cap(bintree((bn(40), (bn(20, n: "G"), rn(10, n: "S"), (rn(30, n: "P"), rn(25, n: "C"), none)), bn(60))), [Insert 30, then 25. S = 10 is red]),
  cap(bintree((bn(40), (rn(20), bn(10), (bn(30), rn(25), none)), bn(60))), [Colour swap: done]),
)

#ins(27): it goes right of 25. 25 and 27 are red. G = 30, P = 25, C = 27, S = the null right of 30 (black). The path 30 → 25 → 27 goes *left then right*: zig-zag, so a double rotation. Left rotation at 25 (27 moves up), then right rotation at 30 (27 moves up again). 27 is in G's place: 27 black, 30 red.

#row(
  cap(bintree((bn(30, n: "G"), (rn(25, n: "P"), none, rn(27, n: "C")), none), nulls: true, scale: 0.85), [The subtree at 30. \ S = null (black)]),
  cap(bintree((bn(30), (rn(27), rn(25), none), none), nulls: true, scale: 0.85), [Left rotation at 25]),
  cap(bintree((rn(27), rn(25), bn(30)), nulls: true, scale: 0.85), [Right rotation at 30]),
  cap(bintree((bn(40), (rn(20), bn(10), (bn(27), rn(25), rn(30))), bn(60)), scale: 0.85), [Recolour (27 black, 30 red), \ shown in the whole tree]),
)

#ins(26): it goes right of 25. 25 and 26 are red. G = 27, P = 25, C = 26, S = 30 (red): colour swap. 27 turns red, but 27's parent 20 is red too: *rule 3 again, higher up*. Now C = 27, P = 20, G = 40, S = 60 (black). The path 40 → 20 → 27 goes left then right: zig-zag. Left rotation at 20, then right rotation at 40. 27 ends on top: 27 black, 40 red.

#row(
  cap(bintree((bn(40), (rn(20), bn(10), (bn(27, n: "G"), (rn(25, n: "P"), none, rn(26, n: "C")), rn(30, n: "S"))), bn(60)), scale: 0.9), [Insert 26. S = 30 is red]),
  cap(bintree((bn(40, n: "G"), (rn(20, n: "P"), bn(10), (rn(27, n: "C"), (bn(25), none, rn(26)), bn(30))), bn(60, n: "S")), scale: 0.9), [After the swap: 20 and 27 red. \ S = 60 is black]),
)

#row(
  cap(bintree((bn(40), (rn(27), (rn(20), bn(10), (bn(25), none, rn(26))), bn(30)), bn(60)), scale: 0.9), [Left rotation at 20 \ (25's subtree moves to 20's right)]),
  cap(bintree((bn(27), (rn(20), bn(10), (bn(25), none, rn(26))), (rn(40), bn(30), bn(60))), scale: 0.9), [Right rotation at 40 (30 moves to 40's left), \ recolour: 27 black, 40 red. Final.]),
)

#table(
  columns: (auto, 1fr, auto),
  table.header[Insert][What happened][Preorder after],
  [40, 20, 60], [root → black, then two red children], [40 20r 60r],
  [10], [S red → colour swap, then root → black], [40 20 10r 60],
  [30], [parent black: nothing], [40 20 10r 30r 60],
  [25], [S red → colour swap (stops at black 40)], [40 20r 10 30 25r 60],
  [27], [S null → zig-zag double rotation at 30], [40 20r 10 27 25r 30r 60],
  [26], [S red → swap; then S black → zig-zag double rotation at 40], [27 20r 10 25 26r 40r 30 60],
)

== Showing your work on paper

#tip[
  - *Draw the whole tree after every insertion*, even when nothing changes. Markers look for each intermediate tree.
  - Pencil can't do red. Write a small *R* or *B* beside every node (or shade the black nodes and write R in the red ones). Ask your professor which they prefer, and be consistent.
  - When a rule breaks, *write* "rule 3", label *G, P, S, C*, and say "S red → colour swap" or "S black → zig-zag, double rotation". Part marks come from these labels.
  - Draw null leaves only where they matter: when *S* is a null leaf, say so ("S = null, black").
  - Check the final tree: root black? Any red with a red child? Same black count on the leftmost and rightmost paths?
]

The trainer asks for the tree as a *preorder* list with an `r` after each red node, like the last column of the tables above. Preorder (root, left, right) describes a BST uniquely, so it's a compact way to write a tree.

== What the notes don't cover

#extra[
  The notes (and the reference sheet) teach *bottom-up* insertion only: insert first, then fix on the way back up. Some textbooks also teach *top-down* insertion, which does colour swaps and rotations on the way *down* so that no fixing is needed afterwards. It can give a different tree for the same input, so on this course's tests always use the *bottom-up* method from this guide. Red-black *deletion* isn't in the notes either.
]

#selftest[
  #q[Insert 70, 60, 50, 40, 30, 20, 10 into an empty red-black tree. Give the final tree and list each fix.][
    50: S null → single right rotation at 70. 40: S = 70 red → colour swap, root → black. 30: S null → single right rotation at 50. 20: S = 50 red → colour swap (stops at black 60). 10: S null → single right rotation at 30.
    #bintree((bn(60), (rn(40), (bn(20), rn(10), rn(30)), bn(50)), bn(70)), scale: 0.8)
    Preorder: 60 40r 20 10r 30r 50 70.
  ]
  #q[Insert 50, 30, 70, 20, 40, 35, 45, 38 into an empty red-black tree. Which insertion needs a rotation, and what is the final tree?][
    Only 38. Inserting 38 (right of 35): S = 45 is red, so colour swap at 40. Then 40 and 30 are both red: G = 50, P = 30, C = 40, S = 70 (black). Left then right: zig-zag. Left rotation at 30, right rotation at 50, then 40 black and 50 red.
    #bintree((bn(40), (rn(30), bn(20), (bn(35), none, rn(38))), (rn(50), bn(45), bn(70))), scale: 0.8)
    Preorder: 40 30r 20 35 38r 50r 45 70.
  ]
  #q[In the 10-to-80 example, why did inserting 80 cause a rotation at the root even though the problem started at the bottom?][The first fix was a colour swap, which turned G (60) red. Its parent 40 was red, so rule 3 broke again two levels up. That S (10) was black, so the fix there was a rotation at 20.]
  #q[You insert 35 into the final tree of the 10-to-80 example (root 40). What happens?][35 goes 40 → left to 20 → right to 30 → right of 30. Its parent 30 is black, so nothing is broken. 35 stays red.]
  #q[Does the bottom-up method ever rotate twice for one insertion, in two different places?][No. Colour swaps can repeat up the tree, but as soon as a rotation (single or double) is done, the insertion is finished.]
]

= 2-3 trees

A *2-3 tree* is a search tree, but it is not a binary tree. It is a special kind of *B-tree*. Instead of rotating, it keeps itself balanced by letting nodes hold *one or two values*.

== The rules

- Every node holds *1 or 2 values*.
- A node with *1 value* (a "2-node") is either a leaf or has exactly *2 children*: values in the left subtree < the value < values in the right subtree.
- A node with *2 values* (a "3-node") is either a leaf or has exactly *3 children*: left < first value < middle < second value < right.
- *All leaves are on the same level.*

#fig(ttt(((30, 60), ((10, 20),), ((45,),), ((70, 85),))), caption: [A 2-3 tree. The root is a 3-node with 3 children. 45 sits in the middle child because 30 < 45 < 60.])

*Searching:* at each node, compare with its one or two values. Stop if you find the value. Otherwise go to the left, middle or right child depending on where the value falls. Because every leaf is on the same level, the tree is perfectly height balanced and search is $O(log n)$.

== Insertion: split and promote

From the notes:

+ If the tree is empty, create a node holding the value.
+ Otherwise, go down to the *leaf* where the value belongs. (Values are always added to a leaf.)
+ If that leaf had 1 value, put the new value in it (in order). Done.
+ If it now has *3 values*, *split* it: the smallest and largest values become two separate nodes, and the *median* (middle value) is *promoted* (moved up) into the parent.
+ If the parent now has 3 values, split it too and keep promoting. If the root splits, the promoted median becomes a *new root*.

#key[
  A 2-3 tree grows *at the root*, not at the leaves. That's why every leaf is always on the same level: when the tree gets taller, every path gets one level longer at once.
]

== Worked example

Insert 40, 20, 60, 10, 30, 50, 70, 80, 90, 35, 33 into an empty 2-3 tree. The shaded value is the one being promoted.

#ins(40) and #ins(20): both fit in the first node. #ins(60): the node would hold 20, 40, 60. Split it and promote the median, 40, to be a new root.

#row(
  cap(ttt(((20, 40),)), [After 40, 20]),
  cap(ttt(((20, 40, 60),), hl: 40), [Add 60: 3 values]),
  cap(ttt(((40,), ((20,),), ((60,),))), [Split: 40 becomes the root]),
)

#ins(10) joins the leaf with 20. #ins(30): that leaf would hold 10, 20, 30. Split it and promote 20 into the root, which becomes 20 | 40 with three children.

#row(
  cap(ttt(((40,), ((10, 20),), ((60,),))), [Insert 10]),
  cap(ttt(((40,), ((10, 20, 30),), ((60,),)), hl: 20), [Add 30: 3 values]),
  cap(ttt(((20, 40), ((10,),), ((30,),), ((60,),))), [Promote 20]),
)

#ins(50) joins 60. #ins(70): the leaf would hold 50, 60, 70. Promote 60, so the root would hold 20, 40, 60. That's 3 values, so the root splits too: 40 becomes the new root. The tree is one level taller, and all leaves are still level.

#row(
  cap(ttt(((20, 40), ((10,),), ((30,),), ((50, 60, 70),)), hl: 60, scale: 0.9), [Insert 50, then add 70: \ leaf overflows]),
  cap(ttt(((20, 40, 60), ((10,),), ((30,),), ((50,),), ((70,),)), hl: 40, scale: 0.9), [Promote 60: \ root overflows]),
  cap(ttt(((40,), ((20,), ((10,),), ((30,),)), ((60,), ((50,),), ((70,),))), scale: 0.9), [Split the root: \ new root 40]),
)

#ins(80) joins 70. #ins(90): the leaf 70, 80, 90 splits and 80 is promoted into its parent, which becomes 60 | 80. #ins(35) joins 30. #ins(33): the leaf 30, 33, 35 splits and 33 is promoted into its parent, which becomes 20 | 33.

#row(
  cap(ttt(((40,), ((20,), ((10,),), ((30,),)), ((60, 80), ((50,),), ((70,),), ((90,),))), scale: 0.9), [After inserting 80 and 90]),
  cap(ttt(((40,), ((20, 33), ((10,),), ((30,),), ((35,),)), ((60, 80), ((50,),), ((70,),), ((90,),))), hl: 33, scale: 0.9), [Final tree after 35 and 33. \ Every leaf is on level 3.]),
)

#trap[
  - Don't add a new child below a leaf the way a BST would. New values *always* go *into* an existing leaf.
  - Promote the *median* of the three values, not the value you just inserted.
  - When a node with children splits, its children are shared out too: the left two go with the smaller value and the right two with the larger value.
]

#selftest[
  #q[State the rules of a 2-3 tree.][Each node has 1 or 2 values. A 1-value node is a leaf or has exactly 2 children. A 2-value node is a leaf or has exactly 3 children. Values are ordered like a search tree (left < value < middle < value < right). All leaves are on the same level.]
  #q[Insert 10, 20, 30, 40, 50, 60, 70 into an empty 2-3 tree. Draw the final tree.][
    30 splits the root (20 promoted). 50 splits a leaf (40 promoted, root becomes 20 | 40). 70 splits a leaf (60 promoted) and then the root splits (40 becomes the new root).
    #ttt(((40,), ((20,), ((10,),), ((30,),)), ((60,), ((50,),), ((70,),))), scale: 0.8)
  ]
  #q[Insert 55, 25, 75, 15, 35, 45, 65, 85 into an empty 2-3 tree. Which insertion makes the tree grow taller?][
    85. Its leaf (65, 75, 85) splits and promotes 75, which makes the root 25, 55, 75. The root splits and 55 becomes the new root.
    #ttt(((55,), ((25,), ((15,),), ((35, 45),)), ((75,), ((65,),), ((85,),))), scale: 0.8)
  ]
  #q[Why are all the leaves of a 2-3 tree always on the same level?][The tree only gets taller when the root splits and a new root is made above it. That adds one level to every path at the same time.]
]

= AVL vs red-black vs 2-3

== Comparison table

#table(
  columns: (auto, 1fr, 1fr, 1fr),
  table.header[][AVL][Red-black][2-3],
  [Extra information], [the height of every subtree (gives the balance)], [a colour (red or black) in every node], [nodes hold 1 or 2 values],
  [Shape rule], [every node's balance is −1, 0 or +1], [the 4 colouring rules], [every leaf on the same level],
  [Height bound], [at most about 44% taller than perfectly balanced], [at most $2 log_2(n + 1)$: no branch more than twice another], [at most $log_2(n + 1)$: perfectly height balanced],
  [Insert a new value], [as a new leaf (BST)], [as a new red leaf (BST)], [into an existing leaf],
  [Repair tools], [single and double rotations], [colour swaps, single and double rotations], [split and promote],
  [Repairs per insert], [at most one rotation (single or double)], [any number of colour swaps, then at most one rotation], [splits can go all the way to the root],
  [Tree grows], [at the bottom], [at the bottom], [at the top (new root)],
  [Search, insert], [$O(log n)$], [$O(log n)$], [$O(log n)$],
  [Final's reference sheet], [the balance formula and the insertion summary], [the 4 rules and the insertion summary], [nothing: learn the rules],
)

#key[
  All three solve the same problem: a plain BST can turn into a stick, making search $O(n)$. Each one adds a little information and a cheap repair step so that the height stays $O(log n)$ whatever order the values arrive in.
]

== Test strategy

#tip[
  - *Read the question for the tree type.* "Draw the AVL tree" wants balances (−1, 0, +1) beside the nodes. "Red-black" wants a colour on every node. "2-3" wants boxes with one or two values.
  - *AVL:* after each insertion, write the balances on the path back up. The first ±2 from the bottom gets the rotation. Same signs: single. Different signs: double.
  - *Red-black:* insert red. Parent black → done. Rule 3 broken → name G, P, S, C. S red → swap and look higher. S black → rotate at G (straight: single, bent: double), the new top black, G red, done. Root red → black.
  - *2-3:* always insert into a leaf. Three values → split, promote the median, repeat upwards.
  - *Check your final answer:* is it still a BST (inorder is sorted)? For red-black, count black nodes on two paths. For AVL, recompute one or two balances. For 2-3, are all leaves level?
]

#selftest[
  #q[Which of the three trees stores (a) a height in each node, (b) a colour in each node, (c) up to two values in each node?][(a) AVL. (b) Red-black. (c) 2-3 tree.]
  #q[Which tree grows taller at the root rather than at the leaves? Why does that keep it balanced?][The 2-3 tree. A root split adds a new root above everything, so every leaf moves down one level together, and all leaves stay on the same level.]
  #q[Which one guarantees "no branch is more than twice as long as any other"? Which rules cause it?][Red-black. Rule 4 (same number of black nodes on every path) plus rule 3 (no two reds in a row) means the longest branch alternates black and red, at most twice the all-black shortest one.]
  #q[What is the worst-case run time of search in a plain BST, an AVL tree, a red-black tree and a 2-3 tree, each with $n$ values?][Plain BST: $O(n)$ (a stick). AVL, red-black and 2-3: $O(log n)$.]
]

#summary[
  #table(
    columns: (auto, 1fr),
    table.header[Concept][Remember],
    [Why balance], [BST operations are $O("height")$. Sorted input makes a stick: $O(n)$. Balanced trees keep height $O(log n)$.],
    [Height (course)], [Number of nodes on the longest root-to-leaf path. Empty = 0, one node = 1.],
    [Augmented], [Extra info stored per node (AVL: height. RB: colour) to keep the tree fast. Same interface for the user.],
    [Rotation], [$O(1)$, keeps BST order. Left at A: B = A.right; A.right = B.left; B.left = A; return B. Reattach the result.],
    [Single vs double], [Straight line (zig-zig) → single at the top. Bent (zig-zag) → rotate at the middle, then at the top. The middle value ends on top.],
    [AVL balance], [height(right) − height(left). Must be −1, 0 or +1.],
    [AVL insert], [BST insert, then go up adjusting balances. First ±2: same signs → single, different signs → double.],
    [RB rules], [(1) red or black (2) root black (3) red → children black (4) same number of blacks on every root-to-null path.],
    [Null leaves], [Count as black. Every missing child ends a path for rule 4.],
    [RB height], [At most $2 log_2(n + 1)$. No branch more than twice another.],
    [RB insert], [Insert red (never breaks rule 4). Move up. Root red → black. Red-red → name G, P, S, C.],
    [S red], [Colour swap: G red, P and S black. Then keep checking from G.],
    [S black (or null)], [Rotate at G: straight → single, bent → double. Node in G's spot → black, G → red. Done.],
    [2-3 rules], [1 or 2 values per node. 2 or 3 children (or a leaf). All leaves on one level.],
    [2-3 insert], [Into a leaf. 3 values → split, promote the median. Root split → new root (the tree grows at the top).],
  )
]
