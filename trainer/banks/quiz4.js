// Quiz 4 · Linked lists, sentinels, iterators, stacks and queues.
// Guide: guides/src/05-lists.typ (ref code LL). Every question is original.
(function () {
  // ---- shared Python snippets -------------------------------------------------
  // The course's doubly linked list (reference-sheet push_front / pop_front, plus push_back).
  const LL = `class LinkedList:
    class Node:
        def __init__(self, data, next=None, prev=None):
            self.data = data
            self.next = next
            self.prev = prev

    def __init__(self):
        self.front = None
        self.back = None

    def push_front(self, data):
        nn = self.Node(data, self.front)
        if self.front is None:
            self.back = nn
        else:
            self.front.prev = nn
        self.front = nn

    def push_back(self, data):
        nn = self.Node(data, None, self.back)
        if self.back is None:
            self.front = nn
        else:
            self.back.next = nn
        self.back = nn

    def pop_front(self):
        if self.front is not None:
            rm = self.front
            self.front = self.front.next
            if self.front is None:
                self.back = None
            else:
                self.front.prev = None
            del rm
`;
  // Skeleton given to students (no sentinels).
  const SKEL = `class LinkedList:
    class Node:
        def __init__(self, data, next=None, prev=None):
            self.data = data
            self.next = next
            self.prev = prev

    def __init__(self):
        self.front = None
        self.back = None
`;
  // Test helpers: build a list WITHOUT the student's methods, and check it forwards and backwards.
  const CHK = `def make(values):
    ll = LinkedList()
    prev = None
    for v in values:
        nn = LinkedList.Node(v, None, prev)
        if prev is None:
            ll.front = nn
        else:
            prev.next = nn
        prev = nn
    ll.back = prev
    return ll

def check(ll, expected):
    fwd = []
    curr = ll.front
    last = None
    while curr is not None and len(fwd) <= len(expected) + 5:
        assert curr.prev is last, f"prev pointer wrong at the node holding {curr.data}"
        fwd.append(curr.data)
        last = curr
        curr = curr.next
    assert fwd == expected, f"walking forwards: expected {expected}, got {fwd}"
    assert ll.back is last, "back does not point at the last node"
    bwd = []
    curr = ll.back
    while curr is not None and len(bwd) <= len(expected) + 5:
        bwd.append(curr.data)
        curr = curr.prev
    assert bwd == expected[::-1], f"walking backwards: expected {expected[::-1]}, got {bwd}"
    if not expected:
        assert ll.front is None and ll.back is None, "an empty list must have front and back both None"
`;
  const NOLIST = [["\\[\\s*\\]|\\blist\\(|\\.append\\(|\\[None\\]", "Don't store the data in a Python list: use nodes"]];

  // sentinel versions
  const SSKEL = `class LinkedList:
    class Node:
        def __init__(self, data, next=None, prev=None):
            self.data = data
            self.next = next
            self.prev = prev

    def __init__(self):
        self.front = self.Node(None)                    # front sentinel
        self.back = self.Node(None, None, self.front)   # back sentinel
        self.front.next = self.back
`;
  const SCHK = `def scheck(ll, expected):
    assert ll.front.prev is None and ll.back.next is None, "the sentinels' outer pointers must stay None"
    fwd = []
    curr = ll.front.next
    last = ll.front
    while curr is not ll.back and curr is not None and len(fwd) <= len(expected) + 5:
        assert curr.prev is last, f"prev pointer wrong at the node holding {curr.data}"
        fwd.append(curr.data)
        last = curr
        curr = curr.next
    assert curr is ll.back, "walking forwards never reached the back sentinel"
    assert fwd == expected, f"walking forwards: expected {expected}, got {fwd}"
    assert ll.back.prev is last, "back sentinel's prev is not the last data node"
`;

  // Singly linked checker for Stack / Queue classes
  const QCHK = `def qwalk(q):
    out = []
    curr = q.front
    last = None
    while curr is not None and len(out) < 1000:
        out.append(curr.data)
        last = curr
        curr = curr.next
    return out, last
`;

  const lst = (items, o = {}) => Object.assign({ kind: "list", items, double: true, back: true }, o);

  DSA.addBank("quiz4", {
    short: "Linked lists",
    tab: "Quiz 4",
    title: "Linked Lists",
    blurb: "Singly and doubly linked lists, the course's LinkedList, sentinels, iterators, stacks and queues (linked and circular-array).",
    guides: [["05-lists", "Linked Lists, Stacks & Queues"]],
    refCodes: { LL: "05-lists" },
    format: [["Format", "Paper, pencil"], ["Time", "About 20 minutes"], ["Covers", "Singly/doubly linked lists, sentinels, stacks, queues"]],
    mockMinutes: 20,
    includes: [],
    topics: [
      ["ll-adt", "List ADT: array vs linked"],
      ["ll-nodes", "Nodes, the LinkedList class, following pointers"],
      ["ll-walk", "Traversal, search, counting"],
      ["ll-insert", "push_front, push_back, insert"],
      ["ll-remove", "pop_front, pop_back, removing a node"],
      ["ll-runtime", "Run times of list operations"],
      ["ll-iter", "Iterators"],
      ["ll-sentinel", "Sentinel nodes"],
      ["ll-stack", "Stacks"],
      ["ll-queue", "Queues and circular arrays"],
      ["ll-selfadj", "Self-adjusting (move-to-front) list"],
    ],

    // =====================================================================
    mcq: [
      { id: "q4-m01", topic: "ll-adt", ref: "LL §1.1",
        q: "In the list ADT, what does it mean that a list has an <em>ordering</em>?",
        opts: ["There is a first item, a second item, and so on: position matters", "The items are kept sorted from smallest to largest", "Every item is unique", "Items can only be added at the end"],
        a: 0, why: "Ordering means positions exist (first, second…). <code>[30, 10, 20]</code> is ordered but not sorted." },
      { id: "q4-m02", topic: "ll-adt", ref: "LL §1.2",
        q: "Which is an advantage of an <strong>array-based</strong> list over a linked list?",
        opts: ["Any item can be reached by index in <em>O</em>(1)", "Inserting at the front is <em>O</em>(1)", "It never wastes space", "Removing from the middle needs no shifting"],
        a: 0, why: "Index access is one calculation. Inserting at the front or removing from the middle shifts items (<em>O</em>(n)), and arrays are usually made bigger than needed." },
      { id: "q4-m03", topic: "ll-adt", ref: "LL §1.2",
        q: "Why can't binary search be used efficiently on a sorted linked list?",
        opts: ["There is no direct access: reaching the middle node means walking to it", "Linked lists can't be sorted", "Nodes don't store comparable data", "Binary search needs a <code>prev</code> pointer"],
        a: 0, why: "Binary search depends on jumping to the middle in <em>O</em>(1). In a linked list the jump itself costs <em>O</em>(n)." },
      { id: "q4-m04", topic: "ll-adt", ref: "LL §1.2",
        q: "An array-based list is full. How should it grow so that adding stays <em>O</em>(1) on average?",
        opts: ["Double its size", "Add 10 more cells", "Add 1 more cell", "Switch to a linked list"],
        a: 0, why: "Doubling spreads the copying cost over many adds (amortized <em>O</em>(1)). Growing by a constant amount means copying everything again every few adds." },
      { id: "q4-m05", topic: "ll-adt", ref: "LL §1.2",
        q: "Integers and pointers take the same space. Which uses <em>less</em> memory for the same integers: a singly linked list, or an array that is 60% full?",
        opts: ["The array", "The singly linked list", "They use exactly the same", "It depends on whether the list is sorted"],
        a: 0, why: "Each linked node stores the integer plus a pointer: about double. Any array more than 50% full is more compact." },
      { id: "q4-m06", topic: "ll-nodes", ref: "LL §2.3",
        q: "For the list drawn below, what is <code>ll.front.next.next.data</code>?",
        draw: lst([4, 8, 15, 16]),
        opts: ["15", "8", "16", "None"],
        a: 0, why: "front is 4, one hop is 8, two hops is 15." },
      { id: "q4-m07", topic: "ll-nodes", ref: "LL §2.3",
        q: "For the same list (4 ⇄ 8 ⇄ 15 ⇄ 16), what does <code>ll.back.next.data</code> do?",
        draw: lst([4, 8, 15, 16]),
        opts: ["Crashes with <code>AttributeError</code>", "Gives 16", "Gives 4 (it wraps around)", "Gives <code>None</code>"],
        a: 0, why: "<code>ll.back.next</code> is <code>None</code>, and <code>None.data</code> raises <code>AttributeError: 'NoneType' object has no attribute 'data'</code>." },
      { id: "q4-m08", topic: "ll-nodes", ref: "LL §2.2",
        q: "With the course's <code>Node(data, next=None, prev=None)</code>, what does <code>self.Node(7, self.front)</code> create?",
        opts: ["A node holding 7 whose <code>next</code> is the current front and <code>prev</code> is None", "A node holding 7 whose <code>prev</code> is the current front", "A node holding the front's data", "A node already linked in at the front of the list"],
        a: 0, why: "The argument order is data, next, prev. The constructor only sets the new node's own pointers: nothing else in the list changes yet." },
      { id: "q4-m09", topic: "ll-nodes", ref: "LL §2.4",
        q: "A list has exactly one node. Which is true?",
        opts: ["<code>front</code> and <code>back</code> are the same node, and its <code>next</code> and <code>prev</code> are both None", "<code>front</code> is the node and <code>back</code> is None", "The node's <code>next</code> points to itself", "<code>back</code> is the node and <code>front</code> is None"],
        a: 0, why: "The only node is both first and last. An empty list is the only time <code>front</code>/<code>back</code> are None, and then both are." },
      { id: "q4-m10", topic: "ll-walk", ref: "LL §3.2",
        q: "What's wrong with this search?",
        code: "curr = self.front\nwhile curr.next is not None:\n    if curr.data == value:\n        return True\n    curr = curr.next\nreturn False",
        opts: ["It never checks the last node and crashes on an empty list", "It loops forever", "It only checks the first node", "Nothing: it's correct"],
        a: 0, why: "The loop stops while <code>curr</code> is <em>on</em> the last node, before testing it. On an empty list, <code>None.next</code> crashes. Use <code>while curr is not None</code>." },
      { id: "q4-m11", topic: "ll-walk", ref: "LL §3.1",
        q: "A student prints the list with <code>while self.front is not None: print(self.front.data); self.front = self.front.next</code>. What happens?",
        opts: ["It prints correctly once, but the list loses all its nodes (front ends as None)", "It prints nothing", "It loops forever", "It prints the list backwards"],
        a: 0, why: "It moves the list's own <code>front</code>. Walk with a local <code>curr</code> instead." },
      { id: "q4-m12", topic: "ll-insert", ref: "LL §4.1",
        q: "In the reference-sheet <code>push_front</code>, why does the empty-list case set <code>self.back = nn</code>?",
        opts: ["The new node is the only node, so it is also the last", "To make <code>nn.prev</code> point at the back", "Because <code>back</code> must always equal <code>front</code>", "To avoid an infinite loop"],
        a: 0, why: "In an empty list the new node is both first and last. Without it, <code>back</code> stays None while <code>front</code> is a node, and the list is invalid." },
      { id: "q4-m13", topic: "ll-insert", ref: "LL §4.1",
        q: "Which pointers change when <code>push_front(5)</code> runs on the non-empty list below?",
        draw: lst([10, 20]),
        opts: ["the new node's <code>next</code>, 10's <code>prev</code>, and <code>front</code>", "the new node's <code>next</code> and <code>front</code> only", "10's <code>next</code>, 20's <code>prev</code>, and <code>back</code>", "<code>front</code> and <code>back</code>"],
        a: 0, why: "nn.next = old front (in the constructor), old front's prev = nn, front = nn. <code>back</code> doesn't change." },
      { id: "q4-m14", topic: "ll-insert", ref: "LL §4.4",
        q: "What happens with this <code>push_front</code> on a non-empty list?",
        code: "nn = self.Node(data)\nself.front = nn\nnn.next = self.front",
        opts: ["nn.next points at nn itself and every old node is lost", "It works, just in an unusual order", "It crashes with AttributeError", "The new node ends up at the back"],
        a: 0, why: "<code>self.front</code> was overwritten before it was read, so <code>nn.next = self.front</code> sets nn.next to nn. Read a pointer before you overwrite it." },
      { id: "q4-m15", topic: "ll-insert", ref: "LL §4.3",
        q: "In <code>insert_after(node, data)</code> on a doubly linked list (no sentinels), which special case needs extra code?",
        opts: ["<code>node</code> is the back: <code>back</code> must move to the new node", "<code>node</code> is the front: <code>front</code> must move", "The list has two nodes", "<code>data</code> is already in the list"],
        a: 0, why: "There is no node after the back, so <code>node.next.prev</code> would crash, and <code>back</code> must become the new node. The front never changes when inserting <em>after</em>." },
      { id: "q4-m16", topic: "ll-remove", ref: "LL §5.1",
        q: "Why does the reference-sheet <code>pop_front</code> check <code>if self.front is None</code> after moving front?",
        code: "rm = self.front\nself.front = self.front.next\nif self.front is None:\n    self.back = None\nelse:\n    self.front.prev = None",
        opts: ["If the removed node was the only one, the list is now empty and back must be None too", "To check whether the list was empty to begin with", "To set the removed node's prev", "To stop an infinite loop"],
        a: 0, why: "One node left: front becomes None, so <code>self.front.prev</code> would crash, and <code>back</code> still points at the removed node." },
      { id: "q4-m17", topic: "ll-remove", ref: "LL §5.3",
        q: "To unlink the middle node <code>node</code> of a doubly linked list, which two lines are needed?",
        opts: ["<code>node.prev.next = node.next</code> and <code>node.next.prev = node.prev</code>", "<code>node.next = None</code> and <code>node.prev = None</code>", "<code>node.prev.next = node</code> and <code>node.next.prev = node</code>", "<code>del node</code>"],
        a: 0, why: "Both links coming into the node must skip over it. Changing the node's own pointers doesn't unlink it." },
      { id: "q4-m18", topic: "ll-remove", ref: "LL §5.4",
        q: "A <code>pop_front</code> that returns the data has no empty check. What happens when it's called on an empty list?",
        opts: ["<code>AttributeError</code>: 'NoneType' object has no attribute …", "It returns None", "<code>IndexError: pop from empty list</code>", "Nothing happens"],
        a: 0, why: "It follows a pointer of <code>None</code>. To give a clear error, check first and <code>raise IndexError(...)</code>, like <code>[].pop()</code>." },
      { id: "q4-m19", topic: "ll-runtime", ref: "LL §1.3",
        q: "A <strong>singly</strong> linked list keeps both <code>front</code> and <code>back</code>. What is the run time of removing the last node?",
        opts: ["<em>O</em>(n)", "<em>O</em>(1)", "<em>O</em>(log n)", "<em>O</em>(n<sup>2</sup>)"],
        a: 0, why: "The new back is the second-last node, and without <code>prev</code> you must walk from the front to find it." },
      { id: "q4-m20", topic: "ll-runtime", ref: "LL §6.1",
        q: "What is the run time of <code>remove(value)</code> (remove the first node holding value) on a doubly linked list?",
        opts: ["<em>O</em>(n), because of the search", "<em>O</em>(1), because unlinking is a few pointer changes", "<em>O</em>(log n)", "<em>O</em>(n<sup>2</sup>)"],
        a: 0, why: "The unlinking is <em>O</em>(1), but first you must find the node: up to n hops." },
      { id: "q4-m21", topic: "ll-iter", ref: "LL §7.1",
        q: "Which statement about iterators (as the course notes describe them) is true?",
        opts: ["An iterator hides the nodes: users only see data, one item at a time", "An iterator is a pointer to a node", "An iterator is a copy of the linked list", "Iterators only exist for arrays"],
        a: 0, why: "The notes stress it: an iterator is NOT a node or a pointer to one. It gives uniform access to the data and hides how it is stored." },
      { id: "q4-m22", topic: "ll-iter", ref: "LL §7.2",
        q: "What does <code>end()</code> return?",
        opts: ["An iterator to the position after the last item", "An iterator to the last item", "The last item's data", "None"],
        a: 0, why: "<code>end()</code> is one past the last item (internally a None node), so a loop runs <code>while it != end()</code>." },
      { id: "q4-m23", topic: "ll-sentinel", ref: "LL §8.1",
        q: "With front and back sentinels, how do you test whether the list is empty?",
        opts: ["<code>self.front.next is self.back</code>", "<code>self.front is None</code>", "<code>self.front.data is None</code>", "<code>self.back.next is None</code>"],
        a: 0, why: "The sentinels always exist, so <code>front</code> is never None. Empty means the two sentinels point at each other." },
      { id: "q4-m24", topic: "ll-sentinel", ref: "LL §8.2",
        q: "What is the main reason to use sentinel nodes?",
        opts: ["They remove the special cases (empty list, one node, ends)", "They make search faster", "They save memory", "They allow binary search"],
        a: 0, why: "Every data node always has a node on both sides, so <code>None</code> checks disappear. The cost is two extra nodes." },
      { id: "q4-m25", topic: "ll-sentinel", ref: "LL §8.1",
        q: "The list below has sentinels. Where is the first data node?",
        draw: lst([10, 20], { sentinels: true }),
        opts: ["<code>self.front.next</code>", "<code>self.front</code>", "<code>self.back.prev</code>", "<code>self.front.prev</code>"],
        a: 0, why: "<code>front</code> points at the front sentinel, which holds no data. The last data node is <code>self.back.prev</code>." },
      { id: "q4-m26", topic: "ll-stack", ref: "LL §9.2",
        q: "A singly linked list (front pointer only) implements a stack. Where should push and pop happen?",
        opts: ["Both at the front", "Push at the back, pop at the front", "Push at the front, pop at the back", "Both at the back"],
        a: 0, why: "Add and remove at the front are both <em>O</em>(1). A stack uses one end for both, so pick the end where both are fast." },
      { id: "q4-m27", topic: "ll-stack", ref: "LL §9.1",
        q: "Start with an empty stack. push 4, push 9, pop, push 1, push 6, pop. What does <code>top</code> return now?",
        opts: ["1", "6", "4", "9"],
        a: 0, why: "After push 4, 9: [4, 9]. pop → 9. push 1, 6: [4, 1, 6]. pop → 6. Top is 1." },
      { id: "q4-m28", topic: "ll-queue", ref: "LL §9.4",
        q: "A singly linked list with <code>front</code> and <code>back</code> implements a queue. Which choice gives <em>O</em>(1) enqueue and dequeue?",
        opts: ["Enqueue at the back, dequeue at the front", "Enqueue at the front, dequeue at the back", "Both at the front", "It isn't possible with a singly linked list"],
        a: 0, why: "Adding at the back is <em>O</em>(1) with <code>back</code>. Removing at the front is <em>O</em>(1). Removing at the back would be <em>O</em>(n)." },
      { id: "q4-m29", topic: "ll-queue", ref: "LL §9.5",
        q: "A circular queue has capacity 6, <code>front = 4</code> and <code>back = 1</code>. How many items does it hold?",
        draw: { kind: "array", cells: ["c", null, null, null, "a", "b"], ptrs: [[4, "front"], [1, "back"]] },
        opts: ["3", "2", "4", "5"],
        a: 0, why: "Items sit at 4, 5, then wrap to 0. <code>back</code> (next free cell) is 1. Count = (back − front) % 6 = (1 − 4) % 6 = 3." },
      { id: "q4-m30", topic: "ll-queue", ref: "LL §9.5",
        q: "In a circular array queue with <code>front</code> and <code>back</code> (next free cell), why keep a <code>size</code> count as well?",
        opts: ["<code>front == back</code> both when empty and when full; size tells them apart", "To make enqueue <em>O</em>(1)", "So the array can be sorted", "Python requires it for <code>%</code>"],
        a: 0, why: "After filling every cell, back wraps around to equal front, exactly like the empty state. The count (or leaving one cell unused) distinguishes them." },
      { id: "q4-m31", topic: "ll-queue", ref: "LL §9.5",
        q: "Why does a queue in a plain (non-circular) array have a problem?",
        opts: ["One of enqueue/dequeue must shift every item, <em>O</em>(n), or space at the start is wasted", "Arrays can't hold queues", "Dequeue becomes <em>O</em>(log n)", "The oldest item is lost"],
        a: 0, why: "Removing at index 0 shifts everything. Just moving a front index instead leaves dead cells at the start. Wrapping around fixes both." },
      { id: "q4-m32", topic: "ll-selfadj", ref: "LL §10.1",
        q: "A self-adjusting list holds 1 ⇄ 2 ⇄ 3 ⇄ 4. After <code>search(4)</code>, where do <code>front</code> and <code>back</code> point?",
        draw: lst([1, 2, 3, 4]),
        opts: ["front → 4, back → 3", "front → 4, back → 4", "front → 1, back → 4", "front → 4, back → 1"],
        a: 0, why: "4 moves to the front: 4 ⇄ 1 ⇄ 2 ⇄ 3. It was the back, so <code>back</code> moves to its old prev, 3." },
    ],

    // =====================================================================
    trace: [
      { id: "q4-t01", topic: "ll-insert", ref: "LL §4.1",
        code: LL + `
ll = LinkedList()
for x in [3, 6, 9]:
    ll.push_front(x)
print(ll.front.data, ll.back.data)
print(ll.front.next.data)`,
        answer: ["9 3", "6"],
        why: "push_front puts each new value first: 9 ⇄ 6 ⇄ 3." },
      { id: "q4-t02", topic: "ll-insert", ref: "LL §4.2",
        code: LL + `
ll = LinkedList()
ll.push_back(5)
ll.push_front(2)
ll.push_back(8)
ll.push_front(1)
curr = ll.front
while curr is not None:
    print(curr.data, end=" ")
    curr = curr.next
print()`,
        answer: ["1 2 5 8"],
        why: "5 → 2 5 → 2 5 8 → 1 2 5 8." },
      { id: "q4-t03", topic: "ll-nodes", ref: "LL §2.3",
        code: LL + `
ll = LinkedList()
for x in [10, 20, 30, 40]:
    ll.push_back(x)
print(ll.back.prev.prev.data)
print(ll.front.next.prev is ll.front)
print(ll.front.prev)`,
        answer: ["20", "True", "None"],
        why: "Two hops back from 40 is 20. Forward then back returns to the same node. Nothing is before the front." },
      { id: "q4-t04", topic: "ll-remove", ref: "LL §5.1",
        code: LL + `
ll = LinkedList()
for x in [7, 4]:
    ll.push_back(x)
ll.pop_front()
print(ll.front.data, ll.back.data, ll.front is ll.back)
ll.pop_front()
print(ll.front, ll.back)
ll.pop_front()
print("ok")`,
        answer: ["4 4 True", "None None", "ok"],
        why: "With one node left, front and back are the same node. Popping it empties the list (both None). The reference-sheet pop_front does nothing on an empty list." },
      { id: "q4-t05", topic: "ll-remove", ref: "LL §5.3",
        code: LL + `
ll = LinkedList()
for x in [1, 2, 3, 4]:
    ll.push_back(x)
node = ll.front.next
node.prev.next = node.next
node.next.prev = node.prev
curr = ll.back
while curr is not None:
    print(curr.data, end=" ")
    curr = curr.prev
print()`,
        answer: ["4 3 1"],
        why: "Node 2 is unlinked in both directions, so the backward walk skips it." },
      { id: "q4-t06", topic: "ll-insert", ref: "LL §4.4",
        code: LL + `
ll = LinkedList()
for x in [1, 2]:
    ll.push_back(x)
nn = LinkedList.Node(9)
ll.front = nn
nn.next = ll.front
curr = ll.front
for i in range(4):
    print(curr.data, end=" ")
    curr = curr.next
print()`,
        answer: ["9 9 9 9"],
        why: "front was overwritten before it was read, so nn.next is nn itself. The old nodes 1 and 2 are lost, and a walk would loop forever (the for loop stops it at 4)." },
      { id: "q4-t07", topic: "ll-walk", ref: "LL §3.2",
        code: LL + `
ll = LinkedList()
for x in [5, 3, 8]:
    ll.push_back(x)
curr = ll.front
while curr.next is not None:
    print(curr.data, end=" ")
    curr = curr.next
print()
print(curr.data)`,
        answer: ["5 3", "8"],
        why: "<code>while curr.next is not None</code> stops <em>on</em> the last node without printing it inside the loop." },
      { id: "q4-t08", topic: "ll-insert", ref: "LL §4.1",
        code: `class LinkedList:
    class Node:
        def __init__(self, data, next=None, prev=None):
            self.data = data
            self.next = next
            self.prev = prev

    def __init__(self):
        self.front = None
        self.back = None

    def push_front(self, data):        # forgot front.prev = nn
        nn = self.Node(data, self.front)
        if self.front is None:
            self.back = nn
        self.front = nn

ll = LinkedList()
for x in [1, 2, 3]:
    ll.push_front(x)
curr = ll.front
while curr is not None:
    print(curr.data, end=" ")
    curr = curr.next
print()
curr = ll.back
while curr is not None:
    print(curr.data, end=" ")
    curr = curr.prev
print()`,
        answer: ["3 2 1", "1"],
        why: "The next links are fine, but no prev link is ever set, so the backward walk stops after the back node." },
      { id: "q4-t09", topic: "ll-sentinel", ref: "LL §8.1",
        code: `class LinkedList:
    class Node:
        def __init__(self, data, next=None, prev=None):
            self.data = data
            self.next = next
            self.prev = prev

    def __init__(self):
        self.front = self.Node(None)
        self.back = self.Node(None, None, self.front)
        self.front.next = self.back

    def push_front(self, data):
        nn = self.Node(data, self.front.next, self.front)
        self.front.next.prev = nn
        self.front.next = nn

ll = LinkedList()
print(ll.front.next is ll.back)
ll.push_front(4)
ll.push_front(2)
print(ll.front.data, ll.front.next.data, ll.back.prev.data)
print(ll.front.next is ll.back)`,
        answer: ["True", "None 2 4", "False"],
        why: "An empty sentinel list has the sentinels pointing at each other. The front sentinel holds None. First data node is 2, last is 4." },
      { id: "q4-t10", topic: "ll-stack", ref: "LL §9.1",
        code: `stack = []
for x in [3, 7, 1]:
    stack.append(x)        # push
print(stack.pop())
stack.append(5)
print(stack.pop(), stack.pop())
print(stack)`,
        answer: ["1", "5 7", "[3]"],
        why: "A Python list used as a stack pushes and pops at the end: the newest item leaves first (FILO)." },
      { id: "q4-t11", topic: "ll-queue", ref: "LL §9.5",
        code: `class CircularQueue:
    def __init__(self, capacity):
        self.data = [None] * capacity
        self.front = 0
        self.back = 0
        self.size = 0

    def enqueue(self, value):
        self.data[self.back] = value
        self.back = (self.back + 1) % len(self.data)
        self.size += 1

    def dequeue(self):
        value = self.data[self.front]
        self.data[self.front] = None
        self.front = (self.front + 1) % len(self.data)
        self.size -= 1
        return value

q = CircularQueue(4)
for x in [10, 20, 30]:
    q.enqueue(x)
print(q.dequeue(), q.dequeue())
q.enqueue(40)
q.enqueue(50)
print(q.data)
print(q.front, q.back, q.size)`,
        answer: ["10 20", "[50, None, 30, 40]", "2 1 3"],
        why: "After 3 enqueues back = 3. Two dequeues move front to 2. 40 goes in cell 3, back wraps to 0, 50 goes in cell 0, back = 1." },
      { id: "q4-t12", topic: "ll-queue", ref: "LL §9.4",
        code: `class Queue:
    class Node:
        def __init__(self, data, next=None):
            self.data = data
            self.next = next

    def __init__(self):
        self.front = None
        self.back = None

    def enqueue(self, data):
        nn = self.Node(data)
        if self.back is None:
            self.front = nn
        else:
            self.back.next = nn
        self.back = nn

    def dequeue(self):
        rc = self.front.data
        self.front = self.front.next
        if self.front is None:
            self.back = None
        return rc

q = Queue()
for x in "abc":
    q.enqueue(x)
print(q.dequeue())
q.enqueue("d")
print(q.dequeue(), q.dequeue())
print(q.front.data, q.back.data)`,
        answer: ["a", "b c", "d d"],
        why: "FIFO: a, b, c leave in the order they came. Only d is left, so front and back are the same node." },
      { id: "q4-t13", topic: "ll-insert", ref: "LL §4.3",
        code: LL + `
    def insert_after(self, node, data):
        nn = self.Node(data, node.next, node)
        if node.next is None:
            self.back = nn
        else:
            node.next.prev = nn
        node.next = nn

ll = LinkedList()
for x in [1, 3]:
    ll.push_back(x)
ll.insert_after(ll.front, 2)
ll.insert_after(ll.back, 4)
curr = ll.back
while curr is not None:
    print(curr.data, end=" ")
    curr = curr.prev
print()
print(ll.back.data)`,
        answer: ["4 3 2 1", "4"],
        why: "2 goes between 1 and 3. Inserting after the back moves <code>back</code> to 4. Every prev link was set, so the backward walk is complete." },
      { id: "q4-t14", topic: "ll-selfadj", ref: "LL §10.2",
        code: LL + `
    def search(self, v):
        curr = self.front
        while curr is not None and curr.data != v:
            curr = curr.next
        if curr is None:
            return False
        if curr is not self.front:
            curr.prev.next = curr.next
            if curr is self.back:
                self.back = curr.prev
            else:
                curr.next.prev = curr.prev
            curr.prev = None
            curr.next = self.front
            self.front.prev = curr
            self.front = curr
        return True

    def show(self):
        curr = self.front
        while curr is not None:
            print(curr.data, end=" ")
            curr = curr.next
        print("| back:", self.back.data)

ll = LinkedList()
for x in [1, 2, 3, 4]:
    ll.push_back(x)
ll.search(3)
ll.show()
ll.search(4)
ll.show()
print(ll.search(7))`,
        answer: ["3 1 2 4 | back: 4", "4 3 1 2 | back: 2", "False"],
        why: "Each successful search moves the found node to the front. Finding the back node (4) moves <code>back</code> to its old prev (2)." },
      { id: "q4-t15", topic: "ll-walk", ref: "LL §11",
        code: LL + `
    def reverse(self):
        curr = self.front
        while curr is not None:
            nxt = curr.next
            curr.next = curr.prev
            curr.prev = nxt
            curr = nxt
        self.front, self.back = self.back, self.front

ll = LinkedList()
for x in [6, 7, 8]:
    ll.push_back(x)
ll.reverse()
print(ll.front.data, ll.back.data)
print(ll.front.next.data, ll.front.prev)`,
        answer: ["8 6", "7 None"],
        why: "Swapping next and prev in every node reverses both directions; then front and back swap." },
    ],

    // =====================================================================
    fill: [
      { id: "q4-f01", topic: "ll-insert", ref: "LL §4.1", title: "push_front (reference sheet)",
        task: "Complete the course's <code>push_front</code> (doubly linked, no sentinels).",
        tpl: "def push_front(self, data):\n    nn = self.Node(data, ⟦0⟧)\n    if self.front is None:\n        ⟦1⟧ = nn\n    else:\n        ⟦2⟧ = nn\n    self.front = nn",
        blanks: [["self.front"], ["self.back"], ["self.front.prev"]] },
      { id: "q4-f02", topic: "ll-insert", ref: "LL §4.2", title: "push_back",
        task: "Complete <code>push_back</code> (doubly linked, no sentinels).",
        tpl: "def push_back(self, data):\n    nn = self.Node(data, None, ⟦0⟧)\n    if self.back is None:\n        ⟦1⟧ = nn\n    else:\n        ⟦2⟧ = nn\n    ⟦3⟧ = nn",
        blanks: [["self.back"], ["self.front"], ["self.back.next"], ["self.back"]] },
      { id: "q4-f03", topic: "ll-remove", ref: "LL §5.1", title: "pop_front (reference sheet)",
        task: "Complete the course's <code>pop_front</code>.",
        tpl: "def pop_front(self):\n    if self.front is not None:\n        rm = self.front\n        self.front = ⟦0⟧\n        if self.front is None:\n            ⟦1⟧ = None\n        else:\n            ⟦2⟧ = None\n        del rm",
        blanks: [["self.front.next", "rm.next"], ["self.back"], ["self.front.prev"]] },
      { id: "q4-f04", topic: "ll-remove", ref: "LL §5.2", title: "pop_back returning the data",
        task: "Complete <code>pop_back</code>: it returns the removed data and raises <code>IndexError</code> on an empty list.",
        tpl: "def pop_back(self):\n    if ⟦0⟧:\n        raise IndexError(\"pop from empty list\")\n    rm = self.back\n    self.back = ⟦1⟧\n    if self.back is None:\n        ⟦2⟧ = None\n    else:\n        ⟦3⟧ = None\n    return rm.data",
        blanks: [["self.back is None", "self.front is None"], ["rm.prev", "self.back.prev"], ["self.front"], ["self.back.next"]] },
      { id: "q4-f05", topic: "ll-insert", ref: "LL §4.3", title: "insert_after",
        task: "Insert a new node after <code>node</code> (doubly linked, no sentinels).",
        tpl: "def insert_after(self, node, data):\n    nn = self.Node(data, ⟦0⟧, ⟦1⟧)\n    if node.next is None:\n        ⟦2⟧ = nn\n    else:\n        ⟦3⟧ = nn\n    node.next = nn",
        blanks: [["node.next"], ["node"], ["self.back"], ["node.next.prev"]] },
      { id: "q4-f06", topic: "ll-remove", ref: "LL §5.3", title: "remove_node (all four cases)",
        task: "Unlink <code>node</code> from a doubly linked list without sentinels. It may be the front, the back, the only node, or in the middle.",
        tpl: "def remove_node(self, node):\n    if node.prev is None:\n        ⟦0⟧ = node.next\n    else:\n        ⟦1⟧ = node.next\n    if node.next is None:\n        ⟦2⟧ = node.prev\n    else:\n        ⟦3⟧ = node.prev",
        blanks: [["self.front"], ["node.prev.next"], ["self.back"], ["node.next.prev"]] },
      { id: "q4-f07", topic: "ll-sentinel", ref: "LL §8.2", title: "push_front with sentinels",
        task: "Complete <code>push_front</code> for a list with front and back sentinels. No if-statements needed.",
        tpl: "def push_front(self, data):\n    nn = self.Node(data, ⟦0⟧, ⟦1⟧)\n    ⟦2⟧ = nn\n    self.front.next = nn",
        blanks: [["self.front.next"], ["self.front"], ["self.front.next.prev", "nn.next.prev"]] },
      { id: "q4-f08", topic: "ll-sentinel", ref: "LL §8.2", title: "pop_front with sentinels",
        task: "Complete <code>pop_front</code> for a list with sentinels (do nothing if empty).",
        tpl: "def pop_front(self):\n    if self.front.next is not ⟦0⟧:\n        rm = ⟦1⟧\n        rm.next.prev = ⟦2⟧\n        rm.prev.next = ⟦3⟧",
        blanks: [["self.back"], ["self.front.next"], ["rm.prev", "self.front"], ["rm.next"]] },
      { id: "q4-f09", topic: "ll-stack", ref: "LL §9.2", title: "Linked stack",
        task: "A stack on a singly linked list with the top at the front.",
        tpl: "def push(self, data):\n    self.front = self.Node(data, ⟦0⟧)\n\ndef pop(self):\n    if self.front is None:\n        raise IndexError(\"pop from empty stack\")\n    rc = ⟦1⟧\n    self.front = ⟦2⟧\n    return rc",
        blanks: [["self.front"], ["self.front.data"], ["self.front.next"]] },
      { id: "q4-f10", topic: "ll-queue", ref: "LL §9.5", title: "Circular queue",
        task: "Complete enqueue and dequeue for a circular array queue with <code>front</code>, <code>back</code> (next free cell) and <code>size</code>.",
        tpl: "def enqueue(self, value):\n    if self.size == len(self.data):\n        raise IndexError(\"queue is full\")\n    self.data[⟦0⟧] = value\n    self.back = ⟦1⟧\n    self.size += 1\n\ndef dequeue(self):\n    if self.size == 0:\n        raise IndexError(\"empty queue\")\n    value = self.data[⟦2⟧]\n    self.front = ⟦3⟧\n    self.size -= 1\n    return value",
        blanks: [["self.back"], ["(self.back + 1) % len(self.data)", "(self.back+1)%len(self.data)"], ["self.front"], ["(self.front + 1) % len(self.data)", "(self.front+1)%len(self.data)"]] },
    ],

    // =====================================================================
    sim: [
      { id: "q4-s01", topic: "ll-stack", ref: "LL §9.6", title: "Stack operations",
        engine: "list-ops", params: { kind: "stack", ops: [["push", 5], ["push", 12], ["push", 3], ["pop"], ["push", 8], ["pop"], ["pop"], ["push", 20]] }, random: true },
      { id: "q4-s02", topic: "ll-queue", ref: "LL §9.6", title: "Queue operations",
        engine: "list-ops", params: { kind: "queue", ops: [["enqueue", 5], ["enqueue", 12], ["enqueue", 3], ["dequeue"], ["enqueue", 8], ["dequeue"], ["enqueue", 20], ["dequeue"]] }, random: true },
      { id: "q4-s03", topic: "ll-insert", ref: "LL §4", title: "Doubly linked list pushes and pops",
        engine: "list-ops", params: { kind: "list", ops: [["push_front", 4], ["push_back", 9], ["push_front", 1], ["pop_back"], ["push_back", 6], ["pop_front"], ["push_front", 7]] }, random: true },
      { id: "q4-s04", topic: "ll-remove", ref: "LL §5", title: "Starting from a list",
        engine: "list-ops", params: { kind: "list", start: [10, 20, 30], ops: [["pop_front"], ["push_back", 40], ["pop_back"], ["pop_back"], ["push_front", 5], ["pop_front"]] },
        intro: "Draw the list (front, back, every next and prev) after each step on paper before you enter the final answer." },
      { id: "q4-s05", topic: "ll-stack", ref: "LL §9.6", title: "Stack starting non-empty",
        engine: "list-ops", params: { kind: "stack", start: [2, 7], ops: [["pop"], ["push", 4], ["top"], ["push", 9], ["pop"], ["pop"], ["is_empty"]] } },
      { id: "q4-s06", topic: "ll-queue", ref: "LL §9.5", title: "Circular queue, capacity 5",
        engine: "circular-queue", params: { capacity: 5, ops: [["enqueue", 3], ["enqueue", 8], ["enqueue", 1], ["dequeue"], ["dequeue"], ["enqueue", 6], ["enqueue", 4], ["enqueue", 9], ["dequeue"]] }, random: true },
      { id: "q4-s07", topic: "ll-queue", ref: "LL §9.5", title: "Circular queue, capacity 4",
        engine: "circular-queue", params: { capacity: 4, ops: [["enqueue", 11], ["enqueue", 22], ["enqueue", 33], ["dequeue"], ["dequeue"], ["enqueue", 44], ["enqueue", 55], ["enqueue", 66], ["dequeue"]] }, random: true },
      { id: "q4-s08", topic: "ll-queue", ref: "LL §9.5", title: "Circular queue, capacity 6",
        engine: "circular-queue", params: { capacity: 6, ops: [["enqueue", 5], ["enqueue", 15], ["dequeue"], ["enqueue", 25], ["enqueue", 35], ["dequeue"], ["enqueue", 45], ["enqueue", 55], ["enqueue", 65], ["dequeue"], ["enqueue", 75]] }, random: true },
    ],

    // =====================================================================
    analyze: [
      { id: "q4-a01", topic: "ll-runtime", ref: "LL §3.3", title: "Linked-list search",
        kind: "iterative", wrt: "the number of nodes <code>n</code>", case: "worst case: value not in the list",
        code: "def search(self, value):\n    curr = self.front\n    while curr is not None:\n        if curr.data == value:\n            return True\n        curr = curr.next\n    return False",
        counted: "def search(self, value):\n    curr = self.front              # 1\n    while curr is not None:        # n + 1\n        if curr.data == value:     # n\n            return True            # 0\n        curr = curr.next           # n\n    return False                   # 1",
        tn: "3*n + 3", bigO: "n",
        model: "<p><strong>Step 1.</strong> Let <em>n</em> represent the number of nodes. Let T(n) represent the number of operations for an unsuccessful search.</p><p><strong>Step 2.</strong> See the counts. The while condition is checked n + 1 times (n trues, 1 false). The return True never runs.</p><p><strong>Step 3.</strong></p><pre>T(n) = 1 + (n + 1) + n + n + 1</pre><p><strong>Step 4.</strong></p><pre>T(n) = 3n + 3</pre><p><strong>Step 5.</strong> T(n) is O(n).</p>",
        points: [
          { t: "Defines n (number of nodes) and T(n)", kw: ["represent|let n|n is"], min: 1 },
          { t: "Uses the worst case (not found)", kw: ["worst|not found|unsuccessful"], min: 1 },
          { t: "While condition counted n + 1", kw: ["n\\s*\\+\\s*1"], min: 1 },
          { t: "T(n) = 3n + 3", kw: ["3n\\s*\\+\\s*3"], min: 1 },
          { t: "States O(n)", kw: ["o\\(n\\)"], min: 1 },
        ] },
      { id: "q4-a02", topic: "ll-runtime", ref: "LL §6.2", title: "push_front",
        kind: "iterative", wrt: "the number of nodes <code>n</code>", case: "a non-empty list",
        code: "def push_front(self, data):\n    nn = self.Node(data, self.front)\n    if self.front is None:\n        self.back = nn\n    else:\n        self.front.prev = nn\n    self.front = nn",
        counted: "def push_front(self, data):\n    nn = self.Node(data, self.front)   # 2  (call, =)\n    if self.front is None:             # 1\n        self.back = nn                 # 0\n    else:\n        self.front.prev = nn           # 1\n    self.front = nn                    # 1",
        tn: "5", bigO: "1",
        model: "<p><strong>Step 1.</strong> Let n represent the number of nodes, T(n) the number of operations.</p><p><strong>Step 2.</strong> No loop: each line runs at most once.</p><p><strong>Step 3.</strong></p><pre>T(n) = 2 + 1 + 1 + 1</pre><p><strong>Step 4.</strong></p><pre>T(n) = 5</pre><p><strong>Step 5.</strong> T(n) is O(1): the count doesn't depend on n.</p>",
        points: [
          { t: "Defines n and T(n)", kw: ["represent|let n"], min: 1 },
          { t: "Notes there is no loop", kw: ["no loop|once|constant"], min: 1 },
          { t: "T(n) is a constant (about 5)", kw: ["= ?5|constant"], min: 1 },
          { t: "States O(1)", kw: ["o\\(1\\)"], min: 1 },
        ] },
      { id: "q4-a03", topic: "ll-runtime", ref: "LL §6.2", title: "pop_back on a singly linked list",
        kind: "iterative", wrt: "the number of nodes <code>n</code> (n ≥ 2)", case: "list with at least two nodes",
        code: "def pop_back(self):\n    if self.front is None:\n        return\n    if self.front is self.back:\n        self.front = None\n        self.back = None\n    else:\n        curr = self.front\n        while curr.next is not self.back:\n            curr = curr.next\n        curr.next = None\n        self.back = curr",
        counted: "def pop_back(self):\n    if self.front is None:                # 1\n        return                            # 0\n    if self.front is self.back:           # 1\n        self.front = None                 # 0\n        self.back = None                  # 0\n    else:\n        curr = self.front                 # 1\n        while curr.next is not self.back: # n - 1\n            curr = curr.next              # n - 2\n        curr.next = None                  # 1\n        self.back = curr                  # 1",
        tn: "2*n + 2", bigO: "n",
        model: "<p><strong>Step 1.</strong> Let n represent the number of nodes (n ≥ 2), T(n) the number of operations.</p><p><strong>Step 2.</strong> curr visits nodes 1 … n−1, so the condition is checked n − 1 times and the body runs n − 2 times.</p><p><strong>Step 3.</strong></p><pre>T(n) = 1 + 1 + 1 + (n − 1) + (n − 2) + 1 + 1</pre><p><strong>Step 4.</strong></p><pre>T(n) = 2n + 2</pre><p><strong>Step 5.</strong> T(n) is O(n): without prev, you must walk to the second-last node.</p>",
        points: [
          { t: "Defines n and T(n)", kw: ["represent|let n"], min: 1 },
          { t: "Loop condition n − 1, body n − 2", kw: ["n\\s*-\\s*1", "n\\s*-\\s*2"], min: 2 },
          { t: "T(n) = 2n + 2", kw: ["2n\\s*\\+\\s*2"], min: 1 },
          { t: "States O(n)", kw: ["o\\(n\\)"], min: 1 },
          { t: "Explains the walk to the second-last node", kw: ["second.last|no prev|walk"], min: 1 },
        ] },
      { id: "q4-a04", topic: "ll-runtime", ref: "LL §3.3", title: "count(value)",
        kind: "iterative", wrt: "the number of nodes <code>n</code>", case: "worst case: every node holds value",
        code: "def count(self, value):\n    total = 0\n    curr = self.front\n    while curr is not None:\n        if curr.data == value:\n            total += 1\n        curr = curr.next\n    return total",
        counted: "def count(self, value):\n    total = 0                    # 1\n    curr = self.front            # 1\n    while curr is not None:      # n + 1\n        if curr.data == value:   # n\n            total += 1           # n\n        curr = curr.next         # n\n    return total                 # 1",
        tn: "4*n + 4", bigO: "n",
        model: "<p><strong>Step 1.</strong> Let n represent the number of nodes, T(n) the number of operations when every node matches.</p><p><strong>Step 3.</strong></p><pre>T(n) = 1 + 1 + (n + 1) + n + n + n + 1</pre><p><strong>Step 4.</strong></p><pre>T(n) = 4n + 4</pre><p><strong>Step 5.</strong> T(n) is O(n). (With no matches it's 3n + 4: still O(n).)</p>",
        points: [
          { t: "Defines n and T(n)", kw: ["represent|let n"], min: 1 },
          { t: "Worst case: total += 1 runs n times", kw: ["worst|every|all"], min: 1 },
          { t: "T(n) = 4n + 4", kw: ["4n\\s*\\+\\s*4"], min: 1 },
          { t: "States O(n)", kw: ["o\\(n\\)"], min: 1 },
        ] },
      { id: "q4-a05", topic: "ll-runtime", ref: "LL §3.3", title: "has_duplicates (nested walk)",
        kind: "iterative", wrt: "the number of nodes <code>n</code>", case: "worst case: no duplicates",
        code: "def has_duplicates(self):\n    a = self.front\n    while a is not None:\n        b = a.next\n        while b is not None:\n            if a.data == b.data:\n                return True\n            b = b.next\n        a = a.next\n    return False",
        counted: "def has_duplicates(self):\n    a = self.front                    # 1\n    while a is not None:              # n + 1\n        b = a.next                    # n\n        while b is not None:          # n(n+1)/2\n            if a.data == b.data:      # n(n-1)/2\n                return True           # 0\n            b = b.next                # n(n-1)/2\n        a = a.next                    # n\n    return False                      # 1",
        tn: "1.5*n**2 + 2.5*n + 3", bigO: "n^2",
        model: "<p><strong>Step 1.</strong> Let n represent the number of nodes, T(n) the operations when there are no duplicates.</p><p><strong>Step 2.</strong> When a is node i (1-based), b walks the n − i nodes after it: the inner condition is checked n − i + 1 times. Summing over i = 1 … n: inner condition 1 + 2 + … + n = n(n+1)/2, inner body 0 + 1 + … + (n−1) = n(n−1)/2.</p><p><strong>Step 3.</strong></p><pre>T(n) = 1 + (n+1) + n + n(n+1)/2 + n(n−1)/2 + n(n−1)/2 + n + 1</pre><p><strong>Step 4.</strong></p><pre>T(n) = 3 + 3n + (3n² − n)/2 = 1.5n² + 2.5n + 3</pre><p><strong>Step 5.</strong> T(n) is O(n²).</p>",
        points: [
          { t: "Defines n and T(n), worst case", kw: ["represent|let n", "worst|no dup"], min: 1 },
          { t: "Inner loop counted as a sum 1 + 2 + … (n(n+1)/2 or similar)", kw: ["n\\(n\\s*[+-]\\s*1\\)\\s*/\\s*2|sum|1 \\+ 2"], min: 1 },
          { t: "Simplifies to a quadratic (dominant term n²)", kw: ["n\\^?2|n²|n\\*\\*2"], min: 1 },
          { t: "States O(n²)", kw: ["o\\(n\\^?2\\)|o\\(n²\\)"], min: 1 },
        ] },
      { id: "q4-a06", topic: "ll-runtime", ref: "LL §9.5", title: "Circular queue enqueue",
        kind: "iterative", wrt: "the number of items <code>n</code> in the queue", case: "queue not full",
        code: "def enqueue(self, value):\n    if self.size == len(self.data):\n        raise IndexError(\"queue is full\")\n    self.data[self.back] = value\n    self.back = (self.back + 1) % len(self.data)\n    self.size += 1",
        counted: "def enqueue(self, value):\n    if self.size == len(self.data):              # 2  (len, ==)\n        raise IndexError(\"queue is full\")       # 0\n    self.data[self.back] = value                 # 1\n    self.back = (self.back + 1) % len(self.data) # 4  (+, len, %, =)\n    self.size += 1                               # 1",
        tn: "8", bigO: "1",
        model: "<p><strong>Step 1.</strong> Let n represent the number of items, T(n) the operations for one enqueue.</p><p><strong>Step 2.</strong> No loop and no shifting: <code>len</code> is constant in Python.</p><p><strong>Step 3–4.</strong></p><pre>T(n) = 2 + 1 + 4 + 1 = 8</pre><p><strong>Step 5.</strong> T(n) is O(1).</p>",
        points: [
          { t: "Defines n and T(n)", kw: ["represent|let n"], min: 1 },
          { t: "No loop / nothing shifts", kw: ["no loop|shift|constant"], min: 1 },
          { t: "T(n) is a constant", kw: ["= ?\\d+|constant"], min: 1 },
          { t: "States O(1)", kw: ["o\\(1\\)"], min: 1 },
        ] },
    ],

    // =====================================================================
    explain: [
      { id: "q4-e01", topic: "ll-stack", ref: "LL §9.2", marks: 3,
        q: "When a singly linked list implements a stack, should insertions (push) and removals (pop) happen at the front or the back of the list? Why?",
        points: [
          { t: "At the front (both push and pop)", kw: ["front"], min: 1 },
          { t: "Adding and removing at the front are both O(1)", kw: ["o\\(1\\)|constant"], min: 1 },
          { t: "Removing at the back is O(n) on a singly linked list: you must walk to the second-last node (no prev)", kw: ["o\\(n\\)|walk|travers|second.last|prev"], min: 1 },
        ],
        model: "<p>At the <strong>front</strong>. A stack adds and removes at the same end. On a singly linked list, push_front and pop_front are both O(1): only <code>front</code> and one node change. At the back, adding can be O(1) with a back pointer, but removing is O(n): after removing the last node you need the second-last one, and with no <code>prev</code> you must walk from the front to find it.</p>" },
      { id: "q4-e02", topic: "ll-queue", ref: "LL §9.5", marks: 4,
        q: "Describe what you need to implement a queue using an array so that enqueue and dequeue are both O(1). Don't write code: say what you need and why.",
        points: [
          { t: "An index for the front (oldest item); dequeue reads there and moves it forward", kw: ["front"], min: 1 },
          { t: "An index for the back (where the next item goes); enqueue writes there and moves it forward", kw: ["back|rear|end"], min: 1 },
          { t: "Treat the array as a ring: indices wrap around (% capacity), so nothing shifts and no space is wasted", kw: ["circular|ring|wrap|%|mod"], min: 1 },
          { t: "A count/size (or one empty cell) to tell full from empty, since front == back in both", kw: ["size|count|full|empty"], min: 2 },
        ],
        model: "<p>Keep the array plus two indices. <code>front</code> is the index of the oldest item: dequeue reads it and advances front. <code>back</code> is the index where the next item goes: enqueue writes there and advances back. Advancing <strong>wraps around</strong>: <code>(i + 1) % capacity</code>, so the array is treated as a ring. Nothing is ever shifted (O(1)), and cells freed at the start get reused. Also keep a <code>size</code> count (or leave one cell unused), because front == back both when the queue is empty and when it is full. (Alternatively store front and size and compute back = (front + size) % capacity.) If it fills up, grow by copying the items in queue order into an array twice as big.</p>" },
      { id: "q4-e03", topic: "ll-sentinel", ref: "LL §8.4", marks: 3,
        q: "What are sentinel nodes? Give one advantage and one disadvantage of using them.",
        points: [
          { t: "Extra nodes at the front and back that hold no data and always exist (even in an empty list)", kw: ["no data|dataless|empty|always|dummy"], min: 1 },
          { t: "Advantage: they remove the special cases (empty list, one node, ends), so code is simpler", kw: ["special case|simpl|no if|none check"], min: 1 },
          { t: "Disadvantage: extra memory (2 nodes) and loops must skip them", kw: ["memory|extra node|space|skip"], min: 1 },
        ],
        model: "<p>Sentinels are two nodes, one at each end of the list, created in the constructor. They hold no data and are never removed, so an empty list is the two sentinels pointing at each other. <strong>Advantage:</strong> every data node always has a node before and after it, so the special cases (empty list, one node, front, back) disappear and each method needs only one short version. <strong>Disadvantage:</strong> two extra nodes of memory per list, and every walk must skip them (start at <code>front.next</code>, stop at <code>back</code>).</p>" },
      { id: "q4-e04", topic: "ll-adt", ref: "LL §1.2", marks: 4,
        q: "Compare an array-based list with a linked list: give two advantages of each.",
        points: [
          { t: "Array: O(1) access by index", kw: ["index|direct|o\\(1\\) access|random access"], min: 1 },
          { t: "Array: binary search when sorted / less memory when nearly full / cache-friendly", kw: ["binary|memory|cach"], min: 1 },
          { t: "Linked: O(1) insert/remove at a known spot, nothing shifts", kw: ["shift|insert|remov"], min: 1 },
          { t: "Linked: grows/shrinks node by node, no preallocated or contiguous space", kw: ["grow|shrink|alloc|contiguous|waste"], min: 1 },
        ],
        model: "<p><strong>Array:</strong> any item by index in O(1); binary search works when sorted; a nearly full array uses less memory than a linked list (no pointer per item); consecutive memory benefits from caching. <strong>Linked list:</strong> inserting or removing at a known node is O(1) because nothing shifts; it grows and shrinks one node at a time, so there's no wasted preallocated space and no need for one big contiguous block.</p>" },
      { id: "q4-e05", topic: "ll-runtime", ref: "LL §1.3", marks: 2,
        q: "A singly linked list keeps a <code>back</code> pointer. Why is <code>pop_back</code> still O(n)?",
        points: [
          { t: "After removing, back must point at the second-last node", kw: ["second.last|before the last|new back"], min: 1 },
          { t: "No prev pointer, so you must walk from the front to find it", kw: ["prev|walk|travers|from the front"], min: 1 },
        ],
        model: "<p>Removing the last node means <code>back</code> must move to the node before it, and that node's <code>next</code> must become None. A singly linked node has no <code>prev</code>, so the only way to find the second-last node is to walk from the front: O(n). The back pointer only makes <em>push</em>_back O(1).</p>" },
      { id: "q4-e06", topic: "ll-iter", ref: "LL §7", marks: 3,
        q: "What is an iterator, and why does the course's iterator store a reference to its list as well as the current node?",
        points: [
          { t: "Lets you go through a container one item at a time without knowing how it's built", kw: ["one (item|at a time)|travers|without knowing|uniform|hide"], min: 1 },
          { t: "It is not a node: it hides the nodes from the user", kw: ["not a node|hide"], min: 1 },
          { t: "From end() (current node None) the -- operation needs list.back to reach the last item", kw: ["end|back|--|decrement|previous"], min: 1 },
        ],
        model: "<p>An iterator gives uniform access to the data in a container, one item at a time, without exposing how it is stored. It is not a node or a pointer to a node: users of the list never see nodes. <code>end()</code> refers to the position after the last item, which internally is a None node. Going <code>--</code> from end() must reach the last item, but None has no <code>prev</code>, so the iterator keeps a reference to its list and uses <code>the_list.back</code>.</p>" },
      { id: "q4-e07", topic: "ll-remove", ref: "LL §5.3", marks: 4,
        q: "You must remove a given node from a doubly linked list without sentinels. List the cases you must handle and which pointers change in each.",
        draw: lst([10, 20, 30], { labels: [[1, "node"]] }),
        points: [
          { t: "Middle: node.prev.next = node.next and node.next.prev = node.prev", kw: ["middle|general"], min: 1 },
          { t: "Front: front = node.next (and the new front's prev = None)", kw: ["front"], min: 1 },
          { t: "Back: back = node.prev (and the new back's next = None)", kw: ["back"], min: 1 },
          { t: "Only node: front and back both become None", kw: ["only|one node|single|empty"], min: 1 },
        ],
        model: "<p><strong>Middle:</strong> <code>node.prev.next = node.next</code>, <code>node.next.prev = node.prev</code>. <strong>Front</strong> (node.prev is None): <code>front = node.next</code>, and <code>node.next.prev = None</code>. <strong>Back</strong> (node.next is None): <code>back = node.prev</code>, and <code>node.prev.next = None</code>. <strong>Only node:</strong> <code>front = None</code> and <code>back = None</code>. Two independent ifs cover all four: if node.prev is None set front else set node.prev.next; if node.next is None set back else set node.next.prev.</p>" },
    ],

    // =====================================================================
    code: [
      { id: "q4-c01", topic: "ll-insert", ref: "LL §4.2", level: "Warm-up", title: "push_back",
        task: "<p>Add <code>push_back(self, data)</code> to the course's doubly linked list (no sentinels). It adds a node holding <code>data</code> at the back. Keep <code>front</code>, <code>back</code> and every <code>prev</code> correct.</p>",
        starter: SKEL + "\n    def push_back(self, data):\n        pass\n",
        hints: ["Mirror the reference-sheet <code>push_front</code>: swap front↔back and next↔prev.", "<pre>nn = self.Node(data, None, self.back)</pre> then handle the empty list (front must change too)."],
        rubric: ["Creates the node with prev = old back", "Empty list: sets front (and back)", "Non-empty: old back's next = nn", "O(1): no loop"],
        model: SKEL + "\n    def push_back(self, data):\n        nn = self.Node(data, None, self.back)\n        if self.back is None:\n            self.front = nn\n        else:\n            self.back.next = nn\n        self.back = nn\n",
        forbid: NOLIST,
        tests: [
          { name: "Into an empty list", code: CHK + "ll = LinkedList()\nll.push_back(5)\ncheck(ll, [5])\nassert ll.front is ll.back, 'one node: front and back must be the same node'" },
          { name: "Several", code: CHK + "ll = LinkedList()\nfor x in [1, 2, 3]:\n    ll.push_back(x)\ncheck(ll, [1, 2, 3])" },
          { name: "After existing nodes", code: CHK + "ll = make([7, 8])\nll.push_back(9)\ncheck(ll, [7, 8, 9])" },
          { name: "Many", code: CHK + "ll = LinkedList()\nfor x in range(500):\n    ll.push_back(x)\ncheck(ll, list(range(500)))" },
        ] },
      { id: "q4-c02", topic: "ll-remove", ref: "LL §5.4", level: "Core", title: "pop_back returning the data",
        task: "<p>Add <code>pop_back(self)</code>: remove the last node and <strong>return its data</strong>. On an empty list, <code>raise IndexError(\"pop from empty list\")</code>.</p>",
        starter: SKEL + "\n    def pop_back(self):\n        pass\n",
        hints: ["Check for empty first.", "<pre>rm = self.back\nself.back = rm.prev</pre> Then: if back is now None the list is empty (front = None too), else the new back's next = None."],
        rubric: ["Raises IndexError on empty", "One node: front and back both None", "Otherwise new back's next = None", "Returns the data, O(1)"],
        model: SKEL + "\n    def pop_back(self):\n        if self.back is None:\n            raise IndexError(\"pop from empty list\")\n        rm = self.back\n        self.back = rm.prev\n        if self.back is None:\n            self.front = None\n        else:\n            self.back.next = None\n        return rm.data\n",
        forbid: NOLIST,
        tests: [
          { name: "Empty raises IndexError", code: CHK + "ll = LinkedList()\ntry:\n    ll.pop_back()\n    assert False, 'expected IndexError'\nexcept IndexError:\n    pass" },
          { name: "One node", code: CHK + "ll = make([4])\nassert ll.pop_back() == 4\ncheck(ll, [])" },
          { name: "Three nodes", code: CHK + "ll = make([1, 2, 3])\ngot = ll.pop_back()\nassert got == 3, f'returned {got}'\ncheck(ll, [1, 2])\nassert ll.pop_back() == 2\ncheck(ll, [1])" },
          { name: "Empty it completely", code: CHK + "ll = make(list(range(300)))\nfor k in range(299, -1, -1):\n    got = ll.pop_back()\n    assert got == k, f'expected {k}, got {got}'\ncheck(ll, [])" },
        ] },
      { id: "q4-c03", topic: "ll-insert", ref: "LL §4.3", level: "Core", title: "insert_after(node, data)",
        task: "<p>Add <code>insert_after(self, node, data)</code>: <code>node</code> is a node already in the list; put a new node holding <code>data</code> right after it. If <code>node</code> is the back, the new node becomes the back.</p>",
        starter: SKEL + "\n    def insert_after(self, node, data):\n        pass\n",
        hints: ["<pre>nn = self.Node(data, node.next, node)</pre>", "Fix node.next.prev (or back if node was the back) before overwriting node.next."],
        rubric: ["New node's next and prev set", "Back case moves back", "Otherwise the following node's prev = nn", "node.next = nn last; O(1)"],
        model: SKEL + "\n    def insert_after(self, node, data):\n        nn = self.Node(data, node.next, node)\n        if node.next is None:\n            self.back = nn\n        else:\n            node.next.prev = nn\n        node.next = nn\n",
        forbid: NOLIST,
        tests: [
          { name: "Middle", code: CHK + "ll = make([10, 20, 30])\nll.insert_after(ll.front.next, 25)\ncheck(ll, [10, 20, 25, 30])" },
          { name: "After the front", code: CHK + "ll = make([1, 3])\nll.insert_after(ll.front, 2)\ncheck(ll, [1, 2, 3])" },
          { name: "After the back", code: CHK + "ll = make([1, 2])\nll.insert_after(ll.back, 3)\ncheck(ll, [1, 2, 3])\nassert ll.back.data == 3, 'back must move to the new node'" },
          { name: "Only node", code: CHK + "ll = make([5])\nll.insert_after(ll.front, 6)\ncheck(ll, [5, 6])" },
          { name: "Many after the front", code: CHK + "ll = make([0])\nfor x in range(1, 200):\n    ll.insert_after(ll.front, x)\ncheck(ll, [0] + list(range(199, 0, -1)))" },
        ] },
      { id: "q4-c04", topic: "ll-remove", ref: "LL §5.3", level: "Core", title: "remove(value)",
        task: "<p>Add <code>remove(self, value)</code>: remove the <strong>first</strong> node holding <code>value</code> and return <code>True</code>, or return <code>False</code> (list unchanged) if no node holds it. The node may be the front, the back, the only node, or in the middle.</p>",
        starter: SKEL + "\n    def remove(self, value):\n        pass\n",
        hints: ["Search with <code>while curr is not None and curr.data != value</code>.", "Then two independent ifs: <code>node.prev is None</code> → front changes, else node.prev.next; <code>node.next is None</code> → back changes, else node.next.prev."],
        rubric: ["Search stops at the first match", "Front / back / only-node cases", "Middle: both neighbours skip the node", "Returns True/False; O(n)"],
        model: SKEL + "\n    def remove(self, value):\n        curr = self.front\n        while curr is not None and curr.data != value:\n            curr = curr.next\n        if curr is None:\n            return False\n        if curr.prev is None:\n            self.front = curr.next\n        else:\n            curr.prev.next = curr.next\n        if curr.next is None:\n            self.back = curr.prev\n        else:\n            curr.next.prev = curr.prev\n        return True\n",
        forbid: NOLIST,
        tests: [
          { name: "Empty list", code: CHK + "ll = LinkedList()\nassert ll.remove(3) is False\ncheck(ll, [])" },
          { name: "Not found", code: CHK + "ll = make([1, 2])\nassert ll.remove(9) is False\ncheck(ll, [1, 2])" },
          { name: "Middle", code: CHK + "ll = make([1, 2, 3])\nassert ll.remove(2) is True\ncheck(ll, [1, 3])" },
          { name: "Front", code: CHK + "ll = make([1, 2, 3])\nll.remove(1)\ncheck(ll, [2, 3])" },
          { name: "Back", code: CHK + "ll = make([1, 2, 3])\nll.remove(3)\ncheck(ll, [1, 2])" },
          { name: "Only node", code: CHK + "ll = make([7])\nll.remove(7)\ncheck(ll, [])" },
          { name: "First of duplicates, bigger list", code: CHK + "ll = make([5, 1, 5, 2, 5] * 40)\nll.remove(5)\ncheck(ll, ([5, 1, 5, 2, 5] * 40)[1:])" },
        ] },
      { id: "q4-c05", topic: "ll-walk", ref: "LL §3.2", level: "Warm-up", title: "index_of(value)",
        task: "<p>Add <code>index_of(self, value)</code>: return the position (0 = front) of the first node holding <code>value</code>, or <code>-1</code> if it isn't there. Walk the nodes.</p>",
        starter: SKEL + "\n    def index_of(self, value):\n        pass\n",
        hints: ["Keep a counter alongside <code>curr</code>.", "<pre>i = 0\ncurr = self.front\nwhile curr is not None:\n    ...\n    i += 1</pre>"],
        rubric: ["Walks with a local curr", "Returns the first match position", "-1 when not found / empty", "O(n)"],
        model: SKEL + "\n    def index_of(self, value):\n        i = 0\n        curr = self.front\n        while curr is not None:\n            if curr.data == value:\n                return i\n            i += 1\n            curr = curr.next\n        return -1\n",
        forbid: NOLIST,
        tests: [
          { name: "Empty", code: CHK + "assert LinkedList().index_of(1) == -1" },
          { name: "Found", code: CHK + "ll = make([4, 8, 15, 8])\nassert ll.index_of(4) == 0\nassert ll.index_of(8) == 1\nassert ll.index_of(15) == 2" },
          { name: "Last and missing", code: CHK + "ll = make([4, 8, 15])\nassert ll.index_of(15) == 2\nassert ll.index_of(16) == -1\ncheck(ll, [4, 8, 15])" },
          { name: "Long list", code: CHK + "ll = make(list(range(1000)))\nassert ll.index_of(999) == 999\nassert ll.index_of(1000) == -1" },
        ] },
      { id: "q4-c06", topic: "ll-walk", ref: "LL §12", level: "Stretch", title: "reverse()",
        task: "<p>Add <code>reverse(self)</code>: reverse the list in place in O(n), <strong>without creating any nodes</strong>. Afterwards the list must be valid in both directions.</p>",
        starter: SKEL + "\n    def reverse(self):\n        pass\n",
        hints: ["In every node, swap <code>next</code> and <code>prev</code>.", "Save <code>curr.next</code> before you overwrite it, then swap <code>front</code> and <code>back</code> at the end."],
        rubric: ["Swaps next/prev in every node", "Saves the next node before overwriting", "Swaps front and back", "No new nodes; O(n)"],
        model: SKEL + "\n    def reverse(self):\n        curr = self.front\n        while curr is not None:\n            nxt = curr.next\n            curr.next = curr.prev\n            curr.prev = nxt\n            curr = nxt\n        self.front, self.back = self.back, self.front\n",
        forbid: NOLIST.concat([["Node\\(", "Don't create new nodes"]]),
        tests: [
          { name: "Empty", code: CHK + "ll = LinkedList()\nll.reverse()\ncheck(ll, [])" },
          { name: "One node", code: CHK + "ll = make([3])\nll.reverse()\ncheck(ll, [3])" },
          { name: "Three nodes", code: CHK + "ll = make([1, 2, 3])\nfirst = ll.front\nll.reverse()\ncheck(ll, [3, 2, 1])\nassert ll.back is first, 'reuse the same nodes'" },
          { name: "Twice gives the original", code: CHK + "ll = make(list(range(400)))\nll.reverse()\ncheck(ll, list(range(399, -1, -1)))\nll.reverse()\ncheck(ll, list(range(400)))" },
        ] },
      { id: "q4-c07", topic: "ll-walk", ref: "LL §3.2", level: "Warm-up", title: "count(value)",
        task: "<p>Add <code>count(self, value)</code>: return how many nodes hold <code>value</code>.</p>",
        starter: SKEL + "\n    def count(self, value):\n        pass\n",
        hints: ["The walk pattern: <code>curr = self.front</code>, <code>while curr is not None</code>, <code>curr = curr.next</code>."],
        rubric: ["Walks every node once", "Empty list gives 0", "O(n)"],
        model: SKEL + "\n    def count(self, value):\n        total = 0\n        curr = self.front\n        while curr is not None:\n            if curr.data == value:\n                total += 1\n            curr = curr.next\n        return total\n",
        forbid: NOLIST,
        tests: [
          { name: "Empty", code: CHK + "assert LinkedList().count(5) == 0" },
          { name: "Some matches", code: CHK + "ll = make([5, 1, 5, 5, 2])\ngot = ll.count(5)\nassert got == 3, f'expected 3, got {got}'\nassert ll.count(9) == 0\ncheck(ll, [5, 1, 5, 5, 2])" },
          { name: "Match at the back", code: CHK + "ll = make([1, 2, 7])\nassert ll.count(7) == 1" },
          { name: "Big", code: CHK + "ll = make([x % 3 for x in range(900)])\nassert ll.count(0) == 300" },
        ] },
      { id: "q4-c08", topic: "ll-sentinel", ref: "LL §8.3", level: "Core", title: "Sentinel list: push_back and pop_front",
        task: "<p>This list uses <strong>front and back sentinels</strong> (see the constructor). Write <code>push_back(self, data)</code> and <code>pop_front(self)</code>. <code>pop_front</code> returns the removed data, or <code>None</code> if the list is empty. Use no special cases: no <code>is None</code> checks are needed.</p>",
        starter: SSKEL + "\n    def push_back(self, data):\n        pass\n\n    def pop_front(self):\n        pass\n",
        hints: ["Last data node: <code>self.back.prev</code>. Empty: <code>self.front.next is self.back</code>.", "<pre>nn = self.Node(data, self.back, self.back.prev)\nself.back.prev.next = nn\nself.back.prev = nn</pre>"],
        rubric: ["push_back links between back.prev and the back sentinel", "pop_front empty test uses front.next is back", "pop_front unlinks with two lines", "Sentinels never move; O(1)"],
        model: SSKEL + "\n    def push_back(self, data):\n        nn = self.Node(data, self.back, self.back.prev)\n        self.back.prev.next = nn\n        self.back.prev = nn\n\n    def pop_front(self):\n        if self.front.next is self.back:\n            return None\n        rm = self.front.next\n        rm.prev.next = rm.next\n        rm.next.prev = rm.prev\n        return rm.data\n",
        forbid: NOLIST,
        tests: [
          { name: "Empty pop", code: SCHK + "ll = LinkedList()\nf, b = ll.front, ll.back\nassert ll.pop_front() is None\nscheck(ll, [])\nassert ll.front is f and ll.back is b, 'the sentinels must never be replaced'" },
          { name: "push_back", code: SCHK + "ll = LinkedList()\nfor x in [1, 2, 3]:\n    ll.push_back(x)\nscheck(ll, [1, 2, 3])" },
          { name: "pop_front", code: SCHK + "ll = LinkedList()\nfor x in [1, 2, 3]:\n    ll.push_back(x)\nassert ll.pop_front() == 1\nscheck(ll, [2, 3])\nassert ll.pop_front() == 2\nassert ll.pop_front() == 3\nscheck(ll, [])" },
          { name: "Many", code: SCHK + "ll = LinkedList()\nfor x in range(300):\n    ll.push_back(x)\nfor x in range(150):\n    assert ll.pop_front() == x\nscheck(ll, list(range(150, 300)))" },
        ] },
      { id: "q4-c09", topic: "ll-queue", ref: "LL §9.4", level: "Core", title: "Linked Queue class",
        task: "<p>Write a <code>Queue</code> on a <strong>singly</strong> linked list with <code>front</code> (oldest) and <code>back</code> (newest). <code>enqueue(data)</code> and <code>dequeue()</code> must be O(1). <code>dequeue</code> returns the data and raises <code>IndexError</code> when empty. Also write <code>is_empty()</code>.</p>",
        starter: "class Queue:\n    class Node:\n        def __init__(self, data, next=None):\n            self.data = data\n            self.next = next\n\n    def __init__(self):\n        self.front = None\n        self.back = None\n\n    def enqueue(self, data):\n        pass\n\n    def dequeue(self):\n        pass\n\n    def is_empty(self):\n        pass\n",
        hints: ["Enqueue at the back, dequeue at the front.", "When dequeue empties the queue, <code>back</code> must become None too."],
        rubric: ["Enqueue at back (handles empty: front too)", "Dequeue at front, returns data", "back reset when it empties", "IndexError on empty; O(1) each"],
        model: "class Queue:\n    class Node:\n        def __init__(self, data, next=None):\n            self.data = data\n            self.next = next\n\n    def __init__(self):\n        self.front = None\n        self.back = None\n\n    def enqueue(self, data):\n        nn = self.Node(data)\n        if self.back is None:\n            self.front = nn\n        else:\n            self.back.next = nn\n        self.back = nn\n\n    def dequeue(self):\n        if self.front is None:\n            raise IndexError(\"dequeue from empty queue\")\n        rc = self.front.data\n        self.front = self.front.next\n        if self.front is None:\n            self.back = None\n        return rc\n\n    def is_empty(self):\n        return self.front is None\n",
        forbid: NOLIST,
        tests: [
          { name: "Empty", code: QCHK + "q = Queue()\nassert q.is_empty()\ntry:\n    q.dequeue()\n    assert False, 'expected IndexError'\nexcept IndexError:\n    pass" },
          { name: "FIFO order", code: QCHK + "q = Queue()\nfor x in 'abc':\n    q.enqueue(x)\nassert q.dequeue() == 'a'\nq.enqueue('d')\nout, last = qwalk(q)\nassert out == ['b', 'c', 'd'], f'queue holds {out}'\nassert q.back is last, 'back must be the newest node'" },
          { name: "Empty then reuse", code: QCHK + "q = Queue()\nq.enqueue(1)\nassert q.dequeue() == 1\nassert q.is_empty() and q.back is None, 'empty queue must have back None'\nq.enqueue(2)\nassert q.front is q.back and q.dequeue() == 2" },
          { name: "Many", code: QCHK + "q = Queue()\nfor x in range(1000):\n    q.enqueue(x)\nfor x in range(1000):\n    assert q.dequeue() == x\nassert q.is_empty()" },
        ] },
      { id: "q4-c10", topic: "ll-selfadj", ref: "LL §10.2", level: "Stretch", title: "Self-adjusting search (move to front)",
        task: "<p>Write <code>search(self, v)</code> for a doubly linked list without sentinels. Return <code>True</code> if <code>v</code> is found <em>and</em> move its node to the front; otherwise return <code>False</code> and leave the list unchanged. Move the existing node: don't create a new one. Run time O(n).</p>",
        starter: SKEL + "\n    def search(self, v):\n        pass\n",
        hints: ["Find the node first. If it is already the front, just return True.", "Unlink it (prev.next = next; if it was the back, back = prev, else next.prev = prev), then link it before the old front."],
        rubric: ["Finds the first match in one walk", "Front case: nothing changes", "Back case moves back", "Relinks at the front with prev = None and old front's prev set", "No new nodes; O(n)"],
        model: SKEL + "\n    def search(self, v):\n        curr = self.front\n        while curr is not None and curr.data != v:\n            curr = curr.next\n        if curr is None:\n            return False\n        if curr is not self.front:\n            curr.prev.next = curr.next\n            if curr is self.back:\n                self.back = curr.prev\n            else:\n                curr.next.prev = curr.prev\n            curr.prev = None\n            curr.next = self.front\n            self.front.prev = curr\n            self.front = curr\n        return True\n",
        forbid: NOLIST.concat([["Node\\(", "Move the existing node; don't create a new one"]]),
        tests: [
          { name: "Empty / not found", code: CHK + "ll = LinkedList()\nassert ll.search(1) is False\ncheck(ll, [])\nll = make([1, 2])\nassert ll.search(5) is False\ncheck(ll, [1, 2])" },
          { name: "Middle", code: CHK + "ll = make([1, 2, 3, 4, 5])\nnode = ll.front.next.next\nassert ll.search(3) is True\ncheck(ll, [3, 1, 2, 4, 5])\nassert ll.front is node, 'move the existing node'" },
          { name: "Front", code: CHK + "ll = make([1, 2, 3])\nassert ll.search(1)\ncheck(ll, [1, 2, 3])" },
          { name: "Back", code: CHK + "ll = make([1, 2, 3])\nassert ll.search(3)\ncheck(ll, [3, 1, 2])" },
          { name: "Two nodes", code: CHK + "ll = make([1, 2])\nll.search(2)\ncheck(ll, [2, 1])\nll.search(2)\ncheck(ll, [2, 1])" },
          { name: "Repeated searches", code: CHK + "vals = list(range(100))\nll = make(vals)\nfor v in [50, 99, 0, 50, 7]:\n    assert ll.search(v)\n    vals.remove(v)\n    vals.insert(0, v)\n    check(ll, vals)" },
        ] },
    ],

    // =====================================================================
    mock: [
      { id: "q4-mockA", title: "Mock Quiz 4 · A", minutes: 20,
        parts: [
          { name: "Part A · Short answer", items: [
            { q: "<p>Draw the doubly linked list (show <code>front</code>, <code>back</code> and every <code>next</code>/<code>prev</code>) after this code runs, using the course's <code>LinkedList</code>:</p>",
              code: "ll = LinkedList()\nll.push_front(6)\nll.push_back(2)\nll.push_front(9)\nll.pop_front()\nll.push_back(4)", marks: 3,
              rubric: [{ t: "Correct order 6 ⇄ 2 ⇄ 4", m: 1 }, { t: "front → 6, back → 4", m: 1 }, { t: "All prev links drawn, 6.prev and 4.next are None", m: 1 }],
              model: "<p>front → 6 ⇄ 2 ⇄ 4 ← back. 6's prev is None, 4's next is None. (9 was pushed to the front then popped.)</p>" },
            { q: "<p>When a singly linked list implements a <strong>stack</strong>, should push and pop happen at the front or the back? Why?</p>", marks: 3,
              points: [
                { t: "Front", kw: ["front"], min: 1 },
                { t: "Push and pop at the front are both O(1)", kw: ["o\\(1\\)|constant"], min: 1 },
                { t: "Pop at the back is O(n): must walk to the second-last node", kw: ["o\\(n\\)|walk|second.last|prev"], min: 1 },
              ],
              model: "<p>The front. Adding and removing at the front of a singly linked list are both O(1). Removing at the back is O(n) because you must walk to the second-last node (no prev).</p>" },
            { q: "<p>A circular array queue has capacity 4 and starts empty (front = back = 0). Show the array, <code>front</code> and <code>back</code> after: enqueue 1, enqueue 2, enqueue 3, dequeue, dequeue, enqueue 4, enqueue 5.</p>", marks: 3,
              rubric: [{ t: "Array [5, _, 3, 4]", m: 1 }, { t: "front = 2", m: 1 }, { t: "back = 1", m: 1 }],
              model: "<p>After 3 enqueues: [1,2,3,_], front 0, back 3. Two dequeues: front 2. Enqueue 4 at index 3, back wraps to 0. Enqueue 5 at index 0, back 1. Array [5, _, 3, 4], front = 2, back = 1.</p>" },
          ]},
          { name: "Part B · Coding", items: [
            { q: "<p>For the course's doubly linked list (no sentinels), write <code>pop_back(self)</code>. It removes the last node and returns its data; on an empty list it raises <code>IndexError</code>. State its run time.</p>",
              starter: SKEL + "\n    def pop_back(self):\n        pass\n", marks: 6,
              rubric: [{ t: "Empty check raising IndexError", m: 1 }, { t: "Holds the node (rm) and moves back to rm.prev", m: 1 }, { t: "One-node case: front = None", m: 1 }, { t: "Otherwise new back's next = None", m: 1 }, { t: "Returns the data", m: 1 }, { t: "States O(1)", m: 1 }],
              modelCode: SKEL + "\n    def pop_back(self):\n        if self.back is None:\n            raise IndexError(\"pop from empty list\")\n        rm = self.back\n        self.back = rm.prev\n        if self.back is None:\n            self.front = None\n        else:\n            self.back.next = None\n        return rm.data\n",
              tests: [
                { name: "Empty", code: CHK + "ll = LinkedList()\ntry:\n    ll.pop_back()\n    assert False, 'expected IndexError'\nexcept IndexError:\n    pass" },
                { name: "Two then one", code: CHK + "ll = make([1, 2])\nassert ll.pop_back() == 2\ncheck(ll, [1])\nassert ll.pop_back() == 1\ncheck(ll, [])" },
              ] },
            { q: "<p>Write <code>remove(self, value)</code>: remove the first node holding <code>value</code>, returning <code>True</code>, or <code>False</code> if not found. Handle front, back, only node and middle.</p>",
              starter: SKEL + "\n    def remove(self, value):\n        pass\n", marks: 5,
              rubric: [{ t: "Search loop that stops at the first match / end", m: 1 }, { t: "Front case updates front", m: 1 }, { t: "Back case updates back", m: 1 }, { t: "Middle: both neighbours skip the node", m: 1 }, { t: "Returns True/False correctly", m: 1 }],
              modelCode: SKEL + "\n    def remove(self, value):\n        curr = self.front\n        while curr is not None and curr.data != value:\n            curr = curr.next\n        if curr is None:\n            return False\n        if curr.prev is None:\n            self.front = curr.next\n        else:\n            curr.prev.next = curr.next\n        if curr.next is None:\n            self.back = curr.prev\n        else:\n            curr.next.prev = curr.prev\n        return True\n",
              tests: [
                { name: "Cases", code: CHK + "ll = make([1, 2, 3, 4])\nassert ll.remove(1) and ll.remove(4) and ll.remove(2)\ncheck(ll, [3])\nassert ll.remove(3)\ncheck(ll, [])\nassert ll.remove(3) is False" },
              ] },
          ]},
        ] },
      { id: "q4-mockB", title: "Mock Quiz 4 · B", minutes: 20,
        parts: [
          { name: "Part A · Short answer", items: [
            { q: "<p>What does this print? (The course's <code>LinkedList</code> with <code>push_back</code>.)</p>",
              code: "ll = LinkedList()\nfor x in [3, 5, 7, 9]:\n    ll.push_back(x)\nprint(ll.back.prev.prev.data)\nprint(ll.front.next.prev.data)\nprint(ll.front.prev)", marks: 3,
              rubric: [{ t: "5", m: 1 }, { t: "3", m: 1 }, { t: "None", m: 1 }],
              model: "<pre>5\n3\nNone</pre>" },
            { q: "<p>Without code, describe what you need to implement a queue in an array so that enqueue and dequeue are both O(1).</p>", marks: 4,
              points: [
                { t: "front index of the oldest item; dequeue advances it", kw: ["front"], min: 1 },
                { t: "back index of the next free cell; enqueue advances it", kw: ["back|rear"], min: 1 },
                { t: "Indices wrap around (% capacity): circular, nothing shifts", kw: ["circular|wrap|ring|%|mod"], min: 1 },
                { t: "A size count to tell full from empty", kw: ["size|count|full"], min: 1 },
              ],
              model: "<p>An array with two indices: front (oldest item) and back (next free cell). Enqueue writes at back, dequeue reads at front, and both advance with wrap-around ((i+1) % capacity), so nothing ever shifts. Keep a size count because front == back when empty and when full.</p>" },
            { q: "<p>Give one advantage and one disadvantage of using sentinel nodes.</p>", marks: 2,
              points: [
                { t: "Advantage: no special cases (empty, one node, ends)", kw: ["special|simpl|case"], min: 1 },
                { t: "Disadvantage: extra memory / loops must skip them", kw: ["memory|extra|skip|space"], min: 1 },
              ],
              model: "<p>Advantage: every data node always has neighbours, so empty-list and end cases disappear. Disadvantage: two extra nodes per list, and walks must skip them.</p>" },
          ]},
          { name: "Part B · Coding", items: [
            { q: "<p>A self-adjusting list moves a found node to the front. Write <code>search(self, v)</code> for the doubly linked list <strong>without sentinels</strong>: return <code>True</code> and move the node to the front if found, else return <code>False</code>. O(n).</p>",
              starter: SKEL + "\n    def search(self, v):\n        pass\n", marks: 7,
              rubric: [{ t: "Walk that stops at match or end", m: 1 }, { t: "Not found returns False", m: 1 }, { t: "Already at front: no change", m: 1 }, { t: "Unlinks: prev.next = next", m: 1 }, { t: "Back case: back = prev; else next.prev = prev", m: 1 }, { t: "Relinks at front (prev None, next old front, old front's prev, front)", m: 1 }, { t: "Returns True", m: 1 }],
              modelCode: SKEL + "\n    def search(self, v):\n        curr = self.front\n        while curr is not None and curr.data != v:\n            curr = curr.next\n        if curr is None:\n            return False\n        if curr is not self.front:\n            curr.prev.next = curr.next\n            if curr is self.back:\n                self.back = curr.prev\n            else:\n                curr.next.prev = curr.prev\n            curr.prev = None\n            curr.next = self.front\n            self.front.prev = curr\n            self.front = curr\n        return True\n",
              tests: [
                { name: "Middle and back", code: CHK + "ll = make([1, 2, 3, 4])\nassert ll.search(3)\ncheck(ll, [3, 1, 2, 4])\nassert ll.search(4)\ncheck(ll, [4, 3, 1, 2])\nassert ll.search(8) is False" },
              ] },
            { q: "<p>What is the run time of your <code>search</code>, and of <code>push_front</code>? One sentence each.</p>", marks: 2,
              points: [
                { t: "search O(n): may walk every node (moving is O(1))", kw: ["o\\(n\\)"], min: 1 },
                { t: "push_front O(1): fixed number of pointer changes", kw: ["o\\(1\\)"], min: 1 },
              ],
              model: "<p>search is O(n): the walk may visit every node, and the move is a fixed number of pointer changes. push_front is O(1): no loop.</p>" },
          ]},
        ] },
    ],
  });
})();
