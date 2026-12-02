#import "template.typ": *
#import "@preview/cetz:0.4.2"

#show: guide.with(
  title: "Trees",
  subtitle: "Tree vocabulary, binary tree shapes, the four traversals, and recursive tree functions",
  accent: c-unit-b,
  assessment: "Final",
  intro: callout("The final exam", c-key)[
    Paper, pencil, 30% of your mark. Trees come up as *drawing and listing* questions ("list the leaves", "give the preorder", "what is the height?", "depth of every leaf") and as *hand-coding* questions ("write `height()` for a binary tree"). The final's reference sheet prints a `BST` class with `print_inorder` and `breadth_first_print`. It does *not* print the definitions, the other traversals, or `height`. Those you must know.

    Adapted in part from the Seneca DSA course notes (CC BY 2.5 Canada), rewritten with new examples. Binary search trees have their own guide (BST). Heaps are in HP.
  ],
)

// ---------------------------------------------------------------------
// guide-local helpers
// ---------------------------------------------------------------------
// the "walk around the tree" picture for section 4.6
#let walkaround = cetz.canvas(length: 1cm, {
  import cetz.draw: *
  let X = (0, 0)
  let L = (-1.1, -1.2)
  let R = (1.1, -1.2)
  line(X, L, stroke: 0.8pt + c-slate)
  line(X, R, stroke: 0.8pt + c-slate)
  hobby((-0.25, 0.62), (-0.62, 0), (-1.35, -0.62), (-1.72, -1.2), (-1.1, -1.85), (-0.48, -1.2), (0, -0.7), (0.48, -1.2), (1.1, -1.85), (1.72, -1.2), (1.35, -0.62), (0.62, 0), (0.25, 0.62), stroke: (paint: c-cinnamon-ink, thickness: 0.9pt, dash: "dashed"), mark: (end: "stealth", fill: c-cinnamon-ink, scale: 0.6))
  for (p, l) in ((X, "X"), (L, "L"), (R, "R")) {
    circle(p, radius: 0.36, fill: c-sulphur, stroke: 0.9pt + c-slate)
    content(p, text(font: sans, weight: "bold", size: 9pt, fill: c-slate, l))
  }
  let dot(p, col) = circle(p, radius: 0.08, fill: col, stroke: none)
  dot((-0.62, 0), c-red)
  dot((0, -0.7), c-olive-ink)
  dot((0.62, 0), c-slate)
  content((-2.0, 0.0), anchor: "east", text(font: sans, size: 7.5pt, weight: "bold", fill: c-red)[pre (left side) ●])
  line((-1.98, 0.0), (-0.72, 0.0), stroke: 0.5pt + c-red)
  content((0, -2.25), anchor: "north", text(font: sans, size: 7.5pt, weight: "bold", fill: c-olive-ink)[● in (underneath)])
  line((0, -2.2), (0, -0.8), stroke: 0.5pt + c-olive-ink)
  content((2.0, 0.0), anchor: "west", text(font: sans, size: 7.5pt, weight: "bold", fill: c-slate)[● post (right side)])
  line((1.98, 0.0), (0.72, 0.0), stroke: 0.5pt + c-slate)
})

= What is a tree?

A *tree* stores data in *nodes* joined by links, like a linked list. The difference: a list node points to *one* next node, but a tree node can point to *several* nodes below it. One node sits at the top, and everything hangs down from it.

#fig(ntree(("A", ("B", "E", ("F", "J")), "C", ("D", "G", ("H", "K", "L"), "I"))), caption: [A tree with 12 nodes. We use it for every definition in section 2.])

Trees are good at *sorting things into groups* and *cutting down a search*. A folder tree on your computer, a company org chart, and the call tree of a recursive function are all trees. A binary search tree (next guide) uses the shape to find a value without looking at most of the nodes.

== What is *not* a tree

A tree has three rules: there is *one* top node, every other node has *exactly one* node directly above it, and you can never walk in a loop.

#side(
  fig(graph(nodes: (A: (0, 0), B: (-0.8, -1.2), C: (0.8, -1.2), D: (0, -2.4)), edges: (("A", "B"), ("A", "C"), ("B", "D"), ("C", "D")), directed: true, hlnodes: ("D",)), caption: [D has *two* parents]),
  fig(graph(nodes: (A: (0, 0), B: (-0.8, -1.2), C: (0.8, -1.2)), edges: (("A", "B"), ("B", "C"), ("C", "A")), directed: true), caption: [A *cycle*: A → B → C → A]),
  fig(graph(nodes: (A: (-0.7, 0), B: (-0.7, -1.2), C: (0.7, 0), D: (0.7, -1.2)), edges: (("A", "B"), ("C", "D")), directed: true), caption: [*Two* top nodes, not joined]),
)

#key[
  A tree is like a linked list where each node may have *many* "next" nodes, called its children. Each node except the top one has *exactly one* parent, and there are no loops.
]

#selftest[
  #q[In one sentence, how is a tree node different from a linked list node?][A list node links to one next node. A tree node can link to several nodes below it (its children).]
  #q[A drawing has a node with two arrows coming *into* it from above. Can it be a tree?][No. In a tree every node except the root has exactly one parent.]
  #q[Name two things in everyday computing that are shaped like a tree.][Any two: a folder/file system, an org chart, the call tree of a recursive function, a family tree (one parent per node), the structure of an HTML page.]
]

= Tree vocabulary

Tests ask you to "list the leaves", "list the ancestors of K", "what is the depth of J?". Learn these words *exactly*. All examples use the tree from section 1:

#fig(ntree(("A", ("B", "E", ("F", "J")), "C", ("D", "G", ("H", "K", "L"), "I"))), caption: [The same tree again, so you don't have to flip back.])

== Family words

#table(
  columns: (auto, 1fr, auto),
  table.header[Word][Meaning][In our tree],
  [*Node*], [A thing that stores data. Each circle is a node.], [12 nodes],
  [*Root*], [The top node. Every other node comes down from it.], [A],
  [*Child*], [A node directly *one link below* another node.], [B, C, D are A's children. J is F's child.],
  [*Parent*], [The node directly *one link above*. Every node except the root has exactly one.], [A is B's parent. H is K's parent.],
  [*Siblings*], [Nodes with the *same parent*.], [G, H, I are siblings. E and G are not.],
  [*Leaf*], [A node with *no children* (both/all subtrees empty).], [E, J, C, G, K, L, I],
  [*Internal node*], [A node that is not a leaf.], [A, B, F, D, H],
  [*Ancestor*], [Any node you reach by moving *only upward*.], [Ancestors of K: H, D, A],
  [*Descendant*], [Any node you reach by moving *only downward*. (The notes also call them successors.)], [Descendants of D: G, H, I, K, L],
  [*Subtree*], [A node plus *everything below it*. That node is the subtree's root.], [The subtree rooted at H is H, K, L],
  [*Empty tree*], [A tree with no nodes at all.], [The subtrees below a leaf],
  [*Path*], [The links taken from an ancestor down to a node, usually written as the nodes you pass.], [A → D → H → L],
  [*Degree*], [The number of children a node has.], [A: 3, F: 1, H: 2, every leaf: 0],
)

#trap[
  - *Ancestor and descendant only go in one direction.* G is *not* an ancestor of K: going from K to G means going up to D and then down again.
  - *A node is not its own ancestor or sibling.* Siblings of G are H and I only.
  - *The root is not a leaf* unless the tree has exactly one node.
  - Listing *the subtree rooted at D* means D and everything below: D, G, H, I, K, L. Don't forget D itself.
]

== Depth, level and height

These three are where marks are lost. The course defines them like this:

#remember[
  - *Depth* of a node = its *distance from the root* (the number of links). *The root is at depth 0.*
  - *Level k* = all the nodes at depth $k$. The root is alone on level 0.
  - *Height* of a tree = the *total number of nodes* on the path from the root to the *furthest leaf*. A one-node tree has height 1. The empty tree has height 0.
]

#table(
  columns: (auto, 1fr),
  table.header[Depth (= level)][Nodes in our tree],
  [0], [A],
  [1], [B, C, D],
  [2], [E, F, G, H, I],
  [3], [J, K, L],
)

The furthest leaves (J, K, L) are 3 links below the root, and the path A → D → H → K passes through *4 nodes*. So *the height of our tree is 4*.

#key[
  With the course's definitions: *height = (depth of the deepest node) + 1*. Depth counts *links*. Height counts *nodes*.
]

#trap[
  Many websites and textbooks count height in *links* (edges), so a one-node tree has height 0 there. On this course's tests, *use the course definition*: count nodes. The course's own `height()` code (section 6.2) returns 0 for an empty tree and 1 for a single node, which matches.
]

The height of a *node* means the height of the subtree rooted at that node. For example, the subtree rooted at D (D, G, H, I, K, L) has height 3, and every leaf has height 1.

== Worked example: label every node

A test might ask for a full table. Here it is for our tree. Fill it in yourself first, then compare.

#table(
  columns: (auto, auto, auto, auto, auto, auto),
  table.header[Node][Parent][Children (degree)][Depth][Height of its subtree][Leaf?],
  [A], [none (root)], [B, C, D (3)], [0], [4], [no],
  [B], [A], [E, F (2)], [1], [3], [no],
  [C], [A], [none (0)], [1], [1], [yes],
  [D], [A], [G, H, I (3)], [1], [3], [no],
  [E], [B], [none (0)], [2], [1], [yes],
  [F], [B], [J (1)], [2], [2], [no],
  [G], [D], [none (0)], [2], [1], [yes],
  [H], [D], [K, L (2)], [2], [2], [no],
  [I], [D], [none (0)], [2], [1], [yes],
  [J], [F], [none (0)], [3], [1], [yes],
  [K], [H], [none (0)], [3], [1], [yes],
  [L], [H], [none (0)], [3], [1], [yes],
)

#tip[
  A quick check: in any tree with $n$ nodes there are exactly $n - 1$ links, because every node except the root has one link up to its parent. Our tree: 12 nodes, 11 links.
]

#selftest[
  Use this tree for the first five questions.
  #fig(ntree(("P", ("Q", "T"), ("R", "U", ("V", "X", "Y"), "W"), ("S", ("Z", "M")))))
  #q[Which node is the root, and which nodes are leaves?][Root: P. Leaves: T, U, X, Y, W, M.]
  #q[List the ancestors of Y and the descendants of R.][Ancestors of Y: V, R, P. Descendants of R: U, V, W, X, Y.]
  #q[Give the depth of V, the depth of M, and the height of the whole tree.][V is at depth 2. M is at depth 3. Height = 4 (for example P → R → V → X passes 4 nodes).]
  #q[What is the degree of R? Of S? Which nodes are siblings of V?][R has degree 3 (U, V, W). S has degree 1 (Z). Siblings of V: U and W.]
  #q[What is the height of the subtree rooted at S? How many links does the whole tree have?][The subtree S → Z → M has height 3. The tree has 12 nodes, so 11 links.]
  #q[True or false: "the root has depth 1 and a single-node tree has height 0".][False on both counts, with the course definitions: the root has depth 0, and a single-node tree has height 1.]
]

= Binary trees

== Definition

#remember[
  A *binary tree* is either *empty*, or a root node with *two subtrees*, a *left* subtree and a *right* subtree, which are *both binary trees*. Either subtree may be empty.
]

So every node has *at most two* children, and each child is clearly a *left* child or a *right* child. The tree in section 2 is *not* binary, because A, D and others have three children.

Left and right matter. These two binary trees are *different*, even though both are "7 with one child 3":

#side(
  fig(bintree((7, 3, none)), caption: [3 is the *left* child]),
  fig(bintree((7, none, 3)), caption: [3 is the *right* child]),
)

The definition is *recursive*: a binary tree is made of smaller binary trees. That is why almost every binary tree function is written recursively (section 6). Here is the binary tree we use for most examples in this guide:

#fig(bintree(("K", ("C", "H", ("A", "E", "P")), ("M", none, ("D", "B", none)))), caption: [Our example binary tree: 9 nodes, height 4, leaves H, E, P, B.])

== Full, complete and perfect binary trees

Three words describe how "filled in" a binary tree is.

#table(
  columns: (auto, 1fr),
  table.header[Word][Rule],
  [*Full*], [Every node has *0 or 2 children*. No node has exactly one child.],
  [*Complete*], [Every level is completely filled *except possibly the bottom level*, and on the bottom level the nodes are packed *to the left* (any missing nodes are to the right of all the others). This is the shape a heap uses.],
  [*Perfect*], [Every internal node has 2 children *and* all leaves are on the same level. A perfect tree of height $h$ has exactly $2^h - 1$ nodes.],
)

#side(
  fig(bintree((1, (2, 4, 5), (3, 6, 7)), scale: 0.85), caption: [(a) perfect, full, complete]),
  fig(bintree((1, (2, 4, 5), (3, 6, none)), scale: 0.85), caption: [(b) complete, not full]),
  fig(bintree((1, 2, (3, 4, 5)), scale: 0.85), caption: [(c) full, not complete]),
  fig(bintree((1, (2, none, 4), 3), scale: 0.85), caption: [(d) neither]),
)

- (b) is complete: levels 0 and 1 are full, and the bottom level is filled from the left (4, 5, 6) with the gap at the right. Node 3 has one child, so it is not full.
- (c) is full: every node has 0 or 2 children. It is not complete: on the bottom level, 4 and 5 are there but the two spots under 2, *to their left*, are empty.
- (d) is not full (2 has one child) and not complete (the bottom level has a gap at the left, under 2).

#key[
  Every perfect tree is both full and complete. The heap guide (HP) only cares about *complete*: a complete tree fits in an array with no gaps.
]

#trap[
  "Complete" does *not* mean "full". Tree (b) is complete with a node that has one child. To check "complete", read the tree level by level, left to right (like reading a page): once you hit a gap, there must be no more nodes.
]

== Counting nodes and levels

Each level of a binary tree can hold *twice* as many nodes as the level above it.

#table(
  columns: (auto, auto, auto),
  table.header[Height $h$][Levels][Most nodes possible ($2^h - 1$)],
  [1], [level 0], [1],
  [2], [levels 0–1], [1 + 2 = 3],
  [3], [levels 0–2], [1 + 2 + 4 = 7],
  [4], [levels 0–3], [1 + 2 + 4 + 8 = 15],
  [5], [levels 0–4], [31],
  [10], [levels 0–9], [1,023],
  [20], [levels 0–19], [1,048,575 (about a million)],
)

#remember[
  - *Most nodes on level $k$* (root on level 0): $2^k$.
  - *Most nodes in a binary tree of height $h$*: $1 + 2 + 4 + dots.c + 2^(h-1) = 2^h - 1$.
  - *Least height* that can hold $n$ nodes: $ceil(log_2(n + 1))$. A tree that is "bushy" has height about $log_2 n$.
  - *Greatest height* with $n$ nodes: $n$ (every node has one child, so the tree is really a linked list).
]

#key[
  This table is why trees are fast. A million nodes fit in a tree only *20 levels* tall. If an operation only walks *one path* from the root down, it touches at most 20 nodes instead of a million. That's $O(log n)$, and it's the whole point of a binary search tree.
]

Two more counts that are handy for analysis:
- A binary tree with $n$ nodes has $n - 1$ links between nodes.
- It has $n + 1$ *empty* (`None`) child links: $2n$ child links in total, minus the $n - 1$ that point at real nodes.

== Storing a tree in code

Trees are usually built from nodes and links, just like linked lists. A binary tree node stores its data and *two* links. The course writes it as a class with a nested `Node`, the same way as the `BST` class on the reference sheet:

```python
class BT:
    class Node:
        def __init__(self, data=None, left=None, right=None):
            self.data = data
            self.left = left      # root of the left subtree (None = empty)
            self.right = right    # root of the right subtree (None = empty)

    def __init__(self):
        self.root = None          # an empty tree
```

Because `left` and `right` default to `None`, you can build a whole tree in one statement. This builds our example tree from section 3.1:

```python
t = BT()
N = BT.Node
t.root = N("K",
           N("C", N("H"), N("A", N("E"), N("P"))),
           N("M", None, N("D", N("B"))))
print(t.root.right.right.left.data)    # B
```

A *general* tree node (any number of children) keeps a list of child links instead of `left` and `right`:

```python
class Tree:
    class Node:
        def __init__(self, data=None):
            self.data = data
            self.children = []    # links to any number of child nodes
```

#tip[
  Read the class the question gives you. Some test questions name the field `value` instead of `data`, or call the class `BT` instead of `BST`. Use exactly the names in the question.
]

#extra[
  A tree doesn't have to be made of linked nodes. A *complete* binary tree fits in an array: the root goes in index 0 and the children of index $i$ go in $2i + 1$ and $2i + 2$. That is how heaps are stored (HP guide). For a tree that is not complete this wastes a lot of array cells.
]

#selftest[
  #q[Is the tree in section 2 (A with children B, C, D) a binary tree? Why?][No. A has three children (B, C, D), and so does D. A binary tree node has at most two.]
  #q[Classify each tree as full, complete, perfect (any that apply, or none): (i) `1` with children `2`, `3` (ii) `1` with only a left child `2` (iii) `1` with only a right child `3`.][(i) full, complete and perfect. (ii) complete (the bottom level is filled from the left) but not full. (iii) none: not full, and not complete because the missing node is to the left of 3.]
  #q[What is the largest number of nodes on level 5 of a binary tree? In a binary tree of height 6?][Level 5: $2^5 = 32$. Height 6: $2^6 - 1 = 63$.]
  #q[What is the smallest possible height of a binary tree with 100 nodes? The largest?][Smallest: $ceil(log_2 101) = 7$, since height 6 holds at most 63 and height 7 holds up to 127. Largest: 100 (a chain).]
  #q[A binary tree has 25 nodes. How many links between nodes does it have, and how many `None` child links?][24 links (every node but the root has one parent link) and $25 + 1 = 26$ `None` links.]
  #q[Write one Python statement that builds this tree in `t.root`: root `5`, left child `2` (which has a right child `4`), right child `9`.][
    ```python
    t.root = BT.Node(5, BT.Node(2, None, BT.Node(4)), BT.Node(9))
    ```
  ]
]

= Traversals by hand

A *traversal* visits every node of the tree exactly once. To *visit* a node means to do something with it, usually print it. Every traversal of $n$ nodes is $O(n)$.

== Depth-first vs breadth-first

- *Depth-first*: follow one branch all the way down before you back up and try the next branch. There are three orders: *preorder*, *inorder*, *postorder*.
- *Breadth-first*: visit the tree *level by level*, top to bottom, left to right on each level.

The three depth-first orders differ only in *when the node itself is visited* compared with its two subtrees:

#table(
  columns: (auto, 1fr, auto),
  table.header[Order][Steps for every subtree][Memory hook],
  [*Preorder*], [visit the node, then the left subtree, then the right subtree], [node *first*],
  [*Inorder*], [left subtree, then the node, then the right subtree], [node *in* the middle],
  [*Postorder*], [left subtree, then right subtree, then the node], [node *last* (post = after)],
)

#key[
  The rules are *recursive*. "Visit the left subtree" means "do the *whole traversal* on the left subtree, using the same rule". You don't move on to the right subtree until the entire left subtree is done.
]

We'll use our example tree for all four orders:

#fig(bintree(("K", ("C", "H", ("A", "E", "P")), ("M", none, ("D", "B", none)))))

== Preorder: node, left, right

Start at K. Print K. Then do the whole left subtree (rooted at C) in preorder, then the whole right subtree (rooted at M).

#table(
  columns: (auto, 1fr, auto),
  table.header[Step][What happens][Printed so far],
  [1], [Visit K], [K],
  [2], [Go to K's left subtree. Visit C], [K C],
  [3], [C's left subtree is the leaf H. Visit H (its subtrees are empty)], [K C H],
  [4], [C's right subtree: visit A, then A's left (E), then A's right (P)], [K C H A E P],
  [5], [K's left subtree is done. K's right subtree: visit M], [K C H A E P M],
  [6], [M's left is empty. M's right: visit D, then D's left (B)], [K C H A E P M D B],
)

*Preorder: K C H A E P M D B.* The root always comes *first* in preorder.

== Inorder: left, node, right

Before printing a node, finish its *entire* left subtree.

- K has a left subtree, so go to C first. C has a left subtree, so go to H first.
- H has no left subtree: print *H*. Back to C: print *C*. Now C's right subtree (A): A's left is E, so print *E*, then *A*, then *P*.
- C's subtree is done, so print *K*.
- Right subtree of K: M has no left subtree, so print *M*. Then M's right subtree (D): D's left is B, so print *B*, then *D*.

*Inorder: H C E A P K M B D.* The root comes after everything in its left subtree and before everything in its right subtree.

#tip[
  In a *binary search tree*, inorder visits the values *from smallest to largest*. That's a great self-check in BST questions (BST guide, section 5).
]

== Postorder: left, right, node

A node is printed only after *both* of its subtrees are completely done.

- Start at K, then go left to C, then left to H. H is a leaf: print *H*.
- C's right subtree: A. A's left is E: print *E*. A's right is P: print *P*. Both of A's subtrees are done: print *A*.
- Both of C's subtrees are done: print *C*.
- K's right subtree: M. M's left is empty. M's right is D. D's left is B: print *B*. Then print *D*, then *M*.
- Finally, print *K*.

*Postorder: H E P A C B D M K.* The root always comes *last* in postorder.

#key[
  Postorder is the order to *destroy* (free) a tree: you must deal with both subtrees before you throw away the node that links to them. Preorder is the order to *copy* a tree or list a folder structure: you need the parent before its children.
]

== Breadth-first: level by level

Read the tree like a page of text: level 0, then level 1 left to right, then level 2 left to right, and so on.

#table(
  columns: (auto, 1fr),
  table.header[Level][Nodes, left to right],
  [0], [K],
  [1], [C, M],
  [2], [H, A, D],
  [3], [E, P, B],
)

*Breadth-first: K C M H A D E P B.*

#trap[
  On level 2, the nodes are H, A and *D*. D is M's *right* child, but it is still on level 2, to the right of A. Breadth-first ignores who the parent is: only the *level* and the *left-to-right position* matter.
]

== The walk-around trick

When the tree is big, use this trick to get all three depth-first orders without losing your place. Draw a line that starts above the root and walks *around the outside of the tree*, counter-clockwise (down the left side first), hugging every node and dipping between children.

#fig(walkaround, caption: [Every node gets passed three times: on its left side, underneath it, and on its right side.])

- *Preorder:* write each node down the *first* time you pass it, on its *left* side.
- *Inorder:* write each node down when you pass *underneath* it.
- *Postorder:* write each node down the *last* time you pass it, on its *right* side.

#tip[
  On paper, put three small dots on every node first (left side, bottom, right side), then draw the walk and read off one kind of dot. Where a subtree is empty the line still dips past that side, so for M (empty left subtree) the "left side" and "underneath" passes come right after each other. Practise on the self-test trees until it is automatic.
]

== General (non-binary) trees

Preorder, postorder and breadth-first work on any tree. Visit the children *from left to right*:
- *Preorder:* the node, then each child's subtree in order.
- *Postorder:* each child's subtree in order, then the node.

For the tree in section 2: preorder is *A B E F J C D G H K L I*, postorder is *E J F B C G K L H I D A*, and breadth-first is *A B C … L* (its letters happen to go level by level).

#trap[
  *Inorder only makes sense for binary trees*: "between the left and right subtree" has no meaning when a node has three children.
]

#selftest[
  Use this tree for the first four questions.
  #fig(bintree((8, (3, 9, 1), (5, none, (7, 2, none)))))
  #q[Give the preorder.][8 3 9 1 5 7 2]
  #q[Give the inorder.][9 3 1 8 5 2 7]
  #q[Give the postorder.][9 1 3 2 7 5 8]
  #q[Give the breadth-first order.][8 3 5 9 1 7 2]
  #q[Which traversal always lists the root first? Which always lists it last? Which would you use to delete every node safely?][Preorder lists the root first. Postorder lists it last. Postorder is used to delete a tree: both subtrees are dealt with before the node that links to them.]
  #q[A binary tree's preorder is `R S T` and its inorder is `S R T`. Draw the tree.][Preorder starts with the root, R. In the inorder, S is left of R and T is right of R. So R has left child S and right child T. #bintree(("R", "S", "T"))]
]

= Traversal code

== The wrapper + helper pattern

A recursive tree function needs to know *which subtree* it is working on, so it takes a `subtree` parameter. The user shouldn't have to pass the root in, so the class has two methods:

- a *private helper* that does the recursion on `subtree`, and
- a *public wrapper* that starts it off with `self.root`.

#key[
  The base case is almost always *"the subtree is empty"* (`subtree is None`). The notes warn: if your recursive tree function has no empty-tree case, ask yourself what happens when it gets one.
]

== The recursive traversals

These are the course's versions. `print_inorder` and `print` are on the final's reference sheet. Pre- and postorder are the same code with the `print` line moved.

```python
class BT:
    class Node:
        def __init__(self, data=None, left=None, right=None):
            self.data = data
            self.left = left
            self.right = right

    def __init__(self):
        self.root = None

    def print_preorder(self, subtree):
        if subtree is not None:
            print(subtree.data, end=" ")       # node first
            self.print_preorder(subtree.left)
            self.print_preorder(subtree.right)

    def print_inorder(self, subtree):
        if subtree is not None:
            self.print_inorder(subtree.left)
            print(subtree.data, end=" ")       # node in the middle
            self.print_inorder(subtree.right)

    def print_postorder(self, subtree):
        if subtree is not None:
            self.print_postorder(subtree.left)
            self.print_postorder(subtree.right)
            print(subtree.data, end=" ")       # node last

    def print(self):                           # the public wrapper
        self.print_inorder(self.root)          # or print_preorder / print_postorder
        print("")
```

#tip[
  The reference sheet writes `if(subtree != None):`. That works the same here. The course style (and this guide) uses `is not None`.
]

#compare(
  ```python
  def print_inorder(self, subtree):
      self.print_inorder(subtree.left)
      print(subtree.data, end=" ")
      self.print_inorder(subtree.right)
  # no base case: crashes with
  # AttributeError on None.left
  ```,
  ```python
  def print_inorder(self, subtree):
      if subtree is not None:
          self.print_inorder(subtree.left)
          print(subtree.data, end=" ")
          self.print_inorder(subtree.right)
  ```,
)

#compare(
  ```python
  def print(self):
      self.print_inorder(self.root.left)
      print(self.root.data, end=" ")
      self.print_inorder(self.root.right)
  # crashes on an empty tree
  ```,
  ```python
  def print(self):
      self.print_inorder(self.root)
      print("")
  # the helper handles the
  # empty tree like any subtree
  ```,
)

== Tracing the recursion

Here is every call made by `print_inorder` on a 4-node tree. Indentation shows calls inside calls.

#side(
  fig(bintree((6, (4, 1, none), 9))),
  [
    ```text
    print_inorder(6)
      print_inorder(4)
        print_inorder(1)
          print_inorder(None)  # nothing
          prints 1
          print_inorder(None)
        prints 4
        print_inorder(None)
      prints 6
      print_inorder(9)
        print_inorder(None)
        prints 9
        print_inorder(None)
    ```
  ],
)

Output: `1 4 6 9`. Count the calls: 4 with a real node and 5 with `None`, which is $2n + 1 = 9$. A traversal always makes $2n + 1$ calls, because the tree has $n$ nodes and $n + 1$ empty links (section 3.3).

== Breadth-first with a queue

Breadth-first can't easily be done with recursion. It uses a *queue* (first in, first out): the nodes waiting to be visited line up in the order they were found. This is the course's code, and it is on the final's reference sheet:

```python
import queue

class BT:
    # ... Node class and __init__ as before ...

    def breadth_first_print(self):
        the_nodes = queue.Queue()
        if self.root is not None:
            the_nodes.put(self.root)           # prime the queue
        while not the_nodes.empty():
            curr = the_nodes.get()             # take the front node
            if curr.left:
                the_nodes.put(curr.left)       # its children join the back
            if curr.right:
                the_nodes.put(curr.right)
            print(curr.data, end=" ")
```

`queue.Queue()` makes an empty queue, `put(x)` adds `x` at the back, `get()` removes and returns the front, and `empty()` is `True` when nothing is left.

*Worked example* on our tree (K, C, M, …). Show the queue after each step, front on the left:

#side(
  fig(bintree(("K", ("C", "H", ("A", "E", "P")), ("M", none, ("D", "B", none))), scale: 0.9)),
  table(
    columns: (auto, auto, auto),
    table.header[Get (print)][Put][Queue after],
    [start], [K], [K],
    [K], [C, M], [C M],
    [C], [H, A], [M H A],
    [M], [D], [H A D],
    [H], [none], [A D],
    [A], [E, P], [D E P],
    [D], [B], [E P B],
    [E], [none], [P B],
    [P], [none], [B],
    [B], [none], [(empty)],
  ),
)

Printed: `K C M H A D E P B`, which matches section 4.5.

#trap[
  - Use a *queue*, not a stack. With a stack (last in, first out) you would get a depth-first order instead.
  - Never put `None` in the queue. The `if curr.left:` checks stop that. Without them, `curr.left.left` on a `None` would crash.
  - Prime the queue *only if the tree isn't empty*. `the_nodes.put(self.root)` on an empty tree would put `None` in the queue.
]

== Collecting into a list

Test questions often say "return a list" instead of "print". Pass the list into the helper and append to it:

```python
    def inorder_list(self):
        result = []
        self.recursive_inorder_list(self.root, result)
        return result

    def recursive_inorder_list(self, subtree, result):
        if subtree is not None:
            self.recursive_inorder_list(subtree.left, result)
            result.append(subtree.data)
            self.recursive_inorder_list(subtree.right, result)
```

For breadth-first, replace `print(curr.data, end=" ")` with `result.append(curr.data)` and `return result` after the loop.

== Run time

Each traversal visits each node once and does a constant amount of work per call. With $2n + 1$ calls in total, every traversal (pre, in, post and breadth-first) is $O(n)$.

#selftest[
  #q[In `print_preorder`, which single line do you move to turn it into `print_postorder`?][The `print(subtree.data, end=" ")` line: move it from before the two recursive calls to after them.]
  #q[What does this print for the tree with root 6, left child 4 (which has left child 1), and right child 9? ```python
def mystery(self, subtree):
    if subtree is not None:
        self.mystery(subtree.right)
        print(subtree.data, end=" ")
        self.mystery(subtree.left)
```][`9 6 4 1`. It is inorder with left and right swapped, so it goes right subtree, node, left subtree (largest to smallest if it were a BST).]
  #q[Why does `breadth_first_print` use a queue and not a stack?][A queue is first in, first out, so nodes come out in the order they were discovered: a whole level comes out before the next level. A stack would give a depth-first order.]
  #q[Show the queue after each `get()` when `breadth_first_print` runs on the tree 8 (left 3 with children 9, 1; right 5 with right child 7, which has left child 2).][start: 8 → get 8: 3 5 → get 3: 5 9 1 → get 5: 9 1 7 → get 9: 1 7 → get 1: 7 → get 7: 2 → get 2: empty. Printed: 8 3 5 9 1 7 2.]
  #q[How many times is `print_inorder` called in total on a tree with 50 nodes?][$2n + 1 = 101$ times: 50 with a node and 51 with `None`.]
  #q[Write `postorder_list(self)` that returns the postorder as a Python list, using a recursive helper.][
    ```python
    def postorder_list(self):
        result = []
        self.recursive_postorder_list(self.root, result)
        return result

    def recursive_postorder_list(self, subtree, result):
        if subtree is not None:
            self.recursive_postorder_list(subtree.left, result)
            self.recursive_postorder_list(subtree.right, result)
            result.append(subtree.data)
    ```
  ]
]

= Recursive tree functions

== The recipe

Almost every question of the form "write a function that returns some fact about a binary tree" fits one recipe:

#flow[Base case: empty subtree → return the answer for an empty tree][Ask the left subtree (recursive call)][Ask the right subtree (recursive call)][Combine the two answers with this node]

#table(
  columns: (auto, auto, 1fr),
  table.header[Function][Empty tree gives][Combine],
  [height], [0], [`1 + max(left, right)`],
  [count nodes], [0], [`1 + left + right`],
  [count leaves], [0], [1 if this node is a leaf, otherwise `left + right`],
  [sum of values], [0], [`subtree.data + left + right`],
  [count nodes on level $k$], [0], [1 if $k = 0$, otherwise ask both children for level $k - 1$],
)

== Height

This is the version from the course's code (it works on any binary tree, not just a BST):

```python
    def recursive_height(self, subtree):
        if subtree is None:
            return 0
        else:
            return 1 + max(self.recursive_height(subtree.left),
                           self.recursive_height(subtree.right))

    def height(self):
        return self.recursive_height(self.root)
```

An empty tree has height 0. Otherwise the height is *this node* (the 1) plus the height of the *taller* subtree. The answers are worked out *bottom-up*: each node's result is ready only when both children have returned.

#fig(bintree(((v: 8, note: "4"), ((v: 3, note: "2"), (v: 9, note: "1"), (v: 1, note: "1")), ((v: 5, note: "3"), none, ((v: 7, note: "2"), (v: 2, note: "1"), none)))), caption: [The small number beside each node is what `recursive_height` returns for that subtree.])

For example, 7 returns $1 + max(1, 0) = 2$, 5 returns $1 + max(0, 2) = 3$, and the root returns $1 + max(2, 3) = 4$.

#compare(
  ```python
  def recursive_height(self, s):
      if s is None:
          return 0
      return (1 + self.recursive_height(s.left)
                + self.recursive_height(s.right))
  # adds both sides: this counts
  # nodes, it doesn't measure height
  ```,
  ```python
  def recursive_height(self, s):
      if s is None:
          return 0
      return 1 + max(self.recursive_height(s.left),
                     self.recursive_height(s.right))
  # only the taller side counts
  ```,
)

#trap[
  - Returning *−1* for the empty tree gives the "count the links" height used by other textbooks. On this course's tests, the empty tree has height 0.
  - Checking `if subtree.left is None and subtree.right is None: return 1` *instead of* the `None` base case crashes on a node with one child (it then calls the function on `None`). Keep the `subtree is None` check.
]

== Counting nodes and leaves

```python
    def recursive_count(self, subtree):
        if subtree is None:
            return 0
        return 1 + self.recursive_count(subtree.left) + self.recursive_count(subtree.right)

    def count(self):
        return self.recursive_count(self.root)

    def recursive_leaves(self, subtree):
        if subtree is None:
            return 0
        if subtree.left is None and subtree.right is None:
            return 1                        # this node is a leaf
        return self.recursive_leaves(subtree.left) + self.recursive_leaves(subtree.right)

    def count_leaves(self):
        return self.recursive_leaves(self.root)
```

#trap[
  In `recursive_leaves`, both checks are needed. Without `subtree is None`, a node with one child crashes. Writing `if subtree is None: return 1` instead counts the *empty links*, which is always $n + 1$, not the number of leaves.
]

== More functions in the same mould

```python
    def recursive_sum(self, subtree):
        if subtree is None:
            return 0
        return (subtree.data + self.recursive_sum(subtree.left)
                + self.recursive_sum(subtree.right))

    # how many nodes are on level k (the root is on level 0)?
    def recursive_count_level(self, subtree, k):
        if subtree is None:
            return 0
        if k == 0:
            return 1
        return (self.recursive_count_level(subtree.left, k - 1) +
                self.recursive_count_level(subtree.right, k - 1))

    # is value anywhere in a plain binary tree (NOT a BST)?
    def recursive_contains(self, subtree, value):
        if subtree is None:
            return False
        if subtree.data == value:
            return True
        return (self.recursive_contains(subtree.left, value) or
                self.recursive_contains(subtree.right, value))
```

#key[
  In a *plain* binary tree, values are in no particular order, so a search must be ready to look in *both* subtrees. That's $O(n)$. A binary search tree knows which side to look in, so it only ever follows *one* path (BST guide).
]

== Analysis of a recursive tree function

How long does `recursive_height` take on a tree with $n$ nodes? Every call does a few operations and then calls itself on the two subtrees.

#recanalysis(
  vars: [Let $n$ represent the number of nodes in the subtree. Let $T(n)$ represent the number of operations `recursive_height` does on a subtree with $n$ nodes.],
  code: ```python
def recursive_height(self, subtree):
    if subtree is None:                         # 1
        return 0                                # 1 (base case only)
    else:
        return 1 + max(                         # 1 (return) + 1 (+) + 1 (max)
            self.recursive_height(subtree.left),   # T(L)
            self.recursive_height(subtree.right))  # T(R)
# L + R = n - 1: the subtrees share every node except this one
```,
  base: [$T(0) = 2$ (one comparison and one `return`).],
  recurrence: [$T(n) = 4 + T(L) + T(R)$, where $L + R = n - 1$.],
  expand: [
    Try the most lopsided shape, a chain where every node only has a left child, so $L = n - 1$ and $R = 0$:
    $ T(n) &= 4 + T(n-1) + T(0) = 6 + T(n-1) \
      &= 6 + 6 + T(n-2) \
      &= 6k + T(n-k) quad "after" k "steps" \
      &= 6n + T(0) quad "when" k = n $
    A perfectly balanced shape gives the same answer: $4 + 2 dot (6 dot (n-1)/2 + 2) = 6n + 2$.
  ],
  closed: [$T(n) = 6n + 2$, whatever the shape.],
  result: [$T(n)$ is $O(n)$.],
)

#key[
  The short version for a written answer: "Each node is the `subtree` argument of exactly one call, and so is each of the $n + 1$ empty links. That's $2n + 1$ calls, each doing a constant amount of work, so the function is $O(n)$." The same argument works for every function in this section and every traversal.
]

#selftest[
  #q[Write `recursive_count_internal(self, subtree)` that returns the number of nodes that are *not* leaves.][
    ```python
    def recursive_count_internal(self, subtree):
        if subtree is None:
            return 0
        if subtree.left is None and subtree.right is None:
            return 0                       # a leaf doesn't count
        return (1 + self.recursive_count_internal(subtree.left)
                  + self.recursive_count_internal(subtree.right))
    ```
  ]
  #q[What does `recursive_height` return for a tree that is a single chain of 6 nodes? For a perfect tree with 15 nodes?][6 for the chain. 4 for the perfect tree ($2^4 - 1 = 15$).]
  #q[A student's `count_leaves` helper starts with `if subtree is None: return 1`. What does it return for a tree with 10 nodes?][If the rest is "return left + right", it counts the empty links, so it returns $10 + 1 = 11$ no matter which nodes are leaves.]
  #q[Write `recursive_max(self, subtree)` that returns the largest value in a plain (non-BST) binary tree of numbers, or `None` if the tree is empty.][
    ```python
    def recursive_max(self, subtree):
        if subtree is None:
            return None
        best = subtree.data
        for side in (subtree.left, subtree.right):
            m = self.recursive_max(side)
            if m is not None and m > best:
                best = m
        return best
    ```
    In a plain binary tree the largest value can be anywhere, so both subtrees must be checked.
  ]
  #q[What is the run time of `recursive_count_level(self.root, k)` in the worst case, and why?][$O(n)$. When $k$ is the bottom level it may have to visit every node above that level, which can be almost all of the tree. Each node is visited at most once.]
]

= Test-style practice

This is the kind of question the final asks about a big tree. Do it on paper first, *then* check the answer key.

#fig(bintree((40, (17, (63, 5, none), (28, (91, 12, 33), 70)), (8, (55, 21, (46, none, 19)), (36, (77, 64, none), 2)))), caption: [An 18-node binary tree (not a BST).])

#selftest[
  #q[Name the root and list every leaf.][Root: 40. Leaves: 5, 12, 33, 70, 21, 19, 64, 2.]
  #q[What is the height of the tree? Give the depth of every leaf.][Height 5 (for example 40 → 17 → 28 → 91 → 12). Depths: 5: 3, 12: 4, 33: 4, 70: 3, 21: 3, 19: 4, 64: 4, 2: 3.]
  #q[List the nodes in preorder.][40 17 63 5 28 91 12 33 70 8 55 21 46 19 36 77 64 2]
  #q[List the nodes in inorder.][5 63 17 12 91 33 28 70 40 21 55 46 19 8 64 77 36 2]
  #q[List the nodes in postorder.][5 63 12 33 91 70 28 17 21 19 46 55 64 77 2 36 8 40]
  #q[List the nodes breadth-first.][40 17 8 63 28 55 36 5 91 70 21 46 77 2 12 33 19 64]
  #q[List the ancestors of 19, the descendants of 28, and the siblings of 70.][Ancestors of 19: 46, 55, 8, 40. Descendants of 28: 91, 12, 33, 70. Sibling of 70: 91.]
  #q[Is the tree full? Complete? Explain each answer in one sentence.][Not full: 63, 46 and 77 each have exactly one child. Not complete: level 3 has gaps to the left of existing nodes (63 has no right child, but 91 and 70 come after it).]
  #q[What does `height()`, `count()` and `count_leaves()` return for this tree?][5, 18 and 8.]
]

#summary[
#table(
  columns: (auto, 1fr),
  table.header[Concept][Remember],
  [Tree], [One root. Every other node has exactly one parent. No cycles. $n$ nodes → $n - 1$ links.],
  [Family words], [child / parent (one link), siblings (same parent), ancestor (only up), descendant (only down), subtree (a node + everything below), leaf (no children), degree (number of children)],
  [Depth], [Links from the root. *Root = depth 0.* Level $k$ = nodes at depth $k$.],
  [Height], [*Number of nodes* from the root to the furthest leaf. Empty = 0, one node = 1. Height = deepest depth + 1.],
  [Binary tree], [Empty, or a root with a left and a right binary subtree. Left and right are different.],
  [Full / complete / perfect], [Full: 0 or 2 children everywhere. Complete: all levels full except the bottom, which is filled from the left. Perfect: full and all leaves on one level ($2^h - 1$ nodes).],
  [Counting], [Level $k$ holds at most $2^k$. Height $h$ holds at most $2^h - 1$. $n$ nodes need height at least $ceil(log_2(n+1))$, at most $n$. $n + 1$ `None` links.],
  [Preorder], [node, left, right. Root first. Used to copy.],
  [Inorder], [left, node, right. Binary trees only. Sorted order in a BST.],
  [Postorder], [left, right, node. Root last. Used to destroy.],
  [Breadth-first], [Level by level, left to right. Uses `queue.Queue()`: `put`, `get`, `empty`. Never put `None` in.],
  [Walk-around trick], [Walk counter-clockwise around the outside: left side = pre, underneath = in, right side = post.],
  [Recursive pattern], [Public wrapper calls `helper(self.root)`. Helper: `if subtree is None:` base case, then recurse left and right and combine.],
  [height], [`0` if empty, else `1 + max(h(left), h(right))`],
  [count / leaves], [`1 + left + right` / `1` at a leaf, else `left + right` (keep the `None` check too)],
  [Run time], [Traversals and whole-tree functions: $2n + 1$ calls, $O(n)$. $T(n) = 6n + 2$ for `height`.],
)
]
