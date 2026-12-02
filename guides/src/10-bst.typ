#import "template.typ": *

#show: guide.with(
  title: "Binary Search Trees",
  subtitle: "The BST rule, search, insert, remove, successor, range printing, and why balance decides the run time",
  accent: c-unit-b,
  assessment: "Final",
  intro: callout("The final exam", c-key)[
    Paper, pencil, 30% of your mark. BST questions come in three kinds: *draw* ("insert these values, draw the tree after each one; now remove these"), *write code by hand* (`print_between`, `inorder_successor`, `height`…), and *explain* ("why is search $O(log n)$ in a relatively balanced BST?"). The reference sheet prints the course's `BST` class with iterative `search`, `breadth_first_print`, recursive `ins` + `recursive_insert`, and `print_inorder`. *Removal, min/max, successor, range printing, height and every run time are not on it.*

    Adapted in part from the Seneca DSA course notes (CC BY 2.5 Canada), rewritten with new examples. Tree words (depth, height, traversals) are in the Trees guide (TR). AVL and red-black trees are in BAL.
  ],
)

= The BST rule

A *binary search tree* (BST) is a binary tree whose values are placed so that searching is fast.

#remember[
  For *every* node: all values in its *left* subtree are *smaller* than the node, and all values in its *right* subtree are *bigger*. The rule must hold for *every subtree*, not just between a parent and its children.
]

#side(
  fig(bintree((50, (30, 20, (40, 35, 45)), (70, (60, none, 65), 80))), caption: [A BST]),
  fig(bintree((50, (30, 20, (40, 35, (v: 55, c: "hl"))), (70, 60, 80))), caption: [*Not* a BST: 55 is in 50's left subtree]),
)

In the right-hand tree every parent/child pair looks fine: 55 is bigger than its parent 40, so it is correctly on 40's right. But 55 is in the *left subtree of 50*, and $55 > 50$. That breaks the rule for the subtree rooted at 50.

#trap[
  The classic wrong check is "left child smaller, right child bigger" at each node. That misses grandchildren like 55 above. Every value must also respect *all* its ancestors: a node in the left subtree of 50 must be less than 50, wherever it is.
]

== Same values, many shapes

The BST rule does not fix the shape. The same values can form many different BSTs; the shape depends on the *order the values were inserted*:

#side(
  fig(bintree((20, 10, 30)), caption: [insert 20, 10, 30]),
  fig(bintree((10, none, (20, none, 30))), caption: [insert 10, 20, 30]),
  fig(bintree((30, (10, none, 20), none)), caption: [insert 30, 10, 20]),
)

All three are valid BSTs. Only the first is "bushy". Section 10 explains why that matters so much.

== Equal values

The notes' rule uses "smaller" and "bigger", so a BST normally holds distinct values. The course's insert code sends a value that is *not smaller* to the right, so a duplicate ends up in the *right* subtree.

#selftest[
  #q[Is this a BST? Root 40, left child 25 (with children 10 and 45), right child 60.][No. 45 is in the left subtree of 40 but $45 > 40$. (It is fine relative to its parent 25, which is the trap.)]
  #q[Is this a BST? Root 8, left child 3 (with right child 6), right child 10 (with left child 9).][Yes. Left of 8: 3, 6 (all less than 8, and 6 is right of 3). Right of 8: 10, 9 (all greater than 8, and 9 is left of 10).]
  #q[Draw the BST you get by inserting 3, 2, 1 into an empty tree. What shape is it?][3 at the root, 2 its left child, 1 the left child of 2: a chain leaning left, like a linked list. #bintree((3, (2, 1, none), none))]
  #q[In the course's code, where does a second copy of 40 go if 40 is already the root?][Into the root's right subtree (the `else` branch handles "not smaller").]
]

= The course's `BST` class

A BST is built from nodes, like a linked list, but each node has *two* links. The tree object stores just one link: `self.root`. This is the declaration from the notes and the reference sheet. *Use these names exactly.*

```python
class BST:
    class Node:
        # Node's init function
        def __init__(self, data=None, left=None, right=None):
            self.data = data
            self.left = left
            self.right = right

    # BST's init function
    def __init__(self):
        self.root = None
```

#table(
  columns: (1fr, 1fr),
  table.header[On the final's reference sheet][You must know yourself],
  [`BST`, `Node`, `__init__`, iterative `search`, `breadth_first_print`, `ins` + `recursive_insert`, `print_inorder` + `print`], [iterative insert, recursive search, *remove*, min/max, *inorder successor*, *print_between*, `height`, counting functions, `is_bst`, *all run times and the reasons for them*],
)

#tip[
  Every recursive BST method in the course follows the same pattern as in TR: a public method with the user's arguments calls a helper that takes an extra `subtree` argument, starting from `self.root`. The base case is almost always `subtree is None`.
]

#selftest[
  #q[Write the `BST` and `Node` declaration from memory.][See the code at the start of section 2: nested `Node` with `__init__(self, data=None, left=None, right=None)` setting `self.data`, `self.left`, `self.right`, and `BST.__init__` setting `self.root = None`.]
  #q[How do you test whether a `BST` object `t` is empty?][`t.root is None`]
]

= Search

== The idea

To find a key, start at the root and compare:
- equal: found it;
- smaller: it can only be in the *left* subtree, so go left;
- bigger: it can only be in the *right* subtree, so go right;
- you fell off the tree (`None`): it isn't there.

Each comparison throws away a whole subtree that you never look at. It is binary search, done on a linked structure. The search walks *one path* from the root down, so the most nodes it can look at is the *height* of the tree.

#fig(bintree(((v: 50, c: "hl"), ((v: 30, c: "hl"), 20, ((v: 40, c: "hl"), (v: 35, c: "hl"), 45)), (70, (60, none, 65), 80))), caption: [Searching for 35: 50 → 30 → 40 → 35. Four nodes looked at; the other six never are.])

== Iterative search (on the reference sheet)

```python
    def search(self, data):
        curr = self.root
        while curr is not None:
            if data < curr.data:
                curr = curr.left
            elif data > curr.data:
                curr = curr.right
            else:
                return curr          # found: return the NODE
        return None                  # fell off the tree: not found
```

It returns the *node*, not `True`/`False`. So `t.search(35).data` is `35`, and `t.search(36)` is `None`.

#table(
  columns: (auto, auto, auto),
  table.header[`curr`][Compare with 63][Next],
  [50], [$63 > 50$], [go right to 70],
  [70], [$63 < 70$], [go left to 60],
  [60], [$63 > 60$], [go right to 65],
  [65], [$63 < 65$], [go left: `None`],
  [`None`], [loop ends], [return `None`],
)

The table traces `search(63)` on the tree above: four nodes are checked before the search gives up.

== Recursive search

From the notes: a helper `r_search` takes the subtree to search in, and the public method starts it at the root.

```python
    def r_search(self, data, subtree):
        if subtree is None:
            return None                        # base case 1: empty tree
        else:
            if data < subtree.data:
                return self.r_search(data, subtree.left)
            elif data > subtree.data:
                return self.r_search(data, subtree.right)
            else:
                return subtree                 # base case 2: found at the root

    def search_recursive(self, data):
        return self.r_search(data, self.root)
```

#compare(
  ```python
  def r_search(self, data, s):
      if s is None:
          return None
      if s.data == data:
          return s
      found = self.r_search(data, s.left)
      if found is None:
          found = self.r_search(data, s.right)
      return found
  # looks in BOTH subtrees: O(n)
  ```,
  ```python
  def r_search(self, data, s):
      if s is None:
          return None
      if data < s.data:
          return self.r_search(data, s.left)
      elif data > s.data:
          return self.r_search(data, s.right)
      return s
  # one path only: O(height)
  ```,
)

#trap[
  The notes say it directly: for any function that looks for a value in a BST, *it is never more correct to look at both left and right*. The difference is $O(log n)$ vs $O(n)$. Also don't forget the `return` in front of the recursive calls, or the found node is lost and the method returns `None`.
]

#selftest[
  #q[On the tree in section 3.1, which nodes does `search(45)` look at? `search(68)`?][45: 50, 30, 40, 45 (found). 68: 50, 70, 60, 65, then `None`, so it returns `None`.]
  #q[What is the most nodes a search can look at in a BST of height $h$?][$h$: one node per level along a single path.]
  #q[Why can't `r_search` use `self.root` instead of a `subtree` parameter?][Each call must work on a different subtree. If the method moved `self.root` down the tree it would lose the tree. The parameter lets each call have its own starting node without changing the root.]
  #q[A student's `r_search` writes `self.r_search(data, subtree.left)` without `return`. What happens when the value is in the left subtree?][The recursive call finds the node but its result is thrown away; the method reaches the end and returns `None`.]
]

= Insert

== By hand

A new value always becomes a *new leaf*. Walk the search path for the value; the new node goes into the *first empty spot* you reach.

*Worked example.* Insert 50, 30, 70, 20, 40, 60, 80, 35, 45, 65 into an empty BST. The highlighted node is the one just inserted.

#side(
  fig(bintree(((v: 50, c: "new"))), caption: [50: empty, so root]),
  fig(bintree((50, (v: 30, c: "new"), none)), caption: [30 < 50: left]),
  fig(bintree((50, 30, (v: 70, c: "new"))), caption: [70 > 50: right]),
  fig(bintree((50, (30, (v: 20, c: "new"), none), 70)), caption: [20: left, left]),
)
#side(
  fig(bintree((50, (30, 20, (v: 40, c: "new")), 70)), caption: [40: left, right]),
  fig(bintree((50, (30, 20, 40), (70, (v: 60, c: "new"), none))), caption: [60: right, left]),
  fig(bintree((50, (30, 20, 40), (70, 60, (v: 80, c: "new")))), caption: [80: right, right]),
)
#side(
  fig(bintree((50, (30, 20, (40, (v: 35, c: "new"), none)), (70, 60, 80))), caption: [35: L, R, L]),
  fig(bintree((50, (30, 20, (40, 35, (v: 45, c: "new"))), (70, 60, 80))), caption: [45: L, R, R]),
  fig(bintree((50, (30, 20, (40, 35, 45)), (70, (60, none, (v: 65, c: "new")), 80))), caption: [65: R, L, R]),
)

#tip[
  Check your final drawing two ways: the *inorder* traversal must be sorted (20 30 35 40 45 50 60 65 70 80), and the *breadth-first* order of a tree is often asked too (50 30 70 20 40 60 80 35 45 65). A test that says "draw the tree after each insertion" wants *every* picture, not just the last.
]

== Iterative insert (notes)

```python
    def insert(self, data):
        if self.root is None:
            self.root = BST.Node(data)
        else:
            curr = self.root
            inserted = False
            while not inserted:
                if data < curr.data:
                    if curr.left is not None:
                        curr = curr.left
                    else:
                        curr.left = BST.Node(data)
                        inserted = True
                else:
                    if curr.right is not None:
                        curr = curr.right
                    else:
                        curr.right = BST.Node(data)
                        inserted = True
```

The empty tree is a special case: there is no node to hang the new one from, so `self.root` itself changes.

== Recursive insert (on the reference sheet)

```python
    def ins(self, data, subtree):
        if subtree is None:
            return BST.Node(data)                 # empty spot: the new node IS this subtree
        elif data < subtree.data:
            subtree.left = self.ins(data, subtree.left)
            return subtree
        else:
            subtree.right = self.ins(data, subtree.right)
            return subtree

    def recursive_insert(self, data):
        self.root = self.ins(data, self.root)
```

#key[
  `ins` *returns the root of the subtree after the insertion*. Python has no pass-by-reference, so a call can't change its caller's variable. Instead every caller re-attaches whatever comes back: `subtree.left = self.ins(...)`. For every existing node this just re-assigns the same link. Only at the very bottom does the `None` get replaced by the new node.
]

#compare(
  ```python
  def ins(self, data, s):
      if s is None:
          return BST.Node(data)
      elif data < s.data:
          self.ins(data, s.left)
      else:
          self.ins(data, s.right)
  # the new node is created and lost;
  # also returns None for every node
  ```,
  ```python
  def ins(self, data, s):
      if s is None:
          return BST.Node(data)
      elif data < s.data:
          s.left = self.ins(data, s.left)
      else:
          s.right = self.ins(data, s.right)
      return s
  ```,
)

#trap[
  The wrapper must be `self.root = self.ins(data, self.root)`. Writing just `self.ins(data, self.root)` loses the very first node: on an empty tree the new node is returned but never stored.
]

#selftest[
  #q[Insert 60, 25, 80, 10, 40, 70, 95, 35, 50, 45 into an empty BST. Draw the final tree and give its preorder.][
    #bintree((60, (25, 10, (40, 35, (50, 45, none))), (80, 70, 95)))
    Preorder: 60 25 10 40 35 50 45 80 70 95.
  ]
  #q[Insert 33, 18, 47, 9, 24, 40, 56, 21, 52. Give the breadth-first order and the height.][
    #bintree((33, (18, 9, (24, 21, none)), (47, 40, (56, 52, none))))
    Breadth-first: 33 18 47 9 24 40 56 21 52. Height 4.
  ]
  #q[In `ins`, what does the call `self.ins(7, None)` return? What does `self.ins(7, n)` return when `n` is a node holding 10?][`ins(7, None)` returns a brand-new node holding 7. `ins(7, n)` returns `n` itself, after setting `n.left` to the result of inserting 7 into `n`'s left subtree.]
  #q[Why does the iterative `insert` need a special case for an empty tree but `recursive_insert` doesn't?][Iteratively, the new node must be hung from an existing node, and there is none, so `self.root` is set directly. Recursively, the empty tree is the normal base case: `ins` returns the new node and the wrapper stores it in `self.root`.]
]

= Traversals of a BST

The four traversals work exactly as in TR §4. For a BST they have extra meaning.

#key[
  *Inorder visits a BST's values in sorted order.* Inorder prints the whole left subtree (all smaller values) before the node and the whole right subtree (all bigger values) after it, and that holds at every node.
]

```python
    def print_inorder(self, subtree):          # on the reference sheet
        if subtree is not None:
            self.print_inorder(subtree.left)
            print(subtree.data, end=" ")
            self.print_inorder(subtree.right)

    def print(self):
        self.print_inorder(self.root)
        print("")
```

#table(
  columns: (auto, 1fr),
  table.header[Traversal][Use on a BST],
  [Inorder], [Print in sorted order. Check your drawing: if inorder isn't sorted, you made a mistake.],
  [Preorder], [Copy the tree: inserting the preorder sequence into an empty BST rebuilds *exactly the same shape*.],
  [Postorder], [Destroy the tree: children are dealt with before their parent.],
  [Breadth-first], [Level by level with `queue.Queue()` (`breadth_first_print`, on the reference sheet).],
)

For the tree we built in section 4: inorder 20 30 35 40 45 50 60 65 70 80, preorder 50 30 20 40 35 45 70 60 65 80, postorder 20 35 45 40 30 65 60 80 70 50, breadth-first 50 30 70 20 40 60 80 35 45 65.

#selftest[
  #q[Without drawing it, what is the inorder traversal of the BST made by inserting 14, 3, 27, 8, 1, 19?][1 3 8 14 19 27: inorder of any BST is the values sorted.]
  #q[A BST's preorder is 30 15 10 20 40 35. Draw the tree.][Insert the values in that order: #bintree((30, (15, 10, 20), (40, 35, none)))]
  #q[Write `print_reverse(self)` that prints a BST's values from largest to smallest.][
    ```python
    def print_reverse(self):
        self.recursive_reverse(self.root)
        print("")

    def recursive_reverse(self, subtree):
        if subtree is not None:
            self.recursive_reverse(subtree.right)
            print(subtree.data, end=" ")
            self.recursive_reverse(subtree.left)
    ```
  ]
]

= Min, max and the inorder successor

== Smallest and largest

The smallest value is the *leftmost* node: keep going left until there is no left child. The largest is the *rightmost*. Both are $O(h)$.

```python
    def minimum(self):
        if self.root is None:
            return None
        curr = self.root
        while curr.left is not None:
            curr = curr.left
        return curr.data

    def maximum(self):
        if self.root is None:
            return None
        curr = self.root
        while curr.right is not None:
            curr = curr.right
        return curr.data
```

#trap[
  The minimum is *not* always a leaf. In the tree 10 → right child 15, the minimum is the root 10. Stop when there is no *left child*, not when you reach a leaf.
]

== The inorder successor

The *inorder successor* of a value is the *next bigger value* in the tree: the value right after it in the inorder (sorted) list. There are two cases.

#fig(bintree((50, (30, 20, (40, 35, (v: 45, c: "hl"))), (70, (60, none, 65), 80))), caption: [Successor of 30 is 35. Successor of 45 (highlighted) is 50. Successor of 80 is none.])

#remember[
  Successor of the node holding $x$:
  + *It has a right subtree:* go *right once, then left as far as possible*. (30 → 40 → 35.)
  + *No right subtree:* it is the *nearest ancestor you reached by going left*, i.e. the lowest ancestor that has $x$ in its *left* subtree. (45: we went left at 50, then right, right, so the successor is 50.)
  + If neither exists, $x$ is the largest value and has no successor.
]

```python
    def inorder_successor(self, value):
        curr = self.root
        succ = None                        # last node where we went LEFT
        while curr is not None and curr.data != value:
            if value < curr.data:
                succ = curr                # curr is bigger than value: a candidate
                curr = curr.left
            else:
                curr = curr.right
        if curr is None:
            return None                    # value isn't in the tree
        if curr.right is not None:         # case 1: leftmost node of the right subtree
            curr = curr.right
            while curr.left is not None:
                curr = curr.left
            return curr.data
        if succ is None:                   # case 3: value is the largest
            return None
        return succ.data                   # case 2: nearest "left turn" ancestor
```

#trap[
  The course's sample code points out a common *wrong* answer: "go right once, then all the way left, and return `None` if there is no right child". That only handles case 1. It returns `None` for 45 above, whose successor is 50.
]

The *inorder predecessor* (next smaller value) is the mirror: left once then right as far as possible, or else the nearest ancestor where you went *right*.

#selftest[
  #q[In the tree above, give the successor of 20, 40, 65 and 50.][20 → 30 (no right subtree; the last left turn on the way down was at 30). 40 → 45 (right once, no left). 65 → 70 (left turn at 70). 50 → 60 (right to 70, then left to 60, which has no left child).]
  #q[What are the minimum and maximum of the BST built from 41, 20, 65, 11, 29, 50, 91?][Minimum 11 (leftmost), maximum 91 (rightmost).]
  #q[Can the inorder successor of a node with a right subtree have a left child? Why?][No. We found it by going left as far as possible, so it has no left child. (This matters for removal, section 7.)]
  #q[What is the run time of `inorder_successor`?][$O(h)$: one path down to find the value, and at most one more path down the right subtree. That's $O(log n)$ when balanced and $O(n)$ when the tree is a chain.]
]

= Removal

Removing a node must leave a valid BST. There are three cases, depending on how many children the node has. All the examples start from this tree (built by inserting 41, 20, 65, 11, 29, 50, 91, 32, 72, 99, 26, 58, 55, 62):

#fig(bintree((41, (20, 11, (29, 26, 32)), (65, (50, none, (58, 55, 62)), (91, 72, 99)))))

== Case 1: a leaf

Just unlink it: its parent's link becomes `None`. *Remove 26:*

#side(
  fig(bintree((41, (20, 11, (29, (v: 26, c: "hl"), 32)), (65, (50, none, (58, 55, 62)), (91, 72, 99))), scale: 0.85), caption: [Before]),
  fig(bintree((41, (20, 11, (29, none, 32)), (65, (50, none, (58, 55, 62)), (91, 72, 99))), scale: 0.85), caption: [After: 29's left link is `None`]),
)

== Case 2: one child

The parent links straight to the node's only child. The child takes the node's place, bringing its whole subtree. *Remove 29* (now it has only a right child, 32):

#side(
  fig(bintree((41, (20, 11, ((v: 29, c: "hl"), none, 32)), (65, (50, none, (58, 55, 62)), (91, 72, 99))), scale: 0.85), caption: [Before]),
  fig(bintree((41, (20, 11, 32), (65, (50, none, (58, 55, 62)), (91, 72, 99))), scale: 0.85), caption: [After: 20 links to 32]),
)

== Case 3: two children (the notes use the inorder successor)

The parent can't link to *two* children. Instead:

#remember[
  + Find the *inorder successor*: go to the *right child once, then left as far as possible*.
  + The successor has *no left child* (we went left as far as possible), so it is easy to unhook: its *parent links to the successor's right child* (which may be `None`).
  + *Promote* the successor into the removed node's place.
]

*Remove 41* (the root). Right once: 65. Left as far as possible: 50. 50 has no left child, but it has a right child, 58. So 65 adopts 58, and 50 replaces 41.

#side(
  fig(bintree(((v: 41, c: "hl"), (20, 11, 32), (65, ((v: 50, c: "new"), none, (58, 55, 62)), (91, 72, 99))), scale: 0.85), caption: [Before: 41 to remove, successor 50]),
  fig(bintree(((v: 50, c: "new"), (20, 11, 32), (65, (58, 55, 62), (91, 72, 99))), scale: 0.85), caption: [After: 50 is the root, 65's left is 58]),
)

*Remove 65.* Right once: 91. Left as far as possible: 72, a leaf. 91's left becomes `None`, and 72 replaces 65.

#side(
  fig(bintree((50, (20, 11, 32), ((v: 65, c: "hl"), (58, 55, 62), (91, (v: 72, c: "new"), 99))), scale: 0.85), caption: [Before]),
  fig(bintree((50, (20, 11, 32), ((v: 72, c: "new"), (58, 55, 62), (91, none, 99))), scale: 0.85), caption: [After]),
)

#key[
  Why the successor works: it is the *smallest* value in the right subtree, so it is bigger than everything on the left and smaller than everything else on the right. Put it in the removed node's place and the BST rule still holds everywhere.
]

#trap[
  - *Use the inorder successor* (right once, then all the way left), as the notes do. Using the predecessor gives a different, also valid, tree, but not the one the marker expects.
  - Don't forget the successor's *right child*. In "remove 41" above, 58 (with 55 and 62) must be re-attached to 65, or that whole subtree is lost.
  - The notes reject "make the parent point to the right child and hang the left subtree under the leftmost node of the right subtree". It works, but makes the tree taller.
  - Special case: if the right child has no left child, *the right child itself* is the successor. Its parent is the node being removed, so the successor simply moves up, keeping its right subtree.
]

== Removal in code

The recursive version follows the same "return the new root of this subtree" idea as `ins`. To promote the successor it copies the successor's value into the node, then removes the successor (which has at most a right child) from the right subtree. The resulting tree is the same as moving the node itself.

```python
    def remove(self, data):
        self.root = self.recursive_remove(data, self.root)

    def recursive_remove(self, data, subtree):
        if subtree is None:
            return None                            # not found: nothing changes
        if data < subtree.data:
            subtree.left = self.recursive_remove(data, subtree.left)
        elif data > subtree.data:
            subtree.right = self.recursive_remove(data, subtree.right)
        else:                                      # found the node to remove
            if subtree.left is None:               # leaf, or right child only
                return subtree.right
            if subtree.right is None:              # left child only
                return subtree.left
            succ = subtree.right                   # two children: successor is
            while succ.left is not None:           # right once, then all the way left
                succ = succ.left
            subtree.data = succ.data               # promote its value
            subtree.right = self.recursive_remove(succ.data, subtree.right)
        return subtree
```

Note how one line, `return subtree.right`, handles *both* the leaf case (it returns `None`) and the right-child-only case.

#selftest[
  #q[Start from the tree you drew for "insert 60, 25, 80, 10, 40, 70, 95, 35, 50, 45" (section 4 self-test). Remove 25, then 80, then 60. Draw the tree after each removal.][
    Remove 25 (two children): successor is 35 (right to 40, left to 35, a leaf). #bintree((60, (35, 10, (40, none, (50, 45, none))), (80, 70, 95)), scale: 0.8)
    Remove 80 (two children): successor is 95 (right once, no left child), which moves up. #bintree((60, (35, 10, (40, none, (50, 45, none))), (95, 70, none)), scale: 0.8)
    Remove 60 (the root, two children): right to 95, left to 70, a leaf. 70 becomes the root. #bintree((70, (35, 10, (40, none, (50, 45, none))), 95), scale: 0.8)
  ]
  #q[Insert 70, 40, 90, 20, 55, 80, 99, 50, 60, 57. Then remove 40 and 70. Give the preorder after each removal.][
    The tree: #bintree((70, (40, 20, (55, 50, (60, 57, none))), (90, 80, 99)), scale: 0.8)
    Remove 40: successor 50 (right to 55, left to 50). Preorder 70 50 20 55 60 57 90 80 99.
    Remove 70: successor 80 (right to 90, left to 80). Preorder 80 50 20 55 60 57 90 99.
  ]
  #q[Which case of removal applies to a node whose left child is `None` but whose right child is a big subtree? What happens?][Case 2 (one child): the parent links directly to the right child, and the whole right subtree moves up one level.]
  #q[In `recursive_remove`, why is the result of every recursive call assigned back (`subtree.left = ...`)?][The removal may change which node is at the top of that subtree (for example, the child replaces a removed node). Like `ins`, the parent re-attaches whatever comes back, since Python can't change the caller's variable.]
]

= Range printing: `print_between`

*Task:* print every value $v$ with $"lo" <= v <= "hi"$, but *only visit subtrees that might hold such values*.

Use the BST rule to prune:
- if this node's value is *below* the range, everything in its *left* subtree is even smaller: skip it, and only search the right;
- if it is *above* the range, skip the *right* subtree;
- otherwise print it and search *both* sides.

This is the course's version (from the professor's sample code):

```python
    def print_recursive_between(self, subtree, min, max):
        if subtree is None:
            return
        elif subtree.data < min:              # too small: only the right side can help
            self.print_recursive_between(subtree.right, min, max)
        elif subtree.data > max:              # too big: only the left side can help
            self.print_recursive_between(subtree.left, min, max)
        else:                                 # in range: print it, check both sides
            print(subtree.data)
            self.print_recursive_between(subtree.left, min, max)
            self.print_recursive_between(subtree.right, min, max)

    def print_between(self, min, max):
        self.print_recursive_between(self.root, min, max)
```

It prints in *preorder* order (node before its subtrees). To print in sorted order, move the `print` between the two calls:

```python
        else:
            self.print_recursive_between(subtree.left, min, max)
            print(subtree.data)
            self.print_recursive_between(subtree.right, min, max)
```

#fig(bintree(((v: 50, c: "hl"), ((v: 30, c: "hl"), (v: 20, c: "dim"), ((v: 40, c: "hl"), (v: 35, c: "hl"), (v: 45, c: "hl"))), ((v: 70, c: "hl"), (v: 60, c: "hl"), (v: 80, c: "dim")))), caption: [`print_between(33, 62)`: highlighted nodes are visited, dashed ones never are. 20 and 80 are pruned.])

At 30 ($30 < 33$) only the right subtree is searched, so 20 is never visited. At 70 ($70 > 62$) only the left is searched, so 80 is skipped. The output (course version) is 50, 40, 35, 45, 60.

#compare(
  ```python
  def rb(self, subtree, min, max):
      if subtree is not None:
          self.rb(subtree.left, min, max)
          if min <= subtree.data <= max:
              print(subtree.data)
          self.rb(subtree.right, min, max)
  # correct output, but visits
  # EVERY node: O(n)
  ```,
  ```python
  def rb(self, subtree, min, max):
      if subtree is None:
          return
      if subtree.data < min:
          self.rb(subtree.right, min, max)
      elif subtree.data > max:
          self.rb(subtree.left, min, max)
      else:
          print(subtree.data)
          self.rb(subtree.left, min, max)
          self.rb(subtree.right, min, max)
  ```,
)

#trap[
  The question says "*only visits a subtree where the values may be valid*". The left version prints the right answer but loses the marks for that sentence.
]

#selftest[
  #q[On the tree in this section, which nodes does `print_between(10, 32)` visit, and what does it print (course version)?][Visits 50 (too big: go left), 30 (in range: print, both sides), 20 (in range: print), 40 (too big: go left), 35 (too big: go left, `None`). Prints 30, 20. Nodes 70, 60, 80, 45 are never visited.]
  #q[Write `count_between(self, lo, hi)` that *returns* how many values are in the range, with the same pruning.][
    ```python
    def count_between(self, lo, hi):
        return self.recursive_count_between(self.root, lo, hi)

    def recursive_count_between(self, subtree, lo, hi):
        if subtree is None:
            return 0
        if subtree.data < lo:
            return self.recursive_count_between(subtree.right, lo, hi)
        if subtree.data > hi:
            return self.recursive_count_between(subtree.left, lo, hi)
        return (1 + self.recursive_count_between(subtree.left, lo, hi)
                  + self.recursive_count_between(subtree.right, lo, hi))
    ```
  ]
]

= Height, size and checking a BST

`height` and the counting functions from TR §6 work unchanged on a BST, because a BST is a binary tree. The course's sample `BST` includes:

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

*Is this binary tree a BST?* Checking only each node's children is the trap from section 1. Instead, pass down the *range of values allowed* in each subtree. Going left lowers the upper limit to the node's value; going right raises the lower limit.

```python
    def is_bst(self):
        return self.recursive_is_bst(self.root, None, None)

    def recursive_is_bst(self, subtree, lo, hi):
        if subtree is None:
            return True                       # an empty tree is a BST
        if lo is not None and subtree.data <= lo:
            return False
        if hi is not None and subtree.data >= hi:
            return False
        return (self.recursive_is_bst(subtree.left, lo, subtree.data) and
                self.recursive_is_bst(subtree.right, subtree.data, hi))
```

For the bad tree in section 1: 55 is reached by going left at 50 (so `hi = 50`), then right at 30 and 40. `55 >= 50`, so it returns `False`.

#tip[
  Another correct method: do an inorder traversal into a list and check that the list is strictly increasing. Both are $O(n)$.
]

#selftest[
  #q[What range of values is allowed for the node you reach by going left at 50, right at 30, then left at 40?][Bigger than 30 and smaller than 40.]
  #q[What does `height()` return for the BST built from 10, 20, 30, 40, 50? From 30, 10, 50, 20, 40?][5 (a chain). 3 (30 at the root; 10 with right child 20; 50 with left child 40).]
]

= Run times: balanced vs degenerate

== Everything follows one path

Search, insert, remove, min, max and successor all walk *one path* from the root down (remove may walk a second path to the successor). So each is $O(h)$, where $h$ is the height. The question is: how tall is the tree?

- *Relatively balanced* (bushy): each level is roughly twice as big as the one above, so $h approx log_2 n$ (TR §3.3). Every operation is $O(log n)$.
- *Degenerate*: every node has one child, so the tree is a linked list and $h = n$. Every operation is $O(n)$.

Insert values that are *already sorted* and you get the degenerate case:

#side(
  fig(bintree((10, none, (20, none, (30, none, (40, none, (50, none, 60))))), scale: 0.8), caption: [insert 10, 20, 30, 40, 50, 60: height 6]),
  fig(bintree((40, (20, 10, 30), (50, none, 60)), scale: 0.8), caption: [same values, order 40, 20, 50, 10, 30, 60: height 3]),
)

== Why is search $O(log n)$ in a relatively balanced BST?

This is a classic exam question. The model answer:

#remember[
  Each comparison tells us which subtree the key must be in, and the *other subtree is never looked at*. In a relatively balanced tree each subtree holds about *half* of the remaining nodes, so every step cuts the search space in half. Search only moves *down one level per step*, so it looks at most at *height* nodes. A balanced tree with $n$ nodes has height about $log_2 n$, because the number of nodes doubles at each level ($2^h - 1$ nodes fit in height $h$). So search does at most about $log_2 n$ comparisons: $O(log n)$.
]

#analysis(
  vars: [Let $n$ represent the number of nodes in the tree and $h$ its height. Let $T(n)$ represent the number of operations `search` does in the worst case (the key isn't in the tree and the search goes all the way to the bottom).],
  code: ```python
def search(self, data):
    curr = self.root                  # 1
    while curr is not None:           # h + 1 (once per level, plus the final check)
        if data < curr.data:          # h
            curr = curr.left
        elif data > curr.data:        # h (worst case: both comparisons run)
            curr = curr.right         # h (one move per level)
        else:
            return curr
    return None                       # 1
```,
  expr: [$T(n) = 1 + (h + 1) + h + h + h + 1 = 4h + 3$],
  simplify: [For a perfectly balanced tree $h = log_2(n + 1)$, so
    $ T(n) = 4 log_2(n+1) + 3 $
    For a degenerate tree (a chain) $h = n$, so $T(n) = 4n + 3$.],
  result: [Relatively balanced: $T(n)$ is $O(log n)$. Degenerate: $T(n)$ is $O(n)$.],
)

== Summary of run times

#table(
  columns: (auto, auto, auto),
  table.header[Operation][Relatively balanced][Degenerate (worst case)],
  [search / insert / remove], [$O(log n)$], [$O(n)$],
  [min / max / inorder successor], [$O(log n)$], [$O(n)$],
  [`print_between` (with pruning)], [$O(log n)$ plus the values printed], [$O(n)$],
  [any traversal, `height`, `count`, `is_bst`], [$O(n)$], [$O(n)$],
  [build a tree from $n$ inserts], [$O(n log n)$], [$O(n^2)$],
)

#key[
  A plain BST *does nothing to stay balanced*: its shape depends on the insertion order. That's why AVL and red-black trees exist (BAL guide). They rebalance after each insert so the height stays $O(log n)$ no matter what order values arrive in.
]

#selftest[
  #q[Why is search $O(log n)$ in a relatively balanced BST? Answer as you would on the final.][Each comparison sends the search into one subtree and the other is never examined, so each step moves down one level and roughly halves the nodes left to consider. Search looks at most at height-many nodes, and a relatively balanced tree with $n$ nodes has height about $log_2 n$ (each level doubles the number of nodes). So it is $O(log n)$.]
  #q[You insert the values 1, 2, 3, …, 1000 in that order. How tall is the tree, and how many nodes does searching for 1001 look at?][Height 1000: every value goes right of the previous one. The search looks at all 1000 nodes. $O(n)$.]
  #q[A perfectly balanced BST holds 1023 nodes. At most how many nodes does a search look at?][$2^10 - 1 = 1023$, so the height is 10: at most 10 nodes.]
  #q[Why is an inorder print $O(n)$ even for a balanced tree?][It must visit and print every one of the $n$ nodes. Balance only helps operations that follow a single path.]
]

= Hand drills

Do each on paper, drawing the tree after every step, then check the answer key. These are the most common BST questions on the final.

#selftest[
  #q[Insert 52, 26, 78, 13, 39, 65, 91, 30, 45 into an empty BST. Give the preorder and postorder.][
    #bintree((52, (26, 13, (39, 30, 45)), (78, 65, 91)), scale: 0.85)
    Preorder 52 26 13 39 30 45 78 65 91. Postorder 13 30 45 39 26 65 91 78 52.
  ]
  #q[From the tree in the previous question, remove 26, then 52. Draw the tree after each removal.][
    Remove 26: successor 30 (right to 39, left to 30, a leaf). #bintree((52, (30, 13, (39, none, 45)), (78, 65, 91)), scale: 0.8)
    Remove 52: successor 65 (right to 78, left to 65, a leaf). #bintree((65, (30, 13, (39, none, 45)), (78, none, 91)), scale: 0.8)
  ]
  #q[Insert 90, 80, 70, 60, 50, 85, 75. What is the height? List the leaves.][
    #bintree((90, (80, (70, (60, 50, none), 75), 85), none), scale: 0.85)
    Height 5 (90 → 80 → 70 → 60 → 50). Leaves: 50, 75, 85.
  ]
  #q[In the tree from the previous question, give the inorder successor of 75, 85 and 60.][75 → 80 (no right subtree; the last left turn was at 80). 85 → 90 (last left turn at 90). 60 → 70 (no right subtree; left turn at 70).]
  #q[Insert 15, 8, 22, 4, 11, 19, 27, 9, 13 and then remove 8. Give the breadth-first order of the result.][Before: 15 / 8 22 / 4 11 19 27 / 9 13. 8 has two children; successor is 9 (right to 11, left to 9, a leaf). After: breadth-first 15 9 22 4 11 19 27 13.]
]

#summary[
#table(
  columns: (auto, 1fr),
  table.header[Concept][Remember],
  [BST rule], [For *every* node: whole left subtree smaller, whole right subtree bigger. Check grandchildren against all ancestors.],
  [Class], [`BST.Node(data=None, left=None, right=None)`, `self.root`. Duplicates go right (the `else`).],
  [Search], [Compare, go left or right, stop at a match (return the node) or `None`. Never look at both sides.],
  [Insert], [Follow the search path; the new value becomes a leaf in the first empty spot.],
  [Recursive insert], [`ins` returns the subtree's root: `subtree.left = self.ins(data, subtree.left)`; wrapper `self.root = self.ins(data, self.root)`.],
  [Inorder], [Gives sorted order. Preorder rebuilds the same tree. Postorder destroys.],
  [Min / max], [Leftmost / rightmost node (not necessarily a leaf).],
  [Successor], [Right subtree? Right once, then all the way left. Else: nearest ancestor where you went left. Else none.],
  [Remove], [Leaf: unlink. One child: parent links to the child. Two children: *inorder successor* (right once, left all the way) replaces it; successor's parent adopts the successor's right child.],
  [print_between], [Below range → only go right. Above range → only go left. In range → print, go both ways.],
  [is_bst], [Pass down allowed (lo, hi): left narrows hi to the node, right narrows lo.],
  [Height], [`0` if empty, else `1 + max(left, right)` (counts nodes).],
  [Run time], [One path: $O(h)$. Balanced $h approx log_2 n$ → $O(log n)$. Sorted inserts → chain, $h = n$ → $O(n)$. Traversals $O(n)$.],
  [Why $O(log n)$], [Each comparison discards a subtree (about half the rest); at most one node per level; balanced height ≈ $log_2 n$.],
)
]
