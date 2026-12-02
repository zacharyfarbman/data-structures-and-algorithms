#import "template.typ": *

#show: guide.with(
  title: "Algorithm Analysis",
  subtitle: "Counting operations, T(n), Big-O, Big-Ω, Big-Θ and the 5-step analysis of iterative code",
  accent: c-unit-a,
  assessment: "Quiz 2",
  intro: callout("The quiz format", c-key)[
    Quiz 2 is on paper, about 20 minutes, pencil only. Typical questions: "what is the run time of this function?", one *full 5-step analysis* of a short function with loops, "this function calls two functions with known run times, what is its run time?", and short theory (what Big-O means, why we drop constants). The reference sheet printed with the tests lists the *names* of the 5 steps and sketches the growth curves. It does *not* give you the counting rules, the formal definitions or the log facts. Those you must know.

    #text(size: 8.5pt, fill: c-muted)[Adapted in part from the Seneca DSA course notes (seneca-ictoer.github.io/data-structures-and-algorithms, CC BY 2.5 Canada). The explanations and examples are rewritten. Every question is original.]
  ],
)

// ---------------------------------------------------------------------
// Helpers for this guide only
// ---------------------------------------------------------------------
// short callouts never split across pages (avoids a title alone at the foot of a page)
#let key(body) = block(breakable: false, callout("Key idea", c-key, body))
#let trap(body) = block(breakable: false, callout("Common trap", c-trap, body))
#let tip(body) = block(breakable: false, callout("Exam tip", c-tip, body))
#let remember(body) = block(breakable: false, callout("Memorize this", c-mem, body))

#let small(body) = text(font: sans, size: 7pt, fill: c-slate, body)

// T(n) = 2n + 3 falls under c f(n) = 3n from n0 = 3 onwards
#let bigo-plot() = cetz.canvas(length: 1cm, {
  import cetz.draw: *
  let sx = 0.8
  let sy = 0.15
  let nmax = 8
  let ytop = 26
  rect((3 * sx, 0), (nmax * sx, ytop * sy), fill: c-sulphur.transparentize(30%), stroke: none)
  line((0, 0), (nmax * sx + 0.4, 0), stroke: 0.8pt + c-slate, mark: (end: "stealth", fill: c-slate, scale: 0.6))
  line((0, 0), (0, ytop * sy + 0.3), stroke: 0.8pt + c-slate, mark: (end: "stealth", fill: c-slate, scale: 0.6))
  for k in range(0, nmax + 1) {
    line((k * sx, 0), (k * sx, -0.08), stroke: 0.6pt + c-slate)
    content((k * sx, -0.3), small[#k])
  }
  content((nmax * sx + 0.5, 0), anchor: "west", small[$n$])
  content((0, ytop * sy + 0.4), anchor: "south", small[operations])
  line((0, 3 * sy), (nmax * sx, (2 * nmax + 3) * sy), stroke: 1.4pt + c-slate)
  line((0, 0), (nmax * sx, 3 * nmax * sy), stroke: 1.4pt + c-cinnamon-ink)
  line((3 * sx, 0), (3 * sx, 9 * sy), stroke: (paint: c-red, thickness: 0.9pt, dash: "dashed"))
  circle((3 * sx, 9 * sy), radius: 0.07, fill: c-red, stroke: none)
  content((3 * sx, -0.7), small[#text(fill: c-red, weight: "bold")[$n_0 = 3$]])
  content((nmax * sx + 0.1, (2 * nmax + 3) * sy), anchor: "west", small[#text(fill: c-slate, weight: "bold")[$T(n) = 2n + 3$]])
  content((nmax * sx + 0.1, 3 * nmax * sy), anchor: "west", small[#text(fill: c-cinnamon-ink, weight: "bold")[$c dot f(n) = 3n$]])
  content(((3 + nmax) / 2 * sx, ytop * sy - 0.25), small[#text(fill: c-olive-ink)[for all $n >= n_0$: $T(n) <= 3n$]])
})

// an n-by-n grid: one cell per (i, j) pair; filled cells = times the inner body runs
#let loopgrid(n, keep: (i, j) => true, cell: 0.38) = cetz.canvas(length: 1cm, {
  import cetz.draw: *
  for i in range(n) {
    content((-0.22, -(i + 0.5) * cell), small[#i])
    for j in range(n) {
      rect((j * cell, -i * cell), ((j + 1) * cell, -(i + 1) * cell),
        fill: if keep(i, j) { c-cinnamon } else { white }, stroke: 0.5pt + c-slate)
    }
  }
  for j in range(n) { content(((j + 0.5) * cell, 0.2), small[#j]) }
  content((n * cell + 0.15, 0.2), anchor: "west", small[#text(fill: c-olive-ink, weight: "bold")[← `j`]])
  content((-0.22, -(n * cell) - 0.25), small[#text(fill: c-olive-ink, weight: "bold")[`i` ↑]])
})

// a binary-search snapshot: dim everything outside low..high, highlight mid
#let bsnap(cells, low, mid, high) = {
  let names = ()
  let label(i) = {
    let s = ()
    if i == low { s.push("L") }
    if i == mid { s.push("M") }
    if i == high { s.push("H") }
    s.join("=")
  }
  let ptrs = ()
  for i in (low, mid, high).dedup() { ptrs.push((i, label(i))) }
  let dim = range(cells.len()).filter(i => i < low or i > high)
  arr(cells, hl: (mid,), dim: dim, ptrs: ptrs, scale: 0.92)
}

= Why analyse algorithms?

You write a function. It works. Analysis asks the next question: *how much does it cost to run, and how does that cost grow when there is more data?*

== Two resources: time and memory

The two main resources a program uses are *time* and *memory*. They are separate. Sometimes you pick an algorithm that uses more memory so that it uses less time, or the other way round. Which one matters more depends on the job: does the answer have to come back fast? Is the machine short on memory?

- *Time* is measured by counting *operations*. Every operation takes a small slice of time, so more operations means more time. We assume *every operation costs the same* (an addition costs the same as a division). That isn't true on real hardware, but it is good enough for analysis.
- *Memory* is measured by the variables and the data the code creates (section 11).

#key[
  Analysis does not really answer "how much time does it take for $n$ items?". It answers *"how much MORE does it take when there is more data?"* We care about the *growth rate* of the cost as the data size $n$ grows.
]

== Why not just time the program?

You could run the program with a stopwatch. The number you get depends on far too many things that have nothing to do with the algorithm:

- *The machine*: a faster CPU gives a smaller number for the same code.
- *The language*: the same algorithm in C++ usually runs faster than in Python. (The notes warn: a version with fewer counted operations is not automatically faster in real time.)
- *What else is running*: other programs steal time, so two runs give two answers.
- *The input you tried*: one lucky input says nothing about the worst one.
- *Having the code*: you can only time code that's already written. Analysis works on paper, before you build.

Analysis removes all of that. It describes the algorithm itself, as a *formula in $n$*.

== $T(n)$: a formula instead of a number

The result of an analysis is not a number. It's a *mathematical expression* in a variable for the amount of data.

- $n$ is the *size of the data*: the length of the list, or the value passed in. You always say which.
- $T(n)$ is a *function*: the number of operations the code performs for data of size $n$. Read it "T at $n$".
- If $T(n) = n^2 + n + 2$, then $T(5) = 25 + 5 + 2 = 32$ operations.

#trap[
  $O(n)$ is *not* a function called $O$ that you call with $n$. $T(n)$ is a function. $O(n)$ is a statement about how $T(n)$ grows (section 4). Never write "$O(5) = 5$".
]

#selftest[
  #q[Name the two main resources analysis looks at, and say how each one is measured.][Time, measured by counting operations (each operation assumed to cost the same). Memory, measured from the variables and data the code creates.]
  #q[Give three reasons why timing a program with a stopwatch is a poor way to compare algorithms.][Any three: it depends on the machine, on the language, on other programs running, on the particular input, and you need the code written first.]
  #q[$T(n) = 3n + 4$. What is $T(10)$, and what does that number mean?][$T(10) = 34$: the code performs 34 operations when the data size is 10.]
]

= Growth rates

== The common curves

Every analysis ends by naming a *growth rate*: the shape of the curve that the cost follows as $n$ grows. These are the curves on the reference sheet, from best (slowest growth) to worst.

#fig(growth(), caption: [The growth curves from the reference sheet. On the right, the bigger $n$ gets, the further apart they pull.])

#table(
  columns: (auto, auto, 1fr),
  table.header[Name][Big-O][What the curve looks like],
  [Constant], [$O(1)$], [A horizontal line. 1 item or a million items: same cost.],
  [Logarithmic], [$O(log n)$], [Grows by *one unit each time the data doubles*. It keeps getting flatter.],
  [Linear], [$O(n)$], [A straight sloped line. Cost is proportional to $n$.],
  [Loglinear], [$O(n log n)$], [Slightly curved upward, a bit worse than linear.],
  [Quadratic], [$O(n^2)$], [A parabola.],
  [Cubic], [$O(n^3)$], [Looks like the parabola at first, but grows much faster.],
  [Exponential], [$O(2^n)$], [Flat at first, then shoots almost straight up. *Each extra item doubles the cost.*],
)

#remember[
  $O(1) < O(log n) < O(n) < O(n log n) < O(n^2) < O(n^3) < O(2^n)$
]

The notes compare these to movie ratings (G, PG, …): the rating tells you what to expect without watching the movie. A Big-O tells you how the cost will grow without reading the code.

== What happens when the data doubles

The quickest way to *feel* the difference is to double $n$:

#table(
  columns: (auto, auto, auto, auto, auto),
  table.header[Growth][$n = 8$][$n = 16$][$n = 1024$][When $n$ doubles…],
  [$1$], [1], [1], [1], [no change],
  [$log_2 n$], [3], [4], [10], [+1],
  [$n$], [8], [16], [1 024], [×2],
  [$n log_2 n$], [24], [64], [10 240], [a bit more than ×2],
  [$n^2$], [64], [256], [1 048 576], [×4],
  [$n^3$], [512], [4 096], [about $10^9$], [×8],
  [$2^n$], [256], [65 536], [about $10^308$], [squared!],
)

#tip[
  To rank two growth rates, plug in a big power of two like $n = 1024$ (so $log_2 n = 10$) and compare. For example $n log n = 10 240$ and $n^2 = 1 048 576$, so $n log n$ grows slower.
]

#selftest[
  #q[Put in order from slowest-growing to fastest: $n^2$, $log n$, $2^n$, $n$, $1$, $n log n$, $n^3$.][$1$, $log n$, $n$, $n log n$, $n^2$, $n^3$, $2^n$.]
  #q[An $O(log n)$ algorithm does 20 steps for $n = 1 000 000$. About how many steps for $n = 2 000 000$?][About 21. A log growth rate goes up by one when the data doubles.]
  #q[An $O(n^2)$ algorithm takes 3 seconds for 1 000 items. Roughly how long for 2 000 items?][About 12 seconds: doubling $n$ multiplies $n^2$ by 4.]
]

= Counting operations the course's way

Step 2 of every analysis is "count your operations". The course has a specific way of counting. Learn it exactly, then use it the same way every time.

== What counts as one operation

#remember[
  Count *1* for each: assignment (`=`, `+=`), arithmetic operator (`+ - * / // % **`), comparison (`== != < <= > >=`), logical operator (`and or not`), *function call* (`len()`, `range()`, `print()`, any call to an $O(1)$ function), and `return`.

  Then multiply each line's count by *the number of times that line runs*.
]

#table(
  columns: (auto, auto, 1fr),
  table.header[Line][Count][Why],
  [`total = 0`], [1], [one assignment],
  [`x = a + b * c`], [3], [`=`, `+`, `*`],
  [`rc = -1`], [1], [the `-` in a negative number is part of the number],
  [`count = count + 1`], [2], [`=` and `+`],
  [`count += 1`], [1], [`+=` is one operator, the same way `==` is one operator even though you type two symbols],
  [`high = len(my_list) - 1`], [3], [`=`, `-`, and the call to `len()`],
  [`mid = (low + high) // 2`], [3], [`=`, `+`, `//` (brackets are free)],
  [`if a < b and b < c:`], [3], [`<`, `and`, `<`],
  [`if my_list[i] == key:`], [1], [only `==`. The notes don't count `[]` (counting it is allowed if you do it *everywhere*)],
  [`print(total)`], [1], [one function call],
  [`return rc`], [1], [the return],
  [`return a + b`], [2], [`+` and the return],
  [`else:` · `def f(n):`], [0], [no operation happens],
)

#tip[
  Small differences in counting (counting `[]` or not, `+=` as 1 or 2) change the numbers in $T(n)$ but *never* change the final Big-O. The notes say so too. What graders want is that you count *consistently* and *show* where the numbers come from.
]

== `if` / `elif` / `else`

Count the operations in each condition that actually gets *checked*, plus the statements in the branch that actually *runs*. When you analyse the worst case, follow the path with the *most* operations.

```python
if key < my_list[mid]:      # 1   checked, it's False
    high = mid - 1          #     skipped
elif key > my_list[mid]:    # 1   checked, it's True
    low = mid + 1           # 2   runs
else:                       #     skipped
    rc = mid                #     skipped
```

The `elif` path is the most expensive: both tests are checked *and* its body has 2 operations. Worst case for this block: $1 + 1 + 2 = 4$.

== `for` loops over `range()`

This is the rule students get wrong most often. The `for` line's count is made of three parts:

#remember[
  `for i in range(a, b):` counts
  #h(4pt) *(number of iterations)* #h(4pt) + #h(4pt) *1* for the call to `range()` #h(4pt) + #h(4pt) *1 per operator or call inside the brackets*.

  `range(a, b)` runs $b - a$ times: `i` takes $a, a+1, …, b-1$. The end value is *not* included.
]

`range()` is called *once*, to produce all the values the loop walks through. That's why it adds 1, not 1 per iteration. The loop variable changes once per iteration, which gives the "iterations" part.

#table(
  columns: (auto, auto, 1fr),
  table.header[Loop line][Count][Where it comes from],
  [`for i in range(0, n):`], [$n + 1$], [$n$ iterations + 1 `range` call],
  [`for i in range(2, n + 1):`], [$(n - 1) + 1 + 1$], [$n - 1$ iterations (2 up to $n$) + `range` + the `+`],
  [`for i in range(0, len(my_list)):`], [$n + 2$], [$n$ iterations + `range` + `len`],
  [`for i in range(1, n - 1):`], [$(n - 2) + 1 + 1$], [$n - 2$ iterations + `range` + the `-`],
  [`for i in range(0, 2 * n):`], [$2n + 2$], [$2n$ iterations + `range` + the `*`],
  [`for i in range(0, 10):`], [$10 + 1$], [10 iterations, no matter what $n$ is],
  [`for x in my_list:`], [$n$], [one per item, no `range()` call to add],
)

Every line *inside* the loop body is multiplied by the number of iterations:

```python
for i in range(2, n + 1):     # (n - 1) + 1 + 1
    rc = rc * i               # 2(n - 1)    2 operators, runs n - 1 times
```

#trap[
  - `range(2, n + 1)` runs $n - 1$ times, *not* $n + 1$ and not $n$. Count it: 2, 3, …, $n$.
  - Forgetting the $+1$ for the `range()` call, or the $+1$ for `len()` or the `+` inside the brackets.
  - Counting the `range()` call once per iteration. It is called once per time the `for` *statement starts*.
]

== `while` loops

A `while` loop has no `range()`. You work out the number of iterations yourself from the loop variable: where it starts, how it changes, and when the condition becomes false.

```python
i = 0                     # 1
while i < n:              # n        1 comparison, counted once per iteration
    total = total + i     # 2n
    i = i + 1             # 2n       don't forget the update line
```

The notes count the condition *once per iteration*, the same number of times as the body (in their binary search, the condition `rc == -1 and low <= high` is counted $3 times (1 + log n)$).

#tip[
  Strictly, Python checks a `while` condition one extra time: the final check that comes out `False` and ends the loop. The notes' examples leave that check out. Adding it is more exact and only changes $T(n)$ by a constant, so the Big-O is the same. Either way, write your counts in the comments so the grader can follow, and treat every `while` loop the same way.
]

== How many times does a loop run?

Getting the number of iterations right is most of the work. Three patterns cover almost everything:

#table(
  columns: (auto, auto, 1fr),
  table.header[The loop variable…][Iterations][Example],
  [goes up (or down) by 1 from $a$ to $b$], [$b - a$], [`range(3, n)` → $n - 3$],
  [goes up by $k$ each time, up to $n$], [$n / k$], [`i = i + 2` up to $n$ → $n/2$ (still linear!)],
  [is multiplied or divided by 2 each time], [$log_2 n$], [`i = i * 2` up to $n$, or `i = i // 2` down to 1],
)

#tip[
  Not sure? *Trace it with a small $n$* and make a table. For `i = 1; while i < 16: i = i * 2`, `i` is 1, 2, 4, 8 inside the loop, so it runs 4 times, and $log_2 16 = 4$. For `i = 0; while i < 16: i = i + 2`, `i` is 0, 2, …, 14: 8 times, which is $16 / 2$.
]

When the loop's bounds depend on an *outer* loop's variable, you add up a series (section 7.2). When the loop calls a function, you use that function's run time (section 10).

== The counting cheat sheet

#table(
  columns: (1fr, auto),
  table.header[Code][Count / iterations],
  [assignment, operator, comparison, `and`/`or`/`not`, call, `return`], [1 each],
  [`[]` indexing, brackets, `else:`, `def`], [0],
  [a line inside a loop], [(its operations) × (iterations)],
  [`for i in range(a, b):`], [$(b - a) + 1 + $ (ops in the brackets)],
  [`for x in my_list:`], [$n$],
  [`while cond:`], [(ops in `cond`) × (iterations)],
  [`if` / `elif` / `else` (worst case)], [the path with the most operations],
  [loop that adds or subtracts a constant], [about $n / "step"$ iterations: linear],
  [loop that multiplies or divides by 2], [$log_2 n$ iterations: logarithmic],
  [loop inside a loop], [multiply],
  [loop after a loop], [add],
  [inner loop runs `range(i, n)` or `range(0, i)`], [$(n(n+1))/2$ or $(n(n-1))/2$ in total],
  [call to a function that is $O(f(n))$], [costs about $f(n)$; inside a loop, multiply],
)

#selftest[
  #q[Count the operations on each line: (a) `x = y * 2 + 1` (b) `if a > 0 or b > 0:` (c) `return total` (d) `n = len(words) - 1` (e) `count += 1`][(a) 3 (b) 3 (c) 1 (d) 3 (e) 1 (or 2 if you count `+=` as `+` and `=`; be consistent).]
  #q[How many times does each loop body run? (a) `range(0, n)` (b) `range(1, n)` (c) `range(2, n + 1)` (d) `range(0, n + 1)` (e) `range(5, 15)`][(a) $n$ (b) $n - 1$ (c) $n - 1$ (d) $n + 1$ (e) 10.]
  #q[Write the course-style count for the line `for i in range(1, len(my_list)):` where $n$ is the length of `my_list`.][$(n - 1) + 1 + 1$: $n - 1$ iterations, 1 for `range()`, 1 for `len()`. That's $n + 1$.]
  #q[How many times does the body run? `i = 3` then `while i < 30: i = i + 3`][9 times (`i` = 3, 6, …, 27).]
]

= Asymptotic notation

$T(n)$ can be messy: $10 log n + 16$, $(3/2)n^2 + (7/2)n + 3$. Asymptotic notation keeps only what matters: the *shape* of the curve.

== Big-O: the formal definition

#remember[
  "$T(n)$ is $O(f(n))$" iff for some constants $c$ and $n_0$, $T(n) <= c dot f(n)$ for all $n >= n_0$.
]

("iff" means "if and only if".) Read it piece by piece:

- *$f(n)$* describes a curve: $log n$, $n$, $n^2$, … The Big-O says this curve is an *upper bound* for $T(n)$.
- *For some constants $c$ and $n_0$*: you get to *pick* $c$ and $n_0$. Any values work, as long as the rest is true. A constant is a number that does not change with $n$.
- *$T(n) <= c dot f(n)$*: $T(n)$ must sit under a *stretched* copy of $f(n)$, not under $f(n)$ itself. Under $10n^2$ or $200n^2$ is fine for $O(n^2)$.
- *For all $n >= n_0$*: $T(n)$ may be above $c dot f(n)$ for small $n$. From $n_0$ on, it must stay under for good.

#fig(bigo-plot(), caption: [$T(n) = 2n + 3$ is $O(n)$: with $c = 3$ it falls under $3n$ at $n_0 = 3$ and never comes back above.])

== Big-Ω, Big-Θ and little-o

#table(
  columns: (auto, 1fr, auto),
  table.header[Notation][Formal definition][Informally],
  [$T(n)$ is $O(f(n))$], [for some $c$, $n_0$: $T(n) <= c dot f(n)$ for all $n >= n_0$], [$f(n)$ is an *upper* bound],
  [$T(n)$ is $Omega(f(n))$], [for some $c$, $n_0$: $T(n) >= c dot f(n)$ for all $n >= n_0$], [$f(n)$ is a *lower* bound],
  [$T(n)$ is $Theta(f(n))$], [$T(n)$ is $O(f(n))$ *and* $T(n)$ is $Omega(f(n))$], [$f(n)$ is the *exact* bound],
  [$T(n)$ is $o(f(n))$], [$T(n)$ is $O(f(n))$ but *not* $Theta(f(n))$], [upper bound that is never reached],
)

Example: $T(n) = 2n + 3$.
- $O(n)$: $2n + 3 <= 3n$ for all $n >= 3$.
- $Omega(n)$: $2n + 3 >= 2n$ for all $n >= 1$ ($c = 2$).
- So $T(n)$ is $Theta(n)$.
- It is also $O(n^2)$ (an upper bound doesn't have to be tight) and $o(n^2)$. It is *not* $O(log n)$: no constant $c$ keeps $2n + 3$ under $c log n$ forever.

#tip[
  On the quiz, "state the run time" means give the *tightest* Big-O you can: $O(n)$ for $2n + 3$, not $O(n^2)$. A looser bound is technically true but loses marks.
]

== Why we drop constants and lower terms

Step 4 gives you a polynomial-like $T(n)$. Step 5 keeps only the *dominating term* and drops its constant:

#table(
  columns: (1fr, auto, auto),
  table.header[$T(n)$][Dominating term][Big-O],
  [$3n + 1$], [$3n$], [$O(n)$],
  [$2n + 3$], [$2n$], [$O(n)$],
  [$3n^2 + 2n + 3$], [$3n^2$], [$O(n^2)$],
  [$10 log n + 16$], [$10 log n$], [$O(log n)$],
  [$5n log n + 2n + 3$], [$5n log n$], [$O(n log n)$],
  [$33$], [$33$], [$O(1)$],
)

Three reasons, and you should be able to give them in words:

+ *Lower terms stop mattering.* As $n$ gets huge, the other terms become insignificant. The notes' analogy: adding \$3 to \$2 is a big change, adding \$3 to \$2 million is nothing.
+ *The definition allows any constant $c$.* Big-O compares against a *stretched* curve $c dot f(n)$, so the multiplier on the dominating term is absorbed into $c$. Writing $O(3n)$ shows you haven't understood the definition.
+ *The constants aren't reliable anyway.* They change if you count `[]` or not, or with the machine. The growth rate doesn't.

#compare(
  [$T(n)$ is $O(3n)$ \ $T(n)$ is $O(n^2 + n)$ \ $T(n)$ is $O(10 log n + 16)$ \ $T(n) = O(n)$, so $T(n) = 3n$],
  [$T(n)$ is $O(n)$ \ $T(n)$ is $O(n^2)$ \ $T(n)$ is $O(log n)$ \ $T(n) = 3n + 1$, *so* $T(n)$ is $O(n)$],
)

#extra[
  The base of a logarithm doesn't matter inside Big-O either: $log_10 n = (log_2 n) / (log_2 10)$, so the two differ only by a constant factor. That's why we just write $O(log n)$.
]

== Proving a Big-O claim

To prove "$T(n)$ is $O(f(n))$", *find* a $c$ and an $n_0$ that make $T(n) <= c dot f(n)$ true for every $n >= n_0$, and show it.

*Example 1.* $T(n) = 2n + 3$ is $O(n)$. Pick any $c$ bigger than 2, say $c = 3$. Then $2n + 3 <= 3n$ $arrow.l.r.double$ $3 <= n$. So $n_0 = 3$ works.

*Example 2.* $T(n) = 3n^2 + 2n + 3$ is $O(n^2)$. A safe trick for $n >= 1$: every lower term is at most the same multiple of $n^2$, because $n <= n^2$ and $1 <= n^2$. So
$ 3n^2 + 2n + 3 <= 3n^2 + 2n^2 + 3n^2 = 8n^2 quad "for all" n >= 1. $
Choose $c = 8$ and $n_0 = 1$.

*Example 3.* $n^2$ is *not* $O(n)$: $n^2 <= c n$ means $n <= c$, which fails as soon as $n > c$. Whatever constant you pick, $n$ eventually passes it.

#selftest[
  #q[Write the formal definition of "$T(n)$ is $O(f(n))$" and explain what $c$ and $n_0$ allow.][For some constants $c$ and $n_0$, $T(n) <= c dot f(n)$ for all $n >= n_0$. $c$ lets $T(n)$ sit under a *stretched* copy of $f(n)$ (so constant multipliers don't matter). $n_0$ lets $T(n)$ be above $c dot f(n)$ for small $n$, as long as it stays under from $n_0$ onwards.]
  #q[Give the Big-O of each: (a) $4n + 100$ (b) $n^2/2 + 50n$ (c) $7 + 3 log n$ (d) $1000$ (e) $2n log n + n^2$][(a) $O(n)$ (b) $O(n^2)$ (c) $O(log n)$ (d) $O(1)$ (e) $O(n^2)$, because $n^2$ grows faster than $n log n$.]
  #q[Prove $T(n) = 5n + 8$ is $O(n)$ by finding $c$ and $n_0$.][Pick $c = 6$: $5n + 8 <= 6n$ $arrow.l.r.double$ $n >= 8$, so $n_0 = 8$. (Or $c = 13$, $n_0 = 1$, since $5n + 8 <= 5n + 8n$ for $n >= 1$.)]
  #q[A student writes "T(n) is O(4n)". What's wrong, and why?][The constant should be dropped: $O(n)$. The definition already allows any constant $c$, so the 4 adds nothing and shows a misunderstanding of the definition.]
]

= Best, worst and average case

The same code can do very different amounts of work on different inputs of the same size. Linear search on $n$ items:

#table(
  columns: (auto, 1fr, auto),
  table.header[Case][What happens][Operations],
  [Best], [the key is the first item: one comparison], [constant],
  [Worst], [the key is *not in the list* (or is last): every item is compared], [about $n$],
  [Average], [key equally likely anywhere: about half the list], [about $n/2$],
)

Each *case* is its own $T(n)$, and each one gets its own bound. For linear search the worst case $T(n) = 2n + 3$ is $O(n)$, and the average $T(n) = n + 3$ is *also* $O(n)$.

#trap[
  *Big-O is not "the worst case", and Ω is not "the best case".* Big-O is an upper bound and Ω a lower bound; you can put either one on any case. "The worst case of linear search is $O(n)$" and "the best case is $O(1)$" are both correct statements.
]

#tip[
  Unless a question says otherwise, analyse the *worst case*, and say which case you analysed in step 1 ("worst case: the key is not in the list"). Average case is used sometimes. Best case is rarely interesting.
]

#selftest[
  #q[For linear search, describe the input that gives the best case and the one that gives the worst case.][Best: the key is at index 0, found after one comparison. Worst: the key isn't in the list (or is at the last index), so every item is compared.]
  #q[True or false: "Big-O describes the worst case." Explain.][False. Big-O is an upper bound on a function. Best, worst and average case are three different functions, and each has its own upper bound (Big-O) and lower bound (Ω).]
]

= The 5-step analysis

== The five steps

#table(
  columns: (auto, 1fr),
  table.header[Step][What you write],
  [0 (optional)], [Copy the code you are analysing.],
  [1 · Variables and functions], [*Above* the code: "Let $n$ represent … Let $T(n)$ represent the number of operations needed to … " Say which case if it matters.],
  [2 · Count], [The code again with the *count for each line as a comment*: (operations on the line) × (times it runs). Explain any count that isn't obvious.],
  [3 · Expression], [$T(n) =$ the sum of all the comments, unsimplified.],
  [4 · Simplify], [Expand and collect like terms into the form $a_k n^k + … + a_1 n + a_0$ (or with $log n$).],
  [5 · Result], [Pick the dominating term, drop its constant: "Therefore $T(n)$ is $O(…)$".],
)

#key[
  The analysis is an *explanation*. A Big-O with no counts behind it gets little or nothing. The course outline says it plainly: random formulas that don't show your process get zero.
]

== Example: factorial (a linear loop)

This is the example the notes use to introduce the method.

#analysis(
  vars: [Let $n$ represent the value we are finding the factorial of. \ Let $T(n)$ represent the number of operations needed to find $n!$ using the code below.],
  code: ```python
def factorial(n):
    rc = 1                       # 1
    for i in range(2, n + 1):    # (n - 1) + 1 + 1
                                 #   n - 1 iterations (i = 2 .. n)
                                 #   + 1 for range(), + 1 for the +
        rc = rc * i              # 2(n - 1)   two operators, n - 1 times
    return rc                    # 1
```,
  expr: $T(n) = 1 + (n - 1) + 1 + 1 + 2(n - 1) + 1$,
  simplify: [#h(4pt) $T(n) = 3(n - 1) + 4 = 3n - 3 + 4 = 3n + 1$],
  result: [The dominating term is $3n$. Drop the constant 3: therefore $T(n)$ is $O(n)$.],
)

== Example: a loop that always runs 10 times

#analysis(
  vars: [Let $n$ represent the value passed in. \ Let $T(n)$ represent the number of operations `add_ten(n)` performs.],
  code: ```python
def add_ten(n):
    total = 0                  # 1
    for i in range(0, 10):     # 10 + 1     always 10 iterations, + range()
        total = total + n      # 2(10)
    return total               # 1
```,
  expr: $T(n) = 1 + 11 + 20 + 1$,
  simplify: [#h(4pt) $T(n) = 33$],
  result: [$T(n)$ doesn't change with $n$, so $T(n)$ is $O(1)$.],
)

#trap[
  "There's a loop, so it's $O(n)$" is wrong. What matters is whether the *number of iterations depends on $n$*. A loop with a fixed count is constant time, however big that count is.
]

== Example: a while loop that steps by 2

#analysis(
  vars: [Let $n$ represent the value passed in (assume $n$ is even). \ Let $T(n)$ represent the number of operations `sum_evens(n)` performs.],
  code: ```python
def sum_evens(n):
    total = 0                  # 1
    i = 0                      # 1
    while i < n:               # n/2     i = 0, 2, 4, ..., n - 2
        total = total + i      # 2(n/2)
        i = i + 2              # 2(n/2)
    return total               # 1
```,
  expr: $T(n) = 1 + 1 + n/2 + 2(n/2) + 2(n/2) + 1$,
  simplify: [#h(4pt) $T(n) = n/2 + n + n + 3 = 5/2 n + 3$],
  result: [The dominating term is $5/2 n$. Therefore $T(n)$ is $O(n)$.],
)

#trap[
  Stepping by 2 halves the number of iterations, but $n/2$ is still *linear*. The loop would become $O(log n)$ only if `i` were *multiplied* by 2 (section 8).
]

Practice function for the self-test:

```python
def count_up(n):
    total = 0
    for i in range(1, n):
        total = total + i * i
    return total
```

#selftest[
  #q[List the 5 steps by name, in order.][1 Establish variables and functions (mathematical ones). 2 Count your operations. 3 Establish the mathematical expression for $T(n)$. 4 Simplify your equation. 5 State your final result.]
  #q[Do a full 5-step analysis of `count_up` (below) with respect to $n$.][
    Let $n$ represent the value passed in. Let $T(n)$ represent the number of operations `count_up(n)` performs. Counts: `total = 0` 1 · `for` line $(n - 1) + 1$ · body $3(n - 1)$ (`=`, `+`, `*`) · `return` 1. \
    $T(n) = 1 + (n - 1) + 1 + 3(n - 1) + 1 = 4(n - 1) + 3 = 4n - 1$. Therefore $T(n)$ is $O(n)$.
  ]
  #q[What is the run time, and why? `def f(n):` / `x = 0` / `for i in range(0, 1000): x = x + i` / `return x`][$O(1)$. The loop always runs 1000 times, whatever $n$ is, so $T(n)$ is a constant.]
]

= Nested loops

== Square nested loops

When a loop sits inside another loop, the inner loop runs *completely* every time the outer body runs. Everything inside the inner loop is multiplied by *both* iteration counts.

#analysis(
  vars: [Let $n$ represent the value passed in. \ Let $T(n)$ represent the number of operations `count_pairs(n)` performs.],
  code: ```python
def count_pairs(n):
    count = 0                      # 1
    for i in range(0, n):          # n + 1
        for j in range(0, n):      # n(n + 1)   the inner for line runs n times,
                                   #            and costs n + 1 each time
            count = count + 1      # 2n²        n × n times
    return count                   # 1
```,
  expr: $T(n) = 1 + (n + 1) + n(n + 1) + 2n^2 + 1$,
  simplify: [#h(4pt) $T(n) = 1 + n + 1 + n^2 + n + 2n^2 + 1 = 3n^2 + 2n + 3$],
  result: [The dominating term is $3n^2$. Therefore $T(n)$ is $O(n^2)$.],
)

#trap[
  The inner `for` line is *itself* inside the outer loop. Its whole count ($n$ iterations $+ 1$ for `range()`) happens $n$ times: $n(n + 1)$, not $n + 1$.
]

== Triangular nested loops

Often the inner loop depends on the outer variable. Then it runs a *different* number of times on each outer iteration, and you add those numbers up.

```python
for i in range(0, n):
    for j in range(i, n):      # n - i iterations this time round
        ...
```

#table(
  columns: (auto, auto, auto, auto, auto, auto),
  table.header[`i`][0][1][2][…][$n - 1$],
  [inner iterations], [$n$], [$n - 1$], [$n - 2$], […], [1],
)

#fig(side(
  loopgrid(6),
  loopgrid(6, keep: (i, j) => j >= i),
), caption: [Each filled cell is one run of the inner body, for $n = 6$. Left: `range(0, n)` inside `range(0, n)` gives $6 times 6 = 36$. Right: `range(i, n)` gives $6 + 5 + 4 + 3 + 2 + 1 = 21 = (6 dot 7)/2$: about half the square, still quadratic.])

#remember[
  $ 1 + 2 + 3 + … + n = sum_(i=1)^n i = (n(n + 1))/2 $
  `range(i, n)` inside `range(0, n)`: $(n(n+1))/2$ runs in total. #h(1em) `range(0, i)` or `range(i + 1, n)`: $(n(n-1))/2$.
]

#analysis(
  vars: [Let $n$ represent the value passed in. \ Let $T(n)$ represent the number of operations `count_triangle(n)` performs.],
  code: ```python
def count_triangle(n):
    count = 0                      # 1
    for i in range(0, n):          # n + 1
        for j in range(i, n):      # n(n + 1)/2 + n
                                   #   iterations: n + (n-1) + ... + 1 = n(n + 1)/2
                                   #   + 1 range() call per outer iteration = + n
            count = count + 1      # 2 · n(n + 1)/2
    return count                   # 1
```,
  expr: $T(n) = 1 + (n + 1) + ((n(n + 1))/2 + n) + 2 dot (n(n + 1))/2 + 1$,
  simplify: [#h(4pt) $T(n) = 1 + n + 1 + (n^2/2 + n/2 + n) + (n^2 + n) + 1 = 3/2 n^2 + 7/2 n + 3$],
  result: [The dominating term is $3/2 n^2$. Therefore $T(n)$ is $O(n^2)$.],
)

#trap[
  "The inner loop runs fewer times, so it's less than $O(n^2)$" is wrong. Half of $n^2$ is still $n^2$ times a constant. Triangular loops are $O(n^2)$.
]

== Loops one after another

Loops *in sequence* are *added*, not multiplied.

#compare(
  [```python
  for i in range(0, n):
      ...
  for j in range(0, n):
      ...
  # "n × n, so O(n²)"
  ```],
  [```python
  for i in range(0, n):
      ...
  for j in range(0, n):
      ...
  # n + n = 2n, so O(n)
  ```],
)

If one part is $O(n)$ and the next part is $O(n^2)$, the total is about $n + n^2$, which is $O(n^2)$: *the biggest part wins.*

#trap[
  - Two loops in sequence: add ($O(n)$). Two loops nested: multiply ($O(n^2)$). Look at the *indentation*.
  - A nested loop is not automatically $O(n^2)$. `for j in range(0, 5)` inside an $n$ loop is $5n$: $O(n)$.
]

Practice function for the self-test:

```python
def pair_sums(n):
    total = 0
    for i in range(0, n):
        for j in range(0, n):
            total = total + i + j
    return total
```

#selftest[
  #q[How many times does the innermost line run? (a) `range(0, n)` inside `range(0, n)` (b) `range(0, i)` inside `range(0, n)` (c) `range(0, 3)` inside `range(0, n)` (d) `range(0, n)` after (not inside) `range(0, n)`][(a) $n^2$ (b) $0 + 1 + … + (n - 1) = (n(n - 1))/2$ (c) $3n$ (d) $n + n = 2n$ in total.]
  #q[Do a full analysis of `pair_sums` (below).][
    Let $n$ represent the value passed in. Let $T(n)$ represent the number of operations `pair_sums(n)` performs. Counts: `total = 0` 1 · outer `for` $n + 1$ · inner `for` $n(n + 1)$ · body $3n^2$ (`=`, `+`, `+`) · `return` 1. \
    $T(n) = 1 + (n + 1) + n(n + 1) + 3n^2 + 1 = 4n^2 + 2n + 3$. Therefore $T(n)$ is $O(n^2)$.
  ]
  #q[What is the run time of a function that has an $O(n)$ loop followed by an $O(n^2)$ nested loop?][$O(n^2)$. Add them: $n + n^2$. The biggest term dominates.]
]

= Logarithmic loops

== The halving loop

If the loop variable is *divided* by 2 each time, it reaches 1 very quickly.

#table(
  columns: (auto, auto, auto, auto, auto, auto),
  table.header[Iteration][1][2][3][4][after loop],
  [`i` for $n = 16$], [16], [8], [4], [2], [1 → stop],
)

Four iterations for $n = 16$, and $16 = 2^4$. In general the loop runs $k$ times where $n = 2^k$. By definition, the exponent you raise 2 to to get $n$ is $log_2 n$. So the loop runs *$log_2 n$* times.

#analysis(
  vars: [Let $n$ represent the value passed in (assume $n$ is a power of 2). \ Let $T(n)$ represent the number of operations `halvings(n)` performs.],
  code: ```python
def halvings(n):
    count = 0                  # 1
    i = n                      # 1
    while i > 1:               # log n     i = n, n/2, n/4, ..., 2
        i = i // 2             # 2 log n
        count = count + 1      # 2 log n
    return count               # 1
```,
  expr: $T(n) = 1 + 1 + log n + 2 log n + 2 log n + 1$,
  simplify: [#h(4pt) $T(n) = 5 log n + 3$],
  result: [The dominating term is $5 log n$. Therefore $T(n)$ is $O(log n)$.],
)

== The doubling loop

Multiplying by 2 works the same way in the other direction: `i` takes the values $1, 2, 4, …, n/2$ before reaching $n$.

```python
def doublings(n):
    count = 0                  # 1
    i = 1                      # 1
    while i < n:               # log n     i = 1, 2, 4, ..., n/2
        i = i * 2              # 2 log n
        count = count + 1      # 2 log n
    return count               # 1
```

Again $T(n) = 5 log n + 3$, which is $O(log n)$.

#key[
  *Add or subtract a constant* each time → linear. *Multiply or divide by a constant* each time → logarithmic.
]

#compare(
  [```python
  i = n
  while i > 0:
      i = i - 2      # "halving, so log n"
  ```],
  [```python
  i = n
  while i > 0:
      i = i - 2      # n/2 iterations: O(n)
  i = n
  while i > 1:
      i = i // 2     # log n iterations: O(log n)
  ```],
)

#trap[
  *Don't confuse $n/2$ with $log n$.* For $n = 1024$: stepping by 2 takes 512 iterations, halving takes 10. "Half as many" is still linear; "halve the remaining work every time" is logarithmic.
]

#tip[
  If $n$ isn't a power of two, the count is $log_2 n$ rounded down or up (for example `i = 100` halved until 1 takes 6 steps, and $log_2 100 approx 6.6$). Saying "assume $n$ is a power of 2" in step 1 keeps the algebra clean, and the Big-O is the same.
]

== A log loop inside a linear loop

Nesting multiplies, so an $O(log n)$ loop inside an $O(n)$ loop gives $O(n log n)$.

```python
def f(n):
    count = 0                      # 1
    for i in range(0, n):          # n + 1
        j = 1                      # n
        while j < n:               # n log n     log n per outer iteration
            j = j * 2              # 2n log n
            count = count + 1      # 2n log n
    return count                   # 1
```

$T(n) = 1 + (n + 1) + n + 5n log n + 1 = 5n log n + 2n + 3$. The dominating term is $5n log n$, so $T(n)$ is $O(n log n)$.

#selftest[
  #q[How many times does the body run for $n = 64$? (a) `i = 1; while i < n: i = i * 2` (b) `i = n; while i > 1: i = i // 2` (c) `i = 0; while i < n: i = i + 2`][(a) 6 ($i = 1, 2, 4, 8, 16, 32$) (b) 6 ($i = 64, 32, 16, 8, 4, 2$) (c) 32.]
  #q[What is the growth rate? `i = 1` / `while i < n:` / `print(i)` / `i = i * 3`][$O(log n)$: `i` is multiplied by a constant each time, so it runs about $log_3 n$ times, and the log base is a constant factor.]
  #q[An $O(log n)$ `while` loop sits inside `for i in range(0, n)`. What is the run time?][$O(n log n)$: the log loop runs completely $n$ times.]
]

= Analysing linear search and binary search

== Linear search

*Worst case: the key is not in the list.* The loop runs all the way through, the `return i` never happens, and `return -1` always does.

#analysis(
  vars: [Let $n$ represent the size of `my_list`. \ Let $T(n)$ represent the number of operations needed for an unsuccessful linear search (worst case).],
  code: ```python
def linear_search(my_list, key):
    for i in range(0, len(my_list)):    # n + 2   n iterations, range(), len()
        if my_list[i] == key:           # n       one == each time round
            return i                    # 0       never runs: key not found
    return -1                           # 1       always runs when not found
```,
  expr: $T(n) = (n + 2) + n + 0 + 1$,
  simplify: [#h(4pt) $T(n) = 2n + 3$],
  result: [Therefore $T(n)$ is $O(n)$. (Proof: $2n + 3 <= 3n$ for all $n >= 3$, so $c = 3$, $n_0 = 3$.)],
)

If the key is found at the *last* index, `return i` counts 1 and `return -1` counts 0: the same $2n + 3$. If we expect to search *half* the list on average, the loop lines count $n/2$ each: $T(n) = n/2 + 2 + n/2 + 1 = n + 3$, still $O(n)$.

#trap[
  When the input is a *list*, $n$ is its *length*, not a value inside it. Say so in step 1. If a function takes two lists, you need two variables (or say both have length $n$).
]

#tip[
  The notes count `range()` and `len()` as 1 each *because they run in constant time* in Python 3. A function call only counts as 1 when the function itself is $O(1)$ (section 10).
]

== Binary search: how it walks

Binary search needs two things: the list must be *sorted*, and getting the item at any index must be *constant time* (true for a Python list).

```python
def binary_search(my_list, key):
    rc = -1
    low = 0
    high = len(my_list) - 1
    while rc == -1 and low <= high:
        mid = (low + high) // 2
        if key < my_list[mid]:
            high = mid - 1
        elif key > my_list[mid]:
            low = mid + 1
        else:
            rc = mid
    return rc
```

`low` and `high` mark the part of the list where the key could still be. Each pass checks the middle item and throws away the half that can't contain the key. Here is an unsuccessful search for `20`:

#fig(side(
  [#bsnap((4, 9, 15, 22, 28, 31, 40, 47, 53, 60), 0, 4, 9) #small[pass 1: `mid` = 4, 20 < 28 → `high` = 3]],
  [#bsnap((4, 9, 15, 22, 28, 31, 40, 47, 53, 60), 0, 1, 3) #small[pass 2: `mid` = 1, 20 > 9 → `low` = 2]],
))
#fig(side(
  [#bsnap((4, 9, 15, 22, 28, 31, 40, 47, 53, 60), 2, 2, 3) #small[pass 3: `mid` = 2, 20 > 15 → `low` = 3]],
  [#bsnap((4, 9, 15, 22, 28, 31, 40, 47, 53, 60), 3, 3, 3) #small[pass 4: `mid` = 3, 20 < 22 → `high` = 2]],
), caption: [L = `low`, M = `mid`, H = `high`. Grey cells are ruled out. After pass 4, `low` (3) > `high` (2): the loop ends and `-1` is returned.])

#table(
  columns: (auto, auto, auto, auto, auto, 1fr),
  table.header[Pass][`low`][`high`][`mid`][`my_list[mid]`][Action],
  [1], [0], [9], [4], [28], [20 < 28: `high = mid - 1` = 3],
  [2], [0], [3], [1], [9], [20 > 9: `low = mid + 1` = 2],
  [3], [2], [3], [2], [15], [20 > 15: `low` = 3],
  [4], [3], [3], [3], [22], [20 < 22: `high` = 2],
  [–], [3], [2], [], [], [`low > high`: stop, return `-1`],
)

#trap[
  - `mid = (low + high) // 2` uses *integer* division. With `/` you get a float, and a float can't be a list index.
  - The new bounds are `mid - 1` and `mid + 1`, not `mid`: `mid` was already checked. Using `mid` can loop forever.
  - The loop condition is `low <= high`, *with* the equals sign. When `low == high` there is still one item left to check.
]

== Binary search: the analysis

*Worst case: an unsuccessful search.* The loop only stops when `low <= high` becomes false.

*Per pass*, the most expensive path through the `if` is the `elif` (both tests checked, then 2 operations): condition 3 + `mid` line 3 + `if` 1 + `elif` 1 + `low = mid + 1` 2 = *10 operations*.

*How many passes?* Each pass halves the number of items left between `low` and `high`:

#table(
  columns: (auto, auto, auto),
  table.header[Pass][Items still possible (about)][Denominator],
  [1], [$n / 1$], [$2^0$],
  [2], [$n / 2$], [$2^1$],
  [3], [$n / 4$], [$2^2$],
  [4], [$n / 8$], [$2^3$],
  [⋮], [⋮], [⋮],
  [last], [$n / n = 1$ (`low == high == mid`)], [$n = 2^?$],
)

The last pass has denominator $n = 2^k$, so $k = log_2 n$, and the pass number is one more than the exponent: *$1 + log n$ passes*.

#analysis(
  vars: [Let $n$ represent the size of the list. \ Let $T(n)$ represent the number of operations needed for an unsuccessful binary search (worst case).],
  code: ```python
def binary_search(my_list, key):
    rc = -1                             # 1
    low = 0                             # 1
    high = len(my_list) - 1             # 3
    while rc == -1 and low <= high:     # 3(1 + log n)
        mid = (low + high) // 2         # 3(1 + log n)
        if key < my_list[mid]:          # 1(1 + log n)
            high = mid - 1              #   (skipped on the worst path)
        elif key > my_list[mid]:        # 1(1 + log n)
            low = mid + 1               # 2(1 + log n)
        else:
            rc = mid
    return rc                           # 1
```,
  expr: $T(n) = 1 + 1 + 3 + 10(1 + log n) + 1$,
  simplify: [#h(4pt) $T(n) = 10 + 10 log n + 6 = 10 log n + 16$],
  result: [The dominating term is $10 log n$. Therefore $T(n)$ is $O(log n)$.],
)

#key[
  Linear search: $O(n)$, works on any list. Binary search: $O(log n)$, needs a sorted list with constant-time indexing. For a million items that's about a million comparisons versus about 20.
]

#selftest[
  #q[Using the list `[4, 9, 15, 22, 28, 31, 40, 47, 53, 60]`, give the `mid` index checked on each pass when searching for 53, and the result.][`mid` = 4 (28, go right, `low` = 5), `mid` = 7 (47, go right, `low` = 8), `mid` = 8 (53, found). Returns 8.]
  #q[What two conditions must hold for binary search to work?][The list must be sorted, and accessing an element by its index must take constant time.]
  #q[In the worst case, why do we follow the `elif` path when counting the `if`/`elif`/`else`?][It has the most operations: both conditions are checked, then `low = mid + 1` does 2 more. The `if` path checks only one condition; the `else` path checks two but then does only 1.]
  #q[About how many passes does binary search need for an unsuccessful search on 1024 items? On 1 048 576 items?][$1 + log_2 1024 = 11$. $1 + log_2 2^20 = 21$.]
]

= Calling functions with known run times

Quiz questions often hide the details: "`g1` is $O(n)$ and `g2` is $O(n^2)$". You don't count inside them, you *use* their run times.

== Calls one after another

```python
def process(n):
    prepare(n)          # prepare is O(n):        about n operations
    compare_all(n)      # compare_all is O(n²):   about n² operations
```

$T(n) approx n + n^2$. The dominating term is $n^2$, so `process` is $O(n^2)$. Calls in sequence *add*, and the most expensive one wins.

== Calls inside a loop

```python
def lookups(n):
    for i in range(0, n):    # n + 1
        find(n)              # find is O(log n): about log n, done n times
```

$T(n) approx n + 1 + n log n$, so `lookups` is $O(n log n)$. A call inside a loop is *multiplied* by the number of iterations.

#table(
  columns: (1fr, auto),
  table.header[Situation][Run time],
  [call an $O(n)$ function, then an $O(n^2)$ function], [$O(n^2)$],
  [call an $O(log n)$ function, then an $O(n)$ function], [$O(n)$],
  [call an $O(n)$ function inside a loop that runs $n$ times], [$O(n^2)$],
  [call an $O(1)$ function inside a loop that runs $n$ times], [$O(n)$],
  [call an $O(log n)$ function inside a loop that runs $n$ times], [$O(n log n)$],
  [call an $O(n)$ function inside a loop that runs 10 times], [$O(n)$],
)

#trap[
  Calls are not "1 operation" unless the function is constant time. The notes make this point about C's `strlen()`: it walks the whole string, so it can't be counted as 1.
]

== Hidden loops in Python built-ins

Some single-line Python operations loop over the whole list behind the scenes. They are *not* 1 operation.

#table(
  columns: (auto, auto, 1fr),
  table.header[Operation][Cost][Note],
  [`len(my_list)`, `range(a, b)`, `my_list[i]`], [$O(1)$], [what the notes count as 1],
  [`my_list.append(x)`, `my_list.pop()`], [$O(1)$], [at the back of the list],
  [`x in my_list`], [$O(n)$], [checks the items one by one: a linear search],
  [`my_list.index(x)`, `my_list.count(x)`], [$O(n)$], [linear searches],
  [`my_list.insert(0, x)`, `my_list.pop(0)`], [$O(n)$], [every other item shifts over],
  [`sum(my_list)`, `max(my_list)`, `min(my_list)`], [$O(n)$], [visit every item],
  [`my_list[a:b]` (slice), `my_list.copy()`], [$O(b - a)$, $O(n)$], [copies items],
  [`sorted(my_list)`, `my_list.sort()`], [$O(n log n)$], [],
)

#compare(
  [```python
  for x in a:          # n
      if x in b:       # "1 operation"
          count += 1
  # "O(n)"
  ```],
  [```python
  for x in a:          # n
      if x in b:       # up to n each time
          count += 1
  # n × n: O(n²)
  ```],
)

#selftest[
  #q[`f(n)` calls `a(n)` which is $O(n log n)$, then `b(n)` which is $O(n)$. What is the run time of `f`?][$O(n log n)$: $n log n + n$, and $n log n$ dominates.]
  #q[`g(n)` runs `for i in range(0, n):` and calls `h(n)` (an $O(n)$ function) inside the loop. What is the run time of `g`?][$O(n^2)$: $n$ calls that each cost about $n$.]
  #q[Why is `if key in my_list:` not one operation?][`in` on a list searches it item by item, so it costs up to $n$ comparisons: $O(n)$.]
]

= Space complexity

Memory is analysed with the same notation, but you don't count operations. You count *how much memory the function creates*, as a function of $n$. Usually we only count *extra* memory beyond the input.

#table(
  columns: (1fr, auto),
  table.header[Code][Extra space],
  [`total_of(my_list)`: a few variables (`total`, `i`)], [$O(1)$],
  [`linear_search`, `binary_search`: `rc`, `low`, `high`, `mid`], [$O(1)$],
  [builds a new list with one item per input item], [$O(n)$],
  [builds an $n times n$ table (a list of $n$ lists of $n$)], [$O(n^2)$],
)

```python
def doubled(my_list):
    result = []                    # a new list...
    for x in my_list:
        result.append(x * 2)       # ...that grows to n items
    return result                  # time O(n), extra space O(n)
```

#key[
  Time and space are separate. A loop that runs $n$ times but only updates the same few variables is $O(n)$ time but $O(1)$ space. Running for longer does not by itself use more memory.
]

#selftest[
  #q[What is the extra space used by `factorial(n)` (section 6.2)?][$O(1)$: only `rc` and `i`, no matter how big $n$ is.]
  #q[True or false: an $O(n^2)$-time function always uses $O(n^2)$ memory.][False. Time and space are separate. A nested loop that only updates a counter is $O(n^2)$ time and $O(1)$ space.]
]

= Maths review

== Exponents and logarithms

#remember[
  $b^x = a$ #h(4pt) iff #h(4pt) $log_b a = x$. #h(1em) $log_b a$ is *the exponent you raise $b$ to, to get $a$*. \
  In computer science, *$log$ means $log_2$* unless it says otherwise.
]

#table(
  columns: 12 * (1fr,),
  table.header[$n$][1][2][4][8][16][32][64][128][256][512][1024],
  [$log_2 n$], [0], [1], [2], [3], [4], [5], [6], [7], [8], [9], [10],
)

Also worth knowing: $2^16 = 65 536$, $2^20 approx 1$ million ($log_2 approx 20$), $2^30 approx 1$ billion ($log_2 approx 30$).

#table(
  columns: (1fr, 1fr),
  table.header[Exponent rules][Log rules],
  [$x^a x^b = x^(a+b)$], [$log(a b) = log a + log b$],
  [$x^a / x^b = x^(a-b)$], [$log(a / b) = log a - log b$],
  [$(x^a)^b = x^(a b)$], [$log(a^b) = b log a$],
  [$x^a + x^a = 2x^a$ (*not* $x^(2a)$)], [$log 1 = 0$, #h(4pt) $log_2 2 = 1$],
  [$2^a + 2^a = 2^(a+1)$], [$log_b a = (log_c a) / (log_c b)$ (change of base)],
  [], [$log x < x$ for all $x > 0$],
)

Rounding: $ceil(2.3) = 3$ (ceiling, round up) and $floor(2.9) = 2$ (floor, round down).

== Sums (series)

$sum_(i=1)^n t_i = t_1 + t_2 + … + t_n$ is a loop that adds up $n$ terms: $i$ starts at the bottom value and goes up by 1 to the top value.

#table(
  columns: (1fr, 1fr),
  table.header[Sum][Where it shows up],
  [$sum_(i=1)^n i = 1 + 2 + … + n = (n(n+1))/2$], [triangular nested loops],
  [$sum_(i=0)^(n-1) i = 0 + 1 + … + (n - 1) = (n(n-1))/2$], [`range(0, i)` inside `range(0, n)`],
  [$sum_(i=1)^n c = c n$ #h(4pt) (adding a constant $n$ times)], [a constant-cost body run $n$ times],
  [$sum_(i=1)^n c f(i) = c sum_(i=1)^n f(i)$], [pulling a constant out of a sum],
  [$sum_(i=0)^n 2^i = 1 + 2 + 4 + … + 2^n = 2^(n+1) - 1$], [doubling work each step],
  [$sum_(i=0)^n a^i = (a^(n+1) - 1)/(a - 1)$], [geometric series (any ratio $a != 1$)],
  [$sum_(i=1)^n i^2 = (n(n+1)(2n+1))/6$], [rarely needed for Quiz 2],
)

#tip[
  Quick check of $(n(n+1))/2$: for $n = 4$, $1 + 2 + 3 + 4 = 10$ and $(4 dot 5)/2 = 10$. Always test a formula on a small $n$.
]

#selftest[
  #q[Evaluate: (a) $log_2 256$ (b) $log_2 1$ (c) $log_2 (2^13)$ (d) $log_2 (8 dot 32)$][(a) 8 (b) 0 (c) 13 (d) $3 + 5 = 8$.]
  #q[Evaluate $1 + 2 + … + 50$ and $0 + 1 + … + 9$.][$(50 dot 51)/2 = 1275$. $(10 dot 9)/2 = 45$.]
  #q[What is $1 + 2 + 4 + 8 + … + 512$?][$2^10 - 1 = 1023$ (the sum of $2^i$ for $i = 0..9$ is $2^(9+1) - 1$).]
]

= Quiz-style practice

Do these on paper with a timer, about 4 minutes each. Write all 5 steps for the full analysis.

#side(
```python
def a(n):
    x = 0
    for i in range(0, 25):
        x = x + i
    return x
```,
```python
def b(n):
    x = 0
    i = 1
    while i < n:
        x = x + 1
        i = i * 4
    return x
```,
```python
def c(n):
    x = 0
    i = n
    while i > 0:
        x = x + i
        i = i - 5
    return x
```,
)

#side(
```python
def run(n):
    build(n)
    for i in range(0, n):
        check(n)
```,
```python
def count_below(n):
    count = 0
    for i in range(0, n):
        for j in range(0, i):
            count = count + 1
    return count
```,
)

#selftest[
  #q[What is the run time of `a`, `b` and `c`, with respect to $n$?][(a) $O(1)$: always 25 iterations. (b) $O(log n)$: `i` is multiplied by 4, about $log_4 n$ iterations. (c) $O(n)$: `i` drops by 5, about $n/5$ iterations.]
  #q[`build(n)` is $O(n log n)$ and `check(n)` is $O(n)$. What is the run time of `run(n)`?][$O(n^2)$. `build` costs $n log n$, the loop costs $n times n = n^2$. $n log n + n^2$ is dominated by $n^2$.]
  #q[Do a full 5-step analysis of `count_below` with respect to $n$.][
    #analysis(
      vars: [Let $n$ represent the value passed in. Let $T(n)$ represent the number of operations `count_below(n)` performs.],
      code: ```python
count = 0                    # 1
for i in range(0, n):        # n + 1
    for j in range(0, i):    # n(n - 1)/2 + n
                             #   0 + 1 + ... + (n-1) iterations, + n range() calls
        count = count + 1    # 2 · n(n - 1)/2
return count                 # 1
```,
      expr: $T(n) = 1 + (n + 1) + ((n(n - 1))/2 + n) + 2 dot (n(n - 1))/2 + 1$,
      simplify: [#h(4pt) $T(n) = 1 + n + 1 + n^2/2 - n/2 + n + n^2 - n + 1 = 3/2 n^2 + 1/2 n + 3$],
      result: [Therefore $T(n)$ is $O(n^2)$.],
    )
  ]
  #q[$T(n) = 4n^2 + 3n + 2$. Prove that $T(n)$ is $O(n^2)$.][For $n >= 1$: $4n^2 + 3n + 2 <= 4n^2 + 3n^2 + 2n^2 = 9n^2$. So $c = 9$ and $n_0 = 1$ satisfy $T(n) <= c n^2$ for all $n >= n_0$.]
  #q[A student analyses a loop `i = 1; while i < n: i = i + i` and writes $O(n)$. Are they right?][No. `i + i` is `2 * i`: the variable doubles each pass, so it runs $log_2 n$ times: $O(log n)$.]
]

#summary[
#table(
  columns: (auto, 1fr),
  table.header[Concept][Remember],
  [Why analyse], [Timing depends on machine, language, load and input. Analysis gives a formula $T(n)$ and its growth rate. It answers "how much *more* for more data".],
  [Resources], [Time = number of operations (all assumed equal cost). Memory = variables and data created.],
  [Growth order], [$1 < log n < n < n log n < n^2 < n^3 < 2^n$],
  [Count 1 for], [`=` `+=` `+ - * / // % **` `== != < <= > >=` `and or not`, each function call (`len`, `range`, `print`), `return`. Not `[]`, `else`, `def`.],
  [`for` line], [`range(a, b)`: $(b - a)$ iterations $+ 1$ (range) $+ 1$ per op or call in the brackets. `range(2, n + 1)` → $(n - 1) + 1 + 1$],
  [Body lines], [(ops on the line) × (times it runs)],
  [`while` line], [(ops in the condition) × (iterations), like the notes. Find iterations from start, update, stop.],
  [`if/elif/else`], [Worst case: follow the path with the most operations.],
  [Iterations], [$plus.minus$ constant → $n/k$ (linear). $times$ or $div$ 2 → $log_2 n$. Nested → multiply. Sequential → add. `range(i, n)` inside `range(0, n)` → $(n(n+1))/2$.],
  [5 steps], [1 Let $n$…, let $T(n)$… · 2 counts as comments · 3 $T(n) =$ sum · 4 simplify · 5 "$T(n)$ is $O(…)$"],
  [Big-O], [$T(n) <= c dot f(n)$ for all $n >= n_0$ (upper bound). Ω: $>=$ (lower). Θ: both. o: $O$ but not Θ.],
  [Drop constants], [Lower terms vanish as $n$ grows; $c$ in the definition absorbs multipliers; never write $O(3n)$.],
  [Cases], [Best / worst / average are different $T(n)$s. Big-O ≠ worst case. Default: analyse the worst case and say so.],
  [Linear search], [Worst (not found): $T(n) = 2n + 3$, $O(n)$. Average $n + 3$, $O(n)$. Best $O(1)$.],
  [Binary search], [Sorted + O(1) indexing. $1 + log n$ passes × 10 ops: $T(n) = 10 log n + 16$, $O(log n)$.],
  [Known calls], [In sequence: add (biggest wins). In a loop: multiply. `x in list`, `.index`, `max`, `sum` are $O(n)$.],
  [Space], [Extra memory created: a few variables $O(1)$, a new list of $n$ $O(n)$, an $n times n$ table $O(n^2)$.],
  [Maths], [$log_2 1024 = 10$, $log(a b) = log a + log b$, $log a^b = b log a$, $sum i = (n(n+1))/2$, $sum_(i=0)^n 2^i = 2^(n+1) - 1$],
)
]
