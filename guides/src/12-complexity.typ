#import "template.typ": *

#show: guide.with(
  title: "Complexity Theory",
  subtitle: "Decision problems, the halting problem, tractable vs intractable, P, NP, NP-complete and NP-hard",
  accent: c-unit-c,
  assessment: "Final",
  intro: callout("The test format", c-key)[
    The final is on paper, worth 30%. Complexity theory shows up as *short-answer theory*: define P and NP, say how NP-complete differs from NP-hard, or answer *"Is it possible to write a program that checks any program for infinite loops?"* with the reasoning. Nothing about it is on the reference sheet, so the definitions in the ✎ boxes are worth memorizing word for word.

    #text(size: 8.5pt, fill: c-muted)[Adapted in part from the Seneca DSA course notes (CC BY 2.5 Canada), rewritten with new examples.]
  ],
)

#let keep(body) = block(breakable: false, width: 100%, body)
#show heading: it => block(sticky: true, it)

// Euler diagram of the complexity classes. pnp: true draws the "P = NP" world.
#let classes(pnp: false) = cetz.canvas(length: 1cm, {
  import cetz.draw: *
  let lab(p, t, col: c-slate) = content(p, text(font: ("Avenir Next", "Helvetica Neue", "Helvetica"), size: 8pt, weight: "bold", fill: col, t))
  // NP-hard: the region at the top
  rect((-2.6, 0.9), (2.6, 3.1), radius: 0.5, fill: c-cinnamon.lighten(55%), stroke: 0.8pt + c-cinnamon-ink)
  lab((0, 2.75), "NP-hard", col: c-cinnamon-ink)
  if not pnp {
    circle((0, 0), radius: (2.1, 1.6), fill: c-sulphur.lighten(30%), stroke: 0.9pt + c-slate)
    lab((0, -1.25), "NP")
    circle((0, -0.35), radius: (1.0, 0.7), fill: c-olive.lighten(65%), stroke: 0.8pt + c-olive-ink)
    lab((0, -0.35), "P", col: c-olive-ink)
    // NP-complete = NP ∩ NP-hard
    rect((-1.55, 0.9), (1.55, 1.42), radius: 0.15, fill: c-cinnamon.lighten(20%), stroke: 0.7pt + c-cinnamon-ink)
    lab((0, 1.16), "NP-complete", col: c-slate)
  } else {
    circle((0, 0), radius: (2.1, 1.6), fill: c-olive.lighten(65%), stroke: 0.9pt + c-olive-ink)
    lab((0, -0.4), "P = NP = NP-complete", col: c-olive-ink)
    rect((-1.55, 0.9), (1.55, 1.42), radius: 0.15, fill: c-cinnamon.lighten(20%), stroke: 0.7pt + c-cinnamon-ink)
    lab((0, 1.16), "(NP-complete)", col: c-slate)
  }
})

= What complexity theory is

All term long we've asked "how fast is *this algorithm*?" Complexity theory asks a bigger question: "how hard is *this problem*?" It sorts problems into *classes* by how many resources (time or memory) the *best possible* solution needs.

- An *algorithm* is one particular solution. Bubble sort is $O(n^2)$.
- A *problem* is the task itself. Sorting can be done in $O(n log n)$, so the problem of sorting is "easy" even though bubble sort is slow.

== Decision problems

The classes in this course are defined for *decision problems*: problems whose answer, for any input, is just *yes* or *no*. Those are the simplest possible answers, which makes problems easy to compare.

#table(
  columns: (1fr, 1fr),
  table.header[Everyday version][Decision version (yes / no)],
  [Find the shortest path from A to F.], [Is there a path from A to F of total weight at most 20?],
  [Find a minimum spanning tree.], [Does the graph have a spanning tree of weight at most 50?],
  [Search a list for 42.], [Is 42 in this list?],
  [Colour a map with as few colours as possible.], [Can this map be coloured with 3 colours so neighbours differ?],
)

#tip[Turning "find the best" into "is there one at least this good?" gives a decision problem. If you can answer the yes/no question quickly, you can usually find the best answer quickly too.]

#selftest[
  #q[What does complexity theory classify, and by what?][It classifies *problems* (not single algorithms) by the resources (time or space) their best solution needs.]
  #q[What is a decision problem? Give one example.][A problem whose answer for every input is yes or no. E.g. "Is there a path from A to B of weight at most 10?" or "Is this list sorted?"]
]

= Undecidable problems: the halting problem

Some problems are not just slow. They *cannot be solved by any program at all*. These are *undecidable*.

The famous one is the *halting problem*:

#keep(remember[*The halting problem:* is it possible to write a program that takes *any* program as input and decides whether that program gets stuck in an infinite loop? *No.* It's undecidable.])

== The proof idea (proof by contradiction)

Suppose someone *did* write such a checker. Build a program on top of it, called `InfiniteCheck`, that does the *opposite* of what it detects:

- If the program it is given *gets stuck* in an infinite loop, `InfiniteCheck` prints "program stuck" and *terminates*.
- If the program it is given *terminates*, `InfiniteCheck` goes into an *infinite loop*.

```python
def infinite_check(program):
    if would_loop_forever(program, program):  # the imaginary perfect checker
        print("program stuck")
        return                                 # the input loops, so we stop
    else:
        while True:                            # the input stops, so we loop
            pass
```

Now give `InfiniteCheck` *itself* as its input:

#table(
  columns: (1fr, 1fr),
  table.header[If `InfiniteCheck` gets stuck in a loop…][If `InfiniteCheck` terminates…],
  […then by its own rules it must *terminate*.], […then by its own rules it must get *stuck* in a loop.],
)

Both cases contradict themselves. So the assumption was wrong: *no such checker can exist*.

#trap[The answer is not "it would be too slow" or "nobody has found one yet". It's *impossible*, for every program and every computer. Specific programs can be checked (a `for` loop over a list clearly stops); what can't exist is a checker that works for *all* programs.]

#selftest[
  #q[Is it possible to write a program that can check any program for infinite loops? Explain.][No. Assume a checker exists. Build `InfiniteCheck`: if its input loops, it terminates; if its input terminates, it loops forever. Run `InfiniteCheck` on itself: if it loops, it terminates; if it terminates, it loops. That's a contradiction, so the checker can't exist. The halting problem is undecidable.]
  #q[What does "undecidable" mean?][No program can solve the problem (give the right yes/no answer) for every input, no matter how much time it is given.]
]

= Tractable vs intractable

Among problems that *can* be solved, we separate the ones we can solve in reasonable time from the ones we can't.

- *Polynomial time* means $O(n^c)$ for some constant $c$: $n$, $n log n$ (it's below $n^2$), $n^2$, $n^3$, … all count. Matrix multiplication done the simple way is polynomial even though it's not linear.
- *Tractable* problems have a polynomial-time solution. *Intractable* problems have no known polynomial-time solution; the best known algorithms are exponential, like $O(2^n)$ or $O(n!)$.

#side(
  fig(growth(only: ("n", "n^2", "2^n")), caption: [$2^n$ leaves $n^2$ behind almost at once]),
  table(
    columns: (auto, auto, auto),
    table.header[$n$][$n^2$][$2^n$],
    [10], [100], [1,024],
    [20], [400], [about 1 million],
    [50], [2,500], [about $10^15$],
    [100], [10,000], [about $10^30$],
  ),
)

At a billion operations a second, $2^(100)$ steps takes far longer than the age of the universe, while $100^2$ takes 10 microseconds. Faster computers don't rescue exponential algorithms: doubling the speed only lets $n$ grow by 1.

#selftest[
  #q[What is polynomial time? Is $O(n log n)$ polynomial?][$O(n^c)$ for some constant $c$. Yes: $n log n <= n^2$.]
  #q[What makes a problem intractable?][No polynomial-time algorithm is known for it; the best known solutions take exponential (or worse) time, so only small inputs can be solved in practice.]
]

= P and NP

== P

#keep(remember[*P* is the class of decision problems that can be *solved* in polynomial time.])

Most of this course is in P: searching, sorting, "is there a path from A to B?", shortest paths with Dijkstra, minimum spanning trees with Kruskal or Prim, BST search.

== NP

"Hard" problems doesn't mean impossible ones like the halting problem. It means problems we *can* solve, but no *good* (polynomial) solution is known.

#keep(remember[A problem is in *NP* if, given a proposed "yes" answer, we can *verify* that it is correct in polynomial time. You don't have to *find* the answer in polynomial time, only *check* one.])

NP stands for *non-deterministic polynomial time*. A non-deterministic machine has a choice of action after each instruction, and if any choice leads to a solution, it always picks that choice. Such a machine would "guess" the right answer and then only need to check it, which is the "verify in polynomial time" idea.

*Example: subset sum.* "Do some of the numbers 3, 34, 4, 12, 5, 2 add up to exactly 9?"

- *Finding* a subset: the obvious way tries all $2^n$ subsets.
- *Checking* a proposed subset, say $\{4, 5\}$: add them up, $4 + 5 = 9$. That's $O(n)$. So subset sum is in NP.

Other NP problems: the travelling salesman (is there a tour of all cities with total length at most $k$?), graph colouring with 3 colours, Sudoku, Boolean satisfiability (SAT).

#key[*Every problem in P is also in NP.* If you can *solve* it in polynomial time, you can *check* an answer in polynomial time: just solve it again and compare.]

#selftest[
  #q[Define P and NP.][P: decision problems that can be *solved* in polynomial time. NP: decision problems where a proposed "yes" answer can be *verified* in polynomial time.]
  #q[Why is every P problem also an NP problem?][If you can solve the problem in polynomial time, you can verify a proposed answer in polynomial time by solving it yourself and comparing.]
  #q[Explain why "is there a route visiting all 10 cities with total length at most 500 km?" is in NP.][Given a proposed route, you check it visits every city once and add up its lengths: polynomial time. Finding such a route may require trying a huge number of orderings, but checking one is fast.]
]

= NP-complete, NP-hard and reductions

== Reductions

A *reduction* translates one problem into another. "A reduces to B in polynomial time" means: you can turn any input of A into an input of B, and B's answer back into A's answer, with only polynomial extra work. Then any fast solution for B gives a fast solution for A, so *B is at least as hard as A*.

#flow[an input for problem A][translate (polynomial time)][solve problem B][translate the answer back]

== NP-complete

#keep(remember[A problem is *NP-complete* if it is *in NP* and *every* problem in NP can be reduced to it (mapped to it and back) in polynomial time.])

NP-complete problems are the *hardest problems in NP*. SAT, subset sum, 3-colouring and travelling salesman (decision version) are all NP-complete. They're all equally hard: solve *one* of them in polynomial time and, through reductions, you've solved *every* NP problem in polynomial time.

== NP-hard

#keep(remember[A problem is *NP-hard* if every NP problem can be reduced to it in polynomial time, but it does *not* need to be in NP: a solution doesn't have to be verifiable in polynomial time.])

So NP-hard means "at least as hard as NP-complete". Examples:

- the *optimization* version of travelling salesman ("find the *shortest* tour"): there's no quick way to check that a given tour is the shortest;
- the halting problem: it's not even decidable, let alone in NP.

#table(
  columns: (auto, auto, auto),
  table.header[Class][Every NP problem reduces to it?][Must it be in NP?],
  [NP], [no], [yes (by definition)],
  [NP-complete], [*yes*], [*yes*],
  [NP-hard], [*yes*], [*no*],
)

#trap[NP does *not* mean "not polynomial". It means *non-deterministic* polynomial. Every problem in P is in NP.]

#selftest[
  #q[What's the difference between NP-complete and NP-hard?][Both: every NP problem reduces to them in polynomial time. NP-complete problems must also be *in NP* (answers verifiable in polynomial time). NP-hard problems need not be in NP, e.g. the halting problem.]
  #q[If someone found a polynomial-time algorithm for one NP-complete problem, what would follow?][Every NP problem reduces to it in polynomial time, so every NP problem could be solved in polynomial time: P = NP.]
  #q[What does it mean for problem A to reduce to problem B?][You can translate any instance of A into an instance of B (and B's answer back) in polynomial time, so a fast solution to B gives a fast solution to A. B is at least as hard as A.]
]

= P vs NP

Is every problem that can be *verified* in polynomial time also *solvable* in polynomial time? Nobody knows. *P vs NP* is one of the seven Millennium Prize Problems, with a \$1,000,000 prize.

#side(
  fig(classes(), caption: [If P ≠ NP: some problems are quick to check but not quick to solve]),
  fig(classes(pnp: true), caption: [If P = NP: everything quick to check is quick to solve]),
)

Most computer scientists believe P ≠ NP (the left picture), but it has never been proved. A lot rests on it: much of modern encryption assumes certain problems are hard to solve even though answers are easy to check.

#selftest[
  #q[State the P vs NP question in one sentence.][Is every problem whose solutions can be verified in polynomial time also solvable in polynomial time?]
  #q[Draw the class diagram for the case P ≠ NP.][P inside NP; NP-complete is the part of NP that overlaps NP-hard; NP-hard extends outside NP. (See the left diagram in this section.)]
]

#summary[
#table(
  columns: (auto, 1fr),
  table.header[Concept][Remember],
  [Complexity theory], [Classifies *problems* by the resources (time, space) their best solution needs.],
  [Decision problem], [Answer is yes or no for every input.],
  [Undecidable], [No program can solve it for every input. Example: the halting problem.],
  [Halting problem], [No program can detect infinite loops in all programs. Proof: `InfiniteCheck` loops if its input stops, stops if its input loops; run it on itself → contradiction.],
  [Polynomial time], [$O(n^c)$, $c$ constant. $n$, $n log n$, $n^2$, $n^3$ all count. $2^n$, $n!$ don't.],
  [Tractable / intractable], [Polynomial-time solution exists / no polynomial-time solution known (exponential).],
  [P], [*Solvable* in polynomial time. Sorting, searching, Dijkstra, MST.],
  [NP], [A "yes" answer can be *verified* in polynomial time. Non-deterministic polynomial. P ⊆ NP.],
  [Reduction], [Map problem A to B and back in polynomial time → B at least as hard as A.],
  [NP-complete], [In NP *and* every NP problem reduces to it. SAT, subset sum, 3-colouring, TSP (decision).],
  [NP-hard], [Every NP problem reduces to it; need *not* be in NP. TSP (optimization), halting problem.],
  [P vs NP], [Open Millennium Prize problem. One NP-complete problem in P → P = NP.],
)
]
