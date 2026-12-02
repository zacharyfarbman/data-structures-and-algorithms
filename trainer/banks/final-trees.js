// Final exam bank, part: Trees (TR, guide 08-trees) and Binary Search Trees (BST, guide 10-bst).
// The bank header (tab, title, format, includes, mocks) lives in the other final-*.js file.
(function () {
  // ---- shared Python snippets (course style) ----
  const NODE = `class BST:
    class Node:
        def __init__(self, data=None, left=None, right=None):
            self.data = data
            self.left = left
            self.right = right

    def __init__(self):
        self.root = None
`;
  const INSERT = `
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
`;
  const BASE = NODE + INSERT;
  // test helpers: preorder / inorder of nodes, and a builder
  const H = `def pre(n):
    return [] if n is None else [n.data] + pre(n.left) + pre(n.right)

def ino(n):
    return [] if n is None else ino(n.left) + [n.data] + ino(n.right)

def make(values):
    t = BST()
    for v in values:
        t.insert(v)
    return t

`;
  // balanced insertion order for 1..31 (a perfect tree)
  const BAL31 = `def balanced(lo, hi, out):
    if lo <= hi:
        mid = (lo + hi) // 2
        out.append(mid)
        balanced(lo, mid - 1, out)
        balanced(mid + 1, hi, out)
    return out

`;
  // a number that records which values were compared (to check pruning)
  const SPY = `touched = set()

class Num:
    def __init__(self, v):
        self.v = v
    def _o(self, o):
        touched.add(self.v)
        return o.v if isinstance(o, Num) else o
    def __lt__(self, o): return self.v < self._o(o)
    def __gt__(self, o): return self.v > self._o(o)
    def __le__(self, o): return self.v <= self._o(o)
    def __ge__(self, o): return self.v >= self._o(o)
    def __eq__(self, o): return self.v == self._o(o)
    def __hash__(self): return hash(self.v)
    def __str__(self): return str(self.v)
    __repr__ = __str__

`;
  const mA = [50, [30, 20, [40, 35, 45]], [70, [60, null, 65], 80]];
  const T1 = ["K", ["C", "H", ["A", "E", "P"]], ["M", null, ["D", "B", null]]];
  const T2 = [8, [3, 9, 1], [5, null, [7, 2, null]]];
  const tree = (t) => ({ kind: "tree", tree: t });

  DSA.addBank("final", {
    short: "After the midterm",
    refCodes: { TR: "08-trees", BST: "10-bst" },
    guides: [["08-trees", "Trees"], ["10-bst", "Binary Search Trees"]],
    topics: [
      ["tr-terms", "Tree vocabulary"],
      ["tr-height", "Depth, levels and height"],
      ["tr-binary", "Binary tree shapes and counting"],
      ["tr-trav", "Traversals by hand"],
      ["tr-code", "Traversal code (recursive, queue)"],
      ["tr-recfn", "Recursive tree functions"],
      ["bst-prop", "The BST rule"],
      ["bst-search", "BST search"],
      ["bst-insert", "BST insert"],
      ["bst-remove", "BST removal"],
      ["bst-minmax", "Min, max, inorder successor"],
      ["bst-range", "print_between (range with pruning)"],
      ["bst-runtime", "BST run times and balance"],
    ],

    // =====================================================================
    mcq: [
      { id: "fin-m101", topic: "tr-terms", ref: "TR §2.1", q: "Which nodes are the <strong>leaves</strong> of this tree?", draw: tree(T1),
        opts: ["H, E, P, B", "K, C, M", "H, E, P, B, M", "E, P, B"], a: 0,
        why: "A leaf has no children. M has a child (D), so it isn't a leaf even though its left side is empty. H is a leaf too: don't skip leaves that sit higher up." },
      { id: "fin-m102", topic: "tr-height", ref: "TR §2.2", q: "Using the course's definition, what is the <strong>height</strong> of this tree?", draw: tree(T2),
        opts: ["4", "3", "7", "2"], a: 0,
        why: "Height counts the <em>nodes</em> on the path from the root to the furthest leaf: 8 → 5 → 7 → 2 is 4 nodes. 3 is the number of links (the definition other textbooks use, not this course)." },
      { id: "fin-m103", topic: "tr-height", ref: "TR §2.2", q: "In this tree, what is the <strong>depth</strong> of node 2?", draw: tree(T2),
        opts: ["3", "4", "1", "2"], a: 0,
        why: "Depth is the distance (links) from the root, and the root has depth 0. 8 → 5 → 7 → 2 is 3 links." },
      { id: "fin-m104", topic: "tr-terms", ref: "TR §2.1", q: "Which nodes are the <strong>ancestors</strong> of E?", draw: tree(T1),
        opts: ["A, C, K", "A, P", "A, C, K, H, P", "K only"], a: 0,
        why: "Ancestors are the nodes reached by moving only upward: A, then C, then K. P is E's sibling and H is in another branch." },
      { id: "fin-m105", topic: "tr-binary", ref: "TR §3.2", q: "Which of these trees is <strong>complete</strong>?",
        draw: { kind: "group", items: [tree([1, [2, 4, 5], [3, 6, null]]), tree([1, 2, [3, 4, 5]]), tree([1, [2, null, 4], 3])], captions: ["(a)", "(b)", "(c)"] },
        opts: ["(a) only", "(b) only", "(a) and (b)", "all three"], a: 0,
        why: "Complete: every level full except the bottom, which is filled from the left. (a) fills 4, 5, 6 from the left. (b) is full (0 or 2 children everywhere) but its bottom level has gaps to the left of 4 and 5. (c) has a gap left of 4." },
      { id: "fin-m106", topic: "tr-binary", ref: "TR §3.3", q: "What is the largest number of nodes a binary tree of height 5 (course definition) can hold?",
        opts: ["31", "32", "16", "63"], a: 0, why: "Levels 0 to 4 hold 1 + 2 + 4 + 8 + 16 = 2<sup>5</sup> − 1 = 31." },
      { id: "fin-m107", topic: "tr-binary", ref: "TR §3.3", q: "At most how many nodes can be on <strong>level 4</strong> of a binary tree (the root is on level 0)?",
        opts: ["16", "8", "15", "31"], a: 0, why: "Each level can hold twice the one above it: 1, 2, 4, 8, 16. Level k holds at most 2<sup>k</sup>." },
      { id: "fin-m108", topic: "tr-trav", ref: "TR §4.2", q: "What is the <strong>preorder</strong> traversal?", draw: tree(T2),
        opts: ["8 3 9 1 5 7 2", "9 3 1 8 5 2 7", "9 1 3 2 7 5 8", "8 3 5 9 1 7 2"], a: 0,
        why: "Preorder visits the node, then its whole left subtree, then its whole right subtree. The others are inorder, postorder and breadth-first." },
      { id: "fin-m109", topic: "tr-trav", ref: "TR §4.3", q: "What is the <strong>inorder</strong> traversal?", draw: tree(T1),
        opts: ["H C E A P K M B D", "K C H A E P M D B", "H E P A C B D M K", "H C E A P K M D B"], a: 0,
        why: "Left subtree, node, right subtree. M has no left subtree, so M comes right after K; then D's left child B comes before D. The last option forgot that B is D's <em>left</em> child." },
      { id: "fin-m110", topic: "tr-trav", ref: "TR §4.4", q: "What is the <strong>postorder</strong> traversal?", draw: tree(T2),
        opts: ["9 1 3 2 7 5 8", "9 3 1 2 7 5 8", "2 7 5 9 1 3 8", "8 5 7 2 3 1 9"], a: 0,
        why: "Left subtree, right subtree, then the node. The root (8) is always last. The second option printed 3 before 1, which is inorder inside that subtree." },
      { id: "fin-m111", topic: "tr-trav", ref: "TR §4.5", q: "What is the <strong>breadth-first</strong> order?", draw: tree(T1),
        opts: ["K C M H A D E P B", "K C H A E P M D B", "K C M H A E P D B", "K M C D A H B P E"], a: 0,
        why: "Level by level, left to right: K / C M / H A D / E P B. D is on level 2, so it comes before E and P (level 3), even though its parent is on the right." },
      { id: "fin-m112", topic: "tr-code", ref: "TR §5.4", q: "<code>breadth_first_print</code> stores the nodes waiting to be visited in a…",
        opts: ["queue (first in, first out)", "stack (last in, first out)", "sorted Python list", "recursive call stack"], a: 0,
        why: "Nodes must come out in the order they were found, a whole level before the next. A stack would give a depth-first order." },
      { id: "fin-m113", topic: "tr-trav", ref: "TR §4.4", q: "Which traversal order should be used to <strong>destroy</strong> (free) every node of a tree?",
        opts: ["Postorder", "Preorder", "Inorder", "Breadth-first"], a: 0,
        why: "Both subtrees must be dealt with before the node that links to them, otherwise you lose access to them. That is postorder." },
      { id: "fin-m114", topic: "tr-recfn", ref: "TR §6.2", q: "With the course's <code>recursive_height</code>, what do an <strong>empty tree</strong> and a <strong>one-node tree</strong> return?",
        opts: ["0 and 1", "−1 and 0", "0 and 0", "1 and 1"], a: 0,
        why: "The base case <code>if subtree is None: return 0</code>; a single node returns 1 + max(0, 0) = 1. −1 and 0 is the \"count the links\" convention, not the course's." },
      { id: "fin-m115", topic: "bst-prop", ref: "BST §1", q: "Is this a binary search tree?", draw: tree([50, [30, 20, [40, 35, { v: 55, c: "hl" }]], [70, 60, 80]]),
        opts: ["No: 55 is in 50's left subtree but is bigger than 50", "Yes: every left child is smaller than its parent and every right child is bigger", "No: 35 should be the right child of 40", "Yes: the inorder traversal starts with the smallest value"], a: 0,
        why: "The rule applies to whole subtrees, not just parent and child. 55 is right of 40 (fine) but it is inside 50's left subtree, where every value must be less than 50." },
      { id: "fin-m116", topic: "bst-prop", ref: "BST §5", q: "You print a BST with an <strong>inorder</strong> traversal. What do you get?",
        opts: ["The values from smallest to largest", "The values in the order they were inserted", "The root first, then the values level by level", "The values from largest to smallest"], a: 0,
        why: "Inorder prints the whole left subtree (smaller values), then the node, then the whole right subtree (bigger values), at every node." },
      { id: "fin-m117", topic: "bst-insert", ref: "BST §4.1", q: "Insert 40, 20, 60, 30 into an empty BST, in that order. Where does 30 end up?",
        opts: ["Right child of 20", "Left child of 60", "Right child of 40", "Left child of 20"], a: 0,
        why: "30 &lt; 40 so go left to 20; 30 ≥ 20 so go right. That spot is empty, so 30 is 20's right child." },
      { id: "fin-m118", topic: "bst-insert", ref: "BST §4.1", q: "Insert 44, 18, 71, 9, 30, 58, 86, 25, 37, 64 into an empty BST. What is the <strong>preorder</strong> of the result?",
        opts: ["44 18 9 30 25 37 71 58 64 86", "44 18 71 9 30 58 86 25 37 64", "9 18 25 30 37 44 58 64 71 86", "44 18 9 30 25 37 71 64 58 86"], a: 0,
        why: "Draw it: 44 / 18 (9, 30 (25, 37)) / 71 (58 (right 64), 86). 64 is 58's <em>right</em> child, so 58 comes before 64. The second option is breadth-first, the third is inorder." },
      { id: "fin-m119", topic: "bst-remove", ref: "BST §7.3", q: "Remove <strong>30</strong> from this BST using the course's method. What is the preorder afterwards?", draw: tree(mA),
        opts: ["50 35 20 40 45 70 60 65 80", "50 20 40 35 45 70 60 65 80", "50 40 20 35 45 70 60 65 80", "50 45 20 40 35 70 60 65 80"], a: 0,
        why: "30 has two children. Its inorder successor: right once (40), then left as far as possible (35). 35 is a leaf, so 40's left becomes None and 35 takes 30's place." },
      { id: "fin-m120", topic: "bst-remove", ref: "BST §7.3", q: "Remove <strong>70</strong> from this BST. Which value takes 70's place?", draw: tree(mA),
        opts: ["80", "65", "60", "50"], a: 0,
        why: "Two children: right once gives 80, which has no left child, so 80 is the inorder successor. It moves up and 60 (with 65) becomes its left child. 65 would be the predecessor, which the course doesn't use." },
      { id: "fin-m121", topic: "bst-remove", ref: "BST §7.2", q: "Remove <strong>60</strong> from this BST. What happens?", draw: tree(mA),
        opts: ["70's left link now points to 65", "65 is removed too", "60 is replaced by its successor 70", "80 moves into 60's place"], a: 0,
        why: "60 has one child (65). The parent links straight to that child, so 65 becomes 70's left child." },
      { id: "fin-m122", topic: "bst-minmax", ref: "BST §6.2", q: "What is the <strong>inorder successor</strong> of 45?", draw: tree(mA),
        opts: ["50", "None: 45 has no right subtree", "40", "60"], a: 0,
        why: "45 has no right subtree, so its successor is the nearest ancestor where the path went <em>left</em>: on the way down to 45 we went left at 50. \"None if no right child\" is the classic wrong answer." },
      { id: "fin-m123", topic: "bst-minmax", ref: "BST §6.1", q: "A BST's root is 10, and its only child is a right child 15 (which has children 12 and 20). What is the minimum and where is it?",
        opts: ["10, the root", "12, a leaf", "15", "20"], a: 0,
        why: "Go left from the root until there is no left child. The root has no left child, so the root holds the minimum. The minimum is not always a leaf." },
      { id: "fin-m124", topic: "bst-runtime", ref: "BST §10.1", q: "You insert 1, 2, 3, …, n into an empty BST in that order. What is the worst-case run time of a search afterwards?",
        opts: ["<em>O</em>(n)", "<em>O</em>(log n)", "<em>O</em>(1)", "<em>O</em>(n log n)"], a: 0,
        why: "Each value goes right of the previous one, so the tree is a chain of height n: effectively a linked list. A search may visit every node." },
      { id: "fin-m125", topic: "bst-runtime", ref: "BST §10.2", q: "Why is search <em>O</em>(log n) in a <strong>relatively balanced</strong> BST?",
        opts: ["Each comparison discards one subtree, and a balanced tree has height about log<sub>2</sub> n, so at most about log<sub>2</sub> n nodes are checked", "The values are stored in sorted order in an array", "Search visits every node but each visit is O(1)", "The root always holds the middle value"], a: 0,
        why: "Search follows one path, one node per level. Each level roughly doubles the node count, so the height of a balanced tree is about log<sub>2</sub> n." },
      { id: "fin-m126", topic: "bst-search", ref: "BST §3.1", q: "Which nodes does <code>search(65)</code> look at, in order?", draw: tree(mA),
        opts: ["50, 70, 60, 65", "50, 30, 40, 45, 70, 60, 65", "65 only", "50, 70, 80, 65"], a: 0,
        why: "65 &gt; 50: right to 70. 65 &lt; 70: left to 60. 65 &gt; 60: right to 65, found. The left subtree of 50 is never examined." },
      { id: "fin-m127", topic: "bst-range", ref: "BST §8", q: "<code>print_between(33, 62)</code> (with pruning) runs on this tree. Which nodes are <strong>never visited</strong>?", draw: tree([50, [30, 20, [40, 35, 45]], [70, 60, 80]]),
        opts: ["20 and 80", "20, 30, 70 and 80", "None: every node is checked", "Only 80"], a: 0,
        why: "At 30 (below the range) only the right subtree is searched, so 20 is skipped. At 70 (above) only the left subtree is searched, so 80 is skipped. 30 and 70 themselves are visited to make those decisions." },
      { id: "fin-m128", topic: "bst-insert", ref: "BST §4.3", q: "A student writes <code>def recursive_insert(self, data): self.ins(data, self.root)</code> (with the reference sheet's <code>ins</code>). What happens after inserting 5, 3, 8 into an empty tree?",
        opts: ["The tree stays empty", "The tree is correct", "Only 8 is in the tree", "It crashes on the first insert"], a: 0,
        why: "On an empty tree <code>ins</code> returns the new node, but the wrapper never stores it in <code>self.root</code>, so the root stays None every time." },
      { id: "fin-m129", topic: "tr-code", ref: "TR §5.3", q: "How many times in total is <code>print_inorder</code> called when <code>print()</code> runs on a tree with 20 nodes?",
        opts: ["41", "20", "21", "40"], a: 0,
        why: "Once for each of the 20 nodes and once for each of the 21 empty (None) links: 2n + 1 = 41." },
    ],

    // =====================================================================
    trace: [
      { id: "fin-t101", topic: "tr-code", ref: "TR §5.2",
        code: BASE + `
    def print_preorder(self, subtree):
        if subtree is not None:
            print(subtree.data, end=" ")
            self.print_preorder(subtree.left)
            self.print_preorder(subtree.right)

t = BST()
for v in [40, 20, 60, 10, 30, 50]:
    t.insert(v)
t.print_preorder(t.root)
print()`,
        answer: ["40 20 10 30 60 50"],
        why: "Draw the tree first: 40 / 20 (10, 30) / 60 (50). Preorder: node, left, right." },
      { id: "fin-t102", topic: "tr-code", ref: "TR §5.2",
        code: BASE + `
    def print_postorder(self, subtree):
        if subtree is not None:
            self.print_postorder(subtree.left)
            self.print_postorder(subtree.right)
            print(subtree.data, end=" ")

t = BST()
for v in [40, 20, 60, 10, 30, 50]:
    t.insert(v)
t.print_postorder(t.root)
print()`,
        answer: ["10 30 20 50 60 40"],
        why: "Postorder prints a node after both its subtrees, so the root 40 comes last." },
      { id: "fin-t103", topic: "tr-code", ref: "TR §5.2",
        code: BASE + `
    def mystery(self, subtree):
        if subtree is not None:
            self.mystery(subtree.right)
            print(subtree.data, end=" ")
            self.mystery(subtree.left)

t = BST()
for v in [5, 3, 8, 1, 4]:
    t.insert(v)
t.mystery(t.root)
print()`,
        answer: ["8 5 4 3 1"],
        why: "This is inorder with the sides swapped: right subtree, node, left subtree. On a BST that prints largest to smallest." },
      { id: "fin-t104", topic: "tr-recfn", ref: "TR §6.2",
        code: BASE + `
    def recursive_height(self, subtree):
        if subtree is None:
            return 0
        return 1 + max(self.recursive_height(subtree.left),
                       self.recursive_height(subtree.right))

a = BST()
for v in [1, 2, 3, 4]:
    a.insert(v)
b = BST()
for v in [3, 1, 2, 4]:
    b.insert(v)
c = BST()
print(a.recursive_height(a.root), b.recursive_height(b.root), c.recursive_height(c.root))`,
        answer: ["4 3 0"],
        why: "1, 2, 3, 4 makes a chain of 4 nodes (height 4). 3, 1, 2, 4: 3 at the root, 1 with right child 2, and 4: the longest path 3 → 1 → 2 has 3 nodes. The empty tree has height 0." },
      { id: "fin-t105", topic: "tr-recfn", ref: "TR §6.3",
        code: BASE + `
    def leaves(self, subtree):
        if subtree is None:
            return 0
        if subtree.left is None and subtree.right is None:
            return 1
        return self.leaves(subtree.left) + self.leaves(subtree.right)

    def count(self, subtree):
        if subtree is None:
            return 0
        return 1 + self.count(subtree.left) + self.count(subtree.right)

t = BST()
for v in [50, 30, 70, 20, 40, 60]:
    t.insert(v)
print(t.leaves(t.root), t.count(t.root))
t.insert(65)
print(t.leaves(t.root), t.count(t.root))`,
        answer: ["3 6", "3 7"],
        why: "Leaves at first: 20, 40, 60. Inserting 65 makes it 60's right child: 60 stops being a leaf and 65 becomes one, so there are still 3 leaves but 7 nodes." },
      { id: "fin-t106", topic: "tr-code", ref: "TR §5.4",
        code: "import queue\n\n" + BASE + `
    def breadth_first_print(self):
        the_nodes = queue.Queue()
        if self.root is not None:
            the_nodes.put(self.root)
        while not the_nodes.empty():
            curr = the_nodes.get()
            if curr.left:
                the_nodes.put(curr.left)
            if curr.right:
                the_nodes.put(curr.right)
            print(curr.data, end=" ")

t = BST()
for v in [8, 3, 10, 1, 6, 14, 4, 7, 13]:
    t.insert(v)
t.breadth_first_print()
print()`,
        answer: ["8 3 10 1 6 14 4 7 13"],
        why: "Level by level: 8 / 3 10 / 1 6 14 / 4 7 13. 13 is 14's left child, on the same level as 4 and 7." },
      { id: "fin-t107", topic: "tr-recfn", ref: "TR §6.4",
        code: BASE + `
    def f(self, subtree):
        if subtree is None:
            return 0
        return subtree.data + max(self.f(subtree.left), self.f(subtree.right))

t = BST()
for v in [10, 5, 15, 3, 7, 20]:
    t.insert(v)
print(t.f(t.root))
print(t.f(t.root.left))`,
        answer: ["45", "12"],
        why: "f returns the largest sum along a path from the node down to a leaf. From 10: 10 + 15 + 20 = 45. From 5: 5 + 7 = 12." },
      { id: "fin-t108", topic: "bst-search", ref: "BST §3.2",
        code: BASE + `
    def search(self, data):
        curr = self.root
        while curr is not None:
            if data < curr.data:
                curr = curr.left
            elif data > curr.data:
                curr = curr.right
            else:
                return curr
        return None

t = BST()
for v in [6, 2, 9, 7]:
    t.insert(v)
print(t.search(7).data)
print(t.search(8))
print(t.search(6) is t.root)`,
        answer: ["7", "None", "True"],
        why: "<code>search</code> returns the node itself (so <code>.data</code> works), <code>None</code> when it falls off the tree, and the root node object when searching for the root's value." },
      { id: "fin-t109", topic: "bst-range", ref: "BST §8",
        code: BASE + `
    def print_recursive_between(self, subtree, min, max):
        if subtree is None:
            return
        elif subtree.data < min:
            self.print_recursive_between(subtree.right, min, max)
        elif subtree.data > max:
            self.print_recursive_between(subtree.left, min, max)
        else:
            print(subtree.data)
            self.print_recursive_between(subtree.left, min, max)
            self.print_recursive_between(subtree.right, min, max)

t = BST()
for v in [50, 30, 70, 20, 40, 60, 80]:
    t.insert(v)
t.print_recursive_between(t.root, 25, 65)`,
        answer: ["50", "30", "40", "60"],
        why: "The node is printed before its subtrees, so the output is in preorder order, not sorted. 20 is skipped (too small) and at 70 (too big) only the left subtree is searched." },
      { id: "fin-t110", topic: "tr-recfn", ref: "TR §6.4",
        code: BASE + `
    def on_level(self, subtree, k):
        if subtree is None:
            return 0
        if k == 0:
            return 1
        return self.on_level(subtree.left, k - 1) + self.on_level(subtree.right, k - 1)

t = BST()
for v in [27, 13, 49, 6, 20, 35, 58, 17, 31, 41]:
    t.insert(v)
for k in range(5):
    print(k, t.on_level(t.root, k))`,
        answer: ["0 1", "1 2", "2 4", "3 3", "4 0"],
        why: "Tree: 27 / 13 49 / 6 20 35 58 / 17 31 41. Level 3 holds 17, 31, 41. There is no level 4." },
      { id: "fin-t111", topic: "bst-insert", ref: "BST §4.3",
        code: NODE + `
    def ins(self, data, subtree):
        if subtree is None:
            print("new", data)
            return BST.Node(data)
        print("at", subtree.data)
        if data < subtree.data:
            subtree.left = self.ins(data, subtree.left)
        else:
            subtree.right = self.ins(data, subtree.right)
        return subtree

    def recursive_insert(self, data):
        self.root = self.ins(data, self.root)

t = BST()
for v in [50, 30, 70]:
    t.recursive_insert(v)
print("--")
t.recursive_insert(40)`,
        answer: ["new 50", "at 50", "new 30", "at 50", "new 70", "--", "at 50", "at 30", "new 40"],
        why: "Each insert walks the search path from the root. 40: 40 &lt; 50 go left to 30, 40 ≥ 30 go right, which is empty, so a new node is made there." },
    ],

    // =====================================================================
    fill: [
      { id: "fin-f101", topic: "bst-insert", ref: "BST §4.3", title: "Recursive insert",
        task: "Complete the reference sheet's recursive insert.",
        tpl: "def ins(self, data, subtree):\n    if subtree is None:\n        return ⟦0⟧\n    elif data < subtree.data:\n        subtree.left = self.ins(data, ⟦1⟧)\n        return subtree\n    else:\n        ⟦2⟧ = self.ins(data, subtree.right)\n        return ⟦3⟧\n\ndef recursive_insert(self, data):\n    ⟦4⟧ = self.ins(data, self.root)",
        blanks: [["BST.Node(data)", "self.Node(data)"], ["subtree.left"], ["subtree.right"], ["subtree"], ["self.root"]] },
      { id: "fin-f102", topic: "bst-search", ref: "BST §3.2", title: "Iterative search",
        task: "Complete <code>search</code>. It returns the node holding <code>data</code>, or <code>None</code>.",
        tpl: "def search(self, data):\n    curr = ⟦0⟧\n    while ⟦1⟧:\n        if data < curr.data:\n            curr = ⟦2⟧\n        elif data > curr.data:\n            curr = ⟦3⟧\n        else:\n            return ⟦4⟧\n    return None",
        blanks: [["self.root"], ["curr is not None", "curr != None", "curr"], ["curr.left"], ["curr.right"], ["curr"]] },
      { id: "fin-f103", topic: "tr-code", ref: "TR §5.4", title: "Breadth-first print",
        task: "Complete the breadth-first print using <code>queue.Queue()</code>.",
        tpl: "def breadth_first_print(self):\n    the_nodes = ⟦0⟧\n    if self.root is not None:\n        the_nodes.⟦1⟧(self.root)\n    while not the_nodes.⟦2⟧():\n        curr = the_nodes.⟦3⟧()\n        if curr.left:\n            the_nodes.put(⟦4⟧)\n        if curr.right:\n            the_nodes.put(curr.right)\n        print(curr.data, end=\" \")",
        blanks: [["queue.Queue()"], ["put"], ["empty"], ["get"], ["curr.left"]] },
      { id: "fin-f104", topic: "tr-recfn", ref: "TR §6.2", title: "Height",
        task: "Complete the course's recursive height (an empty tree has height 0).",
        tpl: "def recursive_height(self, subtree):\n    if subtree is None:\n        return ⟦0⟧\n    else:\n        return ⟦1⟧ + ⟦2⟧(self.recursive_height(subtree.left),\n                       self.recursive_height(⟦3⟧))\n\ndef height(self):\n    return self.recursive_height(⟦4⟧)",
        blanks: [["0"], ["1"], ["max"], ["subtree.right"], ["self.root"]] },
      { id: "fin-f105", topic: "tr-recfn", ref: "TR §6.3", title: "Count the leaves",
        task: "Complete the helper that counts the leaves of a binary tree.",
        tpl: "def recursive_leaves(self, subtree):\n    if subtree is None:\n        return ⟦0⟧\n    if subtree.left is None ⟦1⟧ subtree.right is None:\n        return ⟦2⟧\n    return self.recursive_leaves(⟦3⟧) + self.recursive_leaves(subtree.right)",
        blanks: [["0"], ["and"], ["1"], ["subtree.left"]] },
      { id: "fin-f106", topic: "bst-remove", ref: "BST §7.4", title: "Remove: the two-children case",
        task: "Complete <code>recursive_remove</code>. A node with two children is replaced by its <strong>inorder successor</strong>.",
        tpl: "def recursive_remove(self, data, subtree):\n    if subtree is None:\n        return None\n    if data < subtree.data:\n        subtree.left = self.recursive_remove(data, subtree.left)\n    elif data > subtree.data:\n        subtree.right = self.recursive_remove(data, subtree.right)\n    else:\n        if subtree.left is None:\n            return ⟦0⟧\n        if subtree.right is None:\n            return ⟦1⟧\n        succ = ⟦2⟧\n        while ⟦3⟧ is not None:\n            succ = succ.left\n        subtree.data = succ.data\n        subtree.right = self.recursive_remove(⟦4⟧, subtree.right)\n    return subtree",
        blanks: [["subtree.right"], ["subtree.left"], ["subtree.right"], ["succ.left"], ["succ.data"]] },
      { id: "fin-f107", topic: "bst-range", ref: "BST §8", title: "print_between with pruning",
        task: "Complete the helper so it only visits subtrees that may hold values in [min, max].",
        tpl: "def print_recursive_between(self, subtree, min, max):\n    if subtree is None:\n        return\n    elif subtree.data < min:\n        self.print_recursive_between(⟦0⟧, min, max)\n    elif subtree.data ⟦1⟧ max:\n        self.print_recursive_between(⟦2⟧, min, max)\n    else:\n        print(subtree.data)\n        self.print_recursive_between(subtree.left, min, max)\n        self.print_recursive_between(subtree.right, min, max)",
        blanks: [["subtree.right"], [">"], ["subtree.left"]] },
      { id: "fin-f108", topic: "bst-minmax", ref: "BST §6.2", title: "Inorder successor",
        task: "Complete the successor search. <code>succ</code> remembers the last node where the search went left.",
        tpl: "def inorder_successor(self, value):\n    curr = self.root\n    succ = None\n    while curr is not None and curr.data != value:\n        if value < curr.data:\n            succ = ⟦0⟧\n            curr = curr.left\n        else:\n            curr = curr.right\n    if curr is None:\n        return None\n    if curr.right is not None:\n        curr = ⟦1⟧\n        while curr.left is not None:\n            curr = ⟦2⟧\n        return curr.data\n    if succ is None:\n        return None\n    return ⟦3⟧",
        blanks: [["curr"], ["curr.right"], ["curr.left"], ["succ.data"]] },
    ],

    // =====================================================================
    sim: [
      { id: "fin-s101", topic: "tr-trav", ref: "TR §4", title: "Four traversals of a letter tree", engine: "traversal",
        params: { tree: T1, ask: ["pre", "in", "post", "bfs"] } },
      { id: "fin-s102", topic: "tr-trav", ref: "TR §4", title: "Pre-, in- and postorder", engine: "traversal",
        params: { tree: T2, ask: ["pre", "in", "post"] }, random: true },
      { id: "fin-s103", topic: "tr-height", ref: "TR §2.2", title: "Breadth-first, height and leaves", engine: "traversal",
        params: { tree: [44, [18, 9, [30, 25, 37]], [71, [58, null, 64], 86]], ask: ["bfs", "height", "leaves"] }, random: true,
        intro: "Height means the number of <strong>nodes</strong> on the longest path from the root down (the course's definition)." },
      { id: "fin-s104", topic: "tr-trav", ref: "TR §7", title: "A big tree: everything", engine: "traversal",
        params: { tree: ["R", ["G", ["B", null, "W"], ["Q", "X", "Z"]], ["T", ["L", "J", null], ["N", null, ["F", "V", "Y"]]]], ask: ["pre", "in", "post", "bfs", "height", "leaves"] } },
      { id: "fin-s105", topic: "tr-trav", ref: "TR §4.4", title: "Postorder and breadth-first", engine: "traversal",
        params: { tree: [62, [31, 14, [47, 40, 52]], [85, 73, 96]], ask: ["post", "bfs"] }, random: true },
      { id: "fin-s106", topic: "bst-insert", ref: "BST §4.1", title: "Build a BST", engine: "bst",
        params: { values: [50, 25, 75, 12, 37, 62, 87, 30, 40, 55], ask: ["pre", "bfs"], show: "final" }, random: true,
        intro: "Draw the tree after each insertion on paper, then enter the traversals." },
      { id: "fin-s107", topic: "bst-insert", ref: "BST §5", title: "Build, then check with inorder", engine: "bst",
        params: { values: [27, 13, 49, 6, 20, 35, 58, 17, 31, 41], ask: ["in", "height", "leaves"], show: "final" }, random: true },
      { id: "fin-s108", topic: "bst-remove", ref: "BST §7", title: "Insert, then remove one value", engine: "bst",
        params: { values: [44, 18, 71, 9, 30, 58, 86, 25, 37, 64], remove: [18], ask: ["pre", "bfs"], show: "final" }, random: true },
      { id: "fin-s109", topic: "bst-remove", ref: "BST §7", title: "Three removals (leaf, one child, two children)", engine: "bst",
        params: { values: [41, 20, 65, 11, 29, 50, 91, 32, 72, 99, 26, 58, 55, 62], remove: [26, 29, 41], ask: ["pre", "bfs"], show: "final" },
        intro: "Remove the values in order. Draw the tree after each removal." },
      { id: "fin-s110", topic: "bst-runtime", ref: "BST §10.1", title: "Sorted input: a degenerate tree", engine: "bst",
        params: { values: [10, 20, 30, 40, 50, 60, 70], ask: ["pre", "height"], show: "final" },
        intro: "Notice the shape you get, and what it means for search." },
      { id: "fin-s111", topic: "bst-remove", ref: "BST §7.3", title: "Remove the root", engine: "bst",
        params: { values: [70, 40, 90, 20, 55, 80, 99, 50, 60, 57], remove: [70], ask: ["pre", "in"], show: "final" }, random: true },
      { id: "fin-s112", topic: "bst-insert", ref: "BST §4.1", title: "Postorder and level order of a new BST", engine: "bst",
        params: { values: [62, 31, 85, 14, 47, 73, 96, 52, 40], ask: ["post", "bfs"], show: "final" }, random: true },
    ],

    // =====================================================================
    analyze: [
      { id: "fin-a101", topic: "bst-runtime", ref: "BST §10.2", title: "Search in a relatively balanced BST", kind: "iterative",
        wrt: "<code>n</code>, the number of nodes (a perfectly balanced tree, height <em>h</em> = log<sub>2</sub>(n+1))",
        case: "worst case: the key is not in the tree, so the search runs all the way to the bottom",
        code: `def search(self, data):
    curr = self.root
    while curr is not None:
        if data < curr.data:
            curr = curr.left
        elif data > curr.data:
            curr = curr.right
        else:
            return curr
    return None`,
        counted: `def search(self, data):
    curr = self.root              # 1
    while curr is not None:       # h + 1
        if data < curr.data:      # h
            curr = curr.left
        elif data > curr.data:    # h   (worst case: both comparisons)
            curr = curr.right     # h   (one move per level)
        else:
            return curr
    return None                   # 1`,
        tn: "4*log2(n+1) + 3", bigO: "log n",
        model: "<p><strong>Step 1.</strong> Let <em>n</em> represent the number of nodes and <em>h</em> the height of the tree. Let <em>T(n)</em> represent the number of operations <code>search</code> does in the worst case.</p><p><strong>Step 2.</strong> The loop runs once per level visited: at most <em>h</em> times. Per iteration: the loop test, up to two comparisons and one assignment. Plus 1 (<code>curr = self.root</code>), the final failed loop test, and the <code>return</code>.</p><p><strong>Step 3.</strong></p><pre>T(n) = 1 + (h + 1) + h + h + h + 1 = 4h + 3</pre><p><strong>Step 4.</strong> A perfectly balanced tree with n nodes has height h = log<sub>2</sub>(n + 1) (it holds 2<sup>h</sup> − 1 nodes), so</p><pre>T(n) = 4 log2(n + 1) + 3</pre><p><strong>Step 5.</strong> T(n) is O(log n). Each comparison discards one subtree, so only one node per level is examined.</p>",
        points: [
          { t: "Defines n (number of nodes) and T(n)", kw: ["represent|let n", "t\\(n\\)"], min: 1 },
          { t: "The loop runs at most once per level: h times", kw: ["height|level|\\bh\\b"], min: 1 },
          { t: "T(n) = 4h + 3 (or equivalent count)", kw: ["4h|4 ?h|4log|4 log"], min: 1 },
          { t: "Balanced: h ≈ log2 n (2^h − 1 nodes fit in height h)", kw: ["log", "2\\^h|double|half|halv"], min: 1 },
          { t: "Final result O(log n)", kw: ["o\\(log"], min: 1 },
        ] },
      { id: "fin-a102", topic: "bst-runtime", ref: "BST §10.1", title: "The same search in a degenerate BST", kind: "iterative",
        wrt: "<code>n</code>, the number of nodes, in a BST built by inserting 1, 2, …, n in order",
        case: "worst case: searching for n + 1",
        code: `def search(self, data):
    curr = self.root
    while curr is not None:
        if data < curr.data:
            curr = curr.left
        elif data > curr.data:
            curr = curr.right
        else:
            return curr
    return None`,
        counted: `def search(self, data):
    curr = self.root              # 1
    while curr is not None:       # n + 1
        if data < curr.data:      # n
            curr = curr.left
        elif data > curr.data:    # n
            curr = curr.right     # n
        else:
            return curr
    return None                   # 1`,
        tn: "4*n + 3", bigO: "n",
        model: "<p><strong>Step 1.</strong> Let <em>n</em> represent the number of nodes. Let <em>T(n)</em> represent the number of operations to search for n + 1.</p><p><strong>Step 2.</strong> Inserting sorted values puts each one right of the previous one, so the tree is a chain with height h = n. The search goes right at every node: the loop runs n times, each time doing the loop test, two comparisons and one assignment.</p><p><strong>Step 3.</strong></p><pre>T(n) = 1 + (n + 1) + n + n + n + 1</pre><p><strong>Step 4.</strong></p><pre>T(n) = 4n + 3</pre><p><strong>Step 5.</strong> T(n) is O(n). The tree is effectively a linked list, so the BST gives no advantage.</p>",
        points: [
          { t: "Sorted insertion makes a chain: height n", kw: ["chain|linked list|degenerate|height (is )?n|h ?= ?n"], min: 1 },
          { t: "The loop runs n times", kw: ["n times|every node|each node|all n"], min: 1 },
          { t: "T(n) = 4n + 3", kw: ["4n"], min: 1 },
          { t: "Final result O(n)", kw: ["o\\(n\\)"], min: 1 },
        ] },
      { id: "fin-a103", topic: "tr-recfn", ref: "TR §6.5", title: "Recursive height", kind: "recursive",
        wrt: "<code>n</code>, the number of nodes in the subtree",
        code: `def recursive_height(self, subtree):
    if subtree is None:
        return 0
    else:
        return 1 + max(self.recursive_height(subtree.left),
                       self.recursive_height(subtree.right))`,
        counted: `def recursive_height(self, subtree):
    if subtree is None:                 # 1
        return 0                        # 1 (base case)
    else:
        return 1 + max(                 # 3: return, +, max()
            self.recursive_height(subtree.left),    # T(L)
            self.recursive_height(subtree.right))   # T(R)
# L + R = n - 1`,
        tn: "6*n + 2", bigO: "n",
        model: "<p><strong>Variables.</strong> Let <em>n</em> represent the number of nodes in the subtree and <em>T(n)</em> the number of operations.</p><p><strong>Base case.</strong> T(0) = 2 (the comparison and the return).</p><p><strong>Recurrence.</strong> T(n) = 4 + T(L) + T(R), where L + R = n − 1 (1 comparison, return, +, max).</p><p><strong>Expansion</strong> (worst shape, a chain: L = n − 1, R = 0):</p><pre>T(n) = 4 + T(n−1) + T(0) = 6 + T(n−1)\n     = 6 + 6 + T(n−2)\n     = 6k + T(n−k)\n     = 6n + T(0)        (k = n)</pre><p><strong>Closed form.</strong> T(n) = 6n + 2. (A balanced shape gives the same: 4 + 2(6(n−1)/2 + 2) = 6n + 2.)</p><p><strong>Big-O.</strong> O(n): each node and each of the n + 1 empty links is the argument of exactly one call, and each call does constant work.</p>",
        points: [
          { t: "Base case T(0) = 2 (constant)", kw: ["t\\(0\\)"], min: 1 },
          { t: "Recurrence T(n) = 4 + T(L) + T(R) with L + R = n − 1", kw: ["t\\(l\\)|t\\(n ?- ?1\\)", "n ?- ?1"], min: 1 },
          { t: "Expands to 6k + T(n − k)", kw: ["6k|6 ?\\+ ?6"], min: 1 },
          { t: "Closed form 6n + 2", kw: ["6n"], min: 1 },
          { t: "O(n): every node visited once (2n + 1 calls)", kw: ["o\\(n\\)", "once|2n ?\\+ ?1|every node"], min: 1 },
        ] },
    ],

    // =====================================================================
    explain: [
      { id: "fin-e101", topic: "bst-runtime", ref: "BST §10.2", marks: 4,
        q: "Given a relatively balanced binary search tree, why is the <code>search()</code> function <em>O</em>(log n)?",
        points: [
          { t: "Each comparison decides left or right, and the other subtree is never examined", kw: ["left|right", "discard|eliminat|never|skip|ignore|other subtree"], min: 2 },
          { t: "Search follows one path: at most one node per level, so at most height nodes", kw: ["height|level|path"], min: 1 },
          { t: "A balanced tree's subtrees each hold about half the nodes, so the search space halves", kw: ["half|halv"], min: 1 },
          { t: "Height of a balanced tree with n nodes is about log2 n, so O(log n)", kw: ["log", "height"], min: 2 },
        ],
        model: "<p>At each node search compares the key with the node's value and moves into <em>one</em> subtree; the other subtree is never looked at. So search walks a single path from the root down, examining at most one node per level, i.e. at most <em>height</em> nodes. In a relatively balanced tree each subtree holds roughly half of the remaining nodes, so each step halves the search space, and the number of nodes doubles at each level, so a tree of n nodes has height about log<sub>2</sub> n. Therefore search does at most about log<sub>2</sub> n comparisons: O(log n).</p>" },
      { id: "fin-e102", topic: "bst-prop", ref: "BST §5", marks: 3,
        q: "Explain why an inorder traversal of a binary search tree prints the values in sorted order.",
        points: [
          { t: "Inorder prints the whole left subtree, then the node, then the whole right subtree", kw: ["left", "right", "node|root"], min: 3 },
          { t: "BST rule: everything left is smaller, everything right is bigger", kw: ["small|less", "big|great|larg"], min: 2 },
          { t: "This holds at every node/subtree (recursively)", kw: ["every|each|recurs|all subtree"], min: 1 },
        ],
        model: "<p>Inorder visits a node's entire left subtree, then the node, then its entire right subtree. In a BST every value in the left subtree is smaller than the node and every value in the right subtree is bigger, so the node is printed after all smaller values and before all bigger ones. Because the same rule holds at every node, every subtree is printed in sorted order too, and so the whole tree comes out smallest to largest.</p>" },
      { id: "fin-e103", topic: "bst-remove", ref: "BST §7.3", marks: 4, draw: tree(mA),
        q: "Describe how 30 is removed from this BST using the course's method, and draw the result. Why does the node you promote never have a left child?",
        points: [
          { t: "30 has two children, so it is replaced by its inorder successor", kw: ["successor"], min: 1 },
          { t: "Find it: right once (40), then left as far as possible (35)", kw: ["right", "left", "35"], min: 3 },
          { t: "35's parent (40) takes 35's right child (None); 35 moves into 30's place", kw: ["40", "replace|place|promot|move"], min: 2 },
          { t: "It has no left child because we went left as far as possible", kw: ["as far|no left|furthest|leftmost|all the way"], min: 1 },
        ],
        model: "<p>30 has two children, so the parent can't simply link past it. Find the inorder successor: go to the right child once (40) and then left as far as possible (35). The successor can't have a left child, because we only stopped when there was no further left child. Unhook it: its parent (40) takes its right child, which here is None. Then 35 takes 30's place. Result: 50 / 35 (20, 40 (right child 45)) / 70 (60 (right 65), 80). Preorder 50 35 20 40 45 70 60 65 80.</p>" },
      { id: "fin-e104", topic: "bst-insert", ref: "BST §4.3", marks: 3,
        q: "On the reference sheet, the recursive <code>ins(self, data, subtree)</code> returns <code>subtree</code>, and the wrapper does <code>self.root = self.ins(data, self.root)</code>. Explain why the returns and assignments are needed.",
        points: [
          { t: "Python can't change the caller's variable (no pass by reference)", kw: ["reference|can.?t change|cannot change|local|copy"], min: 1 },
          { t: "ins returns the (possibly new) root of the subtree; the base case returns the new node", kw: ["return", "new node|node\\(data\\)|root of"], min: 2 },
          { t: "Each caller re-attaches the result (subtree.left = ..., self.root = ...); otherwise the new node is lost / an empty tree stays empty", kw: ["attach|link|assign|lost|empty"], min: 1 },
        ],
        model: "<p>The new node is created at the bottom, where <code>subtree</code> is None. Assigning to the parameter <code>subtree</code> wouldn't change the parent's <code>left</code>/<code>right</code> link, because Python has no pass-by-reference. So <code>ins</code> returns the root of the subtree after insertion (the brand-new node in the base case, the same node otherwise), and every caller stores it back: <code>subtree.left = self.ins(...)</code>. The wrapper does the same with <code>self.root</code>; without it an empty tree would never get its first node.</p>" },
      { id: "fin-e105", topic: "bst-range", ref: "BST §8", marks: 3,
        q: "<code>print_between(lo, hi)</code> must \"only visit a subtree where the values may be valid\". Explain how the BST rule lets the function skip subtrees, and why that matters.",
        points: [
          { t: "Node below lo: its left subtree is even smaller, so only go right", kw: ["small|less|below", "right"], min: 2 },
          { t: "Node above hi: its right subtree is even bigger, so only go left", kw: ["big|great|above", "left"], min: 2 },
          { t: "In range: print it and search both sides", kw: ["both"], min: 1 },
          { t: "Visiting every node and filtering is O(n); pruning visits about O(log n) + the values printed in a balanced tree", kw: ["o\\(n\\)|every node|all nodes", "log|fewer|less"], min: 1 },
        ],
        model: "<p>If a node's value is less than lo, everything in its left subtree is even smaller, so none of it can be printed; only the right subtree is searched. If the value is greater than hi, the right subtree is skipped and only the left is searched. If the value is in range it is printed and both subtrees are searched. A version that visits every node and checks each value prints the right values but costs O(n); with pruning a balanced tree only follows the paths at the edges of the range plus the values printed.</p>" },
      { id: "fin-e106", topic: "tr-height", ref: "TR §2.2", marks: 3, draw: tree(T1),
        q: "Using the course's definitions, give the depth of K, the depth of B and the height of this tree, and explain the difference between depth and height.",
        points: [
          { t: "Depth of K (root) = 0, depth of B = 3", kw: ["\\b0\\b", "\\b3\\b"], min: 2 },
          { t: "Height = 4", kw: ["\\b4\\b"], min: 1 },
          { t: "Depth counts links from the root; height counts nodes from the root to the furthest leaf", kw: ["link|edge|distance", "nodes|furthest|deepest"], min: 2 },
        ],
        model: "<p>Depth is a node's distance (number of links) from the root, so K, the root, has depth 0 and B (K → M → D → B) has depth 3. Height is the total number of nodes on the path from the root to the furthest leaf: K → C → A → E has 4 nodes, so the height is 4. Height = deepest depth + 1. (A single node has height 1; an empty tree has height 0.)</p>" },
      { id: "fin-e107", topic: "tr-code", ref: "TR §5.4", marks: 3,
        q: "Why is breadth-first traversal written with a queue instead of recursion? Describe what happens to the queue as the traversal runs.",
        points: [
          { t: "Breadth-first goes level by level; recursion naturally goes depth-first", kw: ["level", "depth"], min: 1 },
          { t: "Prime the queue with the root (if not empty)", kw: ["root", "prime|put|first|start"], min: 2 },
          { t: "Repeatedly get the front node, put its non-None children at the back, print it", kw: ["front|get|dequeue", "children|left|right", "back|put|enqueue"], min: 2 },
          { t: "FIFO keeps each level before the next; stop when the queue is empty", kw: ["fifo|first in|order", "empty"], min: 1 },
        ],
        model: "<p>Recursion follows one branch to the bottom before backing up, which gives a depth-first order. Breadth-first must finish a whole level before the next. A queue (first in, first out) does that: put the root in (if the tree isn't empty); then, until the queue is empty, get the front node, put its left and right children (only if they aren't None) at the back, and print it. Children always join behind every node already waiting, so all of one level comes out before the next level.</p>" },
    ],

    // =====================================================================
    code: [
      { id: "fin-c101", topic: "bst-insert", ref: "BST §4.2", level: "Warm-up", title: "insert(data), iteratively",
        task: "<p>Write <code>insert(self, data)</code> <strong>without recursion</strong>. Smaller values go left; anything else goes right. Remember the empty tree.</p>",
        starter: NODE + `
    def insert(self, data):
        pass
`,
        hints: ["Handle <code>self.root is None</code> first: the new node becomes the root.", "Otherwise walk with <code>curr</code>. When the side you want is <code>None</code>, hang the new node there and stop."],
        rubric: ["Empty tree: sets self.root", "Goes left when data &lt; curr.data, else right", "Attaches a BST.Node at the first empty spot and stops", "O(h): one path only"],
        model: BASE,
        tests: [
          { name: "First insert sets the root", code: H + "t = BST()\nt.insert(7)\nassert t.root is not None and t.root.data == 7, 'root should hold 7'\nassert t.root.left is None and t.root.right is None" },
          { name: "Small tree has the right shape", code: H + "t = make([50, 30, 70, 20, 40, 60, 80])\nassert pre(t.root) == [50, 30, 20, 40, 70, 60, 80], f'preorder is {pre(t.root)}'" },
          { name: "Duplicates go right", code: H + "t = make([5, 5])\nassert t.root.right is not None and t.root.right.data == 5, 'a second 5 belongs in the right subtree'\nassert t.root.left is None" },
          { name: "Sorted input makes a right chain", code: H + "t = make([1, 2, 3, 4])\nn, depth = t.root, 0\nwhile n is not None:\n    assert n.left is None, 'sorted input should never go left'\n    n, depth = n.right, depth + 1\nassert depth == 4" },
          { name: "500 values: inorder is sorted", code: H + "vals = [(i * 37) % 500 for i in range(500)]\nt = make(vals)\nassert ino(t.root) == sorted(vals), 'inorder of a BST must be sorted'" },
        ] },
      { id: "fin-c102", topic: "bst-search", ref: "BST §3.3", level: "Core", title: "Recursive search",
        task: "<p>Write <code>r_search(self, data, subtree)</code> <strong>recursively</strong>, and the wrapper <code>search_recursive(self, data)</code>. Return the <strong>node</strong> holding <code>data</code>, or <code>None</code>. Only follow one path.</p>",
        starter: BASE + `
    def r_search(self, data, subtree):
        pass

    def search_recursive(self, data):
        pass
`,
        hints: ["Base cases: <code>subtree is None</code> (return None) and a match (return subtree).", "Otherwise <code>return self.r_search(data, subtree.left)</code> or the right side, depending on the comparison. Don't forget <code>return</code>."],
        rubric: ["Base case: empty subtree returns None", "Match returns the node", "Recurses into exactly one side", "Returns the recursive result"],
        mustRecurse: "r_search",
        model: BASE + `
    def r_search(self, data, subtree):
        if subtree is None:
            return None
        if data < subtree.data:
            return self.r_search(data, subtree.left)
        elif data > subtree.data:
            return self.r_search(data, subtree.right)
        return subtree

    def search_recursive(self, data):
        return self.r_search(data, self.root)
`,
        tests: [
          { name: "Empty tree", code: H + "t = BST()\nassert t.search_recursive(3) is None" },
          { name: "Finds the node", code: H + "t = make([50, 30, 70, 20, 40, 60, 80])\nn = t.search_recursive(40)\nassert n is not None and n.data == 40, 'should return the node holding 40'\nassert n is t.root.left.right, 'should return the actual node, not a copy'" },
          { name: "Not found", code: H + "t = make([50, 30, 70])\nassert t.search_recursive(65) is None" },
          { name: "Only follows one path", code: H + SPY + BAL31 + "t = BST()\nfor v in balanced(1, 31, []):\n    t.insert(Num(v))\ntouched.clear()\nn = t.search_recursive(Num(3))\nassert n is not None and n.data.v == 3\nassert len(touched) <= 5, f'search compared {len(touched)} different nodes; a height-5 tree needs at most 5'" },
        ] },
      { id: "fin-c103", topic: "tr-recfn", ref: "TR §6.2", level: "Warm-up", title: "height()",
        task: "<p>Write <code>recursive_height(self, subtree)</code> and <code>height(self)</code>. Use the course definition: the empty tree has height 0, one node has height 1.</p>",
        starter: BASE + `
    def recursive_height(self, subtree):
        pass

    def height(self):
        pass
`,
        hints: ["Empty subtree: 0.", "Otherwise <code>1 + max(...)</code> of the two subtrees' heights."],
        rubric: ["Base case returns 0", "1 + max of the two sides (not the sum)", "Wrapper starts at self.root"],
        mustRecurse: "recursive_height",
        model: BASE + `
    def recursive_height(self, subtree):
        if subtree is None:
            return 0
        return 1 + max(self.recursive_height(subtree.left),
                       self.recursive_height(subtree.right))

    def height(self):
        return self.recursive_height(self.root)
`,
        tests: [
          { name: "Empty and single", code: H + "t = BST()\nassert t.height() == 0, f'empty tree: got {t.height()}'\nt.insert(9)\nassert t.height() == 1, f'one node: got {t.height()}'" },
          { name: "Bushy tree", code: H + "t = make([50, 30, 70, 20, 40, 60, 80, 35])\nassert t.height() == 4, f'expected 4, got {t.height()}'" },
          { name: "Lopsided tree (max, not sum)", code: H + "t = make([10, 5, 20, 25, 30])\nassert t.height() == 4, f'expected 4, got {t.height()}'" },
          { name: "Chain of 300", code: H + "import sys\nsys.setrecursionlimit(5000)\nt = make(list(range(300)))\nassert t.height() == 300, f'got {t.height()}'" },
        ] },
      { id: "fin-c104", topic: "tr-recfn", ref: "TR §6.3", level: "Warm-up", title: "count_leaves()",
        task: "<p>Write <code>recursive_leaves(self, subtree)</code> and <code>count_leaves(self)</code> that return the number of leaves (nodes with no children).</p>",
        starter: BASE + `
    def recursive_leaves(self, subtree):
        pass

    def count_leaves(self):
        pass
`,
        hints: ["You need two checks: <code>subtree is None</code> → 0, and \"both children are None\" → 1.", "Otherwise add the two sides."],
        rubric: ["Empty subtree gives 0", "Leaf gives 1", "Otherwise left + right", "Works for nodes with one child"],
        mustRecurse: "recursive_leaves",
        model: BASE + `
    def recursive_leaves(self, subtree):
        if subtree is None:
            return 0
        if subtree.left is None and subtree.right is None:
            return 1
        return self.recursive_leaves(subtree.left) + self.recursive_leaves(subtree.right)

    def count_leaves(self):
        return self.recursive_leaves(self.root)
`,
        tests: [
          { name: "Empty tree", code: H + "assert BST().count_leaves() == 0" },
          { name: "One node is a leaf", code: H + "assert make([4]).count_leaves() == 1" },
          { name: "Nodes with one child", code: H + "t = make([50, 30, 70, 20, 60, 65])\nassert t.count_leaves() == 2, f'leaves are 20 and 65; got {t.count_leaves()}'" },
          { name: "Bigger tree", code: H + "t = make([50, 25, 75, 12, 37, 62, 87, 30, 40, 55])\nassert t.count_leaves() == 5, f'got {t.count_leaves()}'\nt2 = make([(i * 7) % 101 for i in range(101)])\ndef leaves(n):\n    if n is None: return 0\n    if n.left is None and n.right is None: return 1\n    return leaves(n.left) + leaves(n.right)\nassert t2.count_leaves() == leaves(t2.root)" },
        ] },
      { id: "fin-c105", topic: "bst-minmax", ref: "BST §6.1", level: "Warm-up", title: "minimum() and maximum()",
        task: "<p>Write <code>minimum(self)</code> and <code>maximum(self)</code> that return the smallest and largest <strong>value</strong> in the BST, or <code>None</code> if it is empty. Don't visit the whole tree, and don't use Python's <code>min</code>/<code>max</code>.</p>",
        starter: BASE + `
    def minimum(self):
        pass

    def maximum(self):
        pass
`,
        hints: ["The smallest value is the leftmost node: keep going left while there is a left child."],
        rubric: ["Empty tree returns None", "Follows left links only (min) / right links only (max)", "Stops when the next link is None (the min may be an internal node)", "O(h)"],
        forbid: [["\\bmin\\(|\\bmax\\(|sorted\\(", "Walk the tree; don't use min(), max() or sorted()"]],
        model: BASE + `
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
`,
        tests: [
          { name: "Empty tree", code: H + "t = BST()\nassert t.minimum() is None and t.maximum() is None" },
          { name: "Root is the minimum", code: H + "t = make([10, 15, 12, 20])\nassert t.minimum() == 10, f'got {t.minimum()}'\nassert t.maximum() == 20" },
          { name: "Typical tree", code: H + "t = make([50, 30, 70, 20, 40, 60, 80, 35])\nassert (t.minimum(), t.maximum()) == (20, 80)" },
          { name: "1000 values", code: H + "vals = [(i * 389) % 1000 for i in range(1000)]\nt = make(vals)\nassert (t.minimum(), t.maximum()) == (0, 999)" },
        ] },
      { id: "fin-c106", topic: "bst-range", ref: "BST §8", level: "Core", title: "print_between(min, max) with pruning",
        task: "<p>Write <code>print_between(self, min, max)</code> (plus a recursive helper) that prints every value <code>v</code> with <code>min &lt;= v &lt;= max</code>, one per line. Any order is fine (the model prints smallest to largest). It must <strong>only visit subtrees where values may be in range</strong>.</p>",
        starter: BASE + `
    def print_recursive_between(self, subtree, min, max):
        pass

    def print_between(self, min, max):
        pass
`,
        hints: ["Value below min → only the right subtree can help. Above max → only the left.", "In range → print it and search both sides."],
        rubric: ["Base case: empty subtree", "Below range: right side only", "Above range: left side only", "In range: print and recurse both ways", "Inclusive bounds"],
        mustRecurse: "print_recursive_between",
        model: BASE + `
    def print_recursive_between(self, subtree, min, max):
        if subtree is None:
            return
        if subtree.data < min:
            self.print_recursive_between(subtree.right, min, max)
        elif subtree.data > max:
            self.print_recursive_between(subtree.left, min, max)
        else:
            self.print_recursive_between(subtree.left, min, max)
            print(subtree.data)
            self.print_recursive_between(subtree.right, min, max)

    def print_between(self, min, max):
        self.print_recursive_between(self.root, min, max)
`,
        tests: [
          { name: "Typical range (inclusive)", code: H + "import io, contextlib\nt = make([50, 30, 70, 20, 40, 60, 80, 35, 45, 65])\nbuf = io.StringIO()\nwith contextlib.redirect_stdout(buf):\n    t.print_between(35, 65)\ngot = sorted(int(x) for x in buf.getvalue().split())\nassert got == [35, 40, 45, 50, 60, 65], f'printed {got}'" },
          { name: "Empty tree and empty range", code: H + "import io, contextlib\nbuf = io.StringIO()\nwith contextlib.redirect_stdout(buf):\n    BST().print_between(1, 9)\n    make([5, 3, 8]).print_between(6, 7)\nassert buf.getvalue().strip() == '', f'should print nothing, printed {buf.getvalue()!r}'" },
          { name: "Prunes: only needed subtrees", code: H + SPY + BAL31 + "import io, contextlib\nt = BST()\nfor v in balanced(1, 31, []):\n    t.insert(Num(v))\ntouched.clear()\nbuf = io.StringIO()\nwith contextlib.redirect_stdout(buf):\n    t.print_between(1, 3)\ngot = sorted(int(x) for x in buf.getvalue().split())\nassert got == [1, 2, 3], f'printed {got}'\nassert len(touched) <= 8, f'visited {len(touched)} nodes; with pruning about 6 are needed (a full walk visits 31)'" },
        ] },
      { id: "fin-c107", topic: "bst-minmax", ref: "BST §6.2", level: "Core", title: "inorder_successor(value)",
        task: "<p>Write <code>inorder_successor(self, value)</code>. It returns the next bigger value in the tree after <code>value</code>. Return <code>None</code> if <code>value</code> isn't in the tree or has no successor. It must work when the node has <strong>no right subtree</strong>.</p>",
        starter: BASE + `
    def inorder_successor(self, value):
        pass
`,
        hints: ["While searching for value, remember the last node where you went left.", "If the found node has a right subtree: right once, then left as far as possible. Otherwise the remembered node is the answer."],
        rubric: ["Returns None when value is missing", "Right subtree case: leftmost node of the right subtree", "No right subtree: nearest ancestor where the path went left", "Largest value returns None", "O(h)"],
        forbid: [["sorted\\(|\\.sort\\(", "Use the tree's shape, not sorting"]],
        model: BASE + `
    def inorder_successor(self, value):
        curr = self.root
        succ = None
        while curr is not None and curr.data != value:
            if value < curr.data:
                succ = curr
                curr = curr.left
            else:
                curr = curr.right
        if curr is None:
            return None
        if curr.right is not None:
            curr = curr.right
            while curr.left is not None:
                curr = curr.left
            return curr.data
        if succ is None:
            return None
        return succ.data
`,
        tests: [
          { name: "Has a right subtree", code: H + "t = make([50, 30, 70, 20, 40, 60, 80, 35, 45, 65])\nassert t.inorder_successor(30) == 35, f'got {t.inorder_successor(30)}'\nassert t.inorder_successor(50) == 60" },
          { name: "No right subtree (ancestor case)", code: H + "t = make([50, 30, 70, 20, 40, 60, 80, 35, 45, 65])\nassert t.inorder_successor(45) == 50, f'successor of 45 is 50, got {t.inorder_successor(45)}'\nassert t.inorder_successor(20) == 30\nassert t.inorder_successor(65) == 70" },
          { name: "Largest value, missing value, empty tree", code: H + "t = make([50, 30, 70])\nassert t.inorder_successor(70) is None\nassert t.inorder_successor(55) is None, 'value not in tree'\nassert BST().inorder_successor(1) is None" },
          { name: "200 values", code: H + "t = make([(i * 37) % 200 for i in range(200)])\nfor k in range(199):\n    assert t.inorder_successor(k) == k + 1, f'successor of {k} should be {k + 1}, got {t.inorder_successor(k)}'\nassert t.inorder_successor(199) is None" },
        ] },
      { id: "fin-c108", topic: "bst-prop", ref: "BST §9", level: "Stretch", title: "is_bst()",
        task: "<p>Write <code>is_bst(self)</code> that returns <code>True</code> if the tree (built by hand, maybe wrongly) obeys the BST rule at every node, assuming distinct values. Checking only each node's children is not enough.</p>",
        starter: NODE + `
    def is_bst(self):
        pass
`,
        hints: ["Pass down the range of allowed values: a helper <code>recursive_is_bst(self, subtree, lo, hi)</code>, starting with no limits (<code>None</code>).", "Going left: the upper limit becomes the node's value. Going right: the lower limit becomes the node's value."],
        rubric: ["Empty tree is a BST", "Carries lower and upper bounds down", "Checks every node against all ancestors, not just its parent", "O(n)"],
        model: NODE + `
    def is_bst(self):
        return self.recursive_is_bst(self.root, None, None)

    def recursive_is_bst(self, subtree, lo, hi):
        if subtree is None:
            return True
        if lo is not None and subtree.data <= lo:
            return False
        if hi is not None and subtree.data >= hi:
            return False
        return (self.recursive_is_bst(subtree.left, lo, subtree.data) and
                self.recursive_is_bst(subtree.right, subtree.data, hi))
`,
        tests: [
          { name: "Empty and single", code: "t = BST()\nassert t.is_bst() is True\nt.root = BST.Node(5)\nassert t.is_bst() is True" },
          { name: "Valid tree", code: "N = BST.Node\nt = BST()\nt.root = N(50, N(30, N(20), N(40, N(35), N(45))), N(70, N(60, None, N(65)), N(80)))\nassert t.is_bst() is True" },
          { name: "Child out of order", code: "N = BST.Node\nt = BST()\nt.root = N(50, N(60), N(70))\nassert t.is_bst() is False" },
          { name: "Grandchild breaks an ancestor's rule", code: "N = BST.Node\nt = BST()\nt.root = N(50, N(30, N(20), N(40, N(35), N(55))), N(70, N(60), N(80)))\nassert t.is_bst() is False, '55 is in the left subtree of 50'\nt.root = N(50, N(30), N(70, N(45), N(80)))\nassert t.is_bst() is False, '45 is in the right subtree of 50'" },
          { name: "Big valid tree", code: "N = BST.Node\ndef build(lo, hi):\n    if lo > hi: return None\n    m = (lo + hi) // 2\n    return N(m, build(lo, m - 1), build(m + 1, hi))\nt = BST()\nt.root = build(1, 2000)\nassert t.is_bst() is True" },
        ] },
      { id: "fin-c109", topic: "bst-remove", ref: "BST §7.4", level: "Stretch", title: "remove(data)",
        task: "<p>Write <code>remove(self, data)</code>. Leaf: unlink it. One child: the parent links to the child. Two children: replace it with its <strong>inorder successor</strong> (right once, then left as far as possible). If <code>data</code> isn't there, nothing changes.</p>",
        starter: BASE + `
    def remove(self, data):
        pass
`,
        hints: ["A recursive helper that returns the new root of the subtree (like <code>ins</code>) keeps the code short: <code>subtree.left = self.recursive_remove(data, subtree.left)</code>.", "Two children: find the successor, copy its data into the node, then remove the successor's value from the right subtree."],
        rubric: ["Leaf case", "One-child case (left or right)", "Two children: inorder successor replaces the node", "Successor's right child is kept", "Removing the root and a missing value both work"],
        model: BASE + `
    def remove(self, data):
        self.root = self.recursive_remove(data, self.root)

    def recursive_remove(self, data, subtree):
        if subtree is None:
            return None
        if data < subtree.data:
            subtree.left = self.recursive_remove(data, subtree.left)
        elif data > subtree.data:
            subtree.right = self.recursive_remove(data, subtree.right)
        else:
            if subtree.left is None:
                return subtree.right
            if subtree.right is None:
                return subtree.left
            succ = subtree.right
            while succ.left is not None:
                succ = succ.left
            subtree.data = succ.data
            subtree.right = self.recursive_remove(succ.data, subtree.right)
        return subtree
`,
        tests: [
          { name: "Leaf and one child", code: H + "t = make([41, 20, 65, 11, 29, 50, 91, 32, 72, 99, 26, 58, 55, 62])\nt.remove(26)\nassert pre(t.root) == [41, 20, 11, 29, 32, 65, 50, 58, 55, 62, 91, 72, 99], f'after removing leaf 26: {pre(t.root)}'\nt.remove(29)\nassert pre(t.root) == [41, 20, 11, 32, 65, 50, 58, 55, 62, 91, 72, 99], f'after removing 29 (one child): {pre(t.root)}'" },
          { name: "Two children, successor has a right child", code: H + "t = make([41, 20, 65, 11, 32, 50, 91, 72, 99, 58, 55, 62])\nt.remove(41)\nassert pre(t.root) == [50, 20, 11, 32, 65, 58, 55, 62, 91, 72, 99], f'got {pre(t.root)}'" },
          { name: "Successor is the right child itself", code: H + "t = make([60, 25, 80, 10, 40, 70, 95])\nt.remove(80)\nassert pre(t.root) == [60, 25, 10, 40, 95, 70], f'got {pre(t.root)}'" },
          { name: "Missing value, last node, empty tree", code: H + "t = make([5, 3, 8])\nt.remove(7)\nassert pre(t.root) == [5, 3, 8]\nfor v in [3, 8, 5]:\n    t.remove(v)\nassert t.root is None, 'tree should be empty'\nt.remove(1)\nassert t.root is None" },
          { name: "Remove 250 of 500", code: H + "vals = [(i * 37) % 500 for i in range(500)]\nt = make(vals)\nfor v in range(0, 500, 2):\n    t.remove(v)\nassert ino(t.root) == list(range(1, 500, 2)), 'inorder should be the odd numbers'" },
        ] },
      { id: "fin-c110", topic: "tr-code", ref: "TR §5.5", level: "Core", title: "breadth_first_list()",
        task: "<p>Write <code>breadth_first_list(self)</code> that returns a Python list of the values in breadth-first (level) order, using <code>queue.Queue()</code> like the reference sheet.</p>",
        starter: "import queue\n\n" + BASE + `
    def breadth_first_list(self):
        pass
`,
        hints: ["Copy the shape of <code>breadth_first_print</code>: prime the queue with the root, then get, put children, record.", "Return the list after the loop."],
        rubric: ["Uses a queue (FIFO)", "Never puts None in the queue", "Children added left then right", "Empty tree returns []"],
        model: "import queue\n\n" + BASE + `
    def breadth_first_list(self):
        result = []
        the_nodes = queue.Queue()
        if self.root is not None:
            the_nodes.put(self.root)
        while not the_nodes.empty():
            curr = the_nodes.get()
            if curr.left:
                the_nodes.put(curr.left)
            if curr.right:
                the_nodes.put(curr.right)
            result.append(curr.data)
        return result
`,
        tests: [
          { name: "Empty tree", code: H + "assert BST().breadth_first_list() == []" },
          { name: "Typical tree", code: H + "t = make([8, 3, 10, 1, 6, 14, 4, 7, 13])\ngot = t.breadth_first_list()\nassert got == [8, 3, 10, 1, 6, 14, 4, 7, 13], f'got {got}'" },
          { name: "Chain", code: H + "t = make([5, 4, 3, 2, 1])\nassert t.breadth_first_list() == [5, 4, 3, 2, 1]" },
          { name: "Perfect tree of 31", code: H + BAL31 + "t = make(balanced(1, 31, []))\ngot = t.breadth_first_list()\nassert got[:7] == [16, 8, 24, 4, 12, 20, 28], f'first two levels wrong: {got[:7]}'\nassert sorted(got) == list(range(1, 32))" },
        ] },
    ],
  });
})();
