#import "template.typ": *
#import "@preview/cetz:0.4.2"

#show: guide.with(
  title: "Searching & Sorting",
  subtitle: "Linear and binary search, the three simple sorts, merge sort and quick sort: code, hand traces and run times",
  accent: c-unit-a,
  assessment: "Quiz 3 & Midterm",
  intro: callout("The quiz and the midterm", c-key)[
    Searching and sorting are tested on Quiz 3 (paper, about 20 minutes, alongside recursion) and again on the midterm. Typical questions: *"show the list after each pass"*, *"which indexes does binary search check?"*, *"show the list after this partition / merge"*, *"what is the best / worst case run time and why?"*, and *"write binary search (iteratively or recursively)"*. The reference sheet gives you the growth-rate curves and the 5 analysis steps, but *no* search or sort code: know the course's versions.

    #text(size: 8.5pt, fill: c-muted)[Adapted in part from the Seneca DSA course notes (#link("https://seneca-ictoer.github.io/data-structures-and-algorithms/")[seneca-ictoer.github.io/data-structures-and-algorithms]), licensed CC BY 2.5 Canada. All code is the notes' Python versions. Recursion and recursive analysis are in guide 03.]
  ],
)

// ---------------------------------------------------------------------
// merge sort diagram: rows of groups. Each row is an array of groups, each
// group an array of values; groups in a row cover the list left to right.
// Groups in neighbouring rows are joined when their index ranges overlap.
// ---------------------------------------------------------------------
#let mtree(rows, labels: (), cw: 0.55, gap: 0.32, h: 0.46, dy: 0.95) = {
  let n = rows.at(0).map(g => g.len()).sum()
  let slot(i) = i * (cw + gap)
  let ranges = rows.map(row => {
    let s = 0
    let out = ()
    for g in row { out.push((s, s + g.len())); s += g.len() }
    out
  })
  cetz.canvas(length: 1cm, {
    import cetz.draw: *
    let geo(r, k) = {
      let (s, e) = ranges.at(r).at(k)
      let c = (slot(s) + slot(e - 1)) / 2 + cw / 2
      let w = (e - s) * cw
      (x0: c - w / 2, x1: c + w / 2, c: c, y: -r * dy)
    }
    for r in range(rows.len() - 1) {
      for (k, (s, e)) in ranges.at(r).enumerate() {
        for (k2, (s2, e2)) in ranges.at(r + 1).enumerate() {
          if s2 < e and s < e2 {
            let a = geo(r, k)
            let b = geo(r + 1, k2)
            line((a.c, a.y), (b.c, b.y + h), stroke: 0.7pt + c-slate.lighten(30%))
          }
        }
      }
    }
    for (r, row) in rows.enumerate() {
      if r < labels.len() and labels.at(r) != none {
        content((-0.25, -r * dy + h / 2), anchor: "east", text(font: ("Avenir Next", "Helvetica", "Libertinus Sans"), size: 7pt, fill: c-olive-ink, weight: "bold", labels.at(r)))
      }
      for (k, g) in row.enumerate() {
        let G = geo(r, k)
        for (j, v) in g.enumerate() {
          let x = G.x0 + j * cw
          rect((x, G.y), (x + cw, G.y + h), fill: if g.len() == n and r > 0 { c-olive.lighten(60%) } else { c-sulphur }, stroke: 0.8pt + c-slate)
          content((x + cw / 2, G.y + h / 2), text(font: ("Avenir Next", "Helvetica", "Libertinus Sans"), size: 8pt, weight: "bold", fill: c-slate, str(v)))
        }
      }
    }
  })
}

// a column of labelled arrays: #passes(((label, cells, hl), ...))
#let passes(rows, ok: ()) = stack(spacing: 5pt, ..rows.map(r => arr(r.at(1), label: r.at(0), hl: r.at(2, default: ()), ok: r.at(3, default: ()), idx: false)))

= Searching and sorting

*Searching* is finding a particular piece of data, the *key*, in a data structure. *Sorting* is putting data into an order based on some way of comparing items (smallest to largest, alphabetical, …). Sorting a list makes a much faster kind of search possible.

#key[
  In this unit, "list" means an *array-like* list: a Python list, a C++ vector or array. These give *fast random access*: getting `my_list[i]` takes the same time for any `i`. Binary search, merge sort and quick sort all depend on this. A linked list does *not* have it.
]

Python has built-in searching and sorting (`in`, `.index()`, `sorted()`, `.sort()`), but the notes point out that a programmer should know *how* these work, not just how to call them. On a test you write the algorithms yourself: built-ins are not allowed in those answers.

This guide covers 2 searches (linear, binary) and 5 sorts (bubble, selection, insertion, merge, quick). A sixth sort, heap sort, comes later with heaps (guide 09).

#selftest[
  #q[What does "array-like" mean, and why does it matter for searching and sorting?][Any element can be reached by its index in constant time (fast random access). Binary search, merge sort and quick sort jump to positions by index, so they need it.]
  #q[Why does linear search return `-1`, not `0`, when the key isn't found?][0 is a valid index (the first element), so it can't mean "not found". −1 can never be an index returned by a search.]
]

= Linear search

Start at the front and look at each element until you find the key or run out of list. Return the *first* index where the key is, or `-1` if it isn't there.

```python
def linear_search(my_list, key):
    for i in range(0, len(my_list)):
        if my_list[i] == key:
            return i
    return -1
```

#fig(
  arr((14, 3, 27, 9, 3, 41), hl: (0, 1, 2, 3), ok: (3,), ptrs: ((3, "found: return 3"),)),
  caption: [`linear_search([14, 3, 27, 9, 3, 41], 9)` checks indexes 0, 1, 2, 3 and returns 3.],
)

#table(
  columns: (auto, auto, 1fr),
  table.header[Case][Checks][Run time],
  [Best], [1 (key is first)], [$O(1)$],
  [Worst], [$n$ (key is last, or not there)], [$O(n)$: $T(n) = 2n + 3$ in the notes' count for an unsuccessful search],
  [Average], [about $n\/2$ (key equally likely anywhere)], [$O(n)$: half of $n$ is still linear],
)

#trap[
  "Sort first, then do a linear search that stops early" is *not* an improvement. Sorting costs more than $O(n)$, and the search still looks at about half the list on average, so it is still linear. If you sort, use *binary* search.
]

#selftest[
  #q[What does `linear_search([5, 8, 5, 2], 5)` return? And with key `7`?][`0` (the first match). `-1`.]
  #q[Give the best and worst case run times of linear search, and say when each happens.][Best $O(1)$: the key is at index 0. Worst $O(n)$: the key is at the last index or not in the list.]
  #q[Count the operations of `linear_search` for an unsuccessful search, the way the notes do.][`for` line: $n + 2$ (the loop variable changes $n$ times, plus `range` and `len`). `if` line: $n$. `return i`: 0. `return -1`: 1. $T(n) = 2n + 3$, $O(n)$.]
]

= Binary search

== The guessing game

Think of a number from 1 to 1000. In game 1 you only say "right" or "wrong" to each guess. Each wrong guess removes *one* number: that is linear search. In game 2 you also say "too high" or "too low". Guess 500, and one answer removes *half* the numbers. Always guessing the middle of what's left halves the range every time: that is *binary search*.

== Preconditions

#remember[
  Binary search needs *both*:
  + the list is *sorted*, so one comparison tells you which half the key can't be in, and
  + the list has *fast random access* (array-like), so jumping to the middle is constant time.
]

== The code (the notes' version)

`low_index` and `high_index` are the lowest and highest index where the key *might* still be. At the start that's the whole list.

```python
def binary_search(my_list, key):
    low_index = 0                     # lowest index where key might be
    high_index = len(my_list) - 1     # highest index where key might be
    while low_index <= high_index:    # stop when low passes high: nothing left
        mid_index = (low_index + high_index) // 2   # NOT high_index // 2
        if key == my_list[mid_index]:
            return mid_index
        elif key < my_list[mid_index]:
            high_index = mid_index - 1   # key can only be left of mid
        else:
            low_index = mid_index + 1    # key can only be right of mid
    return -1
```

#trap[
  The three classic bugs:
  - `mid_index = high_index // 2`. That only works while `low_index` is 0. The middle of the range is `(low_index + high_index) // 2`.
  - `high_index = mid_index` (without `- 1`) or `low_index = mid_index` (without `+ 1`). `mid` was already checked, and with these the range can stop shrinking: an infinite loop.
  - `while low_index < high_index`. With `<` a one-element range is never checked, so a key in that spot is missed.
]

== Tracing by hand

Test questions ask "which indexes are checked?" or "show `low`, `high` and `mid` at each step". Use a table, and always use *integer* division.

#fig(
  stack(spacing: 10pt,
    arr((3, 8, 12, 17, 21, 26, 30, 34, 41, 47, 52), hl: (5,), ptrs: ((0, "low"), (5, "mid"), (10, "high"))),
    arr((3, 8, 12, 17, 21, 26, 30, 34, 41, 47, 52), hl: (8,), dim: (0, 1, 2, 3, 4, 5), ptrs: ((6, "low"), (8, "mid"), (10, "high"))),
    arr((3, 8, 12, 17, 21, 26, 30, 34, 41, 47, 52), hl: (6,), dim: (0, 1, 2, 3, 4, 5, 8, 9, 10), ptrs: ((6, "low/mid"), (7, "high"))),
    arr((3, 8, 12, 17, 21, 26, 30, 34, 41, 47, 52), hl: (7,), dim: (0, 1, 2, 3, 4, 5, 6, 8, 9, 10), ptrs: ((7, "low/mid/high"),)),
  ),
  caption: [Searching for 34. Grey cells have been ruled out.],
)

#table(
  columns: (auto, auto, auto, auto, auto, 1fr),
  table.header[Step][`low`][`high`][`mid`][`my_list[mid]`][Decision],
  [1], [0], [10], [5], [26], [34 > 26 → `low = 6`],
  [2], [6], [10], [8], [41], [34 < 41 → `high = 7`],
  [3], [6], [7], [6], [30], [34 > 30 → `low = 7`],
  [4], [7], [7], [7], [34], [found: return *7*],
)

Searching the same list for 10 (not there): `mid` = 5 (26, go left, `high = 4`), 2 (12, go left, `high = 1`), 0 (3, go right, `low = 1`), 1 (8, go right, `low = 2`). Now `low = 2 > high = 1`, so the loop ends and it returns *−1*. Mids checked: 5, 2, 0, 1.

== The recursive version

The loop's `low_index` and `high_index` become parameters of a recursive helper. The wrapper starts them at `0` and `len(my_list) - 1`:

```python
def binary_search(my_list, key):
    return recursive_binary_search(my_list, key, 0, len(my_list) - 1)

def recursive_binary_search(my_list, key, low_index, high_index):
    if low_index > high_index:                       # base case: empty range
        return -1
    mid_index = (low_index + high_index) // 2
    if key == my_list[mid_index]:                    # base case: found it
        return mid_index
    elif key < my_list[mid_index]:
        return recursive_binary_search(my_list, key, low_index, mid_index - 1)
    else:
        return recursive_binary_search(my_list, key, mid_index + 1, high_index)
```

#trap[
  Don't slice: `recursive_binary_search(my_list[:mid_index], key)` copies half the list on every call, which makes the search $O(n)$ instead of $O(log n)$, and the index it returns is relative to the slice, not the original list. Pass `low_index` and `high_index` instead.
]

== Analysis

Every pass through the loop does a constant amount of work (the notes count 10 operations in the worst path of their version). The question is *how many passes*. The range starts with $n$ elements and halves each time:

#table(
  columns: (auto, auto, auto),
  table.header[Pass][Elements left (about)][As a power of 2],
  [1], [$n$], [$n \/ 2^0$],
  [2], [$n\/2$], [$n \/ 2^1$],
  [3], [$n\/4$], [$n \/ 2^2$],
  [$dots$], [$dots$], [$dots$],
  [last], [1], [$n \/ n$, so $2^"?" = n$],
)

The exponent that turns 2 into $n$ is $log_2 n$, so the loop runs at most $1 + log_2 n$ times. The notes' count is $T(n) = 10(1 + log n) + 6$, which is $O(log n)$. The recursive version gives $T(n) = c + T(n\/2)$, also $O(log n)$ (guide 03, section 4.5).

#table(
  columns: (auto, 1fr),
  table.header[Case][Run time],
  [Best], [$O(1)$: the key is the first middle element],
  [Worst / average], [$O(log n)$. A list of 1 000 000 needs at most about 20 checks.],
)

#selftest[
  #q[`my_list = [2, 5, 9, 14, 20, 23, 31, 40]`. Which indexes does binary search check as `mid` for key 31? What does it return?][mid 3 (14, go right, `low = 4`), mid 5 (23, go right, `low = 6`), mid 6 (31, found). Returns 6.]
  #q[Same list, key 4. Which mids, and what is returned?][mid 3 (14, left, `high = 2`), mid 1 (5, left, `high = 0`), mid 0 (2, right, `low = 1`). `low = 1 > high = 0`: returns −1.]
  #q[What are the two preconditions of binary search?][The list must be sorted, and it must allow fast (constant time) random access by index.]
  #q[A student writes `mid_index = high_index // 2`. Give a case where this goes wrong.][Any search that moves `low_index` above 0. E.g. `[1, 2, 3, 4, 5, 6, 7]`, key 7: the first mid is 3, `low = 4`; then `high // 2 = 3` again, outside the range `4..6`. The search checks the wrong element forever (or misses the key).]
  #q[Write the recursive binary search (wrapper + helper with `low_index` and `high_index`).][See section 3.5.]
  #q[Why is binary search $O(log n)$?][Each pass does a constant amount of work and halves the range. Halving $n$ down to 1 takes $log_2 n$ steps, so there are at most $1 + log_2 n$ passes.]
]

= Sorting: words you need

#table(
  columns: (auto, 1fr),
  table.header[Word][Meaning],
  [*Pass*], [One run of the outer loop. Simple sort questions say "show the list after each pass".],
  [*In place*], [Sorts inside the original list, using only a few extra variables ($O(1)$ extra memory). Merge sort is *not* in place: it needs a second list of size $n$.],
  [*Stable*], [Equal values keep their original order. Matters when you sort records by one field (sort students by grade, and students with the same grade stay in name order).],
  [*Ascending*], [Smallest first. All the notes' sorts sort ascending, using `>` / `<` / `<=` comparisons.],
)

The sorting *algorithm* is the same whatever you sort. Only the comparison changes (numbers by size, strings alphabetically, records by a field).

All three simple sorts below use this example: `[6, 2, 9, 1, 5, 3]`.

= Bubble sort

Compare each pair of neighbours. If they're in the wrong order, swap them. One pass carries ("bubbles") the *largest* remaining value to the end. Repeat $n - 1$ times.

```python
def bubble_sort(my_list):
    n = len(my_list)
    for i in range(n - 1):              # n - 1 passes
        for j in range(n - 1 - i):      # the last i values are already in place
            if my_list[j] > my_list[j + 1]:
                my_list[j], my_list[j + 1] = my_list[j + 1], my_list[j]
```

*Pass 1, comparison by comparison:*

#fig(passes((
  ([start], (6, 2, 9, 1, 5, 3), (0, 1)),
  ([j = 0 swap], (2, 6, 9, 1, 5, 3), (1, 2)),
  ([j = 1 keep], (2, 6, 9, 1, 5, 3), (2, 3)),
  ([j = 2 swap], (2, 6, 1, 9, 5, 3), (3, 4)),
  ([j = 3 swap], (2, 6, 1, 5, 9, 3), (4, 5)),
  ([j = 4 swap], (2, 6, 1, 5, 3, 9), (), (5,)),
)), caption: [Highlighted: the pair about to be compared. 9 is carried all the way to the end.])

*The list after each pass* (this is what tests ask for):

#fig(passes((
  ([start], (6, 2, 9, 1, 5, 3)),
  ([pass 1], (2, 6, 1, 5, 3, 9), (), (5,)),
  ([pass 2], (2, 1, 5, 3, 6, 9), (), (4, 5)),
  ([pass 3], (1, 2, 3, 5, 6, 9), (), (3, 4, 5)),
  ([pass 4], (1, 2, 3, 5, 6, 9), (), (2, 3, 4, 5)),
  ([pass 5], (1, 2, 3, 5, 6, 9), (), (0, 1, 2, 3, 4, 5)),
)), caption: [Green: in its final place. The list is sorted after pass 3, but the notes' version still runs passes 4 and 5.])

*Run time.* The inner loop does $(n-1) + (n-2) + dots + 1 = n(n-1)\/2$ comparisons, always: $O(n^2)$ best, average and worst for the notes' version. It is stable (it only swaps on `>`, never equal values) and in place.

#extra[
  A common improvement keeps a flag `swapped`. If a whole pass makes no swaps, the list is sorted and the function stops early. That version is $O(n)$ on an already-sorted list. The notes' version doesn't have the flag.
]

#selftest[
  #q[Show the list after each of the first two passes of bubble sort on `[4, 7, 2, 8, 1]`.][Pass 1: `[4, 2, 7, 1, 8]`. Pass 2: `[2, 4, 1, 7, 8]`.]
  #q[After pass $k$ of bubble sort, what do you know for sure?][The $k$ largest values are in their final places at the end of the list.]
  #q[How many comparisons does the notes' bubble sort make on a list of 6 values? Does it matter if the list is already sorted?][$5 + 4 + 3 + 2 + 1 = 15$. No: without an early-exit flag it always makes $n(n-1)\/2$ comparisons.]
]

= Selection sort

Find the *smallest* value in the unsorted part and swap it to the front of the unsorted part. The sorted part grows by one from the left each pass.

```python
def selection_sort(my_list):
    n = len(my_list)
    for i in range(n - 1):
        min_idx = i                            # where the smallest value may be
        for j in range(i + 1, n):              # look through the unsorted part
            if my_list[j] < my_list[min_idx]:  # found a smaller value:
                min_idx = j                    # remember its index (nothing moves yet)
        if min_idx != i:
            my_list[min_idx], my_list[i] = my_list[i], my_list[min_idx]
```

#fig(passes((
  ([start], (6, 2, 9, 1, 5, 3)),
  ([pass 1], (1, 2, 9, 6, 5, 3), (0, 3), (0,)),
  ([pass 2], (1, 2, 9, 6, 5, 3), (1,), (0, 1)),
  ([pass 3], (1, 2, 3, 6, 5, 9), (2, 5), (0, 1, 2)),
  ([pass 4], (1, 2, 3, 5, 6, 9), (3, 4), (0, 1, 2, 3)),
  ([pass 5], (1, 2, 3, 5, 6, 9), (), (0, 1, 2, 3, 4, 5)),
)), caption: [Highlighted: the two values swapped in that pass. Pass 1 swaps 1 (index 3) with 6. Pass 2: 2 is already the smallest, no swap. Pass 5: 6 is already smaller than 9.])

*Run time.* The inner loop always scans the whole unsorted part: $n(n-1)\/2$ comparisons in every case, $O(n^2)$ best, average and worst. But it makes at most $n - 1$ swaps, fewer than bubble sort. It is in place but *not stable*: the long-distance swap can jump a value over an equal one. (E.g. `[5a, 5b, 1]`: pass 1 swaps 1 with `5a`, giving `[1, 5b, 5a]`.)

#trap[
  Selection sort does *not* swap every time it sees a smaller value. It only *remembers the index* (`min_idx = j`) and swaps *once*, after the inner loop. If your pass shows several values moving, you did bubble sort.
]

#selftest[
  #q[Show the list after each of the first three passes of selection sort on `[8, 4, 6, 1, 7, 2]`.][Pass 1: `[1, 4, 6, 8, 7, 2]`. Pass 2: `[1, 2, 6, 8, 7, 4]`. Pass 3: `[1, 2, 4, 8, 7, 6]`.]
  #q[What is the best case run time of selection sort? Why?][$O(n^2)$. Even on a sorted list, each pass scans the whole unsorted part to be sure it has the minimum.]
  #q[Which simple sort makes the fewest swaps, and at most how many?][Selection sort: at most $n - 1$ swaps (one per pass).]
]

= Insertion sort

Split the list into a sorted part (at first, just element 0) and an unsorted part. Take the first unsorted value into `curr`, shift every bigger value in the sorted part one spot right, and drop `curr` into the gap.

```python
def insertion_sort(my_list):
    for i in range(1, len(my_list)):
        curr = my_list[i]              # first value of the unsorted part
        j = i
        while j > 0 and my_list[j - 1] > curr:   # shift bigger values right
            my_list[j] = my_list[j - 1]          # to open a spot for curr
            j -= 1
        my_list[j] = curr
```

#fig(passes((
  ([start], (6, 2, 9, 1, 5, 3), (), (0,)),
  ([pass 1], (2, 6, 9, 1, 5, 3), (0,), (1,)),
  ([pass 2], (2, 6, 9, 1, 5, 3), (2,), (0, 1)),
  ([pass 3], (1, 2, 6, 9, 5, 3), (0,), (1, 2, 3)),
  ([pass 4], (1, 2, 5, 6, 9, 3), (2,), (0, 1, 3, 4)),
  ([pass 5], (1, 2, 3, 5, 6, 9), (2,), (0, 1, 3, 4, 5)),
)), caption: [Highlighted: where `curr` was placed. Green: the rest of the sorted part. Pass 3: `curr = 1`, shift 9, 6, 2 right, place 1 at index 0.])

#table(
  columns: (auto, 1fr),
  table.header[Case][Run time],
  [Best: already sorted], [$O(n)$. The `while` test fails at once in every pass: $n - 1$ comparisons, no shifts.],
  [Worst: reverse sorted], [$O(n^2)$. Pass $i$ shifts all $i$ sorted values: $1 + 2 + dots + (n-1) = n(n-1)\/2$.],
  [Average], [$O(n^2)$: about half that many shifts.],
)

It is stable (it stops shifting at an equal value, because the test is `>`) and in place. Because it is so fast on small or nearly-sorted lists, the notes' quick sort switches to insertion sort for small partitions.

#trap[
  The partial sorted part in insertion sort is *not* in its final place. After pass 2 above, `[2, 6, 9]` is sorted, but 1 still has to go in front of all of them. (In selection sort, the left part *is* final. In bubble sort, the right part is.)
]

#selftest[
  #q[Show the list after each pass of insertion sort on `[5, 1, 4, 2]`.][Pass 1: `[1, 5, 4, 2]`. Pass 2: `[1, 4, 5, 2]`. Pass 3: `[1, 2, 4, 5]`.]
  #q[What input makes insertion sort fastest, and what is its run time then?][An already-sorted list: each pass does one comparison and no shifts, $O(n)$.]
  #q[After 3 passes of a sort on `[7, 3, 5, 1, 9, 2]`, the list is `[1, 2, 3, 7, 9, 5]`. Which sort was it? How can you tell?][Selection sort: the first 3 positions hold the 3 smallest values in their final places, and the rest is in a scrambled order made by swaps. (Insertion sort would give `[1, 3, 5, 7, 9, 2]`; bubble sort would put the largest values at the end.)]
]

= Merge sort

== Merging two sorted lists

If you already have two *sorted* lists, merging them into one sorted list is quick:

+ Point at the first element of each list.
+ Compare the two values pointed at. Copy the *smaller* to the end of the merged list and move that list's pointer on.
+ When one list runs out, copy the rest of the other list.

#fig(
  stack(spacing: 9pt,
    side(arr((1, 4, 7, 8), hl: (1,), ok: (0,), ptrs: ((1, "a_ptr"),), label: [a]), arr((2, 3, 5, 9), hl: (1,), ok: (0,), ptrs: ((1, "b_ptr"),), label: [b])),
    arr((1, 2, none, none, none, none, none, none), label: [merged], ptrs: ((2, "next"),)),
  ),
  caption: [After two steps: 1 (from a) and 2 (from b) are copied. Next, compare 4 with 3: copy 3 and move `b_ptr`.],
)

Each value is copied once, so merging two lists with $n$ values in total is $O(n)$.

== The algorithm

+ If the list has 0 or 1 elements it is already sorted (the *base case*).
+ Otherwise split it into two halves,
+ *merge sort each half* (recursively), giving two sorted lists,
+ *merge* them.

The notes' code has three pieces. The split is *conceptual*: no slicing, just index ranges. One temporary list (`empty_list`) is made once and reused by every merge.

```python
def merge_sort(mylist):
    empty_list = [0] * len(mylist)   # made once: cheaper than one per merge
    recursive_merge_sort(mylist, 0, len(mylist) - 1, empty_list)

def recursive_merge_sort(mylist, first_index, last_index, empty_list):
    # base case: first_index >= last_index (a piece of size 0 or 1): do nothing
    if first_index < last_index:
        mid_index = (first_index + last_index) // 2
        recursive_merge_sort(mylist, first_index, mid_index, empty_list)
        recursive_merge_sort(mylist, mid_index + 1, last_index, empty_list)
        merge(mylist, first_index, mid_index + 1, last_index, empty_list)
```

```python
# piece a: mylist[a_first_index .. b_first_index - 1]
# piece b: mylist[b_first_index .. b_last_index]
def merge(mylist, a_first_index, b_first_index, b_last_index, empty_list):
    a_ptr = a_first_index
    b_ptr = b_first_index
    empty_list_index = a_ptr
    while (a_ptr < b_first_index) and (b_ptr <= b_last_index):
        if mylist[a_ptr] <= mylist[b_ptr]:
            empty_list[empty_list_index] = mylist[a_ptr]
            empty_list_index += 1
            a_ptr += 1
        else:
            empty_list[empty_list_index] = mylist[b_ptr]
            empty_list_index += 1
            b_ptr += 1
    while a_ptr < b_first_index:              # copy what's left of a
        empty_list[empty_list_index] = mylist[a_ptr]
        empty_list_index += 1
        a_ptr += 1
    while b_ptr <= b_last_index:              # copy what's left of b
        empty_list[empty_list_index] = mylist[b_ptr]
        empty_list_index += 1
        b_ptr += 1
    for i in range(a_first_index, b_last_index + 1):   # copy back into mylist
        mylist[i] = empty_list[i]
```

#tip[
  `<=` in `merge` takes from the *left* piece when the values are equal. That keeps equal values in their original order: merge sort is *stable*.
]

== Tracing merge sort

#fig(
  mtree((
    ((7, 3, 8, 1, 6, 2, 5, 4),),
    ((7, 3, 8, 1), (6, 2, 5, 4)),
    ((7, 3), (8, 1), (6, 2), (5, 4)),
    ((7,), (3,), (8,), (1,), (6,), (2,), (5,), (4,)),
    ((3, 7), (1, 8), (2, 6), (4, 5)),
    ((1, 3, 7, 8), (2, 4, 5, 6)),
    ((1, 2, 3, 4, 5, 6, 7, 8),),
  ), labels: ([start], [split], [split], [size 1], [merge], [merge], [merge])),
  caption: [Split down to pieces of size 1 (the base case), then merge back up. `mid_index = (first + last) // 2`, so an odd-sized piece puts the extra element on the *left*.],
)

The recursion does *not* do all the splits first and then all the merges. It finishes the whole left half before touching the right half. The list after each `merge` call, in the order they happen:

#table(
  columns: (auto, auto, 1fr),
  table.header[Merge][Indexes][`mylist` after it],
  [1], [0–1], [`[3, 7, 8, 1, 6, 2, 5, 4]`],
  [2], [2–3], [`[3, 7, 1, 8, 6, 2, 5, 4]`],
  [3], [0–3], [`[1, 3, 7, 8, 6, 2, 5, 4]`],
  [4], [4–5], [`[1, 3, 7, 8, 2, 6, 5, 4]`],
  [5], [6–7], [`[1, 3, 7, 8, 2, 6, 4, 5]`],
  [6], [4–7], [`[1, 3, 7, 8, 2, 4, 5, 6]`],
  [7], [0–7], [`[1, 2, 3, 4, 5, 6, 7, 8]`],
)

== Analysis: $O(n log n)$

#recanalysis(
  title: "Merge sort",
  vars: [Let $n$ represent the number of elements in the piece being sorted. Let $T(n)$ represent the operations to merge sort it.],
  code: ```python
  if first_index < last_index:                     # 1
      mid_index = (first_index + last_index) // 2  # 3
      recursive_merge_sort(... first .. mid ...)   # T(n/2)
      recursive_merge_sort(... mid+1 .. last ...)  # T(n/2)
      merge(...)                                   # about c*n: every value copied
                                                   # to empty_list and back
  ```,
  base: [A piece of size 0 or 1: one comparison. $T(1) = 1$ (a constant).],
  recurrence: [$T(n) = 2T(n\/2) + c n$ (two half-size sorts, plus a linear merge; the constants are folded into $c n$).],
  expand: [
    $ T(n) &= c n + 2T(n / 2) \
      &= c n + 2(c n / 2 + 2T(n / 4)) = 2 c n + 4T(n / 4) \
      &= 3 c n + 8 T(n / 8) \
      &= k c n + 2^k T(n / 2^k) $
    The pieces reach size 1 when $n \/ 2^k = 1$, so $k = log_2 n$.
  ],
  closed: [$T(n) = c n log_2 n + n T(1) = c n log_2 n + n$],
  result: [$O(n log n)$ in the best, average *and* worst case: the splitting doesn't depend on the values.],
)

#key[
  Picture the diagram: there are $log_2 n$ levels of merging, and each level copies all $n$ values once. $n$ work per level $times$ $log_2 n$ levels $= O(n log n)$. The price: merge sort needs the extra `empty_list` of size $n$, so it is *not in place* ($O(n)$ extra memory).
]

#selftest[
  #q[Merge `[2, 6, 9]` and `[1, 6, 7, 10]`. Which list does each value come from, in order?][1 (b), 2 (a), 6 (a, because `<=` prefers a on a tie), 6 (b), 7 (b), 9 (a), then the rest of b: 10. Result `[1, 2, 6, 6, 7, 9, 10]`.]
  #q[Draw the split/merge diagram for merge sort on `[9, 4, 7, 1, 8, 2, 6]`.][Split: `[9 4 7 1]` `[8 2 6]` → `[9 4]` `[7 1]` `[8 2]` `[6]` → singles. Merge: `[4 9]` `[1 7]` `[2 8]` `[6]` → `[1 4 7 9]` `[2 6 8]` → `[1 2 4 6 7 8 9]`. (With 7 elements, `mid = 3`, so the left half gets 4.)]
  #q[For the same list, what is `mylist` after the *third* call to `merge`?][Merges happen in the order (0–1), (2–3), (0–3), … so after the third: `[1, 4, 7, 9, 8, 2, 6]`.]
  #q[Write the recurrence for merge sort and give its Big-O. Is the worst case any different?][$T(n) = 2T(n\/2) + c n$, $T(1)$ constant. $O(n log n)$. No: best, average and worst are all $O(n log n)$.]
  #q[Why does `merge_sort` create `empty_list` once and pass it down?][Merging needs temporary space. Allocating one list of size $n$ once is cheaper than creating a new list in every merge call.]
]

= Quick sort

Quick sort picks a *pivot* value and *partitions* the list into three parts: values smaller than (or equal to) the pivot, the pivot, and values bigger than the pivot. The pivot is now in its *final* place. Then it quick sorts the two outer parts. On average it is $O(n log n)$, and unlike merge sort it needs no extra list.

== The partition (the notes' version)

+ *Choose the pivot at random* from the values in the partition.
+ *Move it out of the way*: swap it with the last value of the partition.
+ Walk `j` from the left end to just before the pivot. `end_of_smaller` marks the end of the "small" part. It starts one *before* the left end.
+ Each time `mylist[j] <= pivot`: move `end_of_smaller` on by one and swap `mylist[j]` into that spot.
+ Finally swap the pivot (at the right end) into `end_of_smaller + 1`, and return that index.

```python
import random
def partition(mylist, left, right):
    pivot_location = random.randint(left, right)   # random index, left..right inclusive
    pivot = mylist[pivot_location]
    mylist[pivot_location] = mylist[right]          # move the pivot out of the way:
    mylist[right] = pivot                           # swap it with the last value
    end_of_smaller = left - 1
    for j in range(left, right):                    # does not look at the pivot
        if mylist[j] <= pivot:
            end_of_smaller += 1
            mylist[end_of_smaller], mylist[j] = mylist[j], mylist[end_of_smaller]
    # restore the pivot just after the smaller values
    mylist[end_of_smaller + 1], mylist[right] = mylist[right], mylist[end_of_smaller + 1]
    return end_of_smaller + 1
```

#tip[
  The pivot is random, so a test question will *tell you* which value (or index) was picked. Everything after that is fixed. Always do the "swap the pivot to the end" step first: forgetting it changes every later swap.
]

== Tracing a partition

`partition([6, 3, 9, 1, 8, 2, 7], 0, 6)`, and the random pick is index 0 (pivot *6*).

#table(
  columns: (auto, auto, auto, 1fr),
  table.header[Step][`j`][`end_of_smaller`][`mylist` after the step],
  [swap pivot to end], [], [−1], [`[7, 3, 9, 1, 8, 2, 6]`],
  [7 > 6: skip], [0], [−1], [`[7, 3, 9, 1, 8, 2, 6]`],
  [3 ≤ 6: swap [0], [1]], [1], [0], [`[3, 7, 9, 1, 8, 2, 6]`],
  [9 > 6: skip], [2], [0], [`[3, 7, 9, 1, 8, 2, 6]`],
  [1 ≤ 6: swap [1], [3]], [3], [1], [`[3, 1, 9, 7, 8, 2, 6]`],
  [8 > 6: skip], [4], [1], [`[3, 1, 9, 7, 8, 2, 6]`],
  [2 ≤ 6: swap [2], [5]], [5], [2], [`[3, 1, 2, 7, 8, 9, 6]`],
  [restore pivot: swap [3], [6]], [], [2], [`[3, 1, 2, 6, 8, 9, 7]` → return *3*],
)

#fig(
  arr((3, 1, 2, 6, 8, 9, 7), hl: (3,), ok: (0, 1, 2), ptrs: ((3, "pivot: final place"),)),
  caption: [After the partition: everything left of index 3 is ≤ 6, everything right of it is > 6. Neither side is sorted yet.],
)

== Recursive quick sort

```python
def quick_sort(mylist):
    recursive_quick_sort(mylist, 0, len(mylist) - 1)

def recursive_quick_sort(mylist, left, right, THRESHOLD=32):
    if right - left <= THRESHOLD:          # small piece: base case
        insertion_sort(mylist, left, right)
    else:
        pivot_position = partition(mylist, left, right)
        recursive_quick_sort(mylist, left, pivot_position - 1)
        recursive_quick_sort(mylist, pivot_position + 1, right)

def insertion_sort(mylist, left, right):   # sorts mylist[left..right] only
    for i in range(left + 1, right + 1):
        curr = mylist[i]
        j = i
        while j > left and mylist[j - 1] > curr:
            mylist[j] = mylist[j - 1]
            j = j - 1
        mylist[j] = curr
```

The *base case* is a small partition (at most `THRESHOLD` apart, somewhere in the 16–32 range in real libraries). Small pieces are finished with insertion sort, which is fast on small lists. On paper, a question with a short list will usually tell you to *keep partitioning* down to pieces of size 0 or 1 (as if the threshold were 0) and which pivot to use each time.

Continuing the example: the left part `[3, 1, 2]` (pivot 2, picked at index 2) becomes `[1, 2, 3]`, and the right part `[8, 9, 7]` (pivot 8, index 4) becomes `[7, 8, 9]`:

#fig(
  mtree((
    ((6, 3, 9, 1, 8, 2, 7),),
    ((3, 1, 2), (6,), (8, 9, 7)),
    ((1,), (2,), (3,), (6,), (7,), (8,), (9,)),
  ), labels: ([start], [pivot 6], [pivots 2, 8])),
  caption: [Each partition places one pivot for good and splits the rest in two. Final list: `[1, 2, 3, 6, 7, 8, 9]`.],
)

== Best and worst cases

#table(
  columns: (auto, 1fr, auto),
  table.header[Case][What happens][Run time],
  [Best / average], [The pivot lands near the middle. Two halves: $T(n) = 2T(n\/2) + c n$, the same as merge sort.], [$O(n log n)$],
  [Worst], [The pivot is always the smallest or largest value. One side is empty, the other has $n - 1$ values: $T(n) = T(n-1) + c n$, which expands to $c(n + (n - 1) + dots + 1)$.], [$O(n^2)$],
)

#trap[
  The worst case is *not* "the list is reverse sorted". It's "the pivot is the min or max every time". If you always took the *last* value as the pivot, an already-sorted list would trigger it. That is exactly why the notes pick the pivot *at random*: then the worst case is very unlikely on any input.
]

Quick sort is in place (no second list; just the recursion stack, about $O(log n)$ on average). It is *not stable*: the partition's long swaps can reorder equal values.

#selftest[
  #q[Partition `[5, 8, 1, 9, 3, 7, 4]` (left = 0, right = 6) when the random pick is index 6 (pivot 4). Show the final list and the returned index.][Pivot already at the end. j=0: 5 > 4. j=1: 8 > 4. j=2: 1 ≤ 4, `end = 0`, swap → `[1, 8, 5, 9, 3, 7, 4]`. j=3: 9 > 4. j=4: 3 ≤ 4, `end = 1`, swap → `[1, 3, 5, 9, 8, 7, 4]`. j=5: 7 > 4. Restore: swap [2] and [6] → `[1, 3, 4, 9, 8, 7, 5]`. Returns 2.]
  #q[Partition `[4, 9, 2, 7, 5]` when the random pick is index 3 (pivot 7).][Swap pivot to end: `[4, 9, 2, 5, 7]`. j=0: 4 ≤ 7, `end = 0` (swap with itself). j=1: 9 > 7. j=2: 2 ≤ 7, `end = 1`, swap → `[4, 2, 9, 5, 7]`. j=3: 5 ≤ 7, `end = 2`, swap → `[4, 2, 5, 9, 7]`. Restore: swap [3] and [4] → `[4, 2, 5, 7, 9]`. Returns 3.]
  #q[What is the worst case of quick sort, when does it happen, and how do the notes avoid it?][$O(n^2)$, when the pivot is always the smallest or largest value, so each partition only removes one element. The notes choose the pivot randomly, which makes that very unlikely.]
  #q[Why does `recursive_quick_sort` call `insertion_sort` for small pieces?][It's the base case. For small lists insertion sort is faster than more partitioning and recursion (less overhead).]
  #q[Compare merge sort and quick sort: worst case, extra memory.][Merge sort: $O(n log n)$ always, but needs an extra list of $n$ ($O(n)$ memory). Quick sort: $O(n log n)$ on average but $O(n^2)$ worst case, and works in place.]
]

= Comparing the sorts

#table(
  columns: (auto, auto, auto, auto, auto, auto),
  table.header[Sort][Best][Average][Worst][Stable?][In place?],
  [Bubble (notes)], [$O(n^2)$ #super[\*]], [$O(n^2)$], [$O(n^2)$], [yes], [yes],
  [Selection], [$O(n^2)$], [$O(n^2)$], [$O(n^2)$], [no], [yes],
  [Insertion], [$O(n)$ (sorted)], [$O(n^2)$], [$O(n^2)$ (reversed)], [yes], [yes],
  [Merge], [$O(n log n)$], [$O(n log n)$], [$O(n log n)$], [yes], [no: $O(n)$ extra],
  [Quick], [$O(n log n)$], [$O(n log n)$], [$O(n^2)$ (bad pivots)], [no], [yes],
)
#text(size: 8.5pt, fill: c-muted)[#super[\*] $O(n)$ with an early-exit "no swaps" flag, which the notes' version doesn't have.]

#table(
  columns: (auto, 1fr),
  table.header[Search][Needs / run time],
  [Linear], [Any list. Best $O(1)$, worst and average $O(n)$.],
  [Binary], [Sorted *and* random access. Best $O(1)$, worst and average $O(log n)$.],
)

#tip[
  *Identify the sort from a pass.* After pass $k$:
  - *bubble*: the $k$ *largest* values are at the *end*, in final place;
  - *selection*: the $k$ *smallest* values are at the *front*, in final place;
  - *insertion*: the first $k + 1$ values are sorted *among themselves* (not final), the rest untouched;
  - *quick* (after a partition): one value (the pivot) is final, smaller values left, bigger values right, neither side sorted.
]

#selftest[
  #q[Which sorts are $O(n log n)$ in the worst case?][Only merge sort (of the five in this guide).]
  #q[You must sort a list that is almost sorted already. Which simple sort is best, and why?][Insertion sort: each value only shifts a short distance, so it runs close to $O(n)$.]
  #q[Which sort would you avoid if memory is very tight? Why?][Merge sort: it needs a second list of $n$ elements.]
  #q[After one step of a sort, a list has 7 in its final place, all smaller values before it in no particular order, and all larger values after it in no particular order. Which algorithm, and what step was it?][Quick sort: one partition, with 7 as the pivot.]
]

#summary[
#table(
  columns: (auto, 1fr),
  table.header[Topic][Remember],
  [Linear search], [`for i in range(0, len(my_list))`, return `i` on a match, `-1` after the loop. $O(n)$ worst/average, $O(1)$ best.],
  [Binary search needs], [Sorted list + fast random access.],
  [Binary search], [`low_index = 0`, `high_index = len - 1`, `while low_index <= high_index`, `mid_index = (low_index + high_index) // 2`, `==` return, `<` → `high_index = mid_index - 1`, else `low_index = mid_index + 1`, return `-1`. $O(log n)$.],
  [Recursive binary search], [Helper has `low_index`, `high_index`. Base cases: `low > high` → −1, found → `mid`. $T(n) = c + T(n\/2)$.],
  [Bubble], [Swap neighbours if `>`. Largest bubbles to the end. $n - 1$ passes always (notes). $O(n^2)$. Stable, in place.],
  [Selection], [Find `min_idx` in the unsorted part, one swap per pass. $O(n^2)$ always. Not stable, in place.],
  [Insertion], [`curr = my_list[i]`, shift bigger values right, place `curr`. $O(n)$ sorted, $O(n^2)$ worst. Stable, in place.],
  [Merge sort], [Split in half (`mid = (first + last) // 2`, extra on the left), sort halves, merge with `<=`. One `empty_list` made once. $T(n) = 2T(n\/2) + c n$, $O(n log n)$ always. Stable, $O(n)$ extra memory.],
  [Merge order], [Left half finished completely before the right half starts: merges (0–1), (2–3), (0–3), (4–5), …],
  [Quick sort partition], [Random pivot → swap to the end → `end_of_smaller = left - 1` → for each `j`, if `<= pivot`: `end_of_smaller += 1`, swap → put pivot at `end_of_smaller + 1`, return it.],
  [Quick sort], [Base case: small piece → insertion sort. Average $O(n log n)$, worst $O(n^2)$ (pivot always min/max). Random pivot avoids it. In place, not stable.],
)
]
