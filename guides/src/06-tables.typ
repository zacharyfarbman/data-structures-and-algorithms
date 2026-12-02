#import "template.typ": *

#show: guide.with(
  title: "Tables & Hashing",
  subtitle: "The table ADT, simple array tables, hash functions, chaining, linear probing (with and without tombstones), load factor and rehashing",
  accent: c-unit-a,
  assessment: "Midterm",
  intro: callout("The midterm and this guide", c-key)[
    The midterm is a *paper test* worth 30%. It covers everything up to and including this unit: Python, analysis, recursion, searching and sorting, linked lists, stacks and queues, and *tables*. Table questions are mostly *hand simulations*: "insert these keys, show the final array; now remove one; now redo it with (or without) tombstones". Expect run-time questions and "which data structure would you use?" questions too.

    *The reference sheet has nothing about hash tables.* It gives you Python syntax, the growth curves, "Stack – FILO, Queue – FIFO", the 5 analysis steps and a `LinkedList` class. Every procedure in this guide (probing, searching, both removal methods, chaining) must be in your head. Section 9 is a set of drills in the exact test format.

    #text(size: 8.5pt, fill: c-muted)[Adapted in part from the Seneca DSA course notes (CC BY 2.5 Canada), rewritten with new examples.]
  ],
)

// ---------------------------------------------------------------------
// Local helpers
// ---------------------------------------------------------------------
// a step-by-step walkthrough: pairs of [words], picture; words on the left, the array on the right
#let walk(..items, w: 5.2cm) = block(width: 100%, breakable: true, above: 10pt, below: 12pt, grid(
  columns: (w, auto),
  column-gutter: 12pt,
  row-gutter: 10pt,
  align: (left + horizon, left + horizon),
  ..items.pos().chunks(2).map(r => (par(justify: false, text(size: 8.8pt, r.at(0))), r.at(1))).flatten(),
))
// a small "hash index" table of keys, printed inline in questions
#let keytab(..pairs) = {
  let ps = pairs.pos()
  block(above: 6pt, below: 6pt, table(
    columns: ps.len() + 1,
    inset: (x: 5pt, y: 3.5pt),
    [*key*], ..ps.map(p => raw(str(p.at(0)))),
    [*hash*], ..ps.map(p => [#p.at(1)]),
  ))
}

= Tables: the ADT

== Records, keys and values

A *table* is an unordered collection of *records*. Each record is a *key–value pair*: you look a record up by its key, and you get back its value.

#table(
  columns: (auto, auto),
  table.header[Key (unique)][Value],
  [`"ana"`], [`"416-555-0182"`],
  [`"ben"`], [`"647-555-0117"`],
  [`"chen"`], [`"416-555-0182"`],
)

#key[
  *Keys are unique.* Only one record in a table can have a given key. *Values don't have to be unique*: `"ana"` and `"chen"` above share a phone number, and that's fine.
]

== What a table can do

A table supports some or all of these operations (some designs combine them):

#table(
  columns: (auto, 1fr),
  table.header[Operation][What it does],
  [initialize], [Start with an empty table],
  [isEmpty / isFull], [Is the table empty? Is it full?],
  [*insert*(key, value)], [Add a new record],
  [*update*(key, value)], [Change the value of the record with this key],
  [*remove*(key)], [Remove the record with this key (the notes call it *delete*)],
  [*search*(key)], [Find the record with this key (the notes call it *find*)],
  [enumerate], [Go through every record: list them, count them, process them],
)

#remember[
  In most designs *insert and update are the same call*: `insert(key, value)` first looks for the key. If it's there, the value is replaced. If not, a new record is added. That is what keeps keys unique.
]

A table is an *abstract data type* (ADT): it says *what* a table does, not *how*. The same table can be built from a sorted array, a hash table, or a tree. This unit compares the first two.

== Python's `dict` is a table

You already use one. A Python dictionary maps keys to values:

```python
phone = {}                       # initialize: an empty table
phone["ana"] = "416-555-0182"    # insert
phone["ben"] = "647-555-0117"
phone["ana"] = "905-555-0100"    # same key: UPDATE, not a second record
print(len(phone))                # 2
print(phone["ben"])              # search: 647-555-0117
print("zed" in phone)            # False: is the key there?
print(phone.get("zed"))          # None (phone["zed"] would crash with KeyError)
del phone["ben"]                 # remove
for name in phone:               # enumerate: loops over the KEYS
    print(name, phone[name])     # ana 905-555-0100
```

Inside, a `dict` is a hash table (sections 3–5), so all of these run in $O(1)$ on average.

#trap[
  `phone["zed"]` on a missing key raises `KeyError`. Use `key in d` or `d.get(key)` when the key might not be there. On a test you usually build the table yourself, so you can't just write `dict`, but you should still be able to trace code that uses one.
]

#selftest[
  #q[What is a table? Can two records have the same key? The same value?][An unordered collection of key–value records. Keys must be unique (one record per key). Values may repeat.]
  #q[You call `insert("ana", 5)` on a table that already has a record with key `"ana"`. What should happen?][The existing record's value becomes 5. No second `"ana"` record is created. Insert and update are combined.]
  #q[What does this print?
    ```python
    d = {"x": 1, "y": 2}
    d["x"] = d["y"] + 10
    d["z"] = 0
    print(len(d), d["x"], d.get("w"))
    ```
  ][`3 12 None`. Assigning to `"x"` updates it, `"z"` is new, and `get` returns `None` for a missing key.]
  #q[Why is a table called an *abstract* data type?][It only says what the operations do (insert, remove, search…), not how they're implemented. A sorted array, a hash table or a tree can all implement it.]
]

= Simple tables: arrays

== Unsorted array

The simplest table keeps the records in a Python list in the order they arrive.

- *search*: check the records one by one (linear search): $O(n)$.
- *insert*: first search to make sure the key isn't already there ($O(n)$), then append ($O(1)$). Total $O(n)$.
- *remove*: find it ($O(n)$), then fill the gap. Order doesn't matter, so you can move the *last* record into the gap in $O(1)$. Total $O(n)$.

Everything is $O(n)$. The notes skip this one and go straight to a better idea: keep the array sorted.

== Sorted array with binary search

Keep the records *sorted by key*. Then a *binary search* finds a key, or the spot where it belongs, in $O(log n)$.

```python
class SortedTable:
    def __init__(self):
        self.keys = []
        self.values = []

    def _find(self, key):
        # binary search: the index of key, or the index where key belongs
        low = 0
        high = len(self.keys) - 1
        while low <= high:
            mid = (low + high) // 2
            if self.keys[mid] == key:
                return mid
            elif self.keys[mid] < key:
                low = mid + 1
            else:
                high = mid - 1
        return low

    def search(self, key):
        i = self._find(key)
        if i < len(self.keys) and self.keys[i] == key:
            return self.values[i]
        return None

    def insert(self, key, value):
        i = self._find(key)
        if i < len(self.keys) and self.keys[i] == key:
            self.values[i] = value                     # update: O(log n)
            return
        self.keys.append(None)                         # one more slot at the end
        self.values.append(None)
        for j in range(len(self.keys) - 1, i, -1):     # shift right: O(n)
            self.keys[j] = self.keys[j - 1]
            self.values[j] = self.values[j - 1]
        self.keys[i] = key
        self.values[i] = value
```

Inserting `"dog"` into a sorted table: binary search says it belongs at index 3, so `"eel"` and `"fox"` each move one place right first.

#walk(
  [*Before.* `"dog"` belongs at index 3.], arr(("ant", "bee", "cat", "eel", "fox", none), hl: (3,)),
  [*Shift* `"fox"`, then `"eel"`, one place right (start from the end).], arr(("ant", "bee", "cat", "eel", "eel", "fox"), dim: (3,)),
  [*Write* `"dog"` into index 3.], arr(("ant", "bee", "cat", "dog", "eel", "fox"), ok: (3,)),
)

- *Insert / update*: binary search for the spot, $O(log n)$. If the key is there, replace the value: $O(log n)$. If it's new, shift every later record one place right: on average half the list, so $O(n)$.
- *Remove*: binary search $O(log n)$, then shift every later record one place *left* to close the gap: $O(n)$.
- *Search*: binary search, $O(log n)$.

#trap[
  "Binary search is $O(log n)$, so insert is $O(log n)$" is wrong. Finding the spot is fast, but *making room* means shifting up to $n$ records. The slowest step decides the run time: $O(n)$.
]

#trap[
  Shift from the *end* backwards (`range(len - 1, i, -1)`). Shifting forwards from `i` copies the same record into every slot.
]

== Why we want something faster

#table(
  columns: (1.3fr, 1fr, 1fr),
  table.header[Operation][Unsorted array][Sorted array],
  [search], [$O(n)$], [$O(log n)$],
  [update an existing key], [$O(n)$], [$O(log n)$],
  [insert a new key], [$O(n)$ (duplicate check)], [$O(n)$ (shifting)],
  [remove], [$O(n)$], [$O(n)$ (shifting)],
  [enumerate in key order], [needs a sort first], [$O(n)$, already in order],
)

With a sorted array only search is fast. Inserting and removing are slow. A *hash table* aims to make all three fast.

#selftest[
  #q[Give the run time of search, insert (new key), update (existing key) and remove for a table stored as a sorted array.][Search $O(log n)$. Insert new key $O(n)$ (shifting). Update existing key $O(log n)$ (binary search, then replace). Remove $O(n)$ (shifting).]
  #q[A sorted table holds the keys `[3, 8, 15, 21, 30]`. Show the array after `insert(10)` and then `remove(21)`. How many records move each time?][After `insert(10)`: `[3, 8, 10, 15, 21, 30]`. Three records (15, 21, 30) shift right. After `remove(21)`: `[3, 8, 10, 15, 30]`. One record (30) shifts left.]
  #q[In `_find`, what is returned when the key is *not* in the list, and why is that useful?][`low`, the index where the key belongs to keep the list sorted. `insert` can use it directly as the place to make room.]
  #q[In an *unsorted* array table, how can `remove` close the gap in $O(1)$? Why doesn't that work for a sorted array?][Move the last record into the gap. Order doesn't matter in an unsorted table. In a sorted table that would break the order, so you must shift.]
]

= Hash functions

== From key to index

A *hash table* stores records in an array and uses the *key itself* to work out the index. A *hash function* turns the key into a number, and `% m` (where $m$ is the number of slots) turns that number into a valid index from 0 to $m - 1$.

#flow[key `"cat"`][hash function: `99 + 97 + 116 = 312`][`312 % 10`][index `2`]

If every key got its own slot, search, insert and remove would all be $O(1)$: compute the index, then go straight there. The rest of this unit is about what to do when two keys want the *same* slot.

== What makes a good hash function

#key[
  A hash function *must be deterministic*: the same key always gives the same number. If it didn't, you'd never find a record again. On top of that, a good hash function is:
  - *uniform*: every index is about equally likely, so keys spread evenly over the whole table;
  - *random*: not predictable; similar keys should *not* land next to each other;
  - *fast*: constant time with respect to the number of records stored.
]

*Example: phone numbers.* A table for 10,000 customers, keyed on 10-digit phone numbers like `(416) 555-0182`. Indexes run 0–9999, so the hash uses 4 digits. Which 4?

- *The first 4 digits* (area code plus one more digit): terrible. Most customers of a Toronto store have area code 416 or 647, so nearly everyone lands in a handful of slots.
- *The last 4 digits*: much better. They vary a lot between customers (not unique, but well spread).

The same idea applies to student numbers whose first digits encode the year you started: everyone from one year would collide. Hash on the part of the key that *varies*.

== Hashing strings

Strings must be turned into numbers first. `ord(c)` gives a character's code: `ord("a")` is 97.

```python
def sum_hash(key, m):
    total = 0
    for ch in key:
        total += ord(ch)          # add up the character codes
    return total % m
```

Simple, but weak: *anagrams always collide*. `"stop"`, `"pots"` and `"tops"` all add up to 454. A better hash lets the *position* of each character matter, multiplying as it goes:

```python
def poly_hash(key, m):
    h = 0
    for ch in key:
        h = (h * 31 + ord(ch)) % m    # earlier characters get multiplied more
    return h
```

#table(
  columns: (auto, auto, auto, auto),
  table.header[Key][`sum_hash(key, 10)`][`poly_hash(key, 10)`][`poly_hash(key, 11)`],
  [`"stop"`], [4], [4], [6],
  [`"pots"`], [4], [4], [3],
  [`"tops"`], [4], [4], [1],
)

#trap[
  Look at the middle column: with $m = 10$ the "better" hash still makes all three collide. The reason is that $31 % 10 = 1$, so multiplying by 31 is the same as multiplying by 1, and `poly_hash` turns back into `sum_hash`. That's why tables often use a *prime* size such as 11, 13 or 101: the multiplier and the table size then share no factor.
]

*Worked example:* `poly_hash("cat", 11)`. The codes are c = 99, a = 97, t = 116.
#flow[`h = (0·31 + 99) % 11 = 0`][`h = (0·31 + 97) % 11 = 9`][`h = (9·31 + 116) % 11 = 395 % 11 = 10`]

#tip[
  On a test the hash indexes are almost always *given* to you in a table, or the hash function is something simple like `key % 10`. Don't waste time hashing strings by hand unless the question asks for it.
]

== Collisions and the pigeonhole principle

*The pigeonhole principle:* put $m$ letters into $n$ mailboxes with $m > n$, and at least one mailbox gets two or more letters.

A hash table is the same: there are far more possible keys (every possible name, every phone number) than slots in the array. So some different keys *must* get the same index. When two keys hash to the same index, that's a *collision*.

#key[
  Collisions can't be avoided, so every hash table needs a *collision resolution* method. This course covers:
  - *Chaining* (closed addressing): each slot holds a linked list of all the records that hash there. Section 4.
  - *Open addressing*: one record per slot; if a key's slot is taken, it goes somewhere else in the array. *Linear probing* (section 5), *quadratic probing* and *double hashing* (section 6).
]

== Load factor

The *load factor* $lambda$ (lambda) measures how full the table is:

$ lambda = "number of records in the table" / "number of slots" $

6 records in a 10-slot table: $lambda = 6 / 10 = 0.6$. The bigger $lambda$ is, the more collisions you get and the slower the table becomes.

- With *chaining*, $lambda$ can go above 1 (12 records in 10 chains: $lambda = 1.2$).
- With *open addressing*, each slot holds one record, so $lambda <= 1$ always, and it must stay *well below* 1 (section 7).

#selftest[
  #q[Name three properties of a good hash function, plus the one property every hash function must have.][Must: deterministic (same key → same index every time). Good: uniform (spreads keys evenly over all indexes), random / unpredictable (similar keys don't cluster), fast to compute.]
  #q[A store keys customers by phone number in a table of 1000 slots. Why is "the first three digits" a poor hash, and what would you use instead?][The first three digits are the area code, which most local customers share, so almost every record collides in a few slots. Use the last three digits, which vary much more.]
  #q[Explain why collisions are unavoidable, using the pigeonhole principle.][The number of possible keys is much bigger than the number of slots. Putting more items than boxes into boxes forces at least one box to hold two items, so two different keys must share an index.]
  #q[Compute `sum_hash("dog", 10)`. The codes are d = 100, o = 111, g = 103.][$100 + 111 + 103 = 314$, and $314 % 10 = 4$.]
  #q[A chaining table has 8 slots and 20 records. What is $lambda$? Could a linear-probing table have this $lambda$?][$lambda = 20 / 8 = 2.5$. No: linear probing stores one record per slot, so $lambda <= 1$.]
]

= Chaining

== An array of linked lists

With *chaining*, every slot of the array holds a *linked list* (a *chain*) of all the records whose key hashes to that slot. The array starts as all empty chains.

#side(
  fig(chaintable(((), (), ("cat", "emu"), (), ())), caption: [after `cat`, `emu` (both hash to 2)]),
  fig(chaintable((("dog", "hen"), (), ("cat", "emu", "gnu"), (), ("fox",))), caption: [after all six inserts]),
  fig(chaintable((("dog", "hen"), (), ("cat", "gnu"), (), ("fox",))), caption: [after `remove("emu")`]),
)

#align(center, keytab(("cat", 2), ("dog", 0), ("emu", 2), ("fox", 4), ("gnu", 2), ("hen", 0)))

Chaining is *closed addressing*: the hash function says *exactly* which slot a record is in. There may be several records there, but you only ever look in that one slot.

#key[
  - Only as many nodes as needed are created.
  - The table *never overflows*: a chain can grow as long as needed.
  - You still do a short *linear search* along one chain. With a good hash function the chains stay short.
]

== Insert, search, remove

For any operation on key $k$: compute `i = hash(k) % m`, then do the operation on *the linked list in slot `i`*.

- *insert(k, v)*: walk the chain. If a node has key $k$, *update* its value. If you reach the end, add a new node. In this guide new nodes go at the *end* of the chain, so a chain lists keys in the order they arrived.
- *search(k)*: walk the chain until you find $k$ (return its value) or fall off the end (not found).
- *remove(k)*: walk the chain to find the node, then *unlink* it, exactly like removing from a singly linked list: the previous node's `next` skips over it, or, if it's the first node, the slot itself points to the next node.

#tip[
  Some versions add new nodes at the *front* of the chain instead (no need to keep a pointer to the last node). Either is accepted on a test *if you're consistent*. Write one line saying which one you're using.
]

== Chaining in Python

Each slot holds the *front* node of a chain (`None` if the chain is empty). Nodes are a nested class, the same way the course writes linked lists:

```python
class ChainTable:
    class Node:
        def __init__(self, key, value, next=None):
            self.key = key
            self.value = value
            self.next = next

    def __init__(self, capacity=10):
        self.capacity = capacity
        self.table = [None] * capacity     # each slot: front of a chain
        self.size = 0

    def _index(self, key):
        return hash(key) % self.capacity   # Python's built-in hash, then % m

    def insert(self, key, value):
        i = self._index(key)
        prev = None
        curr = self.table[i]
        while curr is not None:
            if curr.key == key:            # already there: update
                curr.value = value
                return
            prev = curr
            curr = curr.next
        nn = self.Node(key, value)         # not there: add at the end of the chain
        if prev is None:
            self.table[i] = nn             # the chain was empty
        else:
            prev.next = nn
        self.size += 1

    def search(self, key):
        curr = self.table[self._index(key)]
        while curr is not None:
            if curr.key == key:
                return curr.value
            curr = curr.next
        return None

    def remove(self, key):
        i = self._index(key)
        prev = None
        curr = self.table[i]
        while curr is not None and curr.key != key:
            prev = curr
            curr = curr.next
        if curr is None:
            return False                   # not in the table
        if prev is None:
            self.table[i] = curr.next      # removing the first node of the chain
        else:
            prev.next = curr.next
        self.size -= 1
        return True

    def __len__(self):
        return self.size

    def load_factor(self):
        return self.size / self.capacity
```

#compare(
  ```python
  def remove(self, key):
      i = self._index(key)
      curr = self.table[i]
      while curr.next.key != key:
          curr = curr.next
      curr.next = curr.next.next
  ```,
  ```python
  # track prev; stop on None OR a match
  while curr is not None and curr.key != key:
      prev = curr
      curr = curr.next
  # then handle: not found, first node,
  # any other node
  ```,
)
The left version crashes on an empty chain or a missing key (`None.next`), and it can never remove the *first* node of a chain.

== Run time of chaining

Every operation is "find the right chain, then search along it":

- *Finding the chain* is $Theta(1)$: compute the hash (constant with respect to the number of records), then index the array.
- *Adding, changing or unlinking a node* once you're there is $Theta(1)$.
- *Searching along the chain* depends on its length.

*Worst case:* every key hashes to the same slot, so there is one chain of $n$ nodes. Insert, search and remove are all $Theta(n)$.

*Average case:* assume the *Simple Uniform Hashing Assumption* (SUHA): any key is equally likely to land in any slot. Then the *average chain length is $lambda = n / m$*, and

#table(
  columns: (1fr, auto),
  table.header[Operation][Expected nodes looked at],
  [insert, or an *unsuccessful* search], [$lambda$ (you walk the whole chain)],
  [*successful* search], [$1 + lambda / 2$ (on average you stop halfway along)],
  [average run time of every operation], [$Theta(1 + lambda)$],
)

#key[
  If the table grows so that $lambda$ stays at a constant (say about 1), chaining gives $O(1)$ average insert, search and remove. $lambda > 1$ is *allowed* but not a goal: being able to hold long chains is a safety feature. Aim for short chains.
]

#selftest[
  #q[Draw a chaining table with 5 slots after inserting these keys in order (new nodes at the end of their chain): #keytab(("ant", 3), ("bee", 1), ("cow", 3), ("doe", 3), ("elk", 0), ("fly", 1))][
    #fig(chaintable((("elk",), ("bee", "fly"), (), ("ant", "cow", "doe"), ())))
  ]
  #q[Continue the previous table: remove `"cow"`, then insert `"ant"` with a new value. Draw the chains.][Slot 3 becomes `ant → doe`. Re-inserting `"ant"` finds it in slot 3 and only *updates* its value: no new node.
    #fig(chaintable((("elk",), ("bee", "fly"), (), ("ant", "doe"), ())))
  ]
  #q[What is the load factor of the table in the first question of this self-test (after all six inserts)? On average, how many nodes does an unsuccessful search look at?][$lambda = 6 / 5 = 1.2$. An unsuccessful search looks at about $lambda = 1.2$ nodes on average.]
  #q[What is the worst-case run time of `search` in a chaining table with $n$ records, and when does it happen?][$Theta(n)$, when every key hashes to the same slot, so all $n$ records are in one chain.]
  #q[Why is a successful search cheaper on average than an unsuccessful one?][An unsuccessful search must walk the whole chain (about $lambda$ nodes). A successful search stops when it finds the key, on average about halfway: $1 + lambda / 2$.]
]

= Linear probing

== Open addressing and probe sequences

*Linear probing* stores *one record per slot*: no chains, no second dimension. If a record's slot is taken, it goes into another slot. Methods like this are called *open addressing*: a record can end up somewhere other than its hash index.

Each key has a *probe sequence*: the list of slots to try, in order. For linear probing it's simply the next slot, then the next, *wrapping around* from the last slot to slot 0 (the table is "round"):

$ "hash"(k), quad ("hash"(k) + 1) % m, quad ("hash"(k) + 2) % m, quad ("hash"(k) + 3) % m, quad dots $

With $m = 10$ and $"hash"(k) = 8$: try 8, 9, 0, 1, 2, …

#remember[
  A *cluster* is a run of occupied slots next to each other with no empty slot between them. A cluster can wrap around the end of the array (…, 8, 9, 0, 1).
]

== Insertion

To insert a key:
+ Compute its hash index.
+ If that slot is empty, put the record there.
+ Otherwise move to the *next* slot (wrapping from $m - 1$ back to 0) and try again, until you find an empty slot.

(If you meet a record with the *same key* on the way, update its value instead. Keys are unique.)

*Example.* $m = 10$. Insert these keys in this order. Every one of them is used for the rest of this section.

#align(center, keytab(("cat", 4), ("dog", 7), ("emu", 4), ("fox", 9), ("gnu", 8), ("hen", 9), ("owl", 8), ("yak", 5)))

#walk(
  [`cat` (4), `dog` (7): both slots empty.], arr((none, none, none, none, "cat", none, none, "dog", none, none), hl: (4, 7)),
  [`emu` (4): 4 is taken, so try *5*.], arr((none, none, none, none, "cat", "emu", none, "dog", none, none), hl: (5,), ptrs: ((4, "h=4"),)),
  [`fox` (9), `gnu` (8): both empty.], arr((none, none, none, none, "cat", "emu", none, "dog", "gnu", "fox"), hl: (8, 9)),
  [`hen` (9): 9 is taken. *Wrap around*: try *0*.], arr(("hen", none, none, none, "cat", "emu", none, "dog", "gnu", "fox"), hl: (0,), ptrs: ((9, "h=9"),)),
  [`owl` (8): 8, 9, 0 are taken. Try *1*.], arr(("hen", "owl", none, none, "cat", "emu", none, "dog", "gnu", "fox"), hl: (1,), ptrs: ((8, "h=8"),)),
  [`yak` (5): 5 is taken. Try *6*.], arr(("hen", "owl", none, none, "cat", "emu", "yak", "dog", "gnu", "fox"), hl: (6,), ptrs: ((5, "h=5"),)),
)

Now there is one big cluster from slot 4 round to slot 1: 4, 5, 6, 7, 8, 9, 0, 1. $lambda = 8 / 10 = 0.8$.

== Search

To search for a key:
+ Start at its hash index.
+ If the slot holds the key: *found*, stop.
+ If the slot is *empty*: the key isn't in the table, stop.
+ Otherwise move to the next slot (wrapping) and repeat.

#walk(
  [*search `owl`* (8): 8 `gnu`, 9 `fox`, 0 `hen`, 1 `owl`. Found after 4 probes.], arr(("hen", "owl", none, none, "cat", "emu", "yak", "dog", "gnu", "fox"), hl: (8, 9, 0), ok: (1,)),
  [*search `bat`* (5): 5, 6, 7, 8, 9, 0, 1 hold other keys. Slot 2 is *empty*: not found, after 8 probes.], arr(("hen", "owl", none, none, "cat", "emu", "yak", "dog", "gnu", "fox"), hl: (5, 6, 7, 8, 9, 0, 1), dim: (2,)),
)

#key[
  *An empty slot ends the search.* If the key were in the table, insertion would have put it in that empty slot or before it. So never keep going around the whole array: as soon as you see an empty slot, stop. (Also stop after one full lap, in case the table has no empty slot at all.)
]

That "stop at the first empty slot" rule is exactly why *removal* is tricky.

== Removal without tombstones

Suppose we remove `fox` by just emptying slot 9. Now search for `hen` (hash 9): slot 9 is empty, so the search stops and says "not found", but `hen` is sitting in slot 0. *Emptying a slot can break the search for records further along the same cluster.* There are two fixes: move records back (this section), or leave a tombstone (section 5.5).

#remember[
  *Removal, method 1 (no tombstones):*
  + Find the record and remove it. Its slot is now *the empty spot*.
  + For each record *after* it in the same cluster (go forward and wrap, until you reach an empty slot):
    - find that record's *hash index*;
    - check whether *the empty spot lies between the record's hash index and the record's current slot* (going forward, wrapping);
    - if it does, *move the record into the empty spot*. The slot it left is now the empty spot.
  + Stop when you reach an empty slot: that is the end of the cluster.
]

The "between" test asks: *could this record have been placed in the empty spot?* Walk forward from its hash index. If you reach the empty spot *before* you reach the record, then yes: it was pushed past that spot, so move it back. If you reach the record first, it's already as close to home as it can be: leave it.

*Example 1: remove `fox`* (slot 9) from the table above.

#walk(
  [Remove `fox`. *Empty spot = 9.*], arr(("hen", "owl", none, none, "cat", "emu", "yak", "dog", "gnu", none), hl: (9,)),
  [Slot 0, `hen`, hash 9. From 9 forward: 9 (the empty spot) comes before 0. *Move* `hen` to 9. Empty spot = 0.], arr((none, "owl", none, none, "cat", "emu", "yak", "dog", "gnu", "hen"), ok: (9,), hl: (0,)),
  [Slot 1, `owl`, hash 8. From 8 forward: 8, 9, *0* (empty spot) before 1. *Move* `owl` to 0. Empty spot = 1.], arr(("owl", none, none, none, "cat", "emu", "yak", "dog", "gnu", "hen"), ok: (0,), hl: (1,)),
  [Slot 2 is empty: end of the cluster. *Done.*], arr(("owl", none, none, none, "cat", "emu", "yak", "dog", "gnu", "hen")),
)

*Example 2: remove `emu`* (slot 5), starting again from the full 8-key table.

#table(
  columns: (auto, auto, auto, auto, 1fr),
  table.header[Slot][Record][Hash][Empty spot][Path from hash to slot: passes the empty spot?],
  [5], [`emu`], [4], [–], [remove it: empty spot = *5*],
  [6], [`yak`], [5], [5], [5 → 6 passes 5: *yes, move to 5*. Empty spot = *6*],
  [7], [`dog`], [7], [6], [7 (already home): no, stays],
  [8], [`gnu`], [8], [6], [8 (already home): no, stays],
  [9], [`fox`], [9], [6], [9 (already home): no, stays],
  [0], [`hen`], [9], [6], [9 → 0: no, stays],
  [1], [`owl`], [8], [6], [8 → 9 → 0 → 1: no, stays],
  [2], [–], [], [], [empty: end of the cluster. *Done*],
)

#align(center, arr(("hen", "owl", none, none, "cat", "yak", none, "dog", "gnu", "fox"), ok: (5,)))

#trap[
  *Don't stop at the first record that stays.* Keep checking until you reach an empty slot: a record further along may still need to move. Here $m = 10$, `p` and `q` hash to 2, `r` hashes to 4, `s` hashes to 2, inserted in that order. Remove `q`:
  #walk(
    [Before: `p` (hash 2) in slot 2, `q` (2) in 3, `r` (4) in 4, `s` (2) in 5.], arr((none, none, "p", "q", "r", "s", none, none, none, none)),
    [Remove `q`: empty spot 3. `r` (hash 4) is home: it *stays*. `s` (hash 2): its path 2 → 3 → 4 → 5 passes the empty spot, so it *moves* to 3.], arr((none, none, "p", "s", "r", none, none, none, none, none), ok: (3,)),
  )
]

#trap[
  *Wrap-around in the "between" test.* "Between" means going *forward from the hash index, around the end of the array*. For `hen` (hash 9) sitting in slot 0, the path is 9 → 0. Comparing plain numbers ("is 9 between 9 and 0?") gets this wrong. Trace the path slot by slot.
]

== Removal with tombstones

*Tombstoning* is the easy method. Each slot has one of *three statuses*:

#table(
  columns: (auto, 1fr),
  table.header[Status][Meaning],
  [*empty*], [Nothing has *ever* been stored here],
  [*used*], [A record is stored here],
  [*deleted* (a *tombstone*, drawn `T`)], [Something *was* here but was removed. *Not the same as empty!*],
)

#remember[
  *With tombstones:*
  - *Remove:* search for the key. If found, mark its slot *deleted* (T). Nothing moves.
  - *Search:* same as before, but a tombstone does *not* stop the search. Only an *empty* slot (or finding the key) stops it.
  - *Insert:* first *search* for the key (it might be past a tombstone). If it's there, update it. If not, put the new record in the *first open slot* of its probe sequence, where *open = empty or deleted*.
]

*Example.* Start again from the full 8-key table.

#walk(
  [*remove `fox`* (9): mark slot 9 deleted.], arr(("hen", "owl", none, none, "cat", "emu", "yak", "dog", "gnu", "T"), hl: (9,)),
  [*search `owl`* (8): 8 `gnu`, 9 *T: keep going*, 0 `hen`, 1 `owl`. Found.], arr(("hen", "owl", none, none, "cat", "emu", "yak", "dog", "gnu", "T"), hl: (8, 9, 0), ok: (1,)),
  [*insert `ape`* (9): search first: 9 T, 0, 1, 2 *empty*, so `ape` isn't there. The first open slot was 9, so `ape` goes in slot *9*.], arr(("hen", "owl", none, none, "cat", "emu", "yak", "dog", "gnu", "ape"), ok: (9,)),
  [*remove `emu`* (4): 4 `cat`, 5 `emu`: mark 5 deleted.], arr(("hen", "owl", none, none, "cat", "T", "yak", "dog", "gnu", "ape"), hl: (5,)),
  [*search `yak`* (5): 5 *T: keep going*, 6 `yak`. Found.], arr(("hen", "owl", none, none, "cat", "T", "yak", "dog", "gnu", "ape"), hl: (5,), ok: (6,)),
)

#trap[
  *Insert without searching first creates duplicates.* In the table just after `fox` was removed (slot 9 = T, `hen` in slot 0), suppose you call `insert("hen", new_value)` and drop it straight into the first open slot, 9. Now there are *two* `hen` records, and the old value in slot 0 is still there. Always search the whole probe sequence (up to an empty slot) before you reuse a tombstone.
]

#trap[
  *Stopping a search at a tombstone* is the other classic mistake: "only empty slots stop searching, not deleted slots". In the example, stopping at T in slot 9 would wrongly report that `owl` is missing.
]

#compare(
  wrong-label: "Method 1: move records back",
  right-label: "Method 2: tombstones",
  [
    - Remove is harder: check the rest of the cluster, maybe move several records.
    - Empty slots really are empty, so searches stay short.
    - Clusters get *smaller* after a removal.
  ],
  [
    - Remove is easy: mark one slot `T`.
    - Each slot needs a status.
    - Tombstones pile up. They make searches longer (they don't stop a search), even though the records are gone. Clean them out by rehashing (section 7).
  ],
)

== Linear probing in Python

This version uses tombstones. Three parallel lists hold each slot's key, value and status.

```python
class LinearProbingTable:
    def __init__(self, capacity=10):
        self.capacity = capacity
        self.keys = [None] * capacity
        self.values = [None] * capacity
        self.status = ["empty"] * capacity     # "empty", "used" or "deleted"
        self.size = 0

    def _index(self, key):
        return hash(key) % self.capacity

    def _find(self, key):
        # index of key, or -1. Only an EMPTY slot stops the search.
        i = self._index(key)
        for _ in range(self.capacity):          # at most one lap
            if self.status[i] == "empty":
                return -1
            if self.status[i] == "used" and self.keys[i] == key:
                return i
            i = (i + 1) % self.capacity         # next slot, wrapping around
        return -1

    def search(self, key):
        i = self._find(key)
        if i == -1:
            return None
        return self.values[i]

    def insert(self, key, value):
        i = self._find(key)
        if i != -1:                             # already there: update
            self.values[i] = value
            return True
        if self.size == self.capacity:
            return False                        # no room
        i = self._index(key)
        while self.status[i] == "used":         # first OPEN slot: empty or deleted
            i = (i + 1) % self.capacity
        self.keys[i] = key
        self.values[i] = value
        self.status[i] = "used"
        self.size += 1
        return True

    def remove(self, key):
        i = self._find(key)
        if i == -1:
            return False
        self.keys[i] = None
        self.values[i] = None
        self.status[i] = "deleted"              # tombstone: nothing else moves
        self.size -= 1
        return True
```

Without tombstones there is no `status` list (`None` in `keys` means empty), and `remove` repairs the cluster. The "is the empty spot between" test becomes a comparison of distances: walking forward from the hash index `h`, the empty spot comes before the record when `(hole - h) % m < (j - h) % m`. Python's `%` always gives a non-negative answer, so this handles wrap-around.

```python
    def remove(self, key):                      # method 1: no tombstones
        hole = self._find(key)
        if hole == -1:
            return False
        self.keys[hole] = None
        self.values[hole] = None
        self.size -= 1
        j = (hole + 1) % self.capacity
        while self.keys[j] is not None:                 # rest of the cluster
            h = self._index(self.keys[j])
            # is the hole on the path from h to j?
            if (hole - h) % self.capacity < (j - h) % self.capacity:
                self.keys[hole] = self.keys[j]          # move it back into the hole
                self.values[hole] = self.values[j]
                self.keys[j] = None
                self.values[j] = None
                hole = j                                # its old slot is the new hole
            j = (j + 1) % self.capacity
        return True
```

== Run time and clustering

- *Worst case*: $O(n)$ for insert, search and remove. Picture all the records in one cluster, or a search for a missing key in an almost full table: you probe nearly every slot.
- *Average case*: $O(1)$, *as long as $lambda$ stays well below 1*.

*Primary clustering* is linear probing's weakness. Once a few records sit side by side, *any* key that hashes anywhere into that cluster lands at its end and makes it longer. The target keeps getting bigger. In the example table, a key hashing to 4, 5, 6, 7, 8, 9, 0 or 1 lands in slot 2: that's 8 of the 10 indexes.

#extra[
  For linear probing with load factor $lambda$, the expected number of probes is about $1/2 (1 + 1 / (1 - lambda))$ for a successful search and $1/2 (1 + 1 / (1 - lambda)^2)$ for an unsuccessful one (Knuth). At $lambda = 0.5$ that's 1.5 and 2.5 probes. At $lambda = 0.9$ it's 5.5 and 50.5. Performance falls apart as the table fills, which is why probing tables are kept at most about 70% full.
]

#selftest[
  #q[$m = 10$, `hash(k) = k % 10`, linear probing. Insert 52, 12, 39, 79, 42, 9 in that order. Show the final array.][52 → 2. 12 → 2 taken → 3. 39 → 9. 79 → 9 taken → *0* (wrap). 42 → 2, 3 taken → 4. 9 → 9, 0 taken → 1.
    #fig(arr((79, 9, 52, 12, 42, none, none, none, none, 39)))
  ]
  #q[In the answer to the previous question, list the slots checked when searching for 22, and for 69.][22 (hash 2): 2, 3, 4, 5. Slot 5 is empty, so not found (4 probes). 69 (hash 9): 9, 0, 1, 2, 3, 4, 5. Empty at 5, so not found (7 probes).]
  #q[Same table. Remove 39 *without* tombstones. Show the array and explain each record you check.][Empty spot 9. Slot 0, 79 (hash 9): path 9 → 0 passes 9, so move to 9; empty spot 0. Slot 1, 9 (hash 9): path 9 → 0 → 1 passes 0, so move to 0; empty spot 1. Slot 2, 52 (hash 2): stays. Slot 3, 12 (hash 2): path 2 → 3 doesn't pass 1, stays. Slot 4, 42 (hash 2): stays. Slot 5 empty: done.
    #fig(arr((9, none, 52, 12, 42, none, none, none, none, 79)))
  ]
  #q[Same starting table (before the previous question). Remove 39 *with* tombstones, then insert 89. Show the array.][Removing 39 marks slot 9 T. Insert 89 (hash 9): search 9 T, 0 (79), 1 (9), 2, 3, 4, then 5 is empty, so 89 isn't there. The first open slot was 9, so 89 goes in slot 9.
    #fig(arr((79, 9, 52, 12, 42, none, none, none, none, 89)))
  ]
  #q[Why does a search with tombstones *not* stop at a deleted slot?][The record you want may have been placed *past* that slot while it was still occupied. Only a never-used (empty) slot proves the key isn't further along.]
  #q[What is primary clustering, and why does it slow linear probing down?][Occupied slots group into runs (clusters). Any key hashing into a cluster is placed at its end, so clusters keep growing, and searches and inserts must walk through them.]
]

= Quadratic probing and double hashing

Both are open addressing, like linear probing. They only change *which slot to try next*, to spread colliding keys out instead of piling them up side by side. Insert, search and removal (tombstones) work the same way, just following a different probe sequence.

== Quadratic probing

Probe $i$ (counting from 0) tries $("hash"(k) + i^2) % m$:

$ "hash"(k), quad ("hash"(k) + 1) % m, quad ("hash"(k) + 4) % m, quad ("hash"(k) + 9) % m, quad ("hash"(k) + 16) % m, quad dots $

== Double hashing

A *second* hash function gives each key its own step size. Probe $i$ tries $("hash"_1(k) + i dot "hash"_2(k)) % m$:

$ "hash"_1(k), quad ("hash"_1(k) + "hash"_2(k)) % m, quad ("hash"_1(k) + 2 "hash"_2(k)) % m, quad dots $

*Example.* $m = 10$, insert `p`, `q`, `r`, `s` in that order:

#align(center, table(
  columns: 5,
  inset: (x: 7pt, y: 4pt),
  table.header[Key][$"hash"_1$][$"hash"_2$][Quadratic probes][Double-hashing probes],
  [`p`], [6], [–], [6], [6],
  [`q`], [6], [3], [6, *7*], [6, *9*],
  [`r`], [7], [2], [7, *8*], [*7*],
  [`s`], [6], [4], [6, 7, *0* (6 + 4)], [6, *0* (6 + 4)],
))

#side(
  fig(arr(("s", none, none, none, none, none, "p", "q", "r", none)), caption: [quadratic probing]),
  fig(arr(("s", none, none, none, none, none, "p", "r", none, "q")), caption: [double hashing]),
)

With *linear* probing, `s` would have gone to slot 9, the end of the 6-7-8 cluster.

#selftest[
  #q[With quadratic probing, $m = 10$ and hash 3, list the first five slots probed.][3, 4, 7, 12 % 10 = 2, 19 % 10 = 9.]
  #q[With double hashing, $m = 10$, $"hash"_1(k) = 5$ and $"hash"_2(k) = 3$, list the first four slots probed.][5, 8, 11 % 10 = 1, 14 % 10 = 4.]
  #q[What problem of linear probing do these two methods address?][Primary clustering. Colliding keys are spread out instead of being put in the very next slot, so clusters don't grow as fast.]
]

= Growing and rehashing

== When the table gets too full

As $lambda$ rises, collisions, chains and clusters all get worse. So a hash table *grows* before it gets too full:

- *Linear probing* must never fill up completely (insert becomes impossible, and an unsuccessful search would go round the whole table). It slows down sharply as $lambda$ nears 1. Grow when $lambda$ passes a limit such as *0.7* (some designs use 0.5).
- *Chaining* never fills up, but long chains are slow. Grow when $lambda$ passes about 1 or 2.
- *With tombstones*, count the tombstones too when deciding: they slow searches down even though no record is there.

== Rehashing step by step

+ Make a new, bigger array, typically about *twice* the size (often rounded to a prime).
+ Go through the *old* array slot by slot. *Re-insert* every record into the new array using the *new* size: `hash(key) % new_m`.
+ Drop the tombstones: they are not copied.

#trap[
  *You can't just copy the cells across.* A record's index depends on $m$: 22 is in slot 1 when $m = 7$ ($22 % 7 = 1$) but belongs in slot 8 when $m = 14$. Every record must be hashed again.
]

*Example.* $m = 7$, `hash(k) = k % 7`, linear probing. After inserting 15, 22, 8, 3, 10 the table is nearly full ($lambda = 5 / 7 approx 0.71$) and has one long cluster. Rehash into $m = 14$ (taking records in old-slot order):

#walk(
  [*Old*, $m = 7$: 15, 22, 8 all hash to 1. 3 and 10 hash to 3.], arr((none, 15, 22, 8, 3, 10, none)),
  [*New*, $m = 14$: 15 → 1, 22 → 8, 8 → 8 taken → 9, 3 → 3, 10 → 10. $lambda = 5 / 14 approx 0.36$.], arr((none, 15, none, 3, none, none, none, none, 22, 8, 10, none, none, none), w: 0.62),
)

```python
    def _grow(self):                            # in LinearProbingTable
        old_keys = self.keys
        old_values = self.values
        old_status = self.status
        self.capacity = self.capacity * 2
        self.keys = [None] * self.capacity
        self.values = [None] * self.capacity
        self.status = ["empty"] * self.capacity
        self.size = 0
        for i in range(len(old_keys)):
            if old_status[i] == "used":         # tombstones are dropped
                self.insert(old_keys[i], old_values[i])
```

`insert` calls `self._grow()` first whenever adding the new record would push $lambda$ over the limit.

#key[
  A rehash costs $O(n)$: every record is re-inserted. But doubling means it happens rarely, so spread over all the inserts it adds only a constant amount to each one, and insert stays $O(1)$ on average.
]

#selftest[
  #q[A linear-probing table has 10 slots, 5 records and 3 tombstones. Is it "half full"? Why might you rehash it anyway?][$lambda = 5 / 10 = 0.5$ counting records, but 8 of the 10 slots are not empty, and searches only stop at empty slots. Searches behave as if the table were 80% full. Rehashing drops the tombstones.]
  #q[Why can't you grow a hash table by copying the old array into the first half of a bigger one?][Indexes depend on the table size ($"hash" % m$). With the new $m$ most keys belong in different slots, and searches would look in the wrong place. Every key must be re-hashed.]
  #q[$m = 5$, `hash(k) = k % 5`, linear probing holds `[10, 21, 6, None, None]`. Rehash into $m = 10$, re-inserting in old-slot order. Show the new array.][10 → 0. 21 → 1. 6 → 6. New array: `[10, 21, None, None, None, None, 6, None, None, None]`.]
]

= Choosing a data structure

== Run-time comparison

#table(
  columns: (auto, 1.6fr, 0.7fr, 0.7fr, 0.9fr),
  table.header[Structure][search][insert][remove][list in key order],
  [unsorted array], [$O(n)$], [$O(n)$], [$O(n)$], [sort first],
  [sorted array], [$O(log n)$], [$O(n)$], [$O(n)$], [$O(n)$],
  [hash table, chaining], [avg $O(1 + lambda)$, worst $O(n)$], [same], [same], [sort first],
  [hash table, linear probing], [avg $O(1)$ ($lambda$ low), worst $O(n)$], [same], [same], [sort first],
)

#key[
  *Hash tables are fast at exactly one thing: finding a record by its exact key.* They keep no order. "Print everything sorted", "find the smallest key" or "find all keys between A and F" need a sort or a full scan. If those come up often, a sorted structure is better.
]

== Worked problems

*1. A reverse phone directory.* A normal directory finds a number from a name. Now you're given a *phone number* and need the *name*, millions of times a day. Numbers are added now and then.
- Use a *hash table keyed on the phone number*, with the name as the value. Each lookup is $O(1)$ on average.
- Hash on the *last* digits (or the whole number `% m`), not the area code (section 3.2).
- A directory keyed on *names* is useless here: finding a number means scanning every record, $O(n)$.
- A sorted array keyed on the phone number would also work ($O(log n)$ lookups), but every new number costs $O(n)$ to shift into place.

*2. A class list printed alphabetically every day, changed twice a term.* A *sorted array*: printing in order is just a walk, $O(n)$, and the rare insert or remove at $O(n)$ doesn't matter. A hash table would need a sort before every printout.

*3. Counting how often each word appears in a large text.* A *hash table* (word → count): for each word, search and update in $O(1)$ on average. Total $O(n)$ for $n$ words.

*4. A table with lots of inserts and removes mixed together.* Chaining, or linear probing *without* tombstones, so that dead tombstones don't pile up and slow every search.

#tip[
  For a "which would you use and why" question, name the structure, *say what the key is*, give the run time of the operation that matters most, and give one reason the obvious alternative is worse.
]

#selftest[
  #q[A program checks, millions of times, whether a username is already taken. Usernames are added often and never listed in order. What would you use, and what's the run time of a check?][A hash table keyed on the username (a value isn't really needed). A check is a search: $O(1)$ on average.]
  #q[Name two things a sorted array does better than a hash table.][Listing records in key order ($O(n)$, no sort needed). Finding the smallest or largest key, or all keys in a range. It also has a guaranteed $O(log n)$ search, with no bad worst case.]
  #q[A table is keyed on 7-digit employee numbers, where the first 3 digits are the department code (there are 4 departments). Why is `int(number[:3]) % m` a bad hash function?][Only 4 different department codes exist, so every employee lands in one of at most 4 slots: massive collisions. Hash on the last digits, or on the whole number.]
]

= Test-style drills

These are written the way the midterm asks. Do each on paper: *draw the empty array first, with its indexes*, then fill it in one key at a time. Then check against the answer key.

#selftest[
  #q[*Linear probing.* An array of size 10, `hash(k) = k % 10`. (a) Insert, in this order: 23, 43, 13, 27, 39, 49, 19, 50. Show the final array. (b) Remove 39, then remove 23, *without tombstones*. Show the array after each removal.][
    (a) 23 → 3. 43 → 4. 13 → 3, 4, *5*. 27 → 7. 39 → 9. 49 → 9, *0*. 19 → 9, 0, *1*. 50 → 0, 1, *2*.
    #fig(arr((49, 19, 50, 23, 43, 13, none, 27, none, 39)))
    (b) Remove 39, empty spot 9: 49 (hash 9) moves 0 → 9. 19 (hash 9) moves 1 → 0. 50 (hash 0) moves 2 → 1. 23, 43, 13 (hash 3) stay. Slot 6 is empty: stop.
    #fig(arr((19, 50, none, 23, 43, 13, none, 27, none, 49)))
    Remove 23, empty spot 3: 43 (hash 3) moves 4 → 3. 13 (hash 3) moves 5 → 4. Slot 6 is empty: stop.
    #fig(arr((19, 50, none, 43, 13, none, none, 27, none, 49)))
  ]
  #q[*Redo part (b) with tombstones*, starting from the array in part (a). Then insert 33. Which slots does a search for 13 check?][Remove 39: slot 9 → T. Remove 23: slot 3 → T. Search for 13 (hash 3): 3 (T, keep going), 4 (43), 5 (13): found. Insert 33 (hash 3): search 3 T, 4, 5, then 6 is empty, so 33 isn't there. The first open slot is 3.
    #fig(arr((49, 19, 50, 33, 43, 13, none, 27, none, "T")))
  ]
  #q[*Chaining.* 7 chains, `hash(k) = k % 7`, new keys at the end of their chain. Insert 12, 19, 7, 30, 26, 14, 9, 41, then remove 19. Draw the final table and give $lambda$.][12, 19, 26 → 5. 7, 14 → 0. 30, 9 → 2. 41 → 6. After removing 19:
    #fig(chaintable(((7, 14), (), (30, 9), (), (), (12, 26), (41,))))
    7 records in 7 chains: $lambda = 1$.
  ]
  #q[*Wrap-around.* Size 8, linear probing. Insert in this order: #keytab(("kiwi", 6), ("lime", 7), ("pear", 6), ("plum", 0), ("fig", 7), ("date", 1), ("yam", 5)) Show the final array, then remove `lime` *without tombstones*.][
    `kiwi` → 6. `lime` → 7. `pear` → 6, 7, *0*. `plum` → 0, *1*. `fig` → 7, 0, 1, *2*. `date` → 1, 2, *3*. `yam` → 5.
    #fig(arr(("pear", "plum", "fig", "date", none, "yam", "kiwi", "lime")))
    Remove `lime`, empty spot 7. `pear` (6): 6 → *7* … 0, so it moves to 7. `plum` (0): 0 is the empty spot, so it moves to 0. `fig` (7): 7 → 0 → *1* … 2, so it moves to 1. `date` (1): 1 → *2* … 3, so it moves to 2. Slot 4 is empty: stop.
    #fig(arr(("plum", "fig", "date", none, none, "yam", "kiwi", "pear")))
  ]
  #q[Same final array as the previous question, *before* the removal, but now with tombstones: remove `lime`, then search for `fig`. List the slots checked. Then insert `lime` again: where does it go?][Remove `lime`: slot 7 → T. Search `fig` (7): 7 (T, keep going), 0, 1, 2: found after 4 probes. Insert `lime` (7): search 7 T, 0, 1, 2, 3, then 4 is empty, so it isn't there. The first open slot is 7: `lime` goes back in slot 7.]
  #q[*Explain.* After a removal in a linear-probing table *without* tombstones, why must records further along the cluster sometimes be moved? Give a two-key example.][Search stops at the first empty slot. If a record had been pushed past the removed record's slot, the new empty slot would hide it. Example, $m = 10$: `a` (hash 4) in slot 4, `b` (hash 4) in slot 5. Remove `a` and just empty slot 4: a search for `b` starts at 4, sees empty and wrongly says "not found". Moving `b` back into slot 4 fixes it.]
]

#summary[
#table(
  columns: (auto, 1fr),
  table.header[Concept][Remember],
  [Table], [Unordered key–value records. *Keys unique*, values may repeat. Ops: insert (= update if the key exists), remove, search, enumerate.],
  [Sorted array], [Search $O(log n)$ (binary search). Insert new and remove $O(n)$ (shifting). Update existing $O(log n)$.],
  [Hash function], [Key → number → `% m`. *Deterministic*. Good = uniform, random, fast. Hash the part of the key that varies (last digits, not the area code).],
  [Collisions], [Pigeonhole: more possible keys than slots, so collisions are unavoidable. Resolve by chaining or open addressing.],
  [Load factor], [$lambda = "records" / "slots"$. Chaining: $lambda$ may exceed 1. Probing: $lambda <= 1$; keep it under about 0.7.],
  [Chaining], [Array of linked lists. Op = hash, then op on that chain. Worst $Theta(n)$ (one chain). Average $Theta(1 + lambda)$: about $lambda$ probes for insert / unsuccessful search, $1 + lambda / 2$ for a successful one.],
  [Linear probing], [One record per slot. Probe $h, h+1, h+2, …$ *wrapping* `% m`. Insert into the first empty slot. Search stops at the key or at an *empty* slot.],
  [Remove, no tombstones], [Empty the slot. Walk the rest of the cluster: if the empty spot is on a record's path from its hash index to its slot, *move it back*; its old slot becomes the empty spot. Stop at an empty slot. Don't stop early.],
  [Remove, tombstones], [Mark the slot T (deleted). Search *skips over* T. Insert: *search first*, then use the first open slot (empty or T).],
  [Other probing], [Quadratic: $h + i^2$. Double hashing: $h_1 + i dot h_2$. Both reduce primary clustering.],
  [Rehash], [New array about $2 m$; re-insert every record with the new `% m`; drop tombstones. $O(n)$, but rare.],
  [Choosing], [Exact-key lookups → hash table ($O(1)$ avg). Sorted output or ranges → sorted array. Reverse phone directory → hash keyed on the phone number.],
)
]
