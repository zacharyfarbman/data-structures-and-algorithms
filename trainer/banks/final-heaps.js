// Final bank, part 1: the bank header, heaps, AVL and 2-3 practice, complexity theory,
// and the two full mock finals. Trees/BST items are in final-trees.js (same bank id, merged).
(function () {
  // ---- shared Python snippets ----
  const MINHEAP = `class MinHeap:
    def __init__(self):
        self.data = []

    def insert(self, data):
        self.data.append(data)
        hole = len(self.data) - 1
        parent = (hole - 1) // 2
        while hole > 0 and data < self.data[parent]:
            self.data[hole] = self.data[parent]
            hole = parent
            parent = (hole - 1) // 2
        self.data[hole] = data

    def remove(self):
        if len(self.data) == 0:
            return None
        rc = self.data[0]
        last = self.data.pop()
        n = len(self.data)
        if n > 0:
            hole = 0
            child = 1
            while child < n:
                if child + 1 < n and self.data[child + 1] < self.data[child]:
                    child = child + 1
                if self.data[child] < last:
                    self.data[hole] = self.data[child]
                    hole = child
                    child = 2 * hole + 1
                else:
                    break
            self.data[hole] = last
        return rc
`;
  const HEAPIFY = `def heapify(mylist, i, size):
    largest = i
    left = 2 * i + 1
    right = 2 * i + 2
    if left < size and mylist[left] > mylist[largest]:
        largest = left
    if right < size and mylist[right] > mylist[largest]:
        largest = right
    if largest != i:
        mylist[i], mylist[largest] = mylist[largest], mylist[i]
        heapify(mylist, largest, size)

def make_heap(mylist):
    n = len(mylist)
    for i in range((n - 2) // 2, -1, -1):
        heapify(mylist, i, n)
`;
  const IS_MIN = `def _is_min_heap(a):
    return all(a[(i - 1) // 2] <= a[i] for i in range(1, len(a)))
`;
  const IS_MAX = `def _is_max_heap(a):
    return all(a[(i - 1) // 2] >= a[i] for i in range(1, len(a)))
`;
  const BST_DECL = `class BST:
    class Node:
        def __init__(self, data=None, left=None, right=None):
            self.data = data
            self.left = left
            self.right = right

    def __init__(self):
        self.root = None

    def ins(self, data, subtree):
        if subtree is None:
            return BST.Node(data)
        elif data < subtree.data:
            subtree.left = self.ins(data, subtree.left)
            return subtree
        else:
            subtree.right = self.ins(data, subtree.right)
            return subtree

    def recursive_insert(self, data):
        self.root = self.ins(data, self.root)
`;
  const BT_DECL = `class BT:
    class Node:
        def __init__(self, data=None, left=None, right=None):
            self.data = data
            self.left = left
            self.right = right

    def __init__(self):
        self.root = None
`;
  const N = (s) => s; // marker for readability

  const GA = { A: [0, 1], B: [2, 2], C: [2, 0], D: [4, 2], E: [4, 0], F: [6, 1] };
  const mockAEdges = [["A", "B", 4], ["A", "C", 2], ["B", "C", 1], ["B", "D", 5], ["C", "E", 8], ["C", "D", 9], ["D", "E", 2], ["D", "F", 6], ["E", "F", 3]];
  const mockBDijEdges = [["A", "B", 7], ["A", "C", 3], ["C", "B", 2], ["B", "D", 4], ["C", "E", 9], ["D", "E", 1], ["D", "F", 8], ["E", "F", 2], ["C", "D", 8]];
  const mockBPrimEdges = [["A", "B", 6], ["A", "C", 3], ["B", "C", 4], ["B", "D", 2], ["C", "E", 7], ["C", "D", 5], ["D", "E", 3], ["D", "F", 9], ["E", "F", 4]];

  DSA.addBank("final", {
    tab: "Final",
    title: "Final: Everything After the Midterm",
    blurb: "Graphs, trees, binary search trees, heaps and heap sort, AVL, red-black and 2-3 trees, and complexity theory. Includes every Quiz 5 (graphs) and Quiz 6 (red-black) item.",
    guides: [["07-graphs", "Graphs"], ["08-trees", "Trees"], ["09-heaps", "Heaps & Heap Sort"], ["10-bst", "Binary Search Trees"], ["11-balanced-trees", "Balanced Trees: AVL, Red-Black, 2-3"], ["12-complexity", "Complexity Theory"]],
    refCodes: { HP: "09-heaps", CX: "12-complexity", BAL: "11-balanced-trees" },
    format: [["Format", "Paper, pencil; reference sheet provided"], ["Weight", "30% of your grade"], ["Covers", "Graphs, trees, heaps, BST, AVL, red-black, 2-3 trees, complexity theory"]],
    mockMinutes: 110,
    includes: ["quiz5", "quiz6"],
    topics: [
      ["hp-pq", "Priority queues"],
      ["hp-def", "Heaps: shape, order, min vs max"],
      ["hp-array", "Heaps stored in an array"],
      ["hp-insert", "Heap insert (percolate up)"],
      ["hp-remove", "Heap remove (percolate down)"],
      ["hp-heapify", "Heapify (make heap in place)"],
      ["hp-sort", "Heap sort"],
      ["bal-avl", "AVL trees"],
      ["bal-23", "2-3 trees"],
      ["cx-decide", "Decision problems & the halting problem"],
      ["cx-pnp", "Tractable problems, P and NP"],
      ["cx-npc", "NP-complete, NP-hard & reductions"],
    ],

    // =====================================================================
    mcq: [
      // ---------------- heaps
      { id: "fin-m201", topic: "hp-array", ref: "HP §3",
        q: "A heap is stored in a Python list with the root at index 0. Which indexes hold the children of the node at index 5?",
        opts: ["11 and 12", "10 and 11", "6 and 7", "2"],
        a: 0,
        why: "Left child <code>2*5 + 1 = 11</code>, right child <code>2*5 + 2 = 12</code>. 10 and 11 come from the 1-based formulas (2i, 2i+1), which this course doesn't use; 2 is the <em>parent</em>, <code>(5 - 1) // 2</code>." },
      { id: "fin-m202", topic: "hp-array", ref: "HP §3",
        q: "In the array of a heap, what is the index of the parent of the node at index 8?",
        opts: ["3", "4", "3.5", "16"],
        a: 0,
        why: "Parent = <code>(8 - 1) // 2 = 7 // 2 = 3</code>. 4 is <code>8 // 2</code>, the 1-based formula. 3.5 is what <code>/</code> would give: list indexes must be integers, so use <code>//</code>." },
      { id: "fin-m203", topic: "hp-def", ref: "HP §2.2",
        q: "Is this tree a valid min-heap?",
        draw: { kind: "tree", tree: [4, [9, 12, 10], [6, null, 8]] },
        opts: ["No: it isn't a complete binary tree", "No: 9 is bigger than its sibling 6", "Yes", "No: 12 is on the left of 9 but bigger than it"],
        a: 0,
        why: "Heap order holds (every parent is smaller than its children), but the shape is wrong: 6 has a right child and no left child, so the bottom level isn't filled from the left. A heap must be complete. Sibling order and left/right order don't matter in a heap; that's a BST rule." },
      { id: "fin-m204", topic: "hp-insert", ref: "HP §4",
        q: "Insert 2 into this min-heap. What is the array afterwards?",
        draw: { kind: "heap", cells: [4, 7, 9, 12, 8, 10], idx: true },
        opts: ["[2, 7, 4, 12, 8, 10, 9]", "[4, 7, 2, 12, 8, 10, 9]", "[2, 4, 7, 12, 8, 10, 9]", "[2, 7, 9, 12, 8, 10, 4]"],
        a: 0,
        why: "2 starts at index 6, whose parent is index 2 (9): 2 &lt; 9, so 9 moves down. Now at index 2, parent index 0 (4): 2 &lt; 4, so 4 moves down to index 2. 2 lands at the root. Stopping after one step gives the second option; the third shifts the whole array as if it were a sorted list." },
      { id: "fin-m205", topic: "hp-remove", ref: "HP §5",
        q: "Call <code>remove()</code> once on this min-heap. What is the array afterwards?",
        draw: { kind: "heap", cells: [2, 5, 3, 9, 6, 8, 4], idx: true },
        opts: ["[3, 5, 4, 9, 6, 8]", "[5, 4, 3, 9, 6, 8]", "[4, 5, 3, 9, 6, 8]", "[3, 5, 8, 9, 6, 4]"],
        a: 0,
        why: "2 leaves; the last value, 4, must be re-placed starting at the root. The root's children are 5 and 3: the <em>smaller</em> is 3, and 3 &lt; 4, so 3 moves up. The spot (index 2) now has child 8 only, and 4 &lt; 8, so 4 goes there. Moving the left child up (second option) breaks heap order; the third option forgot to percolate down." },
      { id: "fin-m206", topic: "hp-heapify", ref: "HP §7.2",
        q: "Heapify is run on a list of 10 values. At which index is the first <code>heapify(i)</code> call made?",
        opts: ["4", "0", "5", "9"],
        a: 0,
        why: "Start at the last non-leaf, <code>(n - 2) // 2 = 4</code>, and go backwards to 0. Indexes 5 to 9 are leaves and already heaps. Starting at 0 is wrong: heapify(i) needs both subtrees of i to be heaps already." },
      { id: "fin-m207", topic: "hp-heapify", ref: "HP §7.6",
        q: "What is the run time of turning an unsorted list of <em>n</em> values into a heap <strong>with heapify</strong> (make heap in place)?",
        opts: ["<em>O</em>(n)", "<em>O</em>(n log n)", "<em>O</em>(log n)", "<em>O</em>(n<sup>2</sup>)"],
        a: 0,
        why: "Half the nodes are leaves (no work), a quarter sink at most 1 level, an eighth at most 2… which adds up to less than n. <em>O</em>(n log n) is the cost of building the heap with n separate inserts." },
      { id: "fin-m208", topic: "hp-sort", ref: "HP §8.2",
        q: "Why does in-place heap sort use a <strong>max</strong>-heap to sort into ascending order?",
        opts: [
          "Each removed value goes into the last cell of the heap (the back of the list), so the biggest values must come out first",
          "A max-heap is faster to build than a min-heap",
          "A min-heap can't be stored in an array",
          "The root of a max-heap is always at the end of the array",
        ],
        a: 0,
        why: "Removing shrinks the heap by one cell at the back, and the removed value goes there. Ascending order needs the biggest values at the back, placed first, so bigger values need higher priority. Min- and max-heaps cost exactly the same to build and both live in arrays with the root at index 0." },
      { id: "fin-m209", topic: "hp-sort", ref: "HP §9",
        q: "What is the <strong>worst-case</strong> run time of heap sort?",
        opts: ["<em>O</em>(n log n)", "<em>O</em>(n<sup>2</sup>)", "<em>O</em>(n)", "<em>O</em>(log n)"],
        a: 0,
        why: "O(n) to heapify, then n − 1 rounds that each percolate down at most log n levels. Unlike quick sort, heap sort has no bad case: it's O(n log n) every time." },
      { id: "fin-m210", topic: "hp-sort", ref: "HP §8.3",
        q: "Heap sort is sorting this list into ascending order, and the build phase just produced the max-heap shown. What is the list after the <strong>first round</strong> (swap, then percolate down)?",
        draw: { kind: "heap", cells: [9, 7, 8, 3, 5, 6], idx: true },
        opts: ["[8, 7, 6, 3, 5, 9]", "[6, 7, 8, 3, 5, 9]", "[7, 6, 8, 3, 5, 9]", "[8, 7, 9, 3, 5, 6]"],
        a: 0,
        why: "Swap the root 9 with the last heap cell (6): [6, 7, 8, 3, 5, 9]. The heap is now indexes 0–4. 6 sinks: its children are 7 and 8, the bigger is 8, so swap: [8, 7, 6, 3, 5, 9]. Index 2's children (5, 6) are outside the heap, so stop. The second option forgot to percolate down." },
      { id: "fin-m211", topic: "hp-def", ref: "HP §2.2",
        q: "Where is the <strong>largest</strong> value in a min-heap?",
        opts: ["In one of the leaves", "At the last index of the array", "At index 1 or 2", "At the root"],
        a: 0,
        why: "Every node with a child is smaller than that child, so the largest can't have children: it's a leaf. It's not necessarily the last one; siblings and cousins aren't ordered." },
      { id: "fin-m212", topic: "hp-remove", ref: "HP §5.1",
        q: "During <code>remove()</code> on a <strong>max</strong>-heap, the empty spot has children 31 and 44, and the value being re-placed is 40. What happens next?",
        opts: ["44 moves up into the spot; the spot moves down to where 44 was", "40 goes into the spot", "31 moves up into the spot", "40 swaps with 31"],
        a: 0,
        why: "In a max-heap, compare with the <em>bigger</em> child, 44. 44 &gt; 40, so 40 can't go here: 44 moves up. Moving 31 up would put 31 above 44." },
      { id: "fin-m213", topic: "hp-pq", ref: "HP §9",
        q: "What is the run time of <code>front()</code> (look at the highest-priority value) on a binary heap?",
        opts: ["<em>O</em>(1)", "<em>O</em>(log n)", "<em>O</em>(n)", "<em>O</em>(n log n)"],
        a: 0,
        why: "The highest-priority value is always the root, index 0. Removing it is O(log n), but just looking at it is O(1)." },
      { id: "fin-m214", topic: "hp-def", ref: "HP §9",
        q: "What is the run time of checking whether a given value is <em>anywhere</em> in a binary heap?",
        opts: ["<em>O</em>(n)", "<em>O</em>(log n)", "<em>O</em>(1)", "<em>O</em>(n log n)"],
        a: 0,
        why: "A heap is not a binary search tree: heap order says nothing about left vs right, so you can't choose a side. In the worst case you check every cell." },
      { id: "fin-m215", topic: "hp-array", ref: "HP §3",
        q: "This line is meant to find the parent of index <code>i</code> in a heap list. What happens when it runs with <code>i = 5</code>?",
        code: "parent = self.data[(i - 1) / 2]",
        opts: ["TypeError: list indices must be integers, not float", "It reads index 2, the correct parent", "It reads index 3", "IndexError"],
        a: 0,
        why: "<code>/</code> always gives a float in Python 3: <code>4 / 2</code> is <code>2.0</code>, and a list can't be indexed with a float. Use <code>(i - 1) // 2</code>." },
      { id: "fin-m216", topic: "hp-heapify", ref: "HP §7",
        q: "Heapify <code>[9, 4, 7, 1]</code> into a <strong>min</strong>-heap. What is the final list?",
        opts: ["[1, 4, 7, 9]", "[1, 9, 7, 4]", "[4, 1, 7, 9]", "[1, 4, 9, 7]"],
        a: 0,
        why: "n = 4, start at index 1: 4 vs child 1, swap → [9, 1, 7, 4]. heapify(0): 9 vs 1 and 7, swap with 1 → [1, 9, 7, 4]; keep sinking: 9 vs child 4, swap → [1, 4, 7, 9]. Stopping after one swap gives [1, 9, 7, 4]." },
      { id: "fin-m217", topic: "hp-pq", ref: "HP §1.1",
        q: "A priority queue is kept as a Python list sorted by priority. What is the run time of inserting a new item?",
        opts: ["<em>O</em>(n)", "<em>O</em>(1)", "<em>O</em>(log n)", "<em>O</em>(n log n)"],
        a: 0,
        why: "You can find the spot quickly, but making room means shifting the later items over: O(n). That's why heaps are used: O(log n) insert and remove." },

      // ---------------- AVL
      { id: "fin-m218", topic: "bal-avl", ref: "BAL §3.1",
        q: "In this course, how is the balance of an AVL node calculated?",
        opts: ["height of right subtree − height of left subtree", "height of left subtree − height of right subtree", "number of nodes on the right − number of nodes on the left", "depth of the node − height of the node"],
        a: 0,
        why: "Balance = height(right) − height(left) (it's on the reference sheet). So a node that leans right has a positive balance. Counting nodes is the definition of <em>perfectly</em> balanced, not height balanced." },
      { id: "fin-m219", topic: "bal-avl", ref: "BAL §3.1",
        q: "What is the balance of the root (30) of this tree?",
        draw: { kind: "tree", tree: [30, [20, 10, null], 40] },
        opts: ["−1", "+1", "0", "−2"],
        a: 0,
        why: "Left subtree (20 → 10) has height 2, right subtree (40) has height 1. Balance = right − left = 1 − 2 = −1. Still fine for an AVL tree." },
      { id: "fin-m220", topic: "bal-avl", ref: "BAL §3.3",
        q: "Insert 10, 20, 30 in that order into an empty AVL tree. What is the root afterwards?",
        opts: ["20", "10", "30", "There is no rotation, so 10 with a right chain"],
        a: 0,
        why: "After 30, node 10 has balance +2 and its right child 20 has +1: same signs, so a single (left) rotation makes 20 the root with children 10 and 30." },
      { id: "fin-m221", topic: "bal-avl", ref: "BAL §3.3",
        q: "Inserting into an AVL tree leaves a node with balance <strong>+2</strong> whose right child has balance <strong>−1</strong>. What fixes it?",
        opts: ["A double rotation (right at the child, then left at the node)", "A single left rotation at the node", "A single right rotation at the node", "A colour swap"],
        a: 0,
        why: "Different signs mean the imbalance bends (right, then left), so one rotation isn't enough: rotate the child right first to make it a straight line, then rotate the node left. Colour swaps are red-black trees." },
      { id: "fin-m222", topic: "bal-avl", ref: "BAL §3.3",
        q: "Insert 30, 10, 20 in that order into an empty AVL tree. Which picture is the result?",
        opts: ["20 with children 10 and 30", "10 with right child 20, which has right child 30", "30 with left child 10, which has right child 20", "10 with children 20 and 30"],
        a: 0,
        why: "After 20, the root 30 has balance −2 and its left child 10 has +1: the signs differ, so do a double rotation; 20 (the middle value) ends up at the root. The third option is the plain BST, before fixing." },
      { id: "fin-m223", topic: "bal-avl", ref: "BAL §3",
        q: "Why does each AVL node <strong>store</strong> its height instead of computing it when needed?",
        opts: ["Computing a subtree's height means visiting every node in it, which is O(n)", "Python can't compute heights recursively", "The height is needed to print the tree", "It saves memory"],
        a: 0,
        why: "Storing the height (the augmentation) makes every balance check O(1). Recomputing it would visit the whole subtree, O(n), and ruin the O(log n) insert. It costs memory rather than saving it." },
      { id: "fin-m224", topic: "bal-avl", ref: "BAL §3",
        q: "Is this tree a valid AVL tree?",
        draw: { kind: "tree", tree: [50, [30, 20, null], [70, 60, [80, null, 90]]] },
        opts: ["Yes: every balance is −1, 0 or +1", "No: the root has balance +2", "No: 70 has balance +2", "No: 30 has balance −2"],
        a: 0,
        why: "Balances: 50 → right height 3, left height 2 → +1. 30 → −1. 70 → right height 2, left 1 → +1. 80 → +1. Leaves 0. All within −1…+1, and it's a BST, so it's a valid AVL tree." },
      { id: "fin-m225", topic: "bal-avl", ref: "BAL §3",
        q: "What is the worst-case run time of searching an AVL tree with <em>n</em> values?",
        opts: ["<em>O</em>(log n)", "<em>O</em>(n)", "<em>O</em>(1)", "<em>O</em>(n log n)"],
        a: 0,
        why: "A height-balanced tree is at most about 44% taller than a perfectly balanced one, so its height is O(log n), even if the values were inserted in sorted order. A plain BST can be O(n) (a stick)." },

      // ---------------- 2-3 trees
      { id: "fin-m226", topic: "bal-23", ref: "BAL §7.1",
        q: "Which is a rule of 2-3 trees?",
        opts: ["All leaves are on the same level", "Every node holds exactly 2 values", "A node with 2 values has exactly 2 children", "The root is always a leaf"],
        a: 0,
        why: "A node holds 1 or 2 values; a non-leaf with 1 value has 2 children and with 2 values has 3 children; and every leaf is at the same depth. That's why a 2-3 tree is always balanced." },
      { id: "fin-m227", topic: "bal-23", ref: "BAL §7.2",
        q: "You insert 25 into the leaf <code>[20 30]</code> of a 2-3 tree. What happens to that leaf?",
        opts: ["It splits into [20] and [30], and 25 moves up into the parent", "It becomes [20 25 30]", "25 becomes a new child of the leaf", "It splits into [20 25] and [30]"],
        a: 0,
        why: "A node can't keep 3 values. Split it: the smallest and largest stay as two nodes, and the median (25) is promoted to the parent. If the parent then has 3 values, it splits too." },
      { id: "fin-m228", topic: "bal-23", ref: "BAL §7.2",
        q: "When does a 2-3 tree get one level taller?",
        opts: ["Only when the root splits", "Every time a leaf splits", "When a leaf gets 2 values", "Every third insertion"],
        a: 0,
        why: "Leaf splits push a value up into the parent, which may split too. The tree only grows when splitting reaches the root: the promoted median becomes a new root. That's how all leaves stay on one level." },
      { id: "fin-m229", topic: "bal-23", ref: "BAL §7.2",
        q: "Insert 80 into this 2-3 tree. What is the result, level by level?",
        draw: { kind: "ttt", tree: [[40], [[20]], [[60, 70]]] },
        opts: ["[40 70] / [20] [60] [80]", "[40] / [20] [60 70 80]", "[70] / [40] [80] / [20] [60]", "[40 60] / [20] [70 80]"],
        a: 0,
        why: "80 goes into the leaf [60 70], making [60 70 80]: split into [60] and [80] and promote 70 into the root, which becomes [40 70] with three children. A node can't hold 3 values, so the second option is impossible." },
      { id: "fin-m230", topic: "bal-23", ref: "BAL §7.1",
        q: "A non-leaf 2-3 node holds the values [30 60]. How many children does it have, and which values go in the middle child?",
        opts: ["3; values between 30 and 60", "2; values less than 30", "3; values greater than 60", "2; values between 30 and 60"],
        a: 0,
        why: "A node with two values has exactly three children: left (&lt; 30), middle (between 30 and 60), right (&gt; 60)." },

      // ---------------- complexity theory
      { id: "fin-m231", topic: "cx-decide", ref: "CX §2",
        q: "Is it possible to write a program that decides, for <em>any</em> program, whether it gets stuck in an infinite loop?",
        opts: ["No: the halting problem is undecidable", "Yes, but it would take exponential time", "Yes, if the computer is fast enough", "Only for programs written in Python"],
        a: 0,
        why: "Assume such a checker exists and build InfiniteCheck, which loops if its input halts and halts if its input loops. Run it on itself: both outcomes contradict themselves. So no such program can exist, at any speed." },
      { id: "fin-m232", topic: "cx-decide", ref: "CX §1.1",
        q: "Which of these is a <strong>decision problem</strong>?",
        opts: ["Is there a path from A to F with total weight at most 12?", "Find the shortest path from A to F", "Sort this list", "Print every value in the tree"],
        a: 0,
        why: "A decision problem has a yes/no answer for every input. The others produce a path, a list or output, not a yes/no." },
      { id: "fin-m233", topic: "cx-pnp", ref: "CX §4.1",
        q: "What is the class <strong>P</strong>?",
        opts: ["Decision problems that can be solved in polynomial time", "Problems whose answers can be verified in polynomial time", "Problems that can't be solved at all", "Problems that need exponential time"],
        a: 0,
        why: "P = solvable in polynomial time, O(n<sup>c</sup>). \"Verified in polynomial time\" is NP." },
      { id: "fin-m234", topic: "cx-pnp", ref: "CX §4.2",
        q: "A problem is in <strong>NP</strong> when…",
        opts: ["a proposed \"yes\" answer can be verified in polynomial time", "it cannot be solved in polynomial time", "it is not polynomial", "it can be reduced to the halting problem"],
        a: 0,
        why: "NP stands for non-deterministic polynomial time: you may not be able to <em>find</em> an answer quickly, but you can <em>check</em> one quickly. It does not mean \"not polynomial\": every P problem is also in NP." },
      { id: "fin-m235", topic: "cx-pnp", ref: "CX §4.2",
        q: "Which statement is true?",
        opts: ["Every problem in P is also in NP", "No problem in P is in NP", "Every NP problem is known to be in P", "NP problems can't be solved by any algorithm"],
        a: 0,
        why: "If you can solve it in polynomial time, you can verify an answer in polynomial time (solve it and compare). Whether every NP problem is in P is the open P vs NP question. NP problems can be solved, just maybe slowly." },
      { id: "fin-m236", topic: "cx-npc", ref: "CX §5.2",
        q: "A problem is <strong>NP-complete</strong> when…",
        opts: ["it is in NP and every NP problem can be reduced to it in polynomial time", "every NP problem can be reduced to it, but it need not be in NP", "it can be solved in polynomial time", "it is undecidable"],
        a: 0,
        why: "NP-complete = in NP + every NP problem reduces to it. The second option is NP-hard: at least as hard, but not necessarily in NP." },
      { id: "fin-m237", topic: "cx-npc", ref: "CX §5.3",
        q: "Which of these is NP-hard but <strong>not</strong> in NP?",
        opts: ["The halting problem", "Sorting a list", "Searching a sorted list", "Finding a minimum spanning tree"],
        a: 0,
        why: "The halting problem is undecidable, so it can't be in NP (nothing can verify it), yet every NP problem reduces to it. Sorting, searching and MST are all in P." },
      { id: "fin-m238", topic: "cx-npc", ref: "CX §5.2",
        q: "Someone finds a polynomial-time algorithm for one NP-complete problem. What follows?",
        opts: ["P = NP: every NP problem can be solved in polynomial time", "Only that one problem becomes easy", "The halting problem becomes decidable", "Nothing, because NP-complete problems are undecidable"],
        a: 0,
        why: "Every NP problem reduces to that problem in polynomial time. Reduce, then run the fast algorithm: every NP problem is solved in polynomial time, so P = NP. The halting problem stays undecidable either way." },
      { id: "fin-m239", topic: "cx-pnp", ref: "CX §3",
        q: "Which run time is <strong>not</strong> polynomial?",
        opts: ["<em>O</em>(2<sup>n</sup>)", "<em>O</em>(n<sup>3</sup>)", "<em>O</em>(n log n)", "<em>O</em>(n)"],
        a: 0,
        why: "Polynomial means O(n<sup>c</sup>) for a constant c. n log n is below n<sup>2</sup>, so it counts. 2<sup>n</sup> has n in the exponent: it's exponential, the mark of an intractable problem." },
      { id: "fin-m240", topic: "cx-npc", ref: "CX §5.1",
        q: "\"Problem A reduces to problem B in polynomial time\" means…",
        opts: ["any instance of A can be turned into an instance of B (and the answer back) in polynomial time, so B is at least as hard as A", "A and B have the same algorithm", "B can be solved faster than A", "A is undecidable"],
        a: 0,
        why: "A fast solution for B would give a fast solution for A: translate, solve B, translate back. So B is at least as hard as A." },
      { id: "fin-m241", topic: "cx-pnp", ref: "CX §4.2",
        q: "Subset sum: \"do some of these numbers add up to exactly <em>t</em>?\" Why is it in NP?",
        opts: ["Given a proposed subset, adding it up and comparing with t takes polynomial time", "It can be solved in polynomial time", "There are 2<sup>n</sup> subsets", "It is undecidable"],
        a: 0,
        why: "Being in NP is about <em>checking</em> a proposed yes-answer quickly. Finding one may mean trying all 2<sup>n</sup> subsets, which is why no polynomial solution is known." },
    ],

    // =====================================================================
    trace: [
      { id: "fin-t201", topic: "hp-insert", ref: "HP §4.3",
        code: MINHEAP + `
h = MinHeap()
for x in [8, 3, 6, 1]:
    h.insert(x)
    print(h.data)`,
        answer: ["[8]", "[3, 8]", "[3, 8, 6]", "[1, 3, 6, 8]"],
        why: "3 beats its parent 8 and moves to the root. 6 &gt; 3 stays at index 2. 1 starts at index 3, passes 8 (index 1) and then 3 (index 0)." },
      { id: "fin-t202", topic: "hp-remove", ref: "HP §5.3",
        code: MINHEAP + `
h = MinHeap()
for x in [5, 9, 2, 7, 4]:
    h.insert(x)
print(h.data)
print(h.remove(), h.data)
print(h.remove(), h.data)`,
        answer: ["[2, 4, 5, 9, 7]", "2 [4, 7, 5, 9]", "4 [5, 7, 9]"],
        why: "Removing 2: the last value 7 goes down from the root; the smaller child 4 moves up, then 7 lands at index 1. Removing 4: last value 9; smaller child 5 moves up and 9 goes to index 2." },
      { id: "fin-t203", topic: "hp-heapify", ref: "HP §7.5",
        code: HEAPIFY + `
nums = [2, 7, 5, 9, 1, 8]
make_heap(nums)
print(nums)`,
        answer: ["[9, 7, 8, 2, 1, 5]"],
        why: "n = 6, start at index 2: 5 vs 8 → swap. heapify(1): 7 vs 9, 1 → swap with 9. heapify(0): 2 vs 9, 8 → swap with 9; 2 vs 7, 1 → swap with 7." },
      { id: "fin-t204", topic: "hp-array", ref: "HP §3",
        code: `heap = [10, 20, 15, 40, 25, 30]
n = len(heap)
i = 4
print(heap[(i - 1) // 2])
print(2 * 1 + 1, 2 * 1 + 2)
print((n - 2) // 2)
print(heap[n // 2:])`,
        answer: ["20", "3 4", "2", "[40, 25, 30]"],
        why: "The parent of index 4 is index 1 (20). Index 1's children are 3 and 4. The last non-leaf is (6 − 2) // 2 = 2. The leaves are indexes n // 2 = 3 onwards." },
      { id: "fin-t205", topic: "hp-sort", ref: "HP §8.4",
        code: HEAPIFY + `
def heap_sort(mylist):
    make_heap(mylist)
    print(mylist)
    for last in range(len(mylist) - 1, 0, -1):
        mylist[0], mylist[last] = mylist[last], mylist[0]
        heapify(mylist, 0, last)
        if last >= 3:
            print(mylist)

data = [4, 1, 6, 3, 5]
heap_sort(data)
print(data)`,
        answer: ["[6, 5, 4, 3, 1]", "[5, 3, 4, 1, 6]", "[4, 3, 1, 5, 6]", "[1, 3, 4, 5, 6]"],
        why: "Build: [6, 5, 4, 3, 1]. Round 1: swap 6 and 1, then 1 sinks past 5 and 3: [5, 3, 4, 1, 6]. Round 2: swap 5 and 1, then 1 sinks past 4: [4, 3, 1, 5, 6]. The last two rounds aren't printed; the final list is sorted." },
      { id: "fin-t206", topic: "hp-sort", ref: "HP §8.1",
        code: MINHEAP + `
def simple_heap_sort(mylist):
    the_heap = MinHeap()
    for x in mylist:
        the_heap.insert(x)
    print(the_heap.data)
    for i in range(len(mylist)):
        mylist[i] = the_heap.remove()

nums = [30, 10, 40, 20]
simple_heap_sort(nums)
print(nums)`,
        answer: ["[10, 20, 40, 30]", "[10, 20, 30, 40]"],
        why: "The heap after four inserts is [10, 20, 40, 30] (20 climbed past 30). Removing four times gives the values smallest first: a min-heap with a second array sorts ascending, but uses extra memory." },
    ],

    // =====================================================================
    fill: [
      { id: "fin-f201", topic: "hp-array", ref: "HP §3",
        title: "Index formulas",
        task: "Complete the helpers for a heap stored in a list with the root at index 0.",
        tpl: "def left(i):\n    return ⟦0⟧\n\ndef right(i):\n    return ⟦1⟧\n\ndef parent(i):\n    return ⟦2⟧",
        blanks: [["2 * i + 1", "2*i+1", "i * 2 + 1", "1 + 2 * i"], ["2 * i + 2", "2*i+2", "i * 2 + 2", "2 + 2 * i", "2 * (i + 1)"], ["(i - 1) // 2", "(i-1)//2"]] },
      { id: "fin-f202", topic: "hp-insert", ref: "HP §4.3",
        title: "Percolate up",
        task: "Complete <code>insert</code> for a <strong>min</strong>-heap using the \"empty spot\" method from the notes.",
        tpl: "def insert(self, data):\n    self.data.append(data)\n    hole = ⟦0⟧\n    parent = (hole - 1) // 2\n    while hole > 0 and ⟦1⟧:\n        self.data[hole] = ⟦2⟧\n        hole = parent\n        parent = (hole - 1) // 2\n    self.data[hole] = data",
        blanks: [["len(self.data) - 1", "len(self.data)-1"], ["data < self.data[parent]", "self.data[parent] > data"], ["self.data[parent]"]] },
      { id: "fin-f203", topic: "hp-remove", ref: "HP §5.3",
        title: "Pick the right child",
        task: "Inside <code>remove</code> for a <strong>min</strong>-heap with <code>n</code> values: pick the child that should move up, and decide whether it moves.",
        tpl: "child = 2 * hole + 1\nwhile child < n:\n    if ⟦0⟧ and self.data[child + 1] < self.data[child]:\n        child = child + 1\n    if self.data[child] < last:\n        self.data[hole] = self.data[child]\n        hole = ⟦1⟧\n        child = ⟦2⟧\n    else:\n        break\nself.data[hole] = last",
        blanks: [["child + 1 < n", "child+1<n", "child + 1 <= n - 1"], ["child"], ["2 * hole + 1", "2*hole+1", "hole * 2 + 1"]] },
      { id: "fin-f204", topic: "hp-heapify", ref: "HP §7.5",
        title: "heapify (max-heap)",
        task: "Complete the recursive <code>heapify</code> for a max-heap stored in <code>mylist[0:size]</code>.",
        tpl: "def heapify(mylist, i, size):\n    largest = i\n    left = 2 * i + 1\n    right = 2 * i + 2\n    if left < size and mylist[left] > mylist[largest]:\n        largest = left\n    if ⟦0⟧ and mylist[right] > mylist[largest]:\n        largest = right\n    if largest != i:\n        mylist[i], mylist[largest] = ⟦1⟧\n        heapify(mylist, ⟦2⟧, size)",
        blanks: [["right < size", "right<size", "right <= size - 1"], ["mylist[largest], mylist[i]"], ["largest"]] },
      { id: "fin-f205", topic: "hp-heapify", ref: "HP §7.2",
        title: "make_heap",
        task: "Call <code>heapify</code> on every non-leaf, from the last one back to the root.",
        tpl: "def make_heap(mylist):\n    n = len(mylist)\n    for i in range(⟦0⟧, ⟦1⟧, ⟦2⟧):\n        heapify(mylist, i, n)",
        blanks: [["(n - 2) // 2", "(n-2)//2", "n // 2 - 1", "n//2-1"], ["-1"], ["-1"]] },
      { id: "fin-f206", topic: "hp-sort", ref: "HP §8.4",
        title: "heap_sort",
        task: "Complete in-place heap sort (ascending) using <code>make_heap</code> and <code>heapify</code> from the previous questions.",
        tpl: "def heap_sort(mylist):\n    ⟦0⟧\n    for last in range(len(mylist) - 1, 0, -1):\n        mylist[0], mylist[last] = ⟦1⟧\n        heapify(mylist, 0, ⟦2⟧)",
        blanks: [["make_heap(mylist)"], ["mylist[last], mylist[0]"], ["last"]] },
    ],

    // =====================================================================
    sim: [
      { id: "fin-s201", topic: "hp-insert", ref: "HP §4.2", title: "Build a min-heap by inserting (each step)", engine: "heap",
        params: { kind: "min", mode: "insert", values: [17, 8, 23, 5, 11, 2, 14], show: "each" }, random: true },
      { id: "fin-s202", topic: "hp-insert", ref: "HP §6", title: "Build a max-heap by inserting", engine: "heap",
        params: { kind: "max", mode: "insert", values: [33, 12, 48, 27, 51, 6, 40, 19] }, random: true },
      { id: "fin-s203", topic: "hp-remove", ref: "HP §5.2", title: "Three removals from a min-heap", engine: "heap",
        params: { kind: "min", mode: "remove", array: [3, 9, 5, 14, 10, 8, 7, 20, 16], count: 3, show: "each" }, random: true },
      { id: "fin-s204", topic: "hp-remove", ref: "HP §6", title: "Two removals from a max-heap", engine: "heap",
        params: { kind: "max", mode: "remove", array: [62, 45, 58, 30, 41, 12, 50, 9], count: 2, show: "each" }, random: true },
      { id: "fin-s205", topic: "hp-heapify", ref: "HP §7.4", title: "Heapify into a min-heap", engine: "heap",
        params: { kind: "min", mode: "heapify", array: [21, 14, 18, 3, 9, 12, 5, 7] }, random: true,
        intro: "<p>Draw the complete tree first, then call heapify on each non-leaf from index <code>(n−2)//2</code> back to 0.</p>" },
      { id: "fin-s206", topic: "hp-heapify", ref: "HP §7.3", title: "Heapify into a max-heap", engine: "heap",
        params: { kind: "max", mode: "heapify", array: [6, 13, 2, 17, 8, 11, 20, 4, 15] }, random: true },
      { id: "fin-s207", topic: "hp-sort", ref: "HP §8.3", title: "Heap sort: build and the first rounds", engine: "heap",
        params: { kind: "max", mode: "sort", array: [12, 31, 7, 25, 19, 40, 3, 28], count: 3 }, random: true },
      { id: "fin-s208", topic: "hp-sort", ref: "HP §8.3", title: "Heap sort: a short list, every round", engine: "heap",
        params: { kind: "max", mode: "sort", array: [5, 11, 2, 8, 14, 6], count: 5 }, random: true },
      { id: "fin-s209", topic: "hp-insert", ref: "HP §10", title: "Min-heap from a long sequence (test style)", engine: "heap",
        params: { kind: "min", mode: "insert", values: [44, 31, 12, 58, 26, 70, 9, 37, 63, 4, 18, 22], show: "each" } },
      { id: "fin-s210", topic: "hp-remove", ref: "HP §5.2", title: "Min-heap: four removals", engine: "heap",
        params: { kind: "min", mode: "remove", array: [4, 9, 12, 31, 18, 22, 37, 58, 44, 26, 63, 70], count: 4, show: "each" } },
      { id: "fin-s211", topic: "bal-avl", ref: "BAL §3.4", title: "AVL insertion with rotations", engine: "avl",
        params: { values: [15, 25, 35, 30, 32, 5, 10] }, random: true },
      { id: "fin-s212", topic: "bal-avl", ref: "BAL §3.4", title: "AVL: sorted input stays balanced", engine: "avl",
        params: { values: [10, 20, 30, 40, 50, 60, 70] } },
      { id: "fin-s213", topic: "bal-avl", ref: "BAL §3.4", title: "AVL: descending then mixed", engine: "avl",
        params: { values: [80, 70, 60, 50, 40, 30, 35, 45] }, random: true },
      { id: "fin-s214", topic: "bal-avl", ref: "BAL §3.1", title: "AVL with balances", engine: "avl",
        params: { values: [50, 20, 70, 10, 30, 25, 27], balances: true }, random: true,
        intro: "<p>Also give each node's balance (right height − left height) in preorder.</p>" },
      { id: "fin-s215", topic: "bal-avl", ref: "BAL §3.3", title: "AVL: double rotations", engine: "avl",
        params: { values: [60, 50, 40, 10, 20, 30, 55] }, random: true },
      { id: "fin-s216", topic: "bal-23", ref: "BAL §7.3", title: "2-3 tree insertion", engine: "ttt",
        params: { values: [55, 25, 75, 15, 35, 45, 65, 85, 95] }, random: true },
      { id: "fin-s217", topic: "bal-23", ref: "BAL §7.3", title: "2-3 tree: the root splits twice", engine: "ttt",
        params: { values: [30, 60, 90, 20, 10, 70, 80, 40] }, random: true },
      { id: "fin-s218", topic: "bal-23", ref: "BAL §7.3", title: "2-3 tree: descending input", engine: "ttt",
        params: { values: [90, 80, 70, 60, 50, 40, 30, 20, 10] } },
      { id: "fin-s219", topic: "bal-23", ref: "BAL §7.3", title: "2-3 tree: a long sequence (test style)", engine: "ttt",
        params: { values: [70, 60, 50, 40, 30, 20, 10, 65, 62, 15, 25, 21] }, random: true },
    ],

    // =====================================================================
    analyze: [
      { id: "fin-a201", topic: "hp-insert", ref: "HP §9",
        title: "Heap insert (worst case)",
        kind: "iterative",
        wrt: "<code>n</code>, the number of values in the heap",
        case: "worst case: the new value has the highest priority, so it climbs to the root",
        code: `def insert(self, data):
    self.data.append(data)
    hole = len(self.data) - 1
    parent = (hole - 1) // 2
    while hole > 0 and data < self.data[parent]:
        self.data[hole] = self.data[parent]
        hole = parent
        parent = (hole - 1) // 2
    self.data[hole] = data`,
        counted: `def insert(self, data):
    self.data.append(data)                  # 1
    hole = len(self.data) - 1               # 3  (len call, -, =)
    parent = (hole - 1) // 2                # 3  (-, //, =)
    while hole > 0 and data < self.data[parent]:   # 3(h + 1)  (>, and, <)
        self.data[hole] = self.data[parent]        # h
        hole = parent                               # h
        parent = (hole - 1) // 2                    # 3h
    self.data[hole] = data                  # 1
# h = number of levels climbed = log2(n) in the worst case`,
        tn: "8*log2(n) + 11",
        bigO: "log n",
        model: `<p><strong>Step 1.</strong> Let <em>n</em> represent the number of values in the heap. Let <em>h</em> represent the number of times the loop body runs; in the worst case the value climbs to the root, so <em>h</em> = log<sub>2</sub> n. Let T(n) represent the number of operations in the worst case.</p>
<p><strong>Step 2.</strong> append: 1. <code>hole = len(...) - 1</code>: 3. <code>parent = ...</code>: 3. The loop test (&gt;, and, &lt;) runs h + 1 times: 3(h + 1). The body runs h times: 1 + 1 + 3 = 5 per pass, 5h. Last line: 1.</p>
<p><strong>Step 3.</strong></p><pre>T(n) = 1 + 3 + 3 + 3(h + 1) + h + h + 3h + 1</pre>
<p><strong>Step 4.</strong></p><pre>T(n) = 8h + 11
     = 8 log2(n) + 11</pre>
<p><strong>Step 5.</strong> T(n) is O(log n).</p>`,
        points: [
          { t: "Defines n and T(n) (and the number of loop passes h)", kw: ["represent", "let"], min: 1 },
          { t: "Worst case: the value climbs to the root, h = log₂ n", kw: ["log", "root|height"], min: 2 },
          { t: "Counts the loop test h + 1 times and the body h times", kw: ["h ?\\+ ?1|\\+ ?1\\)", "body|loop"], min: 1 },
          { t: "T(n) = 8 log₂ n + 11 (or an equivalent count)", kw: ["8 ?log|8h"], min: 1 },
          { t: "Concludes O(log n)", kw: ["o\\(log ?n\\)"], min: 1 },
        ] },
      { id: "fin-a202", topic: "hp-sort", ref: "HP §8.1",
        title: "Heap sort with a heap object",
        kind: "iterative",
        wrt: "<code>n</code>, the length of <code>mylist</code>",
        case: "assume <code>insert</code> and <code>remove</code> each take at most a·log<sub>2</sub>n + b operations (a, b constants)",
        code: `def simple_heap_sort(mylist):
    the_heap = MinHeap()
    for x in mylist:
        the_heap.insert(x)
    for i in range(len(mylist)):
        mylist[i] = the_heap.remove()`,
        counted: `def simple_heap_sort(mylist):
    the_heap = MinHeap()                # 2  (call, =)
    for x in mylist:                    # n
        the_heap.insert(x)              # n(a log2(n) + b)
    for i in range(len(mylist)):        # n + 2
        mylist[i] = the_heap.remove()   # n(a log2(n) + b + 1)   (+1 for =)`,
        bigO: "n log n",
        model: `<p><strong>Step 1.</strong> Let <em>n</em> represent the number of values in <code>mylist</code>. Let T(n) represent the number of operations to sort it. Each insert or remove takes at most a·log<sub>2</sub>n + b operations.</p>
<p><strong>Step 2.</strong> Creating the heap: 2. First loop: n iterations, each one insert: n(a log n + b). Second loop: n + 2 for the loop, and each pass does one remove plus one assignment: n(a log n + b + 1).</p>
<p><strong>Step 3.</strong></p><pre>T(n) = 2 + n + n(a log2 n + b) + (n + 2) + n(a log2 n + b + 1)</pre>
<p><strong>Step 4.</strong></p><pre>T(n) = 2a·n·log2 n + (2b + 3)n + 4</pre>
<p><strong>Step 5.</strong> The dominating term is 2a·n log n, so T(n) is O(n log n). (It also uses a second array of n values; in-place heap sort avoids that.)</p>`,
        points: [
          { t: "Defines n and T(n)", kw: ["represent", "let"], min: 1 },
          { t: "Each insert/remove counted as a log n + b", kw: ["log"], min: 1 },
          { t: "Each loop multiplies by n", kw: ["n ?\\(|n\\*|n·|n times"], min: 1 },
          { t: "Simplifies to an n log n term plus lower terms", kw: ["n ?log"], min: 1 },
          { t: "Concludes O(n log n)", kw: ["o\\(n ?log ?n\\)"], min: 1 },
        ] },
    ],

    // =====================================================================
    explain: [
      { id: "fin-e201", topic: "hp-sort", ref: "HP §8.2",
        q: "Explain why in-place heap sort needs a <strong>max</strong>-heap (largest value at the root) to sort a list into <strong>ascending</strong> order.",
        marks: 3,
        points: [
          { t: "Each removal frees the last cell of the heap (the heap shrinks from the back)", kw: ["last|end|back", "shrink|free|spot|cell|position"], min: 2 },
          { t: "The removed value is placed in that cell, so values fill the list from the back", kw: ["back|end", "place|put|goes|swap"], min: 2 },
          { t: "Ascending order needs the biggest at the back first, so bigger must be higher priority: max-heap", kw: ["big|larg", "max"], min: 2 },
        ],
        model: "<p>Heap sort removes the root over and over. Each removal makes the heap one cell shorter, freeing its <strong>last</strong> cell, and the removed value is placed in that cell. So the list fills up from the <strong>back</strong> towards the front, in the order values come out. In ascending order the back holds the largest values, so the largest must come out first: larger values need higher priority, which is a <strong>max</strong>-heap. A min-heap done in place would give descending order.</p>" },
      { id: "fin-e202", topic: "hp-array", ref: "HP §3",
        q: "Why is a binary heap stored in an array instead of with linked nodes? Include how you find a node's children and parent.",
        marks: 3,
        points: [
          { t: "A heap is a complete tree, so the array has no gaps", kw: ["complete", "gap|empty|no holes|contiguous"], min: 1 },
          { t: "Children at 2i+1 and 2i+2, parent at (i−1)//2", kw: ["2i ?\\+ ?1|2 ?\\* ?i ?\\+ ?1", "\\(i ?- ?1\\) ?//? ?2|parent"], min: 2 },
          { t: "No pointers to store or nodes to allocate; adding/removing the last node is append/pop", kw: ["pointer|memory|overhead|alloc", "append|pop|end"], min: 1 },
        ],
        model: "<p>A heap is a <strong>complete</strong> binary tree, so if you write its values level by level, left to right, there are no gaps: indexes 0 to n−1. The positions follow from the index: children of i are at <code>2i+1</code> and <code>2i+2</code>, the parent at <code>(i−1)//2</code>. That removes the two pointers per node (which can take more memory than small data) and the work of creating nodes. Adding a node in the leftmost open spot is just <code>append</code>, and removing the last node is <code>pop()</code>.</p>" },
      { id: "fin-e203", topic: "hp-heapify", ref: "HP §7.6",
        q: "Heapify (make heap in place) starts at the last non-leaf and works backwards to the root. Explain why it starts there, and why building a heap this way is faster than inserting the values one by one.",
        marks: 4,
        points: [
          { t: "heapify(i) needs both subtrees of i to already be heaps", kw: ["subtree|children", "heap|already|valid"], min: 2 },
          { t: "Leaves are already heaps, so start at the last non-leaf (n−2)//2", kw: ["lea(f|ves)", "\\(n ?- ?2\\)|non-?leaf|last parent"], min: 2 },
          { t: "Going backwards guarantees children are fixed before their parent", kw: ["backward|bottom|before|reverse"], min: 1 },
          { t: "Heapify is O(n): most nodes are near the bottom and move little; n inserts are O(n log n)", kw: ["o\\(n\\)", "n ?log ?n|most|half|bottom"], min: 2 },
        ],
        model: "<p><code>heapify(i)</code> only works if both of i's subtrees are already heaps: then it just sinks the value at i. Leaves are one-node heaps, so there's nothing to do for them; the first node with children is the last non-leaf, index <code>(n−2)//2</code>. Going backwards to 0 makes sure every node's children have been fixed before the node itself. It's faster than n inserts because of where the work happens: half the nodes are leaves (no work), a quarter sink at most one level, an eighth at most two… adding up to less than n, so heapify is O(n). With insertion, the many nodes at the bottom are the ones that may climb log n levels, so n inserts are O(n log n).</p>" },
      { id: "fin-e204", topic: "hp-remove", ref: "HP §5",
        q: "Describe how <code>remove()</code> works on a min-heap, and give its run time with a reason.",
        marks: 4,
        points: [
          { t: "The root (highest priority, smallest) is removed and returned", kw: ["root", "smallest|highest|return"], min: 2 },
          { t: "The last node is taken out (keeps the tree complete); its value is re-placed from the root", kw: ["last", "complete|shape|root"], min: 2 },
          { t: "Percolate down: move up the smaller child until the value fits", kw: ["smaller|higher.priority", "child|down|percolate"], min: 2 },
          { t: "O(log n): one step per level, height is log n", kw: ["o\\(log ?n\\)|log"], min: 1 },
        ],
        model: "<p>The value to return is the root, the smallest. To keep the tree complete, the <strong>last</strong> node (rightmost on the bottom level) is taken out, and its value has to be put back somewhere. Starting with the empty spot at the root: if the value is smaller than both children of the spot, it goes there; otherwise the <strong>smaller</strong> child moves up and the spot moves down to where that child was. Repeat until the value fits (at the latest in a leaf). This is percolate down. Each step moves one level down a complete tree of height about log<sub>2</sub>n, so remove is <strong>O(log n)</strong>.</p>" },
      { id: "fin-e205", topic: "bal-avl", ref: "BAL §3.3",
        q: "In an AVL tree insertion, how do you decide whether to do a single or a double rotation? Explain with the balances of the unbalanced node and its child.",
        marks: 3,
        points: [
          { t: "A rotation is needed when a node's balance becomes +2 or −2", kw: ["\\+?2|±2|-2|two"], min: 1 },
          { t: "Same sign (node and child lean the same way): single rotation", kw: ["same", "single"], min: 2 },
          { t: "Different signs (the path bends): double rotation", kw: ["differ|opposite", "double"], min: 2 },
        ],
        model: "<p>After inserting, go back up the path updating balances (height of right − height of left). When a node reaches +2 or −2, look at the child on its heavy side. If the child's balance has the <strong>same sign</strong> (e.g. +2 and +1), the imbalance is a straight line: one <strong>single</strong> rotation at the node fixes it. If the signs are <strong>different</strong> (e.g. +2 and −1), the path bends: first rotate the child to straighten it, then rotate the node, a <strong>double</strong> rotation.</p>" },
      { id: "fin-e206", topic: "bal-avl", ref: "BAL §3",
        q: "A plain BST built from sorted input becomes a \"stick\". Explain how an AVL tree avoids this, and what that means for the run time of search.",
        marks: 3,
        points: [
          { t: "Sorted input into a BST gives a linked-list shape, O(n) search", kw: ["stick|linked|list|line", "o\\(n\\)"], min: 1 },
          { t: "AVL stores heights and keeps every balance at −1, 0 or +1, rotating when needed", kw: ["height|balance", "rotat"], min: 2 },
          { t: "Height stays O(log n), so search is O(log n)", kw: ["o\\(log ?n\\)"], min: 1 },
        ],
        model: "<p>Inserting sorted values into a plain BST sends every value to the right of the last one, so the tree is a stick and search is O(n), like a linked list. An AVL tree stores each subtree's height in its root and, after every insertion, walks back up and rotates any node whose balance (right height − left height) reaches ±2. Every node stays within −1…+1, so the tree is height balanced: at most about 44% taller than perfect, i.e. O(log n) tall, and search is <strong>O(log n)</strong> whatever the insertion order.</p>" },
      { id: "fin-e207", topic: "cx-decide", ref: "CX §2.1",
        q: "Is it possible to write a program that can check whether <em>any</em> program has an infinite loop? Explain your answer.",
        marks: 4,
        points: [
          { t: "No: this is the halting problem, which is undecidable", kw: ["no|not possible|impossible|cannot|can't", "halting|undecidable"], min: 2 },
          { t: "Assume such a checker exists (proof by contradiction)", kw: ["assume|suppose|contradiction"], min: 1 },
          { t: "Build InfiniteCheck: loops if its input halts, halts if its input loops", kw: ["loop", "terminat|halt|stop"], min: 2 },
          { t: "Give it itself as input: either answer contradicts itself, so the checker can't exist", kw: ["itself|own", "contradict"], min: 2 },
        ],
        model: "<p><strong>No.</strong> This is the halting problem, and it is undecidable. Suppose a checker existed. Use it to build <code>InfiniteCheck</code>: given a program, if that program would get stuck in an infinite loop, <code>InfiniteCheck</code> prints \"program stuck\" and terminates; if the program would terminate, <code>InfiniteCheck</code> loops forever. Now give <code>InfiniteCheck</code> itself as the input. If it loops forever, then by its own rules it terminates; if it terminates, then by its own rules it loops forever. Both are contradictions, so the assumption was wrong: no such checker can be written.</p>" },
      { id: "fin-e208", topic: "cx-pnp", ref: "CX §4",
        q: "Define the classes P and NP, and explain why every problem in P is also in NP. Give one example problem for each.",
        marks: 4,
        points: [
          { t: "P: decision problems solvable in polynomial time", kw: ["solv", "polynomial"], min: 2 },
          { t: "NP: a proposed (yes) answer can be verified in polynomial time", kw: ["verif|check"], min: 1 },
          { t: "P ⊆ NP: if you can solve it fast you can check an answer fast", kw: ["also|subset|every|⊆", "solv|check|verif"], min: 2 },
          { t: "Examples: sorting/search/shortest path (P); subset sum/TSP/SAT/colouring (NP)", kw: ["sort|search|dijkstra|path|mst|spanning", "subset|salesman|tsp|sat|colou?r|sudoku"], min: 1 },
        ],
        model: "<p><strong>P</strong> is the class of decision problems that can be <strong>solved</strong> in polynomial time, O(n<sup>c</sup>): e.g. \"is x in this list?\", sorting, shortest paths with Dijkstra, MSTs. <strong>NP</strong> (non-deterministic polynomial) is the class where a proposed \"yes\" answer can be <strong>verified</strong> in polynomial time, even if finding one may take much longer: e.g. subset sum (check a proposed subset by adding it up), travelling salesman (decision), SAT. Every P problem is in NP: to verify an answer, just solve the problem in polynomial time and compare.</p>" },
      { id: "fin-e209", topic: "cx-npc", ref: "CX §5",
        q: "What is the difference between an NP-complete problem and an NP-hard problem? Give an example of each.",
        marks: 3,
        points: [
          { t: "Both: every NP problem can be reduced (mapped) to it in polynomial time", kw: ["reduc|map", "every|all|any"], min: 2 },
          { t: "NP-complete must be in NP; NP-hard need not be", kw: ["in np|need not|doesn't|does not|not necessarily"], min: 1 },
          { t: "Examples: SAT/subset sum/TSP decision (NP-complete); halting problem/TSP optimization (NP-hard)", kw: ["sat|subset|colou?r|salesman|tsp", "halting|optimi|shortest tour"], min: 1 },
        ],
        model: "<p>Both are \"at least as hard as everything in NP\": every NP problem can be reduced to them in polynomial time (mapped to them and back). An <strong>NP-complete</strong> problem must also be <strong>in NP</strong>: a proposed answer can be checked in polynomial time (e.g. SAT, subset sum, 3-colouring, TSP decision version). An <strong>NP-hard</strong> problem doesn't have to be in NP (e.g. the halting problem, which is undecidable, or \"find the shortest tour\", whose answers can't be checked quickly).</p>" },
      { id: "fin-e210", topic: "cx-pnp", ref: "CX §3",
        q: "What do <em>tractable</em> and <em>intractable</em> mean? Why can't a faster computer make an intractable problem practical?",
        marks: 3,
        points: [
          { t: "Tractable: solvable in polynomial time", kw: ["polynomial"], min: 1 },
          { t: "Intractable: no polynomial solution known; best known is exponential (2^n, n!)", kw: ["exponential|2\\^n|2n|n!|factorial"], min: 1 },
          { t: "Exponential growth: doubling speed only adds 1 to the n you can handle", kw: ["doubl|faster|speed", "1|one|little|barely|still"], min: 2 },
        ],
        model: "<p>A <strong>tractable</strong> problem has a polynomial-time solution, O(n<sup>c</sup>). An <strong>intractable</strong> problem has no known polynomial-time solution: the best known algorithms are exponential, like O(2<sup>n</sup>). Exponential time grows so fast that hardware doesn't help: with 2<sup>n</sup> steps, a computer twice as fast only handles n + 1 in the same time. At n = 100, 2<sup>n</sup> is about 10<sup>30</sup> steps, far beyond any computer, while n<sup>2</sup> is 10,000.</p>" },
    ],

    // =====================================================================
    code: [
      { id: "fin-c201", topic: "hp-insert", ref: "HP §4.3", level: "Core",
        title: "MinHeap.insert",
        task: "<p>Write <code>insert(self, data)</code> for a min-heap stored in the list <code>self.data</code> (root at index 0). Add the value at the next free spot, then percolate it up while it is smaller than its parent.</p>",
        starter: `class MinHeap:
    def __init__(self):
        self.data = []

    def front(self):
        if len(self.data) == 0:
            return None
        return self.data[0]

    def insert(self, data):
        pass`,
        hints: ["The new spot is <code>len(self.data)</code> once you append. Its parent is <code>(i - 1) // 2</code>.", "Stop when you reach index 0 <em>or</em> the parent is not bigger than the value."],
        rubric: ["Adds the value at the end of the list", "Percolates up comparing with the parent at (i−1)//2", "Stops at the root", "O(log n)"],
        model: `class MinHeap:
    def __init__(self):
        self.data = []

    def front(self):
        if len(self.data) == 0:
            return None
        return self.data[0]

    def insert(self, data):
        self.data.append(data)
        hole = len(self.data) - 1
        parent = (hole - 1) // 2
        while hole > 0 and data < self.data[parent]:
            self.data[hole] = self.data[parent]
            hole = parent
            parent = (hole - 1) // 2
        self.data[hole] = data`,
        forbid: [["heapq", "Don't use the heapq module"], ["\\.sort\\(|sorted\\(", "Don't sort: percolate up"], ["\\.insert\\(\\s*0", "Don't shift the list"]],
        tests: [
          { name: "One value", code: "h = MinHeap()\nh.insert(5)\nassert h.data == [5], f'got {h.data}'" },
          { name: "Smaller values climb", code: "h = MinHeap()\nfor x in [12, 7, 15, 4]:\n    h.insert(x)\nassert h.data == [4, 7, 15, 12], f'expected [4, 7, 15, 12], got {h.data}'" },
          { name: "The guide's example", code: "h = MinHeap()\nfor x in [12, 7, 15, 4, 9, 20, 6, 1]:\n    h.insert(x)\nassert h.data == [1, 4, 6, 7, 9, 20, 15, 12], f'got {h.data}'" },
          { name: "Bigger value stays at the bottom", code: "h = MinHeap()\nfor x in [3, 8, 5]:\n    h.insert(x)\nh.insert(10)\nassert h.data == [3, 8, 5, 10], f'got {h.data}'" },
          { name: "500 values keep heap order", code: IS_MIN + "h = MinHeap()\nfor k in range(500):\n    h.insert((k * 37) % 501)\nassert len(h.data) == 500, 'lost values'\nassert _is_min_heap(h.data), 'heap order broken'\nassert h.front() == 0, f'front should be 0, got {h.front()}'" },
        ] },
      { id: "fin-c202", topic: "hp-remove", ref: "HP §5.3", level: "Core",
        title: "MinHeap.remove",
        task: "<p>Write <code>remove(self)</code>: remove and return the smallest value of the min-heap, or return <code>None</code> if it's empty. Take out the last value and percolate it down from the root, always moving up the <strong>smaller</strong> child.</p>",
        starter: MINHEAP.split("    def remove(self):")[0] + "    def remove(self):\n        pass\n",
        hints: ["<code>last = self.data.pop()</code> keeps the tree complete. If the list is now empty, you're done.", "The children of i are <code>2*i + 1</code> and <code>2*i + 2</code>; check that the right child exists before reading it."],
        rubric: ["Returns None on an empty heap", "Returns the root value", "Moves the last value down, choosing the smaller child", "Handles a node with only a left child", "O(log n)"],
        model: MINHEAP,
        forbid: [["heapq", "Don't use the heapq module"], ["\\.sort\\(|sorted\\(|min\\(", "Don't search or sort: percolate down"], ["pop\\(0\\)", "pop(0) is O(n) and breaks the heap"]],
        tests: [
          { name: "Empty heap", code: "h = MinHeap()\nassert h.remove() is None" },
          { name: "One value", code: "h = MinHeap()\nh.insert(4)\nassert h.remove() == 4\nassert h.data == [], f'got {h.data}'" },
          { name: "The guide's three removals", code: "h = MinHeap()\nh.data = [1, 4, 6, 7, 9, 20, 15, 12]\nassert h.remove() == 1\nassert h.data == [4, 7, 6, 12, 9, 20, 15], f'after 1st: {h.data}'\nassert h.remove() == 4\nassert h.data == [6, 7, 15, 12, 9, 20], f'after 2nd: {h.data}'\nassert h.remove() == 6\nassert h.data == [7, 9, 15, 12, 20], f'after 3rd: {h.data}'" },
          { name: "Smaller child is the right one", code: "h = MinHeap()\nh.data = [2, 5, 3, 9, 6, 8, 4]\nassert h.remove() == 2\nassert h.data == [3, 5, 4, 9, 6, 8], f'got {h.data}'" },
          { name: "Only a left child", code: "h = MinHeap()\nh.data = [1, 2, 3, 4]\nassert h.remove() == 1\nassert h.data == [2, 4, 3], f'got {h.data}'" },
          { name: "301 values come out sorted", code: "h = MinHeap()\nfor k in range(301):\n    h.insert((k * 53) % 301)\nout = [h.remove() for _ in range(301)]\nassert out == list(range(301)), 'values did not come out smallest first'\nassert h.remove() is None" },
        ] },
      { id: "fin-c203", topic: "hp-heapify", ref: "HP §7.5", level: "Core",
        title: "make_heap (max-heap in place)",
        task: "<p>Write <code>heapify(mylist, i, size)</code> (sink the value at index <code>i</code> inside <code>mylist[0:size]</code>, assuming both its subtrees are max-heaps) and <code>make_heap(mylist)</code>, which turns the whole list into a <strong>max</strong>-heap in place. Don't create a second list.</p>",
        starter: "def heapify(mylist, i, size):\n    pass\n\ndef make_heap(mylist):\n    pass",
        hints: ["Find the largest of <code>mylist[i]</code> and its children that exist (index &lt; size). If it isn't <code>i</code>, swap and heapify that child.", "make_heap: <code>for i in range((n - 2) // 2, -1, -1)</code>."],
        rubric: ["heapify swaps with the larger child and continues down", "Checks child indexes against size", "make_heap starts at (n−2)//2 and goes back to 0", "In place, O(n)"],
        model: HEAPIFY,
        forbid: [["heapq", "Don't use the heapq module"], ["\\.sort\\(|sorted\\(", "Don't sort"]],
        tests: [
          { name: "Empty and one value", code: "a = []\nmake_heap(a)\nassert a == []\nb = [7]\nmake_heap(b)\nassert b == [7]" },
          { name: "The guide's example", code: "a = [3, 9, 2, 1, 4, 8, 5, 7, 6]\nmake_heap(a)\nassert a == [9, 7, 8, 6, 4, 2, 5, 1, 3], f'got {a}'" },
          { name: "heapify sinks only within size", code: "a = [1, 9, 8, 100]\nheapify(a, 0, 3)\nassert a == [9, 1, 8, 100], f'got {a}'" },
          { name: "Sorted ascending input", code: IS_MAX + "a = list(range(1, 16))\nmake_heap(a)\nassert _is_max_heap(a), f'not a max-heap: {a}'\nassert sorted(a) == list(range(1, 16)), 'values changed'" },
          { name: "In place (same list object)", code: "a = [5, 3, 8]\nb = a\nmake_heap(a)\nassert b is a and a == [8, 3, 5], f'got {a}'" },
          { name: "1000 values", code: IS_MAX + "a = [(k * 389) % 1000 for k in range(1000)]\nmake_heap(a)\nassert _is_max_heap(a), 'not a max-heap'\nassert a[0] == 999" },
        ] },
      { id: "fin-c204", topic: "hp-sort", ref: "HP §8.4", level: "Stretch",
        title: "heap_sort",
        task: "<p>Write <code>heap_sort(mylist)</code>, which sorts the list into <strong>ascending</strong> order <strong>in place</strong> using a max-heap: build the heap, then repeatedly swap the root with the last cell of the heap and percolate down inside the smaller heap. Write any helpers you need.</p>",
        starter: "def heap_sort(mylist):\n    pass",
        hints: ["Write <code>heapify(mylist, i, size)</code> first (see the previous problem).", "<pre>for last in range(len(mylist) - 1, 0, -1):\n    swap mylist[0] and mylist[last]\n    heapify(mylist, 0, last)</pre>"],
        rubric: ["Builds a max-heap in place (heapify from (n−2)//2 down)", "Swaps the root to the end of the heap", "Shrinks the heap size each round", "No second list; O(n log n)"],
        model: HEAPIFY + `
def heap_sort(mylist):
    make_heap(mylist)
    for last in range(len(mylist) - 1, 0, -1):
        mylist[0], mylist[last] = mylist[last], mylist[0]
        heapify(mylist, 0, last)`,
        forbid: [["heapq", "Don't use the heapq module"], ["\\.sort\\(|sorted\\(", "Don't use built-in sorting"]],
        tests: [
          { name: "Empty and one value", code: "a = []\nheap_sort(a)\nassert a == []\nb = [3]\nheap_sort(b)\nassert b == [3]" },
          { name: "Guide example", code: "a = [4, 8, 2, 9, 5, 1, 7]\nheap_sort(a)\nassert a == [1, 2, 4, 5, 7, 8, 9], f'got {a}'" },
          { name: "Duplicates", code: "a = [5, 1, 5, 3, 1, 5]\nheap_sort(a)\nassert a == [1, 1, 3, 5, 5, 5], f'got {a}'" },
          { name: "Already sorted and reversed", code: "a = list(range(10))\nheap_sort(a)\nassert a == list(range(10)), f'got {a}'\nb = list(range(10, 0, -1))\nheap_sort(b)\nassert b == list(range(1, 11)), f'got {b}'" },
          { name: "In place", code: "a = [3, 1, 2]\nb = a\nheap_sort(a)\nassert b is a and a == [1, 2, 3]" },
          { name: "2000 values", code: "a = [(k * 7919) % 2003 for k in range(2000)]\nexpected = sorted(a)\nheap_sort(a)\nassert a == expected, 'not sorted'" },
        ] },
      { id: "fin-c205", topic: "hp-def", ref: "HP §10", level: "Warm-up",
        title: "is_min_heap",
        task: "<p>Write <code>is_min_heap(mylist)</code>: return <code>True</code> if the list (root at index 0) is a valid min-heap, <code>False</code> otherwise. Empty and one-value lists are heaps.</p>",
        starter: "def is_min_heap(mylist):\n    pass",
        hints: ["Every node except the root must be ≥ its parent at <code>(i - 1) // 2</code>.", "Or: check every parent against the children that exist."],
        rubric: ["Checks every parent/child pair", "Doesn't read past the end of the list", "Empty list is True", "O(n)"],
        model: `def is_min_heap(mylist):
    for i in range(1, len(mylist)):
        if mylist[i] < mylist[(i - 1) // 2]:
            return False
    return True`,
        forbid: [["\\.sort\\(|sorted\\(", "Sorting doesn't tell you if it's a heap"]],
        tests: [
          { name: "Empty and one", code: "assert is_min_heap([]) is True\nassert is_min_heap([4]) is True" },
          { name: "Valid heap with unordered siblings", code: "assert is_min_heap([2, 7, 4, 9, 8, 6]) is True" },
          { name: "Broken at the bottom", code: "assert is_min_heap([2, 7, 4, 9, 8, 3]) is False" },
          { name: "Broken only at a right child", code: "assert is_min_heap([5, 6, 4]) is False" },
          { name: "Sorted list is a min-heap", code: "assert is_min_heap(list(range(100))) is True" },
          { name: "Large invalid", code: "a = list(range(1000))\na[999] = -1\nassert is_min_heap(a) is False" },
        ] },
      { id: "fin-c206", topic: "hp-remove", ref: "HP §5", level: "Core",
        title: "k_smallest with a heap",
        task: "<p>Using the <code>MinHeap</code> class given in the starter, write <code>k_smallest(mylist, k)</code>: return a new list of the <code>k</code> smallest values of <code>mylist</code> in ascending order. If <code>k</code> is larger than the list, return all the values in ascending order. Don't change <code>mylist</code>.</p>",
        starter: MINHEAP + "\n\ndef k_smallest(mylist, k):\n    pass",
        hints: ["Insert every value into a MinHeap, then remove <code>k</code> times.", "Stop early if the heap runs out of values."],
        rubric: ["Builds a heap from the values", "Removes k times (or until empty)", "Leaves mylist unchanged", "O(n log n)"],
        model: MINHEAP + `

def k_smallest(mylist, k):
    the_heap = MinHeap()
    for x in mylist:
        the_heap.insert(x)
    result = []
    while len(result) < k and len(the_heap.data) > 0:
        result.append(the_heap.remove())
    return result`,
        forbid: [["heapq", "Don't use the heapq module"], ["\\.sort\\(|sorted\\(", "Use the heap, not sorting"], ["min\\(", "Use the heap, not min()"]],
        tests: [
          { name: "Basic", code: "assert k_smallest([9, 4, 7, 1, 8], 3) == [1, 4, 7]" },
          { name: "k = 0 and empty list", code: "assert k_smallest([3, 2], 0) == []\nassert k_smallest([], 4) == []" },
          { name: "k bigger than the list", code: "assert k_smallest([5, 2, 9], 10) == [2, 5, 9]" },
          { name: "List unchanged", code: "a = [6, 1, 5]\nk_smallest(a, 2)\nassert a == [6, 1, 5], f'mylist changed to {a}'" },
          { name: "Duplicates", code: "assert k_smallest([4, 1, 4, 1, 2], 4) == [1, 1, 2, 4]" },
          { name: "1000 values", code: "a = [(k * 613) % 1000 for k in range(1000)]\nassert k_smallest(a, 10) == list(range(10))" },
        ] },
    ],

    // =====================================================================
    mock: [
      {
        id: "fin-mockA", title: "Mock Final · A", minutes: 110,
        parts: [
          { name: "Part A · Graphs", items: [
            { q: "<p>Use <strong>Dijkstra's algorithm</strong> to find the shortest path from <strong>A</strong> to every other vertex of this undirected graph. Show the table (vertex, shortest distance, previous vertex, known) and the order in which vertices become known.</p>",
              draw: { kind: "graph", nodes: GA, edges: mockAEdges, directed: false }, marks: 8,
              rubric: [{ t: "Order known: A, C, B, D, E, F", m: 2 }, { t: "Distances: A 0, B 3, C 2, D 8, E 10, F 13", m: 3 }, { t: "Previous: B←C, C←A, D←B, E←C, F←E", m: 2 }, { t: "Shows updates (e.g. B 4 → 3 via C; D 11 → 8 via B; F 14 → 13 via E)", m: 1 }],
              model: "<table><tr><th>Vertex</th><th>Distance</th><th>Previous</th></tr><tr><td>A</td><td>0</td><td>-</td></tr><tr><td>B</td><td>3</td><td>C</td></tr><tr><td>C</td><td>2</td><td>A</td></tr><tr><td>D</td><td>8</td><td>B</td></tr><tr><td>E</td><td>10</td><td>C</td></tr><tr><td>F</td><td>13</td><td>E</td></tr></table><p>Known in the order A, C, B, D, E, F. Expanding A: B = 4, C = 2. C: B 4 → 3, D = 11, E = 10. B: D 11 → 8. D: E stays 10 (8 + 2 is not better), F = 14. E: F 14 → 13.</p>" },
            { q: "<p>Use <strong>Kruskal's algorithm</strong> to find a minimum spanning tree of the same graph. List the edges in the order they are added, any edges you skip and why, and the total weight.</p>",
              draw: { kind: "graph", nodes: GA, edges: mockAEdges, directed: false }, marks: 6,
              rubric: [{ t: "Edges sorted by weight and considered in that order", m: 1 }, { t: "Added: (B,C) 1, (A,C) 2, (D,E) 2, (E,F) 3, (B,D) 5", m: 3 }, { t: "(A,B) 4 skipped: A and B already connected (cycle)", m: 1 }, { t: "Total weight 13, with 5 edges = vertices − 1", m: 1 }],
              model: "<p>Sorted: (B,C) 1, (A,C) 2, (D,E) 2, (E,F) 3, (A,B) 4, (B,D) 5, (D,F) 6, (C,E) 8, (C,D) 9. Add (B,C), (A,C), (D,E), (E,F). Skip (A,B): A and B are already in the same set. Add (B,D): now all 6 vertices are connected with 5 edges, so stop. Total = 1 + 2 + 2 + 3 + 5 = <strong>13</strong>.</p>" },
          ]},
          { name: "Part B · Trees", items: [
            { q: "<p>Insert 45, 25, 70, 10, 35, 60, 80, 30, 40, 65 in that order into an empty <strong>binary search tree</strong>. Draw the final tree, then list its preorder, inorder, postorder and breadth-first traversals, and its height.</p>", marks: 8,
              rubric: [{ t: "Correct tree: 45; 25 (10, 35 (30, 40)); 70 (60 (–, 65), 80)", m: 3 }, { t: "Preorder 45 25 10 35 30 40 70 60 65 80", m: 1 }, { t: "Inorder 10 25 30 35 40 45 60 65 70 80", m: 1 }, { t: "Postorder 10 30 40 35 25 65 60 80 70 45", m: 1 }, { t: "Breadth-first 45 25 70 10 35 60 80 30 40 65", m: 1 }, { t: "Height 4", m: 1 }],
              model: "<p>Root 45. Left: 25 with children 10 and 35; 35 has children 30 and 40. Right: 70 with children 60 and 80; 60 has a right child 65.</p><p>Preorder: 45 25 10 35 30 40 70 60 65 80<br>Inorder: 10 25 30 35 40 45 60 65 70 80<br>Postorder: 10 30 40 35 25 65 60 80 70 45<br>Breadth-first: 45 25 70 10 35 60 80 30 40 65<br>Height: 4 (e.g. 45 → 25 → 35 → 30).</p>" },
            { q: "<p>From the tree in the previous question, remove <strong>25</strong> and then <strong>70</strong>. Draw the tree after each removal and say which case each removal is.</p>", marks: 4,
              rubric: [{ t: "25 has two children: replaced by its inorder successor 30", m: 2 }, { t: "70 has two children: replaced by its inorder successor 80 (80 has no left child)", m: 2 }],
              model: "<p>Remove 25 (two children): inorder successor = right once (35), then left as far as possible → 30. 30 takes 25's place; 35 keeps only 40. Preorder: 45 30 10 35 40 70 60 65 80.</p><p>Remove 70 (two children): successor = right once (80), no left child → 80. 80 takes 70's place with left child 60 (→ 65). Preorder: 45 30 10 35 40 80 60 65.</p>" },
            { q: "<p>Insert 15, 25, 35, 30, 32, 5, 10 in that order into an empty <strong>AVL tree</strong>. Draw the tree after each insertion that needs a rotation, name the rotation, and draw the final tree with every node's balance.</p>", marks: 8,
              rubric: [{ t: "35: single left rotation at 15 (25 becomes root)", m: 2 }, { t: "32: double rotation at 35 (left at 30, right at 35); 32 moves up", m: 2 }, { t: "10: double rotation at 15 (left at 5, right at 15); 10 moves up", m: 2 }, { t: "Final tree: 25; 10 (5, 15); 32 (30, 35), all balances 0", m: 2 }],
              model: "<p>Insert 35: 15 has balance +2, child 25 has +1 (same sign) → single left rotation: 25 (15, 35). Insert 30: no rotation. Insert 32: 35 has −2, its left child 30 has +1 (different signs) → double rotation, 32 moves up: 25 (15, 32 (30, 35)). Insert 5: no rotation. Insert 10: 15 has −2, its left child 5 has +1 → double rotation, 10 moves up.</p><p>Final: 25 with children 10 (5, 15) and 32 (30, 35). Preorder 25 10 5 15 32 30 35; every balance is 0.</p>" },
            { q: "<p>Insert 50, 40, 30, 60, 70, 65 in that order into an empty <strong>red-black tree</strong>. Draw the tree after each insertion and say what fix (if any) was applied.</p>", marks: 8,
              rubric: [{ t: "30: G=50, P=40, C=30, PS black, straight line → single rotation; 40 black, 50 red", m: 2 }, { t: "60: PS 30 red → colour swap; root 40 turned back to black", m: 2 }, { t: "70: PS black, straight line → single rotation at 50; 60 black, 50 red", m: 2 }, { t: "65: PS 50 red → colour swap: 60 red, 50 and 70 black. Final preorder 40 30 60r 50 70 65r", m: 2 }],
              model: "<p>50: root, black. 40: red under a black parent, fine. 30: two reds (40 → 30); PS is null (black); 50 → 40 → 30 is a straight line → single right rotation at 50, then 40 black, 50 red: 40 (30r, 50r). 60: two reds (50 → 60), PS = 30 red → colour swap: 40 red, 30 and 50 black; the root is red, so make it black. 70: two reds (60 → 70), PS null (black), straight line → left rotation at 50; 60 black, 50 red: 40 (30, 60 (50r, 70r)). 65: two reds (70 → 65), PS = 50 red → colour swap: 60 red, 50 and 70 black. 40 is black, so no more fixes.</p><p>Final preorder (r = red): 40 30 60r 50 70 65r.</p>" },
            { q: "<p>Insert 55, 25, 75, 15, 35, 45, 65, 85, 95 in that order into an empty <strong>2-3 tree</strong>. Draw the tree after every split and the final tree.</p>", marks: 6,
              rubric: [{ t: "75: [25 55 75] splits, 55 becomes the root", m: 1 }, { t: "35: [15 25 35] splits, 25 moves up: [25 55]", m: 1 }, { t: "85: [65 75 85] splits, 75 moves up, the root [25 55 75] splits, 55 is the new root", m: 2 }, { t: "Final: [55] / [25] [75] / [15] [35 45] [65] [85 95]", m: 2 }],
              model: "<p>55, 25 → [25 55]. 75 → [25 55 75] splits: root [55], leaves [25] [75]. 15 → [15 25]. 35 → [15 25 35] splits, 25 up: [25 55] / [15] [35] [75]. 45 → [35 45]. 65 → [65 75]. 85 → [65 75 85] splits, 75 up → root [25 55 75] splits, 55 up as a new root: [55] / [25] [75] / [15] [35 45] [65] [85]. 95 → [85 95].</p><p>Final: <strong>[55] / [25] [75] / [15] [35 45] [65] [85 95]</strong>. All leaves are on the same level.</p>" },
          ]},
          { name: "Part C · Heaps", items: [
            { q: "<p>Create a <strong>min-heap</strong> (smaller value, higher priority) by inserting 18, 9, 27, 4, 12, 30, 2 in that order. Draw the heap after each insertion and give the final array. Then call <code>remove()</code> twice and give the array after each removal.</p>", marks: 8,
              rubric: [{ t: "Arrays after inserts: [18], [9, 18], [9, 18, 27], [4, 9, 27, 18], [4, 9, 27, 18, 12], [4, 9, 27, 18, 12, 30], [2, 9, 4, 18, 12, 30, 27]", m: 4 }, { t: "Remove 2: last value 27 percolates down → [4, 9, 27, 18, 12, 30]", m: 2 }, { t: "Remove 4: last value 30 percolates down → [9, 12, 27, 18, 30]", m: 2 }],
              model: "<p>Inserts: [18] → [9, 18] → [9, 18, 27] → [4, 9, 27, 18] (4 climbs past 18 and 9) → [4, 9, 27, 18, 12] → [4, 9, 27, 18, 12, 30] → [2, 9, 4, 18, 12, 30, 27] (2 climbs past 27 and 4).</p><p>Remove 2: 27 is re-placed from the root; the smaller child 4 moves up; then 27's spot has child 30 only, and 27 &lt; 30: [4, 9, 27, 18, 12, 30]. Remove 4: 30 is re-placed; 9 moves up, then 12 (smaller of 18 and 12) moves up; 30 lands in a leaf: [9, 12, 27, 18, 30].</p>" },
            { q: "<p>Explain why heap sort uses a <strong>max</strong>-heap to sort a list into ascending order.</p>", marks: 3,
              points: [
                { t: "Each removal frees the last heap cell, at the back of the list", kw: ["last|back|end"], min: 1 },
                { t: "The removed value goes into that cell", kw: ["place|put|goes|swap"], min: 1 },
                { t: "Biggest must come out first → bigger = higher priority → max-heap", kw: ["big|larg", "max"], min: 2 },
              ],
              model: "<p>Each removal shrinks the heap by its last cell, and the removed root is put in that cell. So the list is filled from the back. Ascending order needs the biggest values at the back, coming out first, so the biggest must have the highest priority: a max-heap.</p>" },
          ]},
          { name: "Part D · Coding", items: [
            { q: "<p>Add a method <code>count_between(self, lo, hi)</code> to the <code>BST</code> class below. It returns how many values in the tree are between <code>lo</code> and <code>hi</code> inclusive. It must only visit subtrees that may contain values in the range. Use a recursive helper.</p>",
              starter: BST_DECL + "\n    def count_between(self, lo, hi):\n        pass\n", marks: 8,
              rubric: [{ t: "Public method calls a recursive helper starting at self.root", m: 1 }, { t: "Base case: empty subtree returns 0", m: 1 }, { t: "Counts the node when lo ≤ data ≤ hi", m: 2 }, { t: "Only goes left when data > lo and right when data < hi", m: 3 }, { t: "Returns the sum correctly", m: 1 }],
              modelCode: BST_DECL + `
    def r_count(self, lo, hi, subtree):
        if subtree is None:
            return 0
        count = 0
        if lo <= subtree.data <= hi:
            count = 1
        if subtree.data > lo:
            count += self.r_count(lo, hi, subtree.left)
        if subtree.data < hi:
            count += self.r_count(lo, hi, subtree.right)
        return count

    def count_between(self, lo, hi):
        return self.r_count(lo, hi, self.root)
`,
              tests: [
                { name: "Empty tree", code: "t = BST()\nassert t.count_between(1, 10) == 0" },
                { name: "Mock tree", code: "t = BST()\nfor x in [45, 25, 70, 10, 35, 60, 80, 30, 40, 65]:\n    t.recursive_insert(x)\nassert t.count_between(30, 60) == 5, f'got {t.count_between(30, 60)}'\nassert t.count_between(0, 100) == 10\nassert t.count_between(46, 59) == 0\nassert t.count_between(80, 80) == 1" },
                { name: "Large tree", code: "t = BST()\nfor k in range(500):\n    t.recursive_insert((k * 211) % 500)\nassert t.count_between(100, 199) == 100" },
              ],
              model: "<p>Recursive helper: an empty subtree counts 0. Count the root if it's in range. Only search the left subtree if the root is bigger than <code>lo</code> (smaller values may still be ≥ lo), and the right only if it's smaller than <code>hi</code>.</p>" },
            { q: "<p>Given the binary tree class below (not necessarily a BST), write the method <code>height(self)</code>, which returns the height of the tree: the number of nodes on the longest path from the root to a leaf (empty tree: 0). Use recursion.</p>",
              starter: BT_DECL + "\n    def height(self):\n        pass\n", marks: 6,
              rubric: [{ t: "Recursive helper with a subtree parameter", m: 1 }, { t: "Empty subtree has height 0", m: 1 }, { t: "1 + max(height(left), height(right))", m: 3 }, { t: "Public method calls the helper on self.root", m: 1 }],
              modelCode: BT_DECL + `
    def r_height(self, subtree):
        if subtree is None:
            return 0
        left = self.r_height(subtree.left)
        right = self.r_height(subtree.right)
        if left > right:
            return left + 1
        return right + 1

    def height(self):
        return self.r_height(self.root)
`,
              tests: [
                { name: "Empty and one node", code: "t = BT()\nassert t.height() == 0\nt.root = BT.Node(5)\nassert t.height() == 1" },
                { name: "Lopsided tree", code: "t = BT()\nN = BT.Node\nt.root = N('A', N('B', None, N('D', N('E'))), N('C'))\nassert t.height() == 4, f'got {t.height()}'" },
                { name: "Long chain", code: "t = BT()\nnode = None\nfor k in range(300):\n    node = BT.Node(k, node)\nt.root = node\nassert t.height() == 300" },
              ],
              model: "<p>Height of an empty subtree is 0; otherwise it is 1 (the node itself) plus the larger of the two subtrees' heights.</p>" },
          ]},
          { name: "Part E · Theory", items: [
            { q: "<p>Given a relatively balanced binary search tree, why is <code>search()</code> O(log n)?</p>", marks: 3,
              points: [
                { t: "Each comparison discards one subtree (about half the remaining values)", kw: ["half|one subtree|discard|eliminat|left or right"], min: 1 },
                { t: "Search follows a single path from the root down", kw: ["path|level|one node per"], min: 1 },
                { t: "A balanced tree has height about log₂ n", kw: ["height|levels|tall", "log"], min: 2 },
              ],
              model: "<p>Search compares with one node per level and then goes left or right, discarding the other subtree, so it follows one path from the root. In a balanced tree each subtree holds about half the remaining values, so the height is about log<sub>2</sub>n and at most log n comparisons are needed: O(log n).</p>" },
            { q: "<p>Can you binary search a sorted <strong>linked list</strong>? Explain.</p>", marks: 3,
              points: [
                { t: "Not efficiently (it doesn't give O(log n))", kw: ["no|not|can't|cannot"], min: 1 },
                { t: "No random access: reaching the middle means walking node by node", kw: ["middle|index|random access|walk|travers"], min: 1 },
                { t: "Finding middles costs O(n), so it's no better than linear search", kw: ["o\\(n\\)|linear"], min: 1 },
              ],
              model: "<p>Not usefully. Binary search needs to jump straight to the middle element, which an array can do in O(1) by index. A linked list has no random access: to reach the middle you walk from the front node by node, O(n). Doing that for every halving adds up to O(n) work, no better than a linear search.</p>" },
            { q: "<p>Is it possible to write a program that can check any program for infinite loops? Explain.</p>", marks: 4,
              points: [
                { t: "No: the halting problem is undecidable", kw: ["no|impossible|cannot|can't", "halting|undecidable"], min: 1 },
                { t: "Assume the checker exists", kw: ["assume|suppose"], min: 1 },
                { t: "Build a program that loops if its input halts and halts if it loops", kw: ["loop", "halt|terminat|stop"], min: 2 },
                { t: "Run it on itself → contradiction", kw: ["itself", "contradict"], min: 2 },
              ],
              model: "<p>No. Suppose a checker existed. Build InfiniteCheck: if its input program would loop forever it prints \"program stuck\" and stops; if its input would stop, it loops forever. Give InfiniteCheck itself as input: if it loops, it stops; if it stops, it loops. Contradiction, so no such checker can exist. This is the halting problem, which is undecidable.</p>" },
          ]},
        ],
      },
      {
        id: "fin-mockB", title: "Mock Final · B", minutes: 110,
        parts: [
          { name: "Part A · Graphs", items: [
            { q: "<p>Use <strong>Dijkstra's algorithm</strong> on this <strong>directed</strong> graph to find the shortest path from <strong>A</strong> to every vertex. Show the table (distance, previous, known) and the order vertices become known. Then write out the shortest path from A to F.</p>",
              draw: { kind: "graph", nodes: GA, edges: mockBDijEdges, directed: true }, marks: 8,
              rubric: [{ t: "Order known: A, C, B, D, E, F", m: 2 }, { t: "Distances: A 0, B 5, C 3, D 9, E 10, F 12", m: 3 }, { t: "Previous: B←C, C←A, D←B, E←D, F←E", m: 2 }, { t: "Path A → C → B → D → E → F (12)", m: 1 }],
              model: "<table><tr><th>Vertex</th><th>Distance</th><th>Previous</th></tr><tr><td>A</td><td>0</td><td>-</td></tr><tr><td>B</td><td>5</td><td>C</td></tr><tr><td>C</td><td>3</td><td>A</td></tr><tr><td>D</td><td>9</td><td>B</td></tr><tr><td>E</td><td>10</td><td>D</td></tr><tr><td>F</td><td>12</td><td>E</td></tr></table><p>Known in the order A, C, B, D, E, F. A: B 7, C 3. C: B 7 → 5, D 11, E 12. B: D 11 → 9. D: E 12 → 10, F 17. E: F 17 → 12. Following previous back from F: F ← E ← D ← B ← C ← A, so the path is A → C → B → D → E → F, length 12.</p>" },
            { q: "<p>Use <strong>Prim's algorithm</strong> starting at <strong>A</strong> to find a minimum spanning tree of this undirected graph. List the edges in the order they're added and the total weight.</p>",
              draw: { kind: "graph", nodes: GA, edges: mockBPrimEdges, directed: false }, marks: 6,
              rubric: [{ t: "Starts at A and always takes the cheapest edge leaving the tree", m: 1 }, { t: "Edges in order: (A,C) 3, (C,B) 4, (B,D) 2, (D,E) 3, (E,F) 4", m: 4 }, { t: "Total weight 16", m: 1 }],
              model: "<p>Tree {A}: cheapest edge out is (A,C) 3. {A,C}: (C,B) 4 beats (A,B) 6 and (C,D) 5. {A,B,C}: (B,D) 2. {A,B,C,D}: (D,E) 3. {…,E}: (E,F) 4 beats (D,F) 9. Edges: (A,C), (C,B), (B,D), (D,E), (E,F); total 3 + 4 + 2 + 3 + 4 = <strong>16</strong>.</p>" },
          ]},
          { name: "Part B · Trees", items: [
            { q: "<p>Insert 60, 30, 90, 15, 45, 75, 100, 40, 50, 80, 42 into an empty <strong>BST</strong> and draw it. Give the preorder and postorder traversals. Then remove <strong>15</strong>, <strong>30</strong> and <strong>60</strong> in that order, drawing the tree after each removal.</p>", marks: 10,
              rubric: [{ t: "Correct tree before removals", m: 2 }, { t: "Preorder 60 30 15 45 40 42 50 90 75 80 100", m: 1 }, { t: "Postorder 15 42 40 50 45 30 80 75 100 90 60", m: 1 }, { t: "Remove 15: leaf, just unlinked", m: 1 }, { t: "Remove 30: one child (45): 60's left now points at 45", m: 2 }, { t: "Remove 60: two children, inorder successor 75 takes its place; 90 adopts 80", m: 3 }],
              model: "<p>Tree: 60; left 30 (15, 45 (40 (–, 42), 50)); right 90 (75 (–, 80), 100). Preorder: 60 30 15 45 40 42 50 90 75 80 100. Postorder: 15 42 40 50 45 30 80 75 100 90 60.</p><p>Remove 15 (leaf). Remove 30 (one child): 60's left becomes 45. Remove 60 (two children): successor = right once (90), then left as far as possible → 75. 75 replaces 60, and 75's right child 80 becomes 90's left child. Final preorder: 75 45 40 42 50 90 80 100.</p>" },
            { q: "<p>Insert 60, 50, 40, 10, 20, 30, 55 into an empty <strong>AVL tree</strong>. For each insertion that causes a rotation, name the unbalanced node and the rotation. Draw the final tree.</p>", marks: 8,
              rubric: [{ t: "40: 60 at −2, single right rotation (50 up)", m: 2 }, { t: "20: 40 at −2, child 10 at +1 → double rotation, 20 up", m: 2 }, { t: "30: 50 at −2, child 20 at +1 → double rotation, 40 becomes the root", m: 2 }, { t: "55: 50 at +2, child 60 at −1 → double rotation, 55 up. Final preorder 40 20 10 30 55 50 60", m: 2 }],
              model: "<p>40: 60 has −2, child 50 has −1 → single right rotation: 50 (40, 60). 10: fine. 20: 40 has −2, child 10 has +1 → double rotation (left at 10, right at 40): 50 (20 (10, 40), 60). 30: 50 has −2, child 20 has +1 → double rotation, 40 moves to the root: 40 (20 (10, 30), 50 (–, 60)). 55: 50 has +2, child 60 has −1 → double rotation, 55 moves up.</p><p>Final: 40 with children 20 (10, 30) and 55 (50, 60). Preorder 40 20 10 30 55 50 60.</p>" },
            { q: "<p>Insert 20, 35, 50, 10, 5, 15, 45 into an empty <strong>red-black tree</strong>. Give the tree after each insertion (preorder, mark red nodes) and the fix used.</p>", marks: 8,
              rubric: [{ t: "50: straight line, PS black → rotation; 35 black, 20 and 50 red", m: 2 }, { t: "10: PS 50 red → colour swap; root back to black", m: 2 }, { t: "5: PS null (black), straight line → rotation at 20; 10 black, 20 red", m: 2 }, { t: "15: PS 5 red → colour swap (10 red); 45: no fix. Final preorder 35 10r 5 20 15r 50 45r", m: 2 }],
              model: "<p>20 (black root). 35r. 50: two reds 35 → 50, PS null (black), straight line → left rotation at 20: 35 (20r, 50r). 10: two reds 20 → 10, PS = 50 red → colour swap, then root 35 back to black: 35 (20 (10r), 50). 5: two reds 10 → 5, PS null (black), straight line → right rotation at 20, 10 black, 20 red: 35 (10 (5r, 20r), 50). 15: two reds 20 → 15, PS = 5 red → colour swap: 10 red, 5 and 20 black; 10's parent 35 is black, done. 45: red under black 50, no fix.</p><p>Final preorder: 35 10r 5 20 15r 50 45r.</p>" },
            { q: "<p>Insert 30, 60, 90, 20, 10, 70, 80, 40 into an empty <strong>2-3 tree</strong>. Draw the tree after every split and the final tree.</p>", marks: 6,
              rubric: [{ t: "90: root splits, 60 becomes the root", m: 1 }, { t: "10: [10 20 30] splits, 20 up → [20 60]", m: 1 }, { t: "80: [70 80 90] splits, 80 up; [20 60 80] splits, 60 the new root", m: 2 }, { t: "Final: [60] / [20] [80] / [10] [30 40] [70] [90]", m: 2 }],
              model: "<p>[30 60] → 90 makes [30 60 90]: split, [60] / [30] [90]. 20 → [20 30]. 10 → [10 20 30] splits, 20 up: [20 60] / [10] [30] [90]. 70 → [70 90]. 80 → [70 80 90] splits, 80 up → [20 60 80] splits, 60 becomes a new root: [60] / [20] [80] / [10] [30] [70] [90]. 40 → [30 40].</p><p>Final: <strong>[60] / [20] [80] / [10] [30 40] [70] [90]</strong>.</p>" },
          ]},
          { name: "Part C · Heaps", items: [
            { q: "<p>Draw the complete binary tree for the list <code>[12, 31, 7, 25, 19, 40, 3, 28]</code>. Heap sort it into ascending order: give the list after heapify (max-heap) and after each of the first three rounds.</p>",
              draw: { kind: "heap", cells: [12, 31, 7, 25, 19, 40, 3, 28], idx: true }, marks: 8,
              rubric: [{ t: "Heapify starts at index 3 and goes back to 0", m: 1 }, { t: "After heapify: [40, 31, 12, 28, 19, 7, 3, 25]", m: 3 }, { t: "Round 1: [31, 28, 12, 25, 19, 7, 3 | 40]", m: 1 }, { t: "Round 2: [28, 25, 12, 3, 19, 7 | 31, 40]", m: 1 }, { t: "Round 3: [25, 19, 12, 3, 7 | 28, 31, 40]", m: 2 }],
              model: "<p>n = 8, start at (8−2)//2 = 3. heapify(3): 25 vs 28 → swap. heapify(2): 7 vs 40, 3 → swap with 40. heapify(1): 31 vs 28, 19 → fine. heapify(0): 12 vs 31, 40 → swap with 40; 12 vs 7, 3 → fine. Heap: [40, 31, 12, 28, 19, 7, 3, 25].</p><p>Round 1: swap 40 and 25, 25 sinks past 31 and 28: [31, 28, 12, 25, 19, 7, 3 | 40]. Round 2: swap 31 and 3, 3 sinks past 28 and 25: [28, 25, 12, 3, 19, 7 | 31, 40]. Round 3: swap 28 and 7, 7 sinks past 25 and 19: [25, 19, 12, 3, 7 | 28, 31, 40].</p>" },
            { q: "<p>Give the run time of heap <code>insert</code>, <code>remove</code>, heapify (make heap in place), and heap sort, with a one-line reason each.</p>", marks: 4,
              rubric: [{ t: "insert O(log n): percolate up one path", m: 1 }, { t: "remove O(log n): percolate down one path", m: 1 }, { t: "heapify O(n): most nodes are near the bottom and sink little", m: 1 }, { t: "heap sort O(n log n): O(n) build + n removals of O(log n)", m: 1 }],
              model: "<p>insert and remove: O(log n), they move along one root-to-leaf path of a complete tree, which is about log<sub>2</sub>n levels. Heapify: O(n), half the nodes are leaves and most others sink only a level or two. Heap sort: O(n log n) in every case: an O(n) build and n − 1 rounds of O(log n).</p>" },
          ]},
          { name: "Part D · Coding", items: [
            { q: "<p>Add a method <code>smallest_greater(self, value)</code> to the <code>BST</code> class below. It returns the smallest value in the tree that is <strong>strictly greater</strong> than <code>value</code> (<code>value</code> doesn't have to be in the tree), or <code>None</code> if there isn't one. It should take O(height) time: follow one path, don't visit the whole tree.</p>",
              starter: BST_DECL + "\n    def smallest_greater(self, value):\n        pass\n", marks: 8,
              rubric: [{ t: "Walks down from the root (iteratively or recursively)", m: 1 }, { t: "When data > value: remember it as a candidate, go left", m: 3 }, { t: "When data ≤ value: go right", m: 2 }, { t: "Returns the last candidate, or None", m: 2 }],
              modelCode: BST_DECL + `
    def smallest_greater(self, value):
        best = None
        curr = self.root
        while curr is not None:
            if curr.data > value:
                best = curr.data
                curr = curr.left
            else:
                curr = curr.right
        return best
`,
              tests: [
                { name: "Empty tree", code: "t = BST()\nassert t.smallest_greater(5) is None" },
                { name: "Values in and not in the tree", code: "t = BST()\nfor x in [60, 30, 90, 15, 45, 75, 100, 40, 50, 80, 42]:\n    t.recursive_insert(x)\nassert t.smallest_greater(45) == 50\nassert t.smallest_greater(42) == 45\nassert t.smallest_greater(55) == 60\nassert t.smallest_greater(0) == 15\nassert t.smallest_greater(100) is None" },
                { name: "Large tree", code: "t = BST()\nfor k in range(1000):\n    t.recursive_insert((k * 397) % 1000 * 2)\nassert t.smallest_greater(501) == 502\nassert t.smallest_greater(1998) is None" },
              ],
              model: "<p>Walk down from the root. A node bigger than <code>value</code> is a candidate, but something smaller may still be bigger than <code>value</code> in its left subtree, so go left. A node ≤ <code>value</code> can't be the answer, nor can its left subtree, so go right. The last candidate seen is the answer.</p>" },
            { q: "<p>Given the binary tree class below, write <code>count_leaves(self)</code>, which returns the number of leaf nodes. Use a recursive helper.</p>",
              starter: BT_DECL + "\n    def count_leaves(self):\n        pass\n", marks: 6,
              rubric: [{ t: "Empty subtree: 0", m: 1 }, { t: "Node with no children: 1", m: 2 }, { t: "Otherwise: leaves(left) + leaves(right)", m: 2 }, { t: "Public method calls the helper on self.root", m: 1 }],
              modelCode: BT_DECL + `
    def r_leaves(self, subtree):
        if subtree is None:
            return 0
        if subtree.left is None and subtree.right is None:
            return 1
        return self.r_leaves(subtree.left) + self.r_leaves(subtree.right)

    def count_leaves(self):
        return self.r_leaves(self.root)
`,
              tests: [
                { name: "Empty and one node", code: "t = BT()\nassert t.count_leaves() == 0\nt.root = BT.Node(1)\nassert t.count_leaves() == 1" },
                { name: "Mixed tree", code: "N = BT.Node\nt = BT()\nt.root = N(1, N(2, N(4), None), N(3, N(5), N(6, None, N(7))))\nassert t.count_leaves() == 3, f'got {t.count_leaves()}'" },
                { name: "Full tree of 255 nodes", code: "N = BT.Node\ndef full(d):\n    return None if d == 0 else N(d, full(d - 1), full(d - 1))\nt = BT()\nt.root = full(8)\nassert t.count_leaves() == 128" },
              ],
              model: "<p>An empty subtree has no leaves; a node with no children is one leaf; otherwise add the leaves of the two subtrees.</p>" },
          ]},
          { name: "Part E · Theory", items: [
            { q: "<p>You are implementing a <strong>reverse phone directory</strong>: you enter a phone number and get the person's name. What data structure would you use for the table, and why?</p>", marks: 3,
              points: [
                { t: "A hash table keyed by the phone number", kw: ["hash"], min: 1 },
                { t: "Lookup by key is O(1) on average", kw: ["o\\(1\\)|constant"], min: 1 },
                { t: "Compared with alternatives (sorted array O(log n) search but O(n) insert; list O(n))", kw: ["sorted|array|list|bst|tree", "log|o\\(n\\)|slow"], min: 1 },
              ],
              model: "<p>A <strong>hash table</strong> with the phone number as the key and the person as the value. Looking up a key is O(1) on average, and adding a new number is O(1) too. A sorted array would allow O(log n) binary search but O(n) inserts; an unsorted list would be O(n) per lookup. (A balanced BST keyed by number, O(log n), is a reasonable second choice.)</p>" },
            { q: "<p>Define NP-complete and NP-hard, and explain what would follow if one NP-complete problem were solved in polynomial time.</p>", marks: 4,
              points: [
                { t: "NP: a proposed answer can be verified in polynomial time", kw: ["verif|check", "polynomial"], min: 2 },
                { t: "NP-complete: in NP and every NP problem reduces to it in polynomial time", kw: ["in np", "reduc|map"], min: 2 },
                { t: "NP-hard: every NP problem reduces to it, but it need not be in NP", kw: ["need not|not necessarily|doesn't|does not"], min: 1 },
                { t: "Then every NP problem is solvable in polynomial time: P = NP", kw: ["p ?= ?np"], min: 1 },
              ],
              model: "<p>NP-complete: the problem is in NP (answers can be verified in polynomial time) and every NP problem can be reduced to it in polynomial time. NP-hard: every NP problem reduces to it, but it need not be in NP (e.g. the halting problem). If one NP-complete problem had a polynomial-time solution, every NP problem could be reduced to it and solved in polynomial time, so P = NP.</p>" },
            { q: "<p>In red-black insertion, after finding two reds in a row, how do you decide between a colour swap and a rotation? What happens to the colours after a rotation?</p>", marks: 3,
              points: [
                { t: "Look at the parent's sibling (S/PS): red → colour swap (G red, P and S black)", kw: ["sibling|uncle|ps|\\bs\\b", "red", "swap|recolou?r"], min: 2 },
                { t: "S black (null counts as black) → rotation; straight line single, bend double", kw: ["black", "rotat"], min: 2 },
                { t: "After rotating, the node in G's spot becomes black and G becomes red", kw: ["g", "black", "red"], min: 3 },
              ],
              model: "<p>Name G (grandparent), P (upper red), C (lower red) and S (P's sibling). If S is <strong>red</strong>, do a colour swap: G becomes red, P and S become black (then check G against its parent, and blacken the root if needed). If S is <strong>black</strong> (null leaves count as black), rotate at G: a single rotation if G → P → C is a straight line, a double one if it bends. Then exchange colours: whichever node took G's spot becomes black and G becomes red.</p>" },
          ]},
        ],
      },
    ],
  });
})();
