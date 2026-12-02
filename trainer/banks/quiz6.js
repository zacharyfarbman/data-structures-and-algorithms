// Quiz 6: Red-black trees (plus rotation basics and a little AVL for contrast).
// Guide: guides/src/11-balanced-trees.typ (ref code BAL).
(function () {
  // Python shared by the code problems: the course-style red-black tree skeleton.
  const RB_CLASS = `class RBTree:
    class Node:
        def __init__(self, data=None, left=None, right=None, colour="red"):
            self.data = data
            self.left = left
            self.right = right
            self.colour = colour        # "red" or "black"

    def __init__(self):
        self.root = None
`;
  // Test helpers: mk(("40", "b", left, right)) builds nodes; pre(node) gives "40 20r 60r".
  const T_HELP = `def mk(t):
    if t is None:
        return None
    left = t[2] if len(t) > 2 else None
    right = t[3] if len(t) > 3 else None
    return RBTree.Node(t[0], mk(left), mk(right), "red" if t[1] == "r" else "black")

def pre(n):
    if n is None:
        return []
    return [str(n.data) + ("r" if n.colour == "red" else "")] + pre(n.left) + pre(n.right)

def tree(t):
    rb = RBTree()
    rb.root = mk(t)
    return rb
`;
  const R = (v) => ({ v, c: "r" });
  const B = (v) => ({ v, c: "b" });
  const RN = (v, note) => ({ v, c: "r", note });
  const BN = (v, note) => ({ v, c: "b", note });

  DSA.addBank("quiz6", {
    short: "Red-black trees",
    tab: "Quiz 6",
    title: "Red-Black Trees",
    blurb: "The four colouring rules, bottom-up insertion (colour swaps and rotations), black-height and why red-black trees stay O(log n) tall.",
    guides: [["11-balanced-trees", "Balanced Trees: AVL, Red-Black, 2-3"]],
    refCodes: { BAL: "11-balanced-trees" },
    format: [["Format", "Paper, pencil"], ["Time", "About 20 minutes"], ["Covers", "Red-black rules, insertion, colour swaps and rotations"]],
    mockMinutes: 20,
    includes: [],
    topics: [
      ["bal-why", "Why balance matters"],
      ["bal-rot", "Rotations"],
      ["bal-avl", "AVL trees (contrast)"],
      ["bal-rules", "Red-black colouring rules"],
      ["bal-height", "Black-height and the height bound"],
      ["bal-gpsc", "Naming G, P, S, C"],
      ["bal-swap", "Colour swaps"],
      ["bal-rbrot", "Red-black rotations"],
      ["bal-rbins", "Whole insertion sequences"],
    ],

    /* ============================================================ Level 1: mcq */
    mcq: [
      { id: "q6-m01", topic: "bal-rules", ref: "BAL §4.1",
        q: "Which of these is <strong>not</strong> one of the four red-black colouring rules?",
        opts: ["Every leaf node must be red", "The root node must be black", "If a node is red, its children must be black", "Every path from the root to a null node has the same number of black nodes"],
        a: 0, why: "Leaves can be either colour. The four rules are: every node is red or black; the root is black; a red node's children are black; every root-to-null path has the same number of black nodes." },
      { id: "q6-m02", topic: "bal-rules", ref: "BAL §4.3",
        q: "Which rule does this tree break?", draw: { kind: "tree", tree: [R(30), B(20), B(40)] },
        opts: ["Rule 2: the root must be black", "Rule 3: a red node's children must be black", "Rule 4: equal black counts on every path", "No rule: it is a valid red-black tree"],
        a: 0, why: "The root 30 is red. Its children are black, so rule 3 holds, and each path has 1 black node, so rule 4 holds. Only rule 2 fails (and the fix is simply to colour the root black)." },
      { id: "q6-m03", topic: "bal-rules", ref: "BAL §4.3",
        q: "Which rule does this tree break?", draw: { kind: "tree", tree: [B(50), [R(30), R(20), null], R(70)] },
        opts: ["Rule 3: 30 and 20 are two reds in a row", "Rule 4: the black counts differ", "Rule 2: the root is the wrong colour", "No rule: it is valid"],
        a: 0, why: "30 is red and its child 20 is red. Every root-to-null path passes only the black root, so rule 4 holds." },
      { id: "q6-m04", topic: "bal-rules", ref: "BAL §4.2",
        q: "Which rule does this tree break?", draw: { kind: "tree", tree: [B(40), B(25), null] },
        opts: ["Rule 4: 40 → null on the right has 1 black node, 40 → 25 → null has 2", "Rule 3", "Rule 2", "No rule: there are no red nodes, so it's valid"],
        a: 0, why: "The missing right child of 40 is a null leaf, so 40 → null is a path with only one black node. A black node with a single black child always breaks rule 4." },
      { id: "q6-m05", topic: "bal-rules", ref: "BAL §4.3",
        q: "Is this a valid red-black tree?", draw: { kind: "tree", tree: [B(20), B(10), B(30)] },
        opts: ["Yes: root black, no reds, 2 black nodes on every path", "No: a red-black tree must contain red nodes", "No: the leaves must be red", "No: rule 4 is broken"],
        a: 0, why: "Red nodes are allowed, never required. All four rules hold." },
      { id: "q6-m06", topic: "bal-rules", ref: "BAL §4.2",
        q: "What colour do null leaves (empty subtrees) count as?",
        opts: ["Black", "Red", "The same colour as their parent", "They have no colour and are ignored by rule 4"],
        a: 0, why: "Null leaves are black, and rule 4 counts black nodes on every path that ends at one of them, including missing children in the middle of the tree." },
      { id: "q6-m07", topic: "bal-rules", ref: "BAL §4.3",
        q: "Is this a valid red-black tree?", draw: { kind: "tree", tree: [B(30), [R(20), B(10), B(25)], [B(40), null, R(50)]] },
        opts: ["Yes", "No, rule 3 is broken", "No, rule 4 is broken", "No, rule 2 is broken"],
        a: 0, why: "Root black. The red nodes (20 and 50) have only black or null children. Every root-to-null path passes exactly 2 black nodes (30 plus one of 10, 25 or 40)." },
      { id: "q6-m08", topic: "bal-rules", ref: "BAL §4.3",
        q: "Which rule does this tree break?", draw: { kind: "tree", tree: [B(30), [B(20), R(10), null], B(40)] },
        opts: ["No rule: it is valid", "Rule 3", "Rule 4: 20 has only one child", "Rule 2"],
        a: 0, why: "A node with one child is fine as long as the counts match. 30 → 20 → 10 → null and 30 → 20 → null both pass 2 blacks (10 is red), as do the paths through 40." },
      { id: "q6-m09", topic: "bal-swap", ref: "BAL §5.1",
        q: "Why is a new node always inserted <em>red</em>?",
        opts: ["A red node adds no black nodes to any path, so rule 4 can't break", "Red nodes are faster to search", "So that the root is always red", "Because null leaves are red"],
        a: 0, why: "Rule 4 is the hard rule to repair, so we never break it. Inserting red can only break rule 2 or rule 3, which are easy to fix." },
      { id: "q6-m10", topic: "bal-swap", ref: "BAL §5.1",
        q: "You insert a red node into a valid red-black tree. Which rules might now be broken?",
        opts: ["Rule 2 and rule 3 only", "Rule 4 only", "Rules 3 and 4", "Any of the four"],
        a: 0, why: "Rule 1 holds (it has a colour) and rule 4 holds (no black was added). Rule 2 breaks if it's the root; rule 3 if its parent is red." },
      { id: "q6-m11", topic: "bal-gpsc", ref: "BAL §5.3",
        q: "15 was just inserted. Using the reference sheet's names, which node is <strong>S</strong>?",
        draw: { kind: "tree", tree: [B(40), [R(20), R(15), null], R(60)] },
        opts: ["60", "20", "40", "15"],
        a: 0, why: "C = 15 (lower red), P = 20 (upper red), G = 40 (P's parent), S = P's sibling = 60." },
      { id: "q6-m12", topic: "bal-gpsc", ref: "BAL §5.3",
        q: "The course notes call one of the four nodes <strong>PS</strong>. Which node on the reference sheet is that?",
        opts: ["S: the parent's sibling (C's uncle)", "P: the parent", "G: the grandparent", "C's sibling"],
        a: 0, why: "PS = parent's sibling, written S on the reference sheet. It's G's other child, not C's sibling." },
      { id: "q6-m13", topic: "bal-gpsc", ref: "BAL §5.3",
        q: "There are two red nodes in a row. Which is P and which is C?",
        opts: ["P is the upper red node, C is the lower red node", "P is the lower red node, C is the upper one", "P is the root, C is the new node", "P is the black node above them, C is the upper red"],
        a: 0, why: "C (child) is the lower red, P (parent) is the upper red, G is P's parent and S is G's other child." },
      { id: "q6-m14", topic: "bal-gpsc", ref: "BAL §5.5",
        q: "55 was just inserted. G = 50, P = 60, C = 55. What colour is S, and what's the fix?",
        draw: { kind: "tree", tree: [B(50), null, [R(60), R(55), null]] },
        opts: ["S is a null leaf, so black: rotation", "There is no S, so do a colour swap with just P", "S is red: colour swap", "S is 60: rotation"],
        a: 0, why: "S is the empty left subtree of 50, a null leaf, which counts as black. S black → rotation (here a double rotation, since 50 → 60 → 55 bends)." },
      { id: "q6-m15", topic: "bal-swap", ref: "BAL §5.4",
        q: "10 was just inserted. What is the correct fix?",
        draw: { kind: "tree", tree: [BN(30, "G"), [RN(20, "P"), RN(10, "C"), null], RN(40, "S")] },
        opts: ["Colour swap: 30 red, 20 and 40 black (then 30 is the root, so it goes back to black)", "Single right rotation at 30", "Double rotation", "Recolour only 10 to black"],
        a: 0, why: "S = 40 is red, so this is a colour swap, not a rotation. Then moving up, the root 30 is red: rule 2, make it black." },
      { id: "q6-m16", topic: "bal-swap", ref: "BAL §5.4",
        q: "What exactly does a colour swap change?",
        opts: ["G becomes red; P and S become black", "G becomes black; P and S become red", "P and C swap colours", "C becomes black; nothing else changes"],
        a: 0, why: "Exchange G's colour with its two children: G red, P and S black." },
      { id: "q6-m17", topic: "bal-swap", ref: "BAL §5.4",
        q: "After a colour swap, G's parent is red. What do you do?",
        opts: ["Rule 3 is broken higher up: treat G as the new C and name new G, P, S", "Nothing: a colour swap always finishes the insertion", "Undo the colour swap", "Make G black again"],
        a: 0, why: "A colour swap can push the red-red problem two levels up. Keep moving up the tree with G as the new C." },
      { id: "q6-m18", topic: "bal-height", ref: "BAL §5.4",
        q: "How does a colour swap change the number of black nodes on a path from the root through G to a null?",
        opts: ["It doesn't: the path loses G's black but gains P's or S's black", "It adds one", "It removes one", "It depends on the colour of C"],
        a: 0, why: "Every path through G also goes through exactly one of P or S. G turns red (−1), P or S turns black (+1). That's why rule 4 still holds." },
      { id: "q6-m19", topic: "bal-rbrot", ref: "BAL §5.5",
        q: "20 was just inserted. What is the fix?",
        draw: { kind: "tree", tree: [BN(30, "G"), [RN(10, "P"), null, RN(20, "C")], null] },
        opts: ["Double rotation: left at 10, then right at 30", "Single right rotation at 30", "Colour swap", "Single left rotation at 10 only"],
        a: 0, why: "S (null right of 30) is black → rotation. 30 → 10 → 20 bends (left, right): zig-zag, so rotate at P first (left at 10), then at G (right at 30). 20 ends on top, black; 30 red." },
      { id: "q6-m20", topic: "bal-rbrot", ref: "BAL §5.5",
        q: "S is black and G → P → C goes right, right. What do you do?",
        opts: ["Single left rotation at G", "Single right rotation at G", "Left rotation at P, then right rotation at G", "Colour swap"],
        a: 0, why: "Straight line (zig-zig) → single rotation at G. P is G's right child, so rotating left lifts P into G's place." },
      { id: "q6-m21", topic: "bal-rbrot", ref: "BAL §5.5",
        q: "After the rotation(s), how are colours fixed?",
        opts: ["The node now in G's old spot becomes black; G becomes red", "G becomes black; the new top becomes red", "Every node in the rotated subtree becomes black", "C becomes black, P stays red"],
        a: 0, why: "Exchange colours between G and the node that took over G's spot: the new top is black, G is red." },
      { id: "q6-m22", topic: "bal-rbrot", ref: "BAL §5.5",
        q: "What does this become after the fix?",
        draw: { kind: "tree", tree: [BN(80, "G"), [RN(70, "P"), RN(60, "C"), null], null] },
        opts: ["70 black, with red children 60 and 80", "80 black, with red children 60 and 70", "70 red, with black children 60 and 80", "60 black, with red children 70 and 80"],
        a: 0, why: "S is null (black) and 80 → 70 → 60 is left-left: single right rotation at 80. 70 takes G's spot and becomes black, 80 becomes red." },
      { id: "q6-m23", topic: "bal-rbrot", ref: "BAL §5.5",
        q: "After a rotation during red-black insertion, do you have to keep checking further up the tree?",
        opts: ["No: the new top of the subtree is black, so nothing above can break", "Yes, always up to the root", "Only if the rotation was a double rotation", "Only if G was the root"],
        a: 0, why: "Only colour swaps push the problem upward. After a rotation (plus recolouring) the insertion is finished." },
      { id: "q6-m24", topic: "bal-rbrot", ref: "BAL §5.5",
        q: "In red-black insertion, which node is the top of the rotation (where the single rotation, or the second half of a double rotation, happens)?",
        opts: ["G", "P", "C", "S"],
        a: 0, why: "Rotations are always done with G as the root of the rotation. In a double rotation the first, straightening rotation is at P." },
      { id: "q6-m25", topic: "bal-rot", ref: "BAL §2.1",
        q: "Left rotation at A, whose right child is B. Where does B's old <em>left</em> subtree go?",
        opts: ["It becomes A's right subtree", "It stays B's left subtree", "It becomes A's left subtree", "It becomes B's right subtree"],
        a: 0, why: "A drops to B's left, so B's old left subtree (values between A and B) moves across to A's right. It's the subtree people forget." },
      { id: "q6-m26", topic: "bal-rot", ref: "BAL §2.1",
        q: "What does a rotation do to the tree's inorder traversal?",
        opts: ["Nothing: the inorder sequence is unchanged", "Reverses part of it", "Moves the root to the front", "It depends on the colours"],
        a: 0, why: "Rotations keep the BST order. That's why they're safe to use for rebalancing." },
      { id: "q6-m27", topic: "bal-rot", ref: "BAL §2.1",
        q: "What is the run time of one rotation in a tree of <em>n</em> nodes?",
        opts: ["<em>O</em>(1)", "<em>O</em>(log n)", "<em>O</em>(n)", "<em>O</em>(n log n)"],
        a: 0, why: "It changes three links regardless of the tree's size." },
      { id: "q6-m28", topic: "bal-why", ref: "BAL §1.1",
        q: "You insert 1, 2, 3, …, <em>n</em> (in order) into a plain BST. What is the worst-case run time of a search?",
        opts: ["<em>O</em>(n): the tree is a stick", "<em>O</em>(log n)", "<em>O</em>(1)", "<em>O</em>(n log n)"],
        a: 0, why: "Every value goes right, so the tree has height n and behaves like a linked list." },
      { id: "q6-m29", topic: "bal-height", ref: "BAL §4.4",
        q: "What is the maximum height of a red-black tree with <em>n</em> nodes (from the notes)?",
        opts: ["2 log<sub>2</sub>(n + 1)", "log<sub>2</sub> n", "n / 2", "n"],
        a: 0, why: "Because no branch can be more than twice as long as another. So search and insert are <em>O</em>(log n)." },
      { id: "q6-m30", topic: "bal-height", ref: "BAL §4.4",
        q: "Why can't one branch of a red-black tree be more than twice as long as another?",
        opts: ["All branches have the same number of blacks, and reds can't be in a row, so the longest alternates black/red", "Because every node stores its height", "Because the root is black", "Because rotations happen after every insertion"],
        a: 0, why: "Shortest branch: b black nodes. Longest: black, red, black, red… at most 2b nodes. Rules 3 and 4 together give the bound." },
      { id: "q6-m31", topic: "bal-height", ref: "BAL §4.2",
        q: "How many black nodes are on every root-to-null path of this tree (not counting the null)?",
        draw: { kind: "tree", tree: [B(40), [R(20), B(10), B(30)], [R(60), B(50), [B(70), null, R(80)]]] },
        opts: ["2", "3", "1", "4"],
        a: 0, why: "For example 40 → 20 → 10 → null passes 40 and 10. Red nodes don't count." },
      { id: "q6-m32", topic: "bal-rbins", ref: "BAL §6.1",
        q: "You insert 25 into this tree. What happens?",
        draw: { kind: "tree", tree: [B(40), [R(20), B(10), B(30)], [R(60), B(50), B(70)]] },
        opts: ["25 goes left of 30; its parent is black, so nothing else happens", "A colour swap at 30", "A rotation at 20", "25 becomes black"],
        a: 0, why: "40 → 20 → 30 → left. Parent 30 is black, so no rule is broken and 25 stays red." },
      { id: "q6-m33", topic: "bal-rbins", ref: "BAL §6.4",
        q: "Which red-black insertion method do the course notes and reference sheet use?",
        opts: ["Bottom-up: insert as a BST, then fix rules moving back up", "Top-down: fix things on the way down before inserting", "Rebuild the whole tree after each insert", "Insert black, then recolour"],
        a: 0, why: "The notes teach bottom-up insertion. Top-down insertion exists in some textbooks and can give a different tree, so use bottom-up." },
      { id: "q6-m34", topic: "bal-avl", ref: "BAL §3.1",
        q: "Using the reference sheet's formula, what is the balance of the root?",
        draw: { kind: "tree", tree: [{ v: 30 }, [{ v: 20 }, { v: 10 }, null], [{ v: 50 }, { v: 40 }, [{ v: 60 }, null, { v: 70 }]]] },
        opts: ["+1", "−1", "+2", "0"],
        a: 0, why: "Balance = height(right) − height(left) = 3 − 2 = +1 (heights count nodes)." },
      { id: "q6-m35", topic: "bal-avl", ref: "BAL §1.4",
        q: "What extra information does each kind of tree store in every node?",
        opts: ["AVL: subtree height. Red-black: a colour", "AVL: a colour. Red-black: subtree height", "Both store the number of nodes below", "Neither stores anything extra"],
        a: 0, why: "Both are augmented BSTs. AVL keeps heights (to get balances); red-black keeps one colour per node." },
    ],

    /* ============================================================ Level 2: trace */
    trace: [
      { id: "q6-t01", topic: "bal-rot", ref: "BAL §2.3",
        code: `class Node:
    def __init__(self, data, left=None, right=None):
        self.data = data
        self.left = left
        self.right = right

def rotate_left(a):
    b = a.right
    a.right = b.left
    b.left = a
    return b

def pre(n):
    if n is None:
        return ""
    return str(n.data) + " " + pre(n.left) + pre(n.right)

root = Node(10, None, Node(20, None, Node(30)))
root = rotate_left(root)
print(pre(root))
print(root.left.right)`,
        answer: ["20 10 30", "None"],
        why: "20 moves up with 10 on its left and 30 on its right. 20's old left subtree was empty, so 10's new right is <code>None</code>." },
      { id: "q6-t02", topic: "bal-rot", ref: "BAL §2.1",
        code: `class Node:
    def __init__(self, data, left=None, right=None):
        self.data = data
        self.left = left
        self.right = right

def rotate_right(a):
    b = a.left
    a.left = b.right
    b.right = a
    return b

def inorder(n):
    if n is None:
        return []
    return inorder(n.left) + [n.data] + inorder(n.right)

t = Node(50, Node(30, Node(20), Node(40)), Node(70))
print(inorder(t))
t = rotate_right(t)
print(t.data, t.right.data, t.right.left.data)
print(inorder(t))`,
        answer: ["[20, 30, 40, 50, 70]", "30 50 40", "[20, 30, 40, 50, 70]"],
        why: "30 moves up, 50 becomes its right child, and 40 (30's old right) becomes 50's left. The inorder list doesn't change." },
      { id: "q6-t03", topic: "bal-rot", ref: "BAL §2.3",
        code: `class Node:
    def __init__(self, data, left=None, right=None):
        self.data = data
        self.left = left
        self.right = right

def rotate_left(a):
    b = a.right
    a.right = b.left
    b.left = a
    return b

root = Node(10, None, Node(20, None, Node(30)))
rotate_left(root)              # result not stored!
print(root.data)
print(root.right)`,
        answer: ["10", "None"],
        why: "The rotation happened, but <code>root</code> still refers to 10, which is now <em>below</em> 20 with no right child. Always store the returned new top." },
      { id: "q6-t04", topic: "bal-rot", ref: "BAL §2.2",
        code: `class Node:
    def __init__(self, data, left=None, right=None):
        self.data = data
        self.left = left
        self.right = right

def rotate_left(a):
    b = a.right
    a.right = b.left
    b.left = a
    return b

def rotate_right(a):
    b = a.left
    a.left = b.right
    b.right = a
    return b

g = Node(30, Node(10, None, Node(20)))
g.left = rotate_left(g.left)
print(g.left.data, g.left.left.data)
g = rotate_right(g)
print(g.data, g.left.data, g.right.data)`,
        answer: ["20 10", "20 10 30"],
        why: "A double rotation: the left rotation at 10 straightens the bend (20 above 10), then the right rotation at 30 lifts 20 to the top." },
      { id: "q6-t05", topic: "bal-swap", ref: "BAL §5.4",
        code: `class Node:
    def __init__(self, data, colour="red", left=None, right=None):
        self.data = data
        self.colour = colour
        self.left = left
        self.right = right

g = Node(40, "black", Node(20, "red", Node(10, "red")), Node(60, "red"))
p = g.left
s = g.right
g.colour = "red"
p.colour = "black"
s.colour = "black"
for n in [g, p, s, p.left]:
    print(n.data, n.colour)`,
        answer: ["40 red", "20 black", "60 black", "10 red"],
        why: "A colour swap: G red, P and S black. C (10) stays red; its parent is black now, so the red-red pair is gone." },
      { id: "q6-t06", topic: "bal-height", ref: "BAL §4.5",
        code: `class Node:
    def __init__(self, data, colour, left=None, right=None):
        self.data = data
        self.colour = colour
        self.left = left
        self.right = right

def black_height(n):
    if n is None:
        return 0
    left = black_height(n.left)
    right = black_height(n.right)
    if left == -1 or right == -1 or left != right:
        return -1
    return left + (1 if n.colour == "black" else 0)

a = Node(30, "black", Node(20, "red", Node(10, "black"), Node(25, "black")), Node(40, "black", None, Node(50, "red")))
b = Node(30, "black", Node(20, "black"))
print(black_height(a))
print(black_height(b))
print(black_height(a.left))`,
        answer: ["2", "-1", "1"],
        why: "Tree a: every path passes 2 blacks. Tree b: 30 → null (right) has 1 black but 30 → 20 → null has 2, so −1. The subtree at red 20 has 1 black (10 or 25) on each path." },
      { id: "q6-t07", topic: "bal-rules", ref: "BAL §4.5",
        code: `class Node:
    def __init__(self, data, colour, left=None, right=None):
        self.data = data
        self.colour = colour
        self.left = left
        self.right = right

def count_red(n):
    if n is None:
        return 0
    here = 1 if n.colour == "red" else 0
    return here + count_red(n.left) + count_red(n.right)

def red_red(n):
    if n is None:
        return False
    for c in (n.left, n.right):
        if n.colour == "red" and c is not None and c.colour == "red":
            return True
    return red_red(n.left) or red_red(n.right)

t = Node(50, "black", Node(30, "red", Node(20, "black"), Node(40, "black", Node(35, "red"))), Node(70, "black"))
print(count_red(t))
print(red_red(t))
t.left.left.colour = "red"
print(red_red(t))`,
        answer: ["2", "False", "True"],
        why: "Red nodes: 30 and 35. 35's parent 40 is black, so no red-red. Making 20 red puts it under red 30: rule 3 broken." },
      { id: "q6-t08", topic: "bal-gpsc", ref: "BAL §5.3",
        code: `class Node:
    def __init__(self, data, left=None, right=None):
        self.data = data
        self.left = left
        self.right = right

g = Node(40, Node(20, None, Node(30)), Node(60))
p = g.left
c = p.right
s = g.right if g.left is p else g.left
straight = (g.left is p and p.left is c) or (g.right is p and p.right is c)
print(s.data)
print("single" if straight else "double")`,
        answer: ["60", "double"],
        why: "S is G's other child (60). The path 40 → 20 → 30 goes left then right, so it is bent: a double rotation (if S is black)." },
      { id: "q6-t09", topic: "bal-avl", ref: "BAL §3.1",
        code: `class Node:
    def __init__(self, data, left=None, right=None):
        self.data = data
        self.left = left
        self.right = right

def height(n):
    if n is None:
        return 0
    return 1 + max(height(n.left), height(n.right))

def balance(n):
    return height(n.right) - height(n.left)

t = Node(40, Node(20, Node(10)), Node(60, Node(50), Node(70, None, Node(80))))
print(height(t))
print(balance(t), balance(t.left), balance(t.right))`,
        answer: ["4", "1 -1 1"],
        why: "Heights count nodes: the longest path is 40 → 60 → 70 → 80. Root: 3 − 2 = 1. Node 20: 0 − 1 = −1. Node 60: 2 − 1 = 1." },
      { id: "q6-t10", topic: "bal-rbrot", ref: "BAL §5.5",
        code: `class Node:
    def __init__(self, data, colour, left=None, right=None):
        self.data = data
        self.colour = colour
        self.left = left
        self.right = right

def rotate_right(a):
    b = a.left
    a.left = b.right
    b.right = a
    return b

def show(n):
    if n is None:
        return ""
    return show(n.left) + str(n.data) + n.colour[0] + " " + show(n.right)

g = Node(30, "black", Node(20, "red", Node(10, "red")))
top = rotate_right(g)
top.colour = "black"
g.colour = "red"
print(show(top))
print(top.data)`,
        answer: ["10r 20b 30r", "20"],
        why: "Zig-zig fix: rotate right at G (30), then the new top (20) black and G (30) red. The inorder print shows each value with the first letter of its colour." },
    ],

    /* ============================================================ Level 3: fill */
    fill: [
      { id: "q6-f01", topic: "bal-rot", ref: "BAL §2.3", title: "rotate_left",
        task: "Complete a left rotation. It returns the new top of the subtree.",
        tpl: "def rotate_left(self, a):\n    b = ⟦0⟧\n    a.right = ⟦1⟧\n    b.left = ⟦2⟧\n    return ⟦3⟧",
        blanks: [["a.right"], ["b.left"], ["a"], ["b"]] },
      { id: "q6-f02", topic: "bal-rot", ref: "BAL §2.3", title: "rotate_right",
        task: "Complete a right rotation. It returns the new top of the subtree.",
        tpl: "def rotate_right(self, a):\n    b = ⟦0⟧\n    ⟦1⟧ = b.right\n    ⟦2⟧ = a\n    return b",
        blanks: [["a.left"], ["a.left"], ["b.right"]] },
      { id: "q6-f03", topic: "bal-rot", ref: "BAL §2.3", title: "Double rotation (left-right)",
        task: "<code>a</code>'s left child leans right (a bent path). Fix it with a double rotation using the two single rotations.",
        tpl: "def rotate_left_right(self, a):\n    a.left = self.⟦0⟧(a.left)\n    return self.⟦1⟧(a)",
        blanks: [["rotate_left"], ["rotate_right"]] },
      { id: "q6-f04", topic: "bal-rot", ref: "BAL §2.3", title: "Reattaching after a rotation",
        task: "Inside a recursive helper that returns the subtree's root, rotate left at <code>subtree</code> and give the new top back to the caller.",
        tpl: "if self.balance(subtree) == 2:\n    subtree = ⟦0⟧\nreturn ⟦1⟧",
        blanks: [["self.rotate_left(subtree)"], ["subtree"]] },
      { id: "q6-f05", topic: "bal-swap", ref: "BAL §5.4", title: "Colour swap",
        task: "S is red: perform the colour swap.",
        tpl: "if s is not None and s.colour == \"red\":\n    g.colour = ⟦0⟧\n    p.colour = ⟦1⟧\n    s.colour = ⟦2⟧\n    c = ⟦3⟧      # keep checking higher up",
        blanks: [["\"red\""], ["\"black\""], ["\"black\""], ["g"]] },
      { id: "q6-f06", topic: "bal-rbrot", ref: "BAL §5.5", title: "Recolour after a rotation",
        task: "<code>top</code> is the node that took G's place after the rotation. Recolour and finish.",
        tpl: "top.colour = ⟦0⟧\ng.colour = ⟦1⟧\n⟦2⟧",
        blanks: [["\"black\""], ["\"red\""], ["break", "return"]] },
      { id: "q6-f07", topic: "bal-gpsc", ref: "BAL §5.3", title: "Finding S",
        task: "Set <code>s</code> to P's sibling, then decide if G → P → C is a straight line.",
        tpl: "s = g.right if ⟦0⟧ else g.left\nstraight = (g.left is p and p.left is c) or (g.right is p and ⟦1⟧)",
        blanks: [["g.left is p", "p is g.left"], ["p.right is c", "c is p.right"]] },
      { id: "q6-f08", topic: "bal-rules", ref: "BAL §4.2", title: "is_red (null leaves are black)",
        task: "Return <code>True</code> only for a real node that is red. A null leaf counts as black.",
        tpl: "def is_red(self, node):\n    return node is not ⟦0⟧ and node.colour == ⟦1⟧",
        blanks: [["None"], ["\"red\""]] },
      { id: "q6-f09", topic: "bal-height", ref: "BAL §4.5", title: "black_height",
        task: "Return the number of black nodes on every path from <code>subtree</code> down to a null, or −1 if two paths disagree.",
        tpl: "def black_height(self, subtree):\n    if subtree is None:\n        return ⟦0⟧\n    left = self.black_height(subtree.left)\n    right = self.black_height(⟦1⟧)\n    if left == -1 or right == -1 or ⟦2⟧:\n        return -1\n    if subtree.colour == \"black\":\n        return ⟦3⟧\n    return left",
        blanks: [["0"], ["subtree.right"], ["left != right", "right != left"], ["left + 1", "1 + left", "right + 1", "1 + right"]] },
      { id: "q6-f10", topic: "bal-avl", ref: "BAL §3.1", title: "AVL balance",
        task: "Course height (count nodes; empty = 0) and the reference sheet's balance.",
        tpl: "def height(self, subtree):\n    if subtree is None:\n        return ⟦0⟧\n    return ⟦1⟧ + max(self.height(subtree.left), self.height(subtree.right))\n\ndef balance(self, node):\n    return self.height(⟦2⟧) - self.height(⟦3⟧)",
        blanks: [["0"], ["1"], ["node.right"], ["node.left"]] },
    ],

    /* ============================================================ Level 4: sim */
    sim: [
      { id: "q6-s01", topic: "bal-rbrot", ref: "BAL §6.1", title: "Three in a row (zig-zig)",
        engine: "rb", params: { values: [10, 20, 30], show: "each" },
        intro: "<p>Write the tree after <em>each</em> insertion as a preorder list, with <code>r</code> after red nodes.</p>" },
      { id: "q6-s02", topic: "bal-rbrot", ref: "BAL §5.5", title: "A bend (zig-zag)",
        engine: "rb", params: { values: [30, 10, 20], show: "each" } },
      { id: "q6-s03", topic: "bal-rbins", ref: "BAL §6.1", title: "Sorted input (ascending)",
        engine: "rb", params: { values: [5, 10, 15, 20, 25, 30, 35, 40], show: "each" },
        intro: "<p>A plain BST would become a stick of height 8. Watch the red-black tree stay short.</p>" },
      { id: "q6-s04", topic: "bal-rbins", ref: "BAL §6.1", title: "Sorted input (descending)",
        engine: "rb", params: { values: [90, 80, 70, 60, 50, 40, 30], show: "final" } },
      { id: "q6-s05", topic: "bal-swap", ref: "BAL §6.2", title: "A swap that travels up",
        engine: "rb", params: { values: [40, 20, 60, 10, 30, 25, 27, 26], show: "each" },
        intro: "<p>The last insertion causes a colour swap and then a rotation higher up.</p>" },
      { id: "q6-s06", topic: "bal-rbins", ref: "BAL §6.2", title: "Insert and redraw each time",
        engine: "rb", params: { values: [45, 25, 65, 15, 35, 30], show: "each" }, random: true },
      { id: "q6-s07", topic: "bal-rbins", ref: "BAL §6.2", title: "Mixed sequence: final tree",
        engine: "rb", params: { values: [52, 18, 73, 9, 30, 41, 66, 88], show: "final" }, random: true },
      { id: "q6-s08", topic: "bal-rbins", ref: "BAL §6.2", title: "Mixed sequence: every step",
        engine: "rb", params: { values: [60, 40, 80, 30, 50, 45, 47], show: "each" }, random: true },
      { id: "q6-s09", topic: "bal-rbins", ref: "BAL §6.2", title: "Quiz-length sequence",
        engine: "rb", params: { values: [12, 57, 33, 81, 25, 69, 47, 90], show: "final" }, random: true },
      { id: "q6-s10", topic: "bal-rbins", ref: "BAL §6.3", title: "Exam drill",
        engine: "rb", params: { values: [44, 22, 66, 11, 33, 27, 30, 29], show: "each" }, random: true,
        intro: "<p>On paper, label G, P, S, C and name the fix for every broken rule before you type the preorder.</p>" },
      { id: "q6-s11", topic: "bal-why", ref: "BAL §1.1", title: "Plain BST from sorted data",
        engine: "bst", params: { values: [5, 10, 15, 20, 25, 30, 35, 40], ask: ["pre", "height"] },
        intro: "<p>Same values as \"Sorted input (ascending)\", but in a plain BST. Compare the heights.</p>" },
      { id: "q6-s12", topic: "bal-why", ref: "BAL §1.1", title: "Plain BST for contrast",
        engine: "bst", params: { values: [52, 18, 73, 9, 30, 41, 66, 88], ask: ["pre", "height"] }, random: true },
    ],

    /* ============================================================ Level 6: explain */
    explain: [
      { id: "q6-e01", topic: "bal-swap", ref: "BAL §5.1", marks: 3,
        q: "Why are new nodes inserted into a red-black tree coloured <strong>red</strong>? Which rules can the insertion break?",
        points: [
          { t: "A red node adds no black node to any path", kw: ["no black|doesn.t (add|change|increase)|not add", "path|count"], min: 1 },
          { t: "So rule 4 (equal black counts) can't be broken, and rule 4 is the hard one to fix", kw: ["rule 4|four|black count|same number"], min: 1 },
          { t: "Only rule 2 (root black) or rule 3 (red parent) can break, and they're easy to fix", kw: ["rule 2|root", "rule 3|red parent|two red|red.red"], min: 1 },
        ],
        model: "<p>A red node doesn't add a black node to any path, so every root-to-null path keeps the same black count: rule 4 can't break. Rule 4 is the hard rule to repair. The only rules that can break are rule 2 (if the new node is the root: just make it black) and rule 3 (if its parent is red: colour swap or rotation).</p>" },
      { id: "q6-e02", topic: "bal-height", ref: "BAL §5.4", marks: 3,
        q: "Explain what a colour swap does, and why it never breaks rule 4. What problem can it cause?",
        points: [
          { t: "G becomes red, P and S become black", kw: ["g.*red|grandparent.*red", "p.*black|parent.*black|s.*black|sibling.*black"], min: 1 },
          { t: "Each path through G loses G's black but gains P's or S's: same count", kw: ["lose|gain|same|unchanged|balance out"], min: 1 },
          { t: "G is now red: it may be a red root (rule 2) or have a red parent (rule 3 higher up), so keep moving up", kw: ["higher|up the tree|move up|g's parent|root"], min: 1 },
        ],
        model: "<p>The colour swap exchanges G's colour with its children: G becomes red, P and S become black. Every path through G also passes through exactly one of P or S, so it loses one black (G) and gains one (P or S): the counts stay equal. But G is now red: if it is the root, rule 2 breaks (make it black); if its parent is red, rule 3 breaks two levels higher, so G becomes the new C and we continue.</p>" },
      { id: "q6-e03", topic: "bal-rbrot", ref: "BAL §5.5", marks: 3,
        q: "When S is black, why does a rotation (plus recolouring) fix rule 3, and why does the insertion stop there?",
        points: [
          { t: "The rotation moves P (or C) into G's spot, keeping BST order", kw: ["g's (spot|place)|takes.*place|moves up|order"], min: 1 },
          { t: "New top black, G and the other node red: no two reds in a row", kw: ["black", "red"], min: 2 },
          { t: "The top is black like G was, and black counts are unchanged, so nothing above changes: stop", kw: ["stop|finish|done|nothing above|no need"], min: 1 },
        ],
        model: "<p>A colour swap can't work because S is black. Rotating at G (single for a straight line, double for a bend) puts the middle value on top with the other two as its children. Colouring the top black and G red leaves the two red nodes as children of a black node, so rule 3 holds, and each path still passes exactly one black among these nodes, so rule 4 holds. The subtree's top is black, as G was, so nothing above can break: the insertion is finished.</p>" },
      { id: "q6-e04", topic: "bal-height", ref: "BAL §4.4", marks: 4,
        q: "Why is the height of a red-black tree at most about 2 log<sub>2</sub>(n + 1)? What does that mean for search?",
        points: [
          { t: "Every root-to-null path has the same number of blacks, b (rule 4)", kw: ["same number|rule 4|black count"], min: 1 },
          { t: "Shortest branch can be all black: b nodes", kw: ["shortest|all black"], min: 1 },
          { t: "No two reds in a row (rule 3), so the longest alternates: at most 2b", kw: ["altern|twice|2b|rule 3|two reds"], min: 1 },
          { t: "So height is O(log n) and search is O(log n)", kw: ["log"], min: 1 },
        ],
        model: "<p>Rule 4: every root-to-null path has the same number of black nodes, b. The shortest possible branch is all black (b nodes). Rule 3 forbids two reds in a row and the root is black, so the longest branch alternates black and red: at most 2b nodes. No branch is more than twice as long as another, which gives a height of at most 2 log<sub>2</sub>(n + 1). Search visits at most height nodes, so it is <em>O</em>(log n), even for sorted input.</p>" },
      { id: "q6-e05", topic: "bal-why", ref: "BAL §1.1", marks: 3,
        q: "Why does a plain BST need balancing? Use sorted input as your example.",
        points: [
          { t: "Sorted input makes every node go the same way: a stick / linked list", kw: ["stick|linked list|one side|straight|chain"], min: 1 },
          { t: "Height becomes n, so search becomes O(n)", kw: ["o\\(n\\)|linear|height.*n"], min: 1 },
          { t: "A balanced tree keeps height O(log n) whatever the order", kw: ["log"], min: 1 },
        ],
        model: "<p>BST search and insert visit at most height nodes. Inserting 1, 2, 3, …, n puts each value to the right of the last: the tree is a stick with height n and behaves like a linked list, so search is <em>O</em>(n). Balanced trees (AVL, red-black) store a little extra information and rotate to keep the height <em>O</em>(log n) whatever order the data arrives in.</p>" },
      { id: "q6-e06", topic: "bal-rules", ref: "BAL §4.2", marks: 2,
        q: "Explain why this tree is <em>not</em> a valid red-black tree, even though it has no red nodes.",
        draw: { kind: "tree", tree: [B(30), B(20), [B(40), null, B(50)]] },
        points: [
          { t: "Null leaves count; paths to every null must have the same number of blacks", kw: ["null|none|empty"], min: 1 },
          { t: "e.g. 30 → 20 → null has 2 blacks but 30 → 40 → 50 → null has 3 (rule 4)", kw: ["rule 4|2|3|differ|not the same"], min: 1 },
        ],
        model: "<p>Rule 4 counts black nodes on every path to a null leaf. 30 → 20 → null passes 2 blacks, and so does 30 → 40 → null (40's missing left child), but 30 → 40 → 50 → null passes 3. The counts differ, so rule 4 is broken.</p>" },
      { id: "q6-e07", topic: "bal-rbrot", ref: "BAL §2.2", marks: 3,
        q: "Why does a zig-zag (bent) G → P → C need a double rotation instead of a single one?",
        points: [
          { t: "A single rotation at G on a bent path just bends it the other way (C stays in the middle level)", kw: ["bend|other way|still|doesn.t (fix|work)"], min: 1 },
          { t: "First rotate at P to make G → C → P a straight line", kw: ["first|at p|straight"], min: 1 },
          { t: "Then rotate at G: C (the middle value) ends on top", kw: ["middle|c (ends|is) on top|c takes|then.*g"], min: 1 },
        ],
        model: "<p>With a bend, C's value is between G and P. A single rotation at G would lift P, leaving C still hanging off a red node: the shape is just mirrored. Rotating at P first lifts C above P and makes the path straight; the second rotation at G then lifts C into G's place, with the smaller and larger of G and P as its children. C is then coloured black and G red.</p>" },
      { id: "q6-e08", topic: "bal-avl", ref: "BAL §8.1", marks: 3,
        q: "Compare AVL trees and red-black trees: what extra information does each store, what condition does each keep, and what tools does each use to fix itself?",
        points: [
          { t: "AVL stores heights; balance = height(right) − height(left) in −1..+1", kw: ["height|balance"], min: 1 },
          { t: "Red-black stores a colour and keeps the 4 colouring rules", kw: ["colou?r|red|black"], min: 1 },
          { t: "AVL uses rotations; red-black uses colour swaps and rotations; both O(log n)", kw: ["rotat", "swap|recolou?r|log"], min: 2 },
        ],
        model: "<p>AVL: every node stores its subtree's height, and every balance (height(right) − height(left)) must be −1, 0 or +1; a ±2 is fixed by a single or double rotation. Red-black: every node stores a colour, and the four colouring rules must hold; a broken rule is fixed by a colour swap (S red) or a rotation plus recolouring (S black). Both keep height <em>O</em>(log n).</p>" },
    ],

    /* ============================================================ Level 7: code */
    code: [
      { id: "q6-c01", topic: "bal-rot", ref: "BAL §2.3", level: "Warm-up", title: "rotate_left(a)",
        task: "<p>Add <code>rotate_left(self, a)</code> to <code>RBTree</code>. <code>a</code>'s right child moves up; return the new top of the subtree. Don't change colours.</p>",
        starter: RB_CLASS + "\n    def rotate_left(self, a):\n        pass\n",
        hints: ["Save <code>b = a.right</code> first.", "Move b's left subtree across to <code>a.right</code> <em>before</em> setting <code>b.left = a</code>."],
        rubric: ["Three links in the right order", "Returns the new top", "Keeps b's old left subtree"],
        model: RB_CLASS + `
    def rotate_left(self, a):
        b = a.right
        a.right = b.left
        b.left = a
        return b
`,
        tests: [
          { name: "Stick of three", code: T_HELP + "t = tree((10, 'b', None, (20, 'r', None, (30, 'r'))))\ntop = t.rotate_left(t.root)\nassert top.data == 20, f'new top should be 20, got {top.data}'\nassert pre(top) == ['20r', '10', '30r'], pre(top)" },
          { name: "Middle subtree moves across", code: T_HELP + "t = tree((15, 'b', (10, 'b'), (25, 'b', (20, 'r'), (30, 'r'))))\ntop = t.rotate_left(t.root)\nassert pre(top) == ['25', '15', '10', '20r', '30r'], pre(top)\nassert top.left.right.data == 20, '20 should become 15.right'" },
          { name: "Empty middle subtree", code: T_HELP + "t = tree((1, 'b', None, (2, 'b')))\ntop = t.rotate_left(t.root)\nassert top.left.right is None and top.right is None" },
          { name: "Bigger tree keeps inorder", code: T_HELP + "def ino(n):\n    return [] if n is None else ino(n.left) + [n.data] + ino(n.right)\nt = tree((40, 'b', (20, 'b', (10, 'b'), (30, 'b')), (60, 'r', (50, 'b', (45, 'r')), (70, 'b', None, (80, 'r')))))\nbefore = ino(t.root)\ntop = t.rotate_left(t.root)\nassert ino(top) == before, ino(top)\nassert top.data == 60 and top.left.data == 40 and top.left.right.data == 50" },
        ] },
      { id: "q6-c02", topic: "bal-rot", ref: "BAL §2.3", level: "Warm-up", title: "rotate_right(a)",
        task: "<p>Add <code>rotate_right(self, a)</code>: <code>a</code>'s left child moves up. Return the new top.</p>",
        starter: RB_CLASS + "\n    def rotate_right(self, a):\n        pass\n",
        hints: ["Mirror image of rotate_left: swap every left and right."],
        rubric: ["b = a.left; a.left = b.right; b.right = a; return b"],
        model: RB_CLASS + `
    def rotate_right(self, a):
        b = a.left
        a.left = b.right
        b.right = a
        return b
`,
        tests: [
          { name: "Stick of three", code: T_HELP + "t = tree((30, 'b', (20, 'r', (10, 'r'))))\ntop = t.rotate_right(t.root)\nassert pre(top) == ['20r', '10r', '30'], pre(top)" },
          { name: "Middle subtree moves across", code: T_HELP + "t = tree((50, 'b', (30, 'b', (20, 'b'), (40, 'b')), (70, 'b')))\ntop = t.rotate_right(t.root)\nassert pre(top) == ['30', '20', '50', '40', '70'], pre(top)" },
          { name: "One node below", code: T_HELP + "t = tree((2, 'b', (1, 'r')))\ntop = t.rotate_right(t.root)\nassert top.data == 1 and top.right.data == 2 and top.right.left is None" },
        ] },
      { id: "q6-c03", topic: "bal-rules", ref: "BAL §4.5", level: "Warm-up", title: "count_red() recursively",
        task: "<p>Write <code>count_red(self)</code>, which returns how many red nodes the tree has. Do it <strong>recursively</strong> with a helper <code>count_red_in(self, subtree)</code>.</p>",
        starter: RB_CLASS + "\n    def count_red_in(self, subtree):\n        pass\n\n    def count_red(self):\n        return self.count_red_in(self.root)\n",
        hints: ["Base case: an empty subtree has 0 red nodes.", "<pre>here = 1 if subtree.colour == \"red\" else 0</pre>"],
        rubric: ["Base case None → 0", "Counts this node plus both subtrees", "Wrapper calls the helper on self.root"],
        mustRecurse: "count_red_in",
        model: RB_CLASS + `
    def count_red_in(self, subtree):
        if subtree is None:
            return 0
        here = 1 if subtree.colour == "red" else 0
        return here + self.count_red_in(subtree.left) + self.count_red_in(subtree.right)

    def count_red(self):
        return self.count_red_in(self.root)
`,
        tests: [
          { name: "Empty tree", code: T_HELP + "assert RBTree().count_red() == 0" },
          { name: "Small tree", code: T_HELP + "t = tree((40, 'b', (20, 'r', (10, 'b'), (30, 'b')), (60, 'r', (50, 'b'), (70, 'b', None, (80, 'r')))))\ngot = t.count_red()\nassert got == 3, f'expected 3, got {got}'" },
          { name: "All black", code: T_HELP + "t = tree((20, 'b', (10, 'b'), (30, 'b')))\nassert t.count_red() == 0" },
          { name: "Long chain (larger data)", code: T_HELP + "t = RBTree()\nt.root = None\nfor i in range(300):\n    t.root = RBTree.Node(i, t.root, None, 'red' if i % 3 == 0 else 'black')\ngot = t.count_red()\nassert got == 100, f'expected 100, got {got}'" },
        ] },
      { id: "q6-c04", topic: "bal-swap", ref: "BAL §5.4", level: "Warm-up", title: "colour_swap(g)",
        task: "<p>Write <code>colour_swap(self, g)</code>: G becomes red and both of its children become black. If <code>g</code> is the root, make it black again afterwards (rule 2).</p>",
        starter: RB_CLASS + "\n    def colour_swap(self, g):\n        pass\n",
        hints: ["Set <code>g.colour</code>, <code>g.left.colour</code>, <code>g.right.colour</code>.", "Then <code>if g is self.root:</code> …"],
        rubric: ["G red, both children black", "Root goes back to black"],
        model: RB_CLASS + `
    def colour_swap(self, g):
        g.colour = "red"
        g.left.colour = "black"
        g.right.colour = "black"
        if g is self.root:
            g.colour = "black"
`,
        tests: [
          { name: "Swap below the root", code: T_HELP + "t = tree((50, 'b', (30, 'b', (20, 'r', (10, 'r')), (40, 'r')), (70, 'b')))\ng = t.root.left\nt.colour_swap(g)\nassert pre(t.root) == ['50', '30r', '20', '10r', '40', '70'], pre(t.root)" },
          { name: "Swap at the root", code: T_HELP + "t = tree((40, 'b', (20, 'r', (10, 'r')), (60, 'r')))\nt.colour_swap(t.root)\nassert pre(t.root) == ['40', '20', '10r', '60'], pre(t.root)" },
        ] },
      { id: "q6-c05", topic: "bal-height", ref: "BAL §4.5", level: "Core", title: "black_height(subtree)",
        task: "<p>Write <code>black_height(self, subtree)</code>: the number of black nodes on every path from <code>subtree</code> down to a null (don't count the null), or <code>-1</code> if two paths disagree. An empty subtree returns 0.</p>",
        starter: RB_CLASS + "\n    def black_height(self, subtree):\n        pass\n",
        hints: ["Get the black-height of both children first.", "If either is −1, or they differ, return −1.", "Otherwise add 1 if this node is black."],
        rubric: ["Base case 0", "Detects a mismatch (or a −1 below)", "Adds 1 only for black nodes"],
        mustRecurse: "black_height",
        model: RB_CLASS + `
    def black_height(self, subtree):
        if subtree is None:
            return 0
        left = self.black_height(subtree.left)
        right = self.black_height(subtree.right)
        if left == -1 or right == -1 or left != right:
            return -1
        if subtree.colour == "black":
            return left + 1
        return left
`,
        tests: [
          { name: "Empty", code: T_HELP + "assert RBTree().black_height(None) == 0" },
          { name: "Valid tree", code: T_HELP + "t = tree((30, 'b', (20, 'r', (10, 'b'), (25, 'b')), (40, 'b', None, (50, 'r'))))\ngot = t.black_height(t.root)\nassert got == 2, f'expected 2, got {got}'" },
          { name: "One black child only", code: T_HELP + "t = tree((30, 'b', (20, 'b')))\ngot = t.black_height(t.root)\nassert got == -1, f'expected -1, got {got}'" },
          { name: "Mismatch deep inside", code: T_HELP + "t = tree((40, 'b', (20, 'b', (10, 'b'), (30, 'b')), (60, 'b', (50, 'b'), (70, 'b', None, (80, 'b')))))\ngot = t.black_height(t.root)\nassert got == -1, f'expected -1, got {got}'" },
          { name: "Perfect all-black tree of 255 nodes", code: T_HELP + "def perfect(lo, hi):\n    if lo > hi:\n        return None\n    mid = (lo + hi) // 2\n    return RBTree.Node(mid, perfect(lo, mid - 1), perfect(mid + 1, hi), 'black')\nt = RBTree()\nt.root = perfect(1, 255)\nassert t.black_height(t.root) == 8" },
        ] },
      { id: "q6-c06", topic: "bal-rules", ref: "BAL §4.5", level: "Core", title: "has_red_red(subtree)",
        task: "<p>Write <code>has_red_red(self, subtree)</code>: return <code>True</code> if any red node in the subtree has a red child (rule 3 broken), otherwise <code>False</code>.</p>",
        starter: RB_CLASS + "\n    def has_red_red(self, subtree):\n        pass\n",
        hints: ["If this node is red, look at both children (careful with None).", "Then recurse into both subtrees."],
        rubric: ["Checks children only when the node is red", "Handles None children", "Recurses on both sides"],
        mustRecurse: "has_red_red",
        model: RB_CLASS + `
    def has_red_red(self, subtree):
        if subtree is None:
            return False
        if subtree.colour == "red":
            for child in (subtree.left, subtree.right):
                if child is not None and child.colour == "red":
                    return True
        return self.has_red_red(subtree.left) or self.has_red_red(subtree.right)
`,
        tests: [
          { name: "Empty", code: T_HELP + "assert RBTree().has_red_red(None) is False" },
          { name: "Valid tree", code: T_HELP + "t = tree((40, 'b', (20, 'r', (10, 'b'), (30, 'b')), (60, 'r', (50, 'b'), (70, 'b', None, (80, 'r')))))\nassert t.has_red_red(t.root) is False" },
          { name: "Red under red (left)", code: T_HELP + "t = tree((50, 'b', (30, 'r', (20, 'r')), (70, 'r')))\nassert t.has_red_red(t.root) is True" },
          { name: "Deep on the right", code: T_HELP + "t = tree((40, 'b', (20, 'b'), (60, 'b', (50, 'b'), (70, 'r', None, (80, 'r')))))\nassert t.has_red_red(t.root) is True" },
          { name: "Long alternating chain", code: T_HELP + "t = RBTree()\nfor i in range(400):\n    t.root = RBTree.Node(i, t.root, None, 'red' if i % 2 else 'black')\nassert t.has_red_red(t.root) is False\nt.root.left.colour = 'red'\nassert t.has_red_red(t.root) is (t.root.colour == 'red')" },
        ] },
      { id: "q6-c07", topic: "bal-rules", ref: "BAL §4.5", level: "Stretch", title: "is_valid_rb()",
        task: "<p>Write <code>is_valid_rb(self)</code>, which returns <code>True</code> when the tree obeys rules 2, 3 and 4 (an empty tree is valid). Write any helpers you need.</p>",
        starter: RB_CLASS + "\n    def is_valid_rb(self):\n        pass\n",
        hints: ["Rule 2: look at <code>self.root.colour</code>.", "Rule 3: a recursive red-red check.", "Rule 4: a recursive black-height that returns −1 on a mismatch."],
        rubric: ["Empty tree valid", "Rule 2 checked", "Rule 3 checked everywhere", "Rule 4 checked on every path (including missing children)"],
        model: RB_CLASS + `
    def black_height(self, subtree):
        if subtree is None:
            return 0
        left = self.black_height(subtree.left)
        right = self.black_height(subtree.right)
        if left == -1 or right == -1 or left != right:
            return -1
        return left + (1 if subtree.colour == "black" else 0)

    def has_red_red(self, subtree):
        if subtree is None:
            return False
        if subtree.colour == "red":
            for child in (subtree.left, subtree.right):
                if child is not None and child.colour == "red":
                    return True
        return self.has_red_red(subtree.left) or self.has_red_red(subtree.right)

    def is_valid_rb(self):
        if self.root is None:
            return True
        if self.root.colour != "black":
            return False
        if self.has_red_red(self.root):
            return False
        return self.black_height(self.root) != -1
`,
        tests: [
          { name: "Empty tree", code: T_HELP + "assert RBTree().is_valid_rb() is True" },
          { name: "Valid", code: T_HELP + "assert tree((40, 'b', (20, 'r', (10, 'b'), (30, 'b')), (60, 'r', (50, 'b'), (70, 'b', None, (80, 'r'))))).is_valid_rb() is True" },
          { name: "Red root", code: T_HELP + "assert tree((30, 'r', (20, 'b'), (40, 'b'))).is_valid_rb() is False" },
          { name: "Two reds", code: T_HELP + "assert tree((30, 'b', (20, 'r', (10, 'r')), (40, 'r'))).is_valid_rb() is False" },
          { name: "Missing child breaks rule 4", code: T_HELP + "assert tree((30, 'b', (20, 'b'))).is_valid_rb() is False" },
          { name: "All black perfect tree (larger)", code: T_HELP + "def perfect(lo, hi):\n    if lo > hi:\n        return None\n    mid = (lo + hi) // 2\n    return RBTree.Node(mid, perfect(lo, mid - 1), perfect(mid + 1, hi), 'black')\nt = RBTree()\nt.root = perfect(1, 511)\nassert t.is_valid_rb() is True\nt.root.right.right.right.colour = 'red'\nassert t.is_valid_rb() is False" },
        ] },
      { id: "q6-c08", topic: "bal-avl", ref: "BAL §3.1", level: "Core", title: "AVL balance(node)",
        task: "<p>For a plain BST (no stored heights), write <code>height(self, subtree)</code> using the course's definition (count nodes; empty = 0) and <code>balance(self, node)</code> = height of right subtree − height of left subtree.</p>",
        starter: "class BST:\n    class Node:\n        def __init__(self, data=None, left=None, right=None):\n            self.data = data\n            self.left = left\n            self.right = right\n\n    def __init__(self):\n        self.root = None\n\n    def height(self, subtree):\n        pass\n\n    def balance(self, node):\n        pass\n",
        hints: ["<pre>return 1 + max(self.height(subtree.left), self.height(subtree.right))</pre>", "Right minus left."],
        rubric: ["Empty = 0, leaf = 1", "Right − left (not left − right)"],
        mustRecurse: "height",
        model: `class BST:
    class Node:
        def __init__(self, data=None, left=None, right=None):
            self.data = data
            self.left = left
            self.right = right

    def __init__(self):
        self.root = None

    def height(self, subtree):
        if subtree is None:
            return 0
        return 1 + max(self.height(subtree.left), self.height(subtree.right))

    def balance(self, node):
        return self.height(node.right) - self.height(node.left)
`,
        tests: [
          { name: "Leaf and empty", code: "b = BST()\nn = BST.Node(5)\nassert b.height(None) == 0\nassert b.height(n) == 1\nassert b.balance(n) == 0" },
          { name: "Leaning right", code: "N = BST.Node\nb = BST()\nt = N(40, N(20, N(10)), N(60, N(50), N(70, None, N(80))))\nassert b.height(t) == 4, b.height(t)\nassert b.balance(t) == 1, b.balance(t)\nassert b.balance(t.left) == -1, b.balance(t.left)" },
          { name: "Off balance", code: "N = BST.Node\nb = BST()\nt = N(10, None, N(20, None, N(30)))\nassert b.balance(t) == 2, f'expected +2, got {b.balance(t)}'" },
          { name: "Long stick (larger data)", code: "N = BST.Node\nb = BST()\nt = None\nfor i in range(200, 0, -1):\n    t = N(i, t)\nassert b.height(t) == 200\nassert b.balance(t) == -199" },
        ] },
      { id: "q6-c09", topic: "bal-rbins", ref: "BAL §5.6", level: "Stretch", title: "insert(data): full bottom-up insertion",
        task: "<p>Write <code>insert(self, data)</code> for the red-black tree using the course's <strong>bottom-up</strong> method: insert as a BST with a red node, then move up fixing rule 3 (colour swap if S is red, single or double rotation at G if S is black, then new top black and G red) and finally rule 2. Nodes have no parent links: remember the path you walked down (a list works).</p>",
        starter: RB_CLASS + "\n    def rotate_left(self, a):\n        b = a.right\n        a.right = b.left\n        b.left = a\n        return b\n\n    def rotate_right(self, a):\n        b = a.left\n        a.left = b.right\n        b.right = a\n        return b\n\n    def insert(self, data):\n        pass\n",
        hints: ["Walk down appending each node to <code>path</code>; attach the new red node and append it too.", "With <code>i</code> the index of C in path: P = path[i-1], G = path[i-2]. Loop while both C and P are red.", "After a rotation, reattach the new top to path[i-3] (or make it the root), recolour and stop. After a colour swap, set i -= 2."],
        rubric: ["BST insert of a red node", "Colour swap when S is red, then continue from G", "Single or double rotation at G when S is black, reattached correctly", "Recolour after rotation and stop", "Root made black"],
        model: RB_CLASS + `
    def rotate_left(self, a):
        b = a.right
        a.right = b.left
        b.left = a
        return b

    def rotate_right(self, a):
        b = a.left
        a.left = b.right
        b.right = a
        return b

    def insert(self, data):
        path = []
        curr = self.root
        while curr is not None:
            path.append(curr)
            curr = curr.left if data < curr.data else curr.right
        nn = RBTree.Node(data)
        if not path:
            self.root = nn
        elif data < path[-1].data:
            path[-1].left = nn
        else:
            path[-1].right = nn
        path.append(nn)
        i = len(path) - 1
        while i >= 2 and path[i].colour == "red" and path[i - 1].colour == "red":
            c, p, g = path[i], path[i - 1], path[i - 2]
            s = g.right if g.left is p else g.left
            if s is not None and s.colour == "red":
                g.colour = "red"
                p.colour = "black"
                s.colour = "black"
                i -= 2
            else:
                if g.left is p:
                    if p.right is c:
                        g.left = self.rotate_left(p)
                    top = self.rotate_right(g)
                else:
                    if p.left is c:
                        g.right = self.rotate_right(p)
                    top = self.rotate_left(g)
                top.colour = "black"
                g.colour = "red"
                if i >= 3:
                    gg = path[i - 3]
                    if gg.left is g:
                        gg.left = top
                    else:
                        gg.right = top
                else:
                    self.root = top
                break
        self.root.colour = "black"
`,
        tests: [
          { name: "First node is a black root", code: T_HELP + "t = RBTree()\nt.insert(7)\nassert pre(t.root) == ['7'], pre(t.root)" },
          { name: "10 to 80 in order", code: T_HELP + "t = RBTree()\nfor v in [10, 20, 30, 40, 50, 60, 70, 80]:\n    t.insert(v)\ngot = ' '.join(pre(t.root))\nassert got == '40 20r 10 30 60r 50 70 80r', got" },
          { name: "Swaps that travel up, double rotations", code: T_HELP + "t = RBTree()\nfor v in [40, 20, 60, 10, 30, 25, 27, 26]:\n    t.insert(v)\ngot = ' '.join(pre(t.root))\nassert got == '27 20r 10 25 26r 40r 30 60', got" },
          { name: "Zig-zag at the root", code: T_HELP + "t = RBTree()\nfor v in [60, 50, 55, 20, 30, 10, 25, 27]:\n    t.insert(v)\ngot = ' '.join(pre(t.root))\nassert got == '30 20r 10 25 27r 55r 50 60', got" },
          { name: "1000 sorted values stay short", code: T_HELP + "import math\ndef h(n):\n    return 0 if n is None else 1 + max(h(n.left), h(n.right))\ndef bh(n):\n    if n is None:\n        return 0\n    a, b = bh(n.left), bh(n.right)\n    assert a == b, 'rule 4 broken'\n    if n.colour == 'red':\n        for k in (n.left, n.right):\n            assert k is None or k.colour == 'black', 'rule 3 broken'\n    return a + (n.colour == 'black')\nt = RBTree()\nfor v in range(1000):\n    t.insert(v)\nbh(t.root)\nassert t.root.colour == 'black'\nassert h(t.root) <= 2 * math.log2(1001), f'height {h(t.root)} too big'" },
        ] },
    ],

    /* ============================================================ Level 8: mock */
    mock: [
      { id: "q6-mockA", title: "Mock Quiz 6 · A", minutes: 20,
        parts: [
          { name: "Part A · Short answer", items: [
            { q: "<p>State the four red-black tree colouring rules.</p>", marks: 2,
              points: [
                { t: "Every node red or black; the root is black", kw: ["root.*black|black.*root"], min: 1 },
                { t: "Red node → black children; equal black count on every root-to-null path", kw: ["red.*children|two red", "path|same number"], min: 2 },
              ],
              model: "<ol><li>Every node is red or black.</li><li>The root is black.</li><li>If a node is red, its children are black.</li><li>Every path from the root to a null node has the same number of black nodes.</li></ol>" },
            { q: "<p>Which rule does each tree break? (Give a rule number or \"valid\".)</p>",
              draw: { kind: "group", items: [ { kind: "tree", tree: [B(40), B(30), null] }, { kind: "tree", tree: [B(40), [R(30), null, R(35)], R(50)] }, { kind: "tree", tree: [B(40), R(30), R(50)] } ], captions: ["(a)", "(b)", "(c)"] },
              marks: 3,
              rubric: [ { t: "(a) Rule 4: 40 → null has 1 black, 40 → 30 → null has 2", m: 1 }, { t: "(b) Rule 3: 30 and 35 are both red", m: 1 }, { t: "(c) Valid", m: 1 } ],
              model: "<p>(a) Rule 4. (b) Rule 3. (c) Valid.</p>" },
          ]},
          { name: "Part B · Insertion", items: [
            { q: "<p>Insert <strong>15, 30, 45, 40, 42, 10, 5</strong> (in this order) into an empty red-black tree using bottom-up insertion. Draw the tree after <em>each</em> insertion, marking every node R or B. For each broken rule, name G, P, S, C and the fix.</p>", marks: 10,
              rubric: [
                { t: "15: root → black. 30: red child, OK", m: 1 },
                { t: "45: G 15, P 30, C 45, S null (black) → single left rotation at 15; 30 black, 15 and 45 red", m: 2 },
                { t: "40: S = 15 red → colour swap (30 red, 15 and 45 black), then root 30 → black", m: 2 },
                { t: "42: G 45, P 40, C 42, S null → zig-zag: left at 40, right at 45; 42 black, 40 and 45 red", m: 2 },
                { t: "10: parent 15 black, OK", m: 1 },
                { t: "5: G 15, P 10, C 5, S null → single right rotation at 15; 10 black, 5 and 15 red", m: 1 },
                { t: "Final tree correct: 30 B; 10 B (5 R, 15 R); 42 B (40 R, 45 R)", m: 1 },
              ],
              model: "<p>Preorder after each insertion (r = red):</p><ul><li>15: <code>15</code></li><li>30: <code>15 30r</code></li><li>45: rotation at 15 → <code>30 15r 45r</code></li><li>40: colour swap, root black → <code>30 15 45 40r</code></li><li>42: double rotation (left at 40, right at 45) → <code>30 15 42 40r 45r</code></li><li>10: <code>30 15 10r 42 40r 45r</code></li><li>5: rotation right at 15 → <code>30 10 5r 15r 42 40r 45r</code></li></ul>" },
          ]},
          { name: "Part C · Code", items: [
            { q: "<p>Write <code>rotate_right(self, a)</code> for a tree whose nodes have <code>data</code>, <code>left</code>, <code>right</code>. Return the new top of the subtree.</p>",
              starter: RB_CLASS + "\n    def rotate_right(self, a):\n        pass\n",
              marks: 4,
              rubric: [ { t: "b = a.left", m: 1 }, { t: "a.left = b.right (before b.right changes)", m: 1 }, { t: "b.right = a", m: 1 }, { t: "return b", m: 1 } ],
              modelCode: RB_CLASS + "\n    def rotate_right(self, a):\n        b = a.left\n        a.left = b.right\n        b.right = a\n        return b\n",
              tests: [ { name: "Middle subtree moves", code: T_HELP + "t = tree((50, 'b', (30, 'b', (20, 'b'), (40, 'b')), (70, 'b')))\ntop = t.rotate_right(t.root)\nassert pre(top) == ['30', '20', '50', '40', '70'], pre(top)" } ] },
          ]},
        ] },
      { id: "q6-mockB", title: "Mock Quiz 6 · B", minutes: 20,
        parts: [
          { name: "Part A · Short answer", items: [
            { q: "<p>27 was just inserted into this red-black tree. Name G, P, S and C, say which fix is needed, and draw the result.</p>",
              draw: { kind: "tree", tree: [B(30), [R(20), B(10), [B(25), null, R(27)]], [B(50), null, null]] },
              marks: 3,
              rubric: [ { t: "No red-red: 27's parent 25 is black", m: 2 }, { t: "So nothing changes; the tree stays as drawn", m: 1 } ],
              model: "<p>Trick question: 27's parent 25 is <em>black</em>, so no rule is broken. There is no G, P, S, C to name and the tree stays as drawn. Always check the parent's colour first.</p>" },
            { q: "<p>Why are new nodes inserted red, and why does a colour swap never change the number of black nodes on a path?</p>", marks: 2,
              points: [
                { t: "Red adds no black to any path, so rule 4 can't break", kw: ["rule 4|no black|black count"], min: 1 },
                { t: "Swap: path loses G's black but gains P's or S's", kw: ["lose|gain|same"], min: 1 },
              ],
              model: "<p>A red node adds no black node to any path, so rule 4 is safe. In a colour swap G turns red but P and S turn black; every path through G passes one of them, so each path loses one black and gains one.</p>" },
          ]},
          { name: "Part B · Insertion", items: [
            { q: "<p>Insert <strong>60, 50, 55, 20, 30, 10, 25, 27</strong> into an empty red-black tree (bottom-up). Draw the tree after each insertion, marking R or B, and name each fix.</p>", marks: 10,
              rubric: [
                { t: "60 black root; 50 red", m: 1 },
                { t: "55: S null, zig-zag → left at 50, right at 60; 55 black, 50 and 60 red", m: 2 },
                { t: "20: S = 60 red → colour swap, then root → black", m: 1 },
                { t: "30: G 50, P 20, C 30, S null → zig-zag (left at 20, right at 50); 30 black, 20 and 50 red", m: 2 },
                { t: "10: S = 50 red → colour swap at 30 (stops: 55 black). 25: parent 20 black, OK", m: 1 },
                { t: "27: S = 10 red → colour swap at 20; then 30 and 20 red: G 55, P 30, C 20, S 60 black → straight (left-left), single right rotation at 55; 30 black, 55 red", m: 2 },
                { t: "Final: 30 B; 20 R (10 B, 25 B with right 27 R); 55 R (50 B, 60 B)", m: 1 },
              ],
              model: "<p>Preorder after each insertion:</p><ul><li>60: <code>60</code></li><li>50: <code>60 50r</code></li><li>55: <code>55 50r 60r</code></li><li>20: <code>55 50 20r 60</code></li><li>30: <code>55 30 20r 50r 60</code></li><li>10: <code>55 30r 20 10r 50 60</code></li><li>25: <code>55 30r 20 10r 25r 50 60</code></li><li>27: <code>30 20r 10 25 27r 55r 50 60</code></li></ul>" },
          ]},
          { name: "Part C · Code", items: [
            { q: "<p>Write <code>black_height(self, subtree)</code>: return the number of black nodes on every path from <code>subtree</code> to a null (0 for an empty subtree), or −1 if any two paths disagree.</p>",
              starter: RB_CLASS + "\n    def black_height(self, subtree):\n        pass\n",
              marks: 5,
              rubric: [ { t: "Base case returns 0", m: 1 }, { t: "Recursive calls on both children", m: 1 }, { t: "Returns −1 on a mismatch or a −1 below", m: 2 }, { t: "Adds 1 only for a black node", m: 1 } ],
              modelCode: RB_CLASS + "\n    def black_height(self, subtree):\n        if subtree is None:\n            return 0\n        left = self.black_height(subtree.left)\n        right = self.black_height(subtree.right)\n        if left == -1 or right == -1 or left != right:\n            return -1\n        if subtree.colour == \"black\":\n            return left + 1\n        return left\n",
              tests: [
                { name: "Valid", code: T_HELP + "t = tree((30, 'b', (20, 'r', (10, 'b'), (25, 'b')), (40, 'b', None, (50, 'r'))))\nassert t.black_height(t.root) == 2" },
                { name: "Broken", code: T_HELP + "t = tree((30, 'b', (20, 'b')))\nassert t.black_height(t.root) == -1" },
              ] },
          ]},
        ] },
    ],
  });
})();
