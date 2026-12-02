#import "template.typ": *

#show: guide.with(
  title: "Recursion",
  subtitle: "Base cases, the run-time stack, writing recursive functions, and analysing them with recurrences",
  accent: c-unit-a,
  assessment: "Quiz 3",
  intro: callout("The quiz", c-key)[
    Quiz 3 is on paper, about 20 minutes, pencil only. Expect three kinds of question: *"what does this recursive function print or return?"*, *"write this function recursively"* (often with a wrapper and a helper), and *"analyse this recursive function"* (write $T(n)$ as a recurrence, expand it, find the closed form and the Big-O). The reference sheet gives you the 5 analysis steps and the growth-rate curves. It does *not* give you any recursive code or recurrences: those you must know. Searching and sorting are in their own guide (04).

    #text(size: 8.5pt, fill: c-muted)[Adapted in part from the Seneca DSA course notes (#link("https://seneca-ictoer.github.io/data-structures-and-algorithms/")[seneca-ictoer.github.io/data-structures-and-algorithms]), licensed CC BY 2.5 Canada. The notes show their examples in C++; this guide shows the same ideas in Python.]
  ],
)

// a run-time stack snapshot: frames listed bottom (oldest) to top (newest)
#let frames(..items) = stackdiag(items.pos(), w: 3.3, h: 0.5, label: "top")

= What recursion is

A *recursive function* is a function that calls itself. Recursion is a way of stating a problem *in terms of itself*: you take one small step, and what is left is a smaller copy of the same problem.

```python
def countdown(n):
    if n == 0:              # base case: nothing left to do
        print("liftoff")
    else:                   # recursive case
        print(n)            # one small step...
        countdown(n - 1)    # ...then the same problem, one smaller
```

`countdown(3)` prints `3`, `2`, `1`, `liftoff`. The function never loops. It calls itself with a smaller number until it reaches 0.

== Base case and recursive case

The notes say there are two things you must state for every recursive function:

#table(
  columns: (auto, 1fr),
  table.header[Part][What it is],
  [*Base case* (the "easy case")], [The argument values where the answer is so simple you can just return it (or do one very simple calculation). *No recursive call happens here.*],
  [*Recursive case*], [Every other argument. Take a small step, then call the function itself on a *smaller* problem, one that is closer to the base case.],
)

#key[
  A recursive function is correct when (1) every base case returns the right answer, (2) every recursive call is on a smaller problem that eventually *reaches* a base case, and (3) the recursive case correctly builds the answer from the smaller answer.
]

== Factorial: the course's first example

$n! = n times (n-1) times (n-2) times dots times 2 times 1$. By definition $0! = 1$, and $1! = 1$ too. Look at $5!$ and $4!$:

$ 5! = 5 times underbrace(4 times 3 times 2 times 1, 4!) = 5 times 4! $

So in general $n! = n times (n-1)!$. That is the recursive case. Any $n <= 1$ is a base case with the answer 1. Here is the notes' version, written in Python:

```python
def factorial(n):
    rc = 1                          # base case result
    if n > 1:                       # if n > 1 we have the recursive case
        rc = n * factorial(n - 1)   # rc is n * (n-1)!
    return rc
```

The same function is often written with the base case first. Both are correct and both are used in this course:

```python
def factorial(n):
    if n <= 1:                      # base case
        return 1
    return n * factorial(n - 1)     # recursive case
```

#table(
  columns: (auto, auto, 1fr),
  table.header[Problem][Base case][Recursive case],
  [$n!$], [`n <= 1` → `1`], [`n * factorial(n - 1)`],
  [$1 + 2 + dots + n$], [`n == 0` → `0`], [`n + sum_to(n - 1)`],
  [$x^n$], [`n == 0` → `1`], [`x * power(x, n - 1)`],
  [digits of a number], [`n < 10` → `1`], [`1 + num_digits(n // 10)`],
  [sum of digits], [`n < 10` → `n`], [`n % 10 + digit_sum(n // 10)`],
)

== Thinking recursively: trust the call

The notes joke that "recursion works by magic". The useful idea behind the joke: when you write the recursive case, *assume the function already works* for smaller inputs. Don't trace every call in your head. To write `factorial(n)`, assume `factorial(n - 1)` already returns $(n-1)!$ correctly. Then all you need is `n * factorial(n - 1)`. The base case is what makes that assumption true, because it guarantees the smallest inputs work.

#tip[
  When you write a recursive function on paper, write the *base case first*, then the recursive case. Then check one tiny input by hand (`n = 0`, `n = 1`, an empty string) before you move on.
]

#trap[
  *No base case, or a recursive case that doesn't get closer to it*, means the function calls itself forever. In Python this crashes with `RecursionError: maximum recursion depth exceeded`.
  #compare(
    ```python
    def sum_to(n):
        # no base case: never stops
        return n + sum_to(n - 1)
    ```,
    ```python
    def sum_to(n):
        if n == 0:     # base case
            return 0
        return n + sum_to(n - 1)
    ```,
  )
]

#selftest[
  #q[What are the two parts every recursive function needs? Say what each one does.][A *base case*: an input whose answer is simple enough to return directly, with no recursive call. A *recursive case*: take a small step and call the function on a smaller problem that moves toward the base case.]
  #q[In the notes' `factorial`, which values of `n` are base cases, and what is returned for them?][Any `n <= 1` (so 0 and 1). `rc` stays 1 and 1 is returned.]
  #q[What happens when you call this function? #h(2pt) `def f(n): return f(n - 1) + 1`][It never reaches a base case (it has none), so it keeps calling itself until Python raises `RecursionError: maximum recursion depth exceeded`.]
  #q[Write `power(x, n)` recursively. It returns $x^n$ for a whole number $n >= 0$. Don't use `**`.][
    ```python
    def power(x, n):
        if n == 0:
            return 1
        return x * power(x, n - 1)
    ```
  ]
]

= How recursion works: the run-time stack

== The run-time stack

The *run-time stack* is how a running program stores function calls and their local variables. The notes compare it to a *stack of plates*:

- Each time a function is *called*, a new plate (a *frame*) is put on top. The function's parameters and local variables live on that plate.
- Only the *top* frame's variables can be used. The caller's variables are still there, on the plate below, but out of reach.
- When a function *returns*, its plate is taken off (popped). Control goes back to the caller, *exactly where it left off*, and the caller's variables are usable again.

#key[
  Every call gets its *own copy* of its parameters and local variables. In `factorial(4)`, the `n` and `rc` of `factorial(4)` are different variables from the `n` and `rc` of `factorial(3)`. Changing one has no effect on the others.
]

== Tracing `factorial(4)` frame by frame

```python
def factorial(n):
    rc = 1
    if n > 1:
        rc = n * factorial(n - 1)
    return rc

x = factorial(4)
```

*Going down (calls push frames).* `factorial(4)` has `n = 4`. The `if` is true, so it must call `factorial(3)` to finish its line, and so on, until `factorial(1)`, where the `if` is false.

#fig(
  side(
    frames("main  x = ?", "factorial  n=4  rc=1"),
    frames("main  x = ?", "factorial  n=4  rc=1", "factorial  n=3  rc=1"),
    frames("main  x = ?", "factorial  n=4  rc=1", "factorial  n=3  rc=1", "factorial  n=2  rc=1"),
    frames("main  x = ?", "factorial  n=4  rc=1", "factorial  n=3  rc=1", "factorial  n=2  rc=1", "factorial  n=1  rc=1"),
    gutter: 1pt,
  ),
  caption: [Each call pushes a new frame. Four `factorial` frames are on the stack at the deepest point. Each has its own `n` and `rc`.],
)

*Coming back up (returns pop frames).* `factorial(1)` returns 1 and is popped. `factorial(2)` can now finish its line: `rc = 2 * 1 = 2`. It returns 2 and is popped, and so on.

#fig(
  side(
    frames("main  x = ?", "factorial  n=4  rc=1", "factorial  n=3  rc=1", "factorial  n=2  rc=2"),
    frames("main  x = ?", "factorial  n=4  rc=1", "factorial  n=3  rc=6"),
    frames("main  x = ?", "factorial  n=4  rc=24"),
    frames("main  x = 24"),
    gutter: 1pt,
  ),
  caption: [`factorial(1)` returned 1 → `factorial(2)` sets `rc = 2` → returns 2 → `factorial(3)` sets `rc = 6` → … → `x = 24`.],
)

On paper, an indented *call trace* shows the same thing more quickly. Indent one level per call, and write each return value as you come back out:

```text
factorial(4)
    factorial(3)
        factorial(2)
            factorial(1)        returns 1      (base case)
        rc = 2 * 1 = 2          returns 2
    rc = 3 * 2 = 6              returns 6
rc = 4 * 6 = 24                 returns 24
```

#remember[
  The multiplication `n * factorial(n - 1)` cannot happen until `factorial(n - 1)` has *returned*. So the calls go all the way *down* to the base case first, and the actual work (`4 * 6`, `3 * 2`, …) happens on the way back *up*.
]

== Recursion trees

A *recursion tree* draws each call as a box and the calls it makes as its children. Write each return value next to its box. When a function calls itself only once, the "tree" is a straight chain. When it calls itself twice, it branches.

#fig(
  side(
    ntree(((v: "factorial(4)", note: "24"), ((v: "factorial(3)", note: "6"), ((v: "factorial(2)", note: "2"), (v: "factorial(1)", note: "1", c: "hl")))), box: true, w: 2.1, dy: 0.9),
    ntree(((v: "fib(4)", note: "3"), ((v: "fib(3)", note: "2"), ((v: "fib(2)", note: "1"), (v: "fib(1)", c: "hl"), (v: "fib(0)", c: "hl")), (v: "fib(1)", c: "hl")), ((v: "fib(2)", note: "1"), (v: "fib(1)", c: "hl"), (v: "fib(0)", c: "hl"))), box: true, w: 1.15, dx: 1.35, dy: 0.9),
  ),
  caption: [Left: one call per level (a chain). Right: `fib` calls itself twice, so the tree branches. Base cases are highlighted. Small numbers are return values.],
)

```python
def fib(n):
    if n <= 1:                       # base cases: fib(0) = 0, fib(1) = 1
        return n
    return fib(n - 1) + fib(n - 2)   # two recursive calls
```

#tip[
  Draw a recursion tree whenever a function calls itself *more than once*. Calls run *depth first, left to right*: `fib(4)` calls `fib(3)`, which must *completely finish* (its whole subtree) before `fib(4)` makes its second call, `fib(2)`.
]

== Before or after the call: the order of output

This is the most common trace question. Code *before* the recursive call runs on the way *down*, in call order. Code *after* the recursive call runs on the way back *up*, in reverse order.

#side(
  [
    ```python
    def count_down(n):
        if n == 0:
            return
        print(n)          # BEFORE the call
        count_down(n - 1)

    count_down(3)
    ```
    ```text
    3
    2
    1
    ```
  ],
  [
    ```python
    def count_up(n):
        if n == 0:
            return
        count_up(n - 1)
        print(n)          # AFTER the call

    count_up(3)
    ```
    ```text
    1
    2
    3
    ```
  ],
)

In `count_up(3)`, the `print(3)` is waiting on the stack while `count_up(2)` runs. `count_up(2)` is waiting for `count_up(1)`. Only after `count_up(0)` returns does anything print: first `1`, then `2`, then `3`.

When there is code on *both* sides of the call, you get a "there and back" pattern:

```python
def show(n):
    if n > 0:
        print("down", n)
        show(n - 1)
        print("up", n)

show(3)
```
```text
down 3
down 2
down 1
up 1
up 2
up 3
```

With *two* calls, follow the recursion tree depth first. Each call prints *between* its two calls:

#side(
  [
    ```python
    def tree(n):
        if n == 0:
            return
        tree(n - 1)
        print(n, end=" ")
        tree(n - 1)

    tree(3)
    ```
    ```text
    1 2 1 3 1 2 1
    ```
  ],
  ntree(("tree(3)", ("tree(2)", "tree(1)", "tree(1)"), ("tree(2)", "tree(1)", "tree(1)")), box: true, w: 1.25, dx: 1.4, dy: 0.95),
)

#trap[
  Students often print `3 2 1` for `count_up(3)` because "3 is called first". Being *called* first is not the same as *printing* first. If the `print` comes after the call, the deepest call prints first.
]

== Building the answer on the way back up

Return values work the same way. The `+` in `n + sum_to(n - 1)` waits until the call returns:

```text
sum_to(3) = 3 + sum_to(2)
          = 3 + (2 + sum_to(1))
          = 3 + (2 + (1 + sum_to(0)))
          = 3 + (2 + (1 + 0))          base case reached
          = 6                          additions done on the way back up
```

#selftest[
  #q[What does `count_down(4)` print if the two lines inside the function are swapped (call first, then `print`)?][`1 2 3 4`, one per line. The print happens after the call returns, so the deepest call (`n = 1`) prints first.]
  #q[What does this print?
    ```python
    def f(n):
        if n <= 0:
            return 0
        return n + f(n - 2)
    print(f(7))
    ```
  ][`16`. $7 + 5 + 3 + 1 + 0$.]
  #q[What does this print?
    ```python
    def g(word, i):
        if i == len(word):
            return ""
        return g(word, i + 1) + word[i]
    print(g("abc", 0))
    ```
  ][`cba`. Each call adds its own letter *after* the result of the deeper call, so the last letter ends up first.]
  #q[How many frames for `factorial` are on the run-time stack at the deepest point of `factorial(6)` (notes' version)?][6: `factorial(6)`, `(5)`, `(4)`, `(3)`, `(2)`, `(1)`. (Plus the frame of whatever called it.)]
  #q[Draw the recursion tree for `fib(3)`. How many calls are made in total?][`fib(3)` → `fib(2)` and `fib(1)`. `fib(2)` → `fib(1)` and `fib(0)`. 5 calls in total. The result is 2.]
  #q[In `show(2)` (above), what is printed? Write the output.][`down 2`, `down 1`, `up 1`, `up 2`, one per line.]
]

= Writing recursive functions

== The recipe

+ *Base case.* What input is so simple that you can just return the answer? Usually: 0, 1, an empty string or list, an index that has reached the end, or `low > high`.
+ *Recursive case.* Take *one small step* (one number, one character, one element), and let a recursive call do the rest on a *smaller* input.
+ *Check.* Does every recursive call move toward a base case? Does every path `return` a value (if the function should return one)? Does a tiny input work?

== Numbers

```python
def power(x, n):                    # x to the power n, n >= 0
    if n == 0:
        return 1
    return x * power(x, n - 1)

def digit_sum(n):                   # digit_sum(4096) is 4 + 0 + 9 + 6 = 19
    if n < 10:
        return n
    return n % 10 + digit_sum(n // 10)

def num_digits(n):                  # num_digits(4096) is 4
    if n < 10:
        return 1
    return 1 + num_digits(n // 10)
```

`n % 10` is the last digit and `n // 10` removes it, so `digit_sum` and `num_digits` peel off one digit per call.

== Lists and strings: the wrapper + helper pattern

To work through a list recursively, each call must know *where it is*. The neat way is an *index* parameter. But the user should be able to call `list_sum(my_list)` without passing a starting index. So the course splits the work in two:

- a *wrapper*: the public function with the simple signature. It does no real work. It calls the helper with the starting values of the extra parameters, and returns what the helper returns.
- a *helper*: the recursive function. It has the extra parameters (an index, or `low` and `high`, or a subtree) and does the real work.

```python
def list_sum(my_list):                       # wrapper: what the user calls
    return recursive_list_sum(my_list, 0)    # start at index 0

def recursive_list_sum(my_list, i):          # helper: does the work
    if i == len(my_list):                    # base case: past the end, nothing left
        return 0
    return my_list[i] + recursive_list_sum(my_list, i + 1)
```

#key[
  The *size of the problem* in the helper is not `len(my_list)`, it is *how much is left*: `len(my_list) - i`. Each call adds 1 to `i`, so the problem shrinks by one each time, until `i == len(my_list)` (nothing left).
]

The same pattern, with a different base case and step:

```python
def count(my_list, value):                   # how many times value appears
    return recursive_count(my_list, value, 0)

def recursive_count(my_list, value, i):
    if i == len(my_list):
        return 0
    if my_list[i] == value:
        return 1 + recursive_count(my_list, value, i + 1)
    return recursive_count(my_list, value, i + 1)

def linear_search(my_list, key):             # first index of key, or -1
    return recursive_linear_search(my_list, key, 0)

def recursive_linear_search(my_list, key, i):
    if i == len(my_list):                    # base case 1: ran out, not found
        return -1
    if my_list[i] == key:                    # base case 2: found it
        return i
    return recursive_linear_search(my_list, key, i + 1)
```

#tip[
  A recursive search often has *two* base cases: "found it" and "nothing left to look at". The notes' recursive BST search is the same: an empty subtree, or the value is in the root.
]

== Palindrome with two indexes

A *palindrome* reads the same forwards and backwards: `noon`, `racecar`, `a`, and the empty string are palindromes. `table` is not. Use two indexes, `left` at the start and `right` at the end, and move them toward each other.

#fig(
  side(
    arr(("r", "a", "c", "e", "c", "a", "r"), hl: (0, 6), ptrs: ((0, "left"), (6, "right"))),
    arr(("r", "a", "c", "e", "c", "a", "r"), hl: (1, 5), ptrs: ((1, "left"), (5, "right"))),
    arr(("r", "a", "c", "e", "c", "a", "r"), hl: (3,), ptrs: ((3, "left = right"),)),
  ),
  caption: [Call 1 compares `r`/`r`, call 2 compares `a`/`a`, call 3 compares `c`/`c` (not drawn), and call 4 has `left >= right`: the base case, return `True`.],
)

```python
def is_palindrome(word):                            # wrapper
    return check_palindrome(word, 0, len(word) - 1)

def check_palindrome(word, left, right):            # helper
    if left >= right:                    # base case: 0 or 1 characters left
        return True
    if word[left] != word[right]:        # base case: a mismatch
        return False
    return check_palindrome(word, left + 1, right - 1)
```

#trap[
  - Forgetting the `return` in front of the recursive call: `check_palindrome(word, left + 1, right - 1)` on its own computes the answer and then throws it away. The function returns `None`.
  - Using `left == right` as the only base case. With an even length (`noon`) the indexes *cross* (`left = 2, right = 1`) without ever being equal. Use `left >= right`.
]

== Reversing a string

```python
def reverse(word):                                # wrapper
    return recursive_reverse(word, len(word) - 1)

def recursive_reverse(word, i):                   # i = index of the next letter to take
    if i < 0:                                     # base case: no letters left
        return ""
    return word[i] + recursive_reverse(word, i - 1)
```

`reverse("abc")` builds `"c" + ("b" + ("a" + ""))`, which is `"cba"`. (The trace question in the last self-test, `g(word, i)`, did the same thing going forward and adding the letter *after* the recursive result.)

== Why not slicing?

Slicing makes short recursive code:

#compare(
  ```python
  def list_sum(my_list):
      if len(my_list) == 0:
          return 0
      rest = my_list[1:]    # a NEW list
      return my_list[0] + list_sum(rest)
  ```,
  ```python
  def list_sum(my_list):
      return recursive_list_sum(my_list, 0)

  def recursive_list_sum(my_list, i):
      if i == len(my_list):
          return 0
      rest = recursive_list_sum(my_list, i + 1)
      return my_list[i] + rest
  ```,
  wrong-label: "✗ Slow: O(n²)",
  right-label: "✓ Index: O(n)",
)

The slice `my_list[1:]` is not free. It *copies* every element except the first into a brand-new list. A list of $n$ items costs $n - 1$ copies just to make the slice. Every call does this, on a list one shorter each time:

#fig(
  stack(
    spacing: 4pt,
    arr((3, 1, 4, 1, 5, 9), label: [call 1], idx: false),
    arr((1, 4, 1, 5, 9), label: [call 2], idx: false),
    arr((4, 1, 5, 9), label: [call 3], idx: false),
    arr((1, 5, 9), label: [call 4], idx: false),
    arr((5, 9), label: [call 5], idx: false),
    arr((9,), label: [call 6], idx: false),
  ),
  caption: [Each call receives a fresh copy. In total about $n + (n-1) + dots + 1 = n(n+1)/2$ elements are copied: that is $O(n^2)$ work for a job that should be $O(n)$. Section 4.6 does the full analysis.],
)

#remember[
  *Slicing (`s[1:]`, `s[:-1]`, `my_list[low:high]`) costs $O(k)$ for a slice of $k$ items.* In recursive code, pass *indexes* instead of slices. When a question says "use indexes" or "O(n)", a slice loses marks.
]

== Bugs to avoid

#table(
  columns: (1.1fr, 1fr),
  table.header[Bug][What happens],
  [No base case], [Infinite recursion → `RecursionError`.],
  [The call doesn't get smaller (`f(n)` calls `f(n)`, or the index never changes)], [Infinite recursion → `RecursionError`.],
  [Missing `return` before the recursive call], [The result is thrown away. The function returns `None`.],
  [Base case only checks `==` when the value can jump past it (`n` goes down by 2, two indexes cross)], [It skips the base case → `RecursionError` or an `IndexError`.],
  [Slicing instead of indexes], [Still correct, but each call copies the list: $O(n^2)$ instead of $O(n)$.],
  [Using a loop *and* recursion for the same job], [Usually double work. If the question says "recursively", the repetition must come from the recursive calls.],
)

#selftest[
  #q[Write `num_digits(n)` recursively. It returns how many digits the whole number `n >= 0` has. (`num_digits(0)` is 1.)][
    ```python
    def num_digits(n):
        if n < 10:
            return 1
        return 1 + num_digits(n // 10)
    ```
  ]
  #q[Write a recursive function `count_char(word, ch)` that returns how many times the character `ch` appears in `word`. Use a wrapper and a helper with an index. No slicing.][
    ```python
    def count_char(word, ch):
        return recursive_count_char(word, ch, 0)

    def recursive_count_char(word, ch, i):
        if i == len(word):
            return 0
        if word[i] == ch:
            return 1 + recursive_count_char(word, ch, i + 1)
        return recursive_count_char(word, ch, i + 1)
    ```
  ]
  #q[Why does the course write a wrapper *and* a helper, instead of one recursive function?][The recursive function needs extra parameters (an index, `low`/`high`, a subtree) to know which part of the problem it's working on. The wrapper keeps the simple public signature (`is_palindrome(word)`) and makes the first call with the starting values.]
  #q[What does `check_palindrome("noon", 0, 3)` do, call by call? Why would `left == right` be a wrong base case?][(0, 3): `n` = `n`, call (1, 2). (1, 2): `o` = `o`, call (2, 1). (2, 1): `left >= right`, return `True`. With `left == right` as the only base case, (2, 1) would not stop: it would go on to (3, 0), (4, −1)… and eventually fail with an `IndexError`.]
  #q[Write a recursive `list_max(my_list)` that returns the largest value of a non-empty list. Use a wrapper and an index helper.][
    ```python
    def list_max(my_list):
        return recursive_max(my_list, 0)

    def recursive_max(my_list, i):
        if i == len(my_list) - 1:          # last element: it is the max of itself
            return my_list[i]
        rest = recursive_max(my_list, i + 1)
        if my_list[i] > rest:
            return my_list[i]
        return rest
    ```
  ]
  #q[A student writes `return s[-1] + reverse(s[:-1])` for a recursive string reversal. It works. What would you say about its run time?][Each call copies a slice of the string (`s[:-1]` is $n - 1$ characters, then $n - 2$, …). That is about $n^2 / 2$ copies in total, so it is $O(n^2)$. With an index helper it would be $O(n)$.]
]

= Analysis of recursive functions

== The method

Analysing a recursive function uses the same 5 steps as any analysis (they are on your reference sheet). The one new idea: *the recursive call is counted with $T$ itself*.

By definition, $T(n)$ is the number of operations the function does for a problem of size $n$. So a call on a problem of size $n - 1$ costs $T(n-1)$ operations, a call on half the problem costs $T(n\/2)$, and so on.

#table(
  columns: (auto, 1fr),
  table.header[Step][For a recursive function],
  [1. Variables], [*Let $n$ represent* the size of the problem (the number, the length of the string/list, or how much is left between the indexes). *Let $T(n)$ represent* the number of operations needed for size $n$.],
  [2. Count], [Count each line as usual. For a line with a recursive call, write the line's other operations *plus $T$(smaller size)*: e.g. `# 3 + T(n-1)`.],
  [3. Expression], [Write the *base case(s)*, e.g. $T(0) = 3$, and the *recurrence* for the other sizes, e.g. $T(n) = 6 + T(n-1)$.],
  [4. Simplify], [*Expand* (substitute the recurrence into itself) until you see a pattern with $k$ in it. Find the $k$ that reaches the base case. Substitute it to get a *closed form* (no $T$ on the right).],
  [5. Result], [Take the dominating term: "$T(n)$ is $O(n)$".],
)

#tip[
  Count the way the notes do: each operator, assignment, comparison and `return` is 1, a call to `len()` is 1, and the recursive call itself is replaced by $T(dots)$. The exact constants can differ from marker to marker. The *shape* of the recurrence (the $+$ constant, the $T(n-1)$ vs $T(n\/2)$, one call vs two) is what decides the Big-O, so get that right.
]

== Factorial: $T(n) = 6 + T(n-1)$

This is the notes' analysis, line for line, in Python.

#recanalysis(
  title: "Factorial (the notes' analysis)",
  vars: [Let $n$ represent the number we are finding the factorial of. Let $T(n)$ represent the number of operations it takes to find $n!$ using this function.],
  code: ```python
  def factorial(n):
      rc = 1                          # 1
      if n > 1:                       # 1
          rc = n * factorial(n - 1)   # 3 + T(n-1)    (=, *, - and the call)
      return rc                       # 1
  ```,
  base: [If $n <= 1$, only `rc = 1`, the comparison `n > 1` and `return rc` run: $T(0) = 3$ and $T(1) = 3$.],
  recurrence: [For $n >= 2$ all four lines run: $T(n) = 1 + 1 + 3 + 1 + T(n-1) = 6 + T(n-1)$.],
  expand: [
    $ T(n) &= 6 + T(n-1) \
      &= 6 + 6 + T(n-2) \
      &= 6 + 6 + 6 + T(n-3) \
      &dots.v \
      &= 6k + T(n-k) $
    The base case $T(1)$ is reached when $n - k = 1$, so $k = n - 1$. (There are $n - 1$ sixes.)
  ],
  closed: [$T(n) = 6(n-1) + T(1) = 6(n - 1) + 3 = 6n - 3$],
  result: [The dominating term is $6n$, so $T(n)$ is $O(n)$.],
)

#remember[
  *The expansion pattern.* After $k$ substitutions: $T(n) = (k "copies of the constant") + T(n - k)$. Set the inside of $T$ equal to the base case ($n - k = 1$ or $n - k = 0$), solve for $k$, substitute.
]

== Recursive linear search, with respect to the length

#recanalysis(
  title: "Recursive linear search (worst case: key not in the list)",
  vars: [Let $n$ represent the number of elements still to check, `len(my_list) - i`. (The wrapper starts at `i = 0`, so for the first call $n$ is the length of the list.) Let $T(n)$ represent the number of operations to search $n$ elements.],
  code: ```python
  def recursive_linear_search(my_list, key, i):
      if i == len(my_list):                                 # 2   (len, ==)
          return -1                                         # 1   (base case only)
      if my_list[i] == key:                                 # 1
          return i                                          # 0   (worst case)
      return recursive_linear_search(my_list, key, i + 1)   # 2 + T(n-1)   (+, return)
  ```,
  base: [When nothing is left ($n = 0$): the first test and `return -1`. $T(0) = 2 + 1 = 3$.],
  recurrence: [For $n >= 1$ (not found): $T(n) = 2 + 1 + 2 + T(n-1) = 5 + T(n-1)$.],
  expand: [
    $ T(n) &= 5 + T(n-1) = 5 + 5 + T(n-2) = 5 + 5 + 5 + T(n-3) \
      &= 5k + T(n-k) $
    The base case is $T(0)$, reached when $n - k = 0$, so $k = n$.
  ],
  closed: [$T(n) = 5n + T(0) = 5n + 3$. (The wrapper adds a constant: its own `return`.)],
  result: [$T(n)$ is $O(n)$, the same as the loop version.],
)

== Counting a character

#recanalysis(
  title: "count_char, with respect to the length of the string",
  vars: [Let $n$ represent the number of characters still to check (`len(word) - i`). Let $T(n)$ represent the number of operations to count in $n$ characters.],
  code: ```python
  def recursive_count_char(word, ch, i):
      if i == len(word):                                  # 2
          return 0                                        # 1   (base case only)
      if word[i] == ch:                                   # 1
          return 1 + recursive_count_char(word, ch, i + 1)   # 3 + T(n-1)
      return recursive_count_char(word, ch, i + 1)        # (other path)
  ```,
  base: [$T(0) = 3$.],
  recurrence: [Worst case: every character matches, so the 3-operation path runs every time. $T(n) = 2 + 1 + 3 + T(n-1) = 6 + T(n-1)$.],
  expand: [$ T(n) = 6 + T(n-1) = 6 + 6 + T(n-2) = dots = 6k + T(n-k) $ Base case at $k = n$.],
  closed: [$T(n) = 6n + 3$],
  result: [$O(n)$.],
)

#tip[
  When there's an `if`/`else` with different counts (like the two `return` lines above), follow the notes: use the *worst* path, the one with the most operations. It never changes the Big-O here, but it shows the marker you thought about it.
]

== Recursive binary search: $T(n) = c + T(n\/2)$

Binary search (guide 04, section 3) looks at the middle element and throws away half the list each time. Recursively, the halves are given by `low_index` and `high_index`:

#recanalysis(
  title: "Recursive binary search (worst case: unsuccessful)",
  vars: [Let $n$ represent the number of elements between `low_index` and `high_index` (inclusive). Let $T(n)$ represent the number of operations to search them.],
  code: ```python
  def recursive_binary_search(my_list, key, low_index, high_index):
      if low_index > high_index:                    # 1
          return -1                                 # 1 (base case only)
      mid_index = (low_index + high_index) // 2     # 3
      if key == my_list[mid_index]:                 # 1
          return mid_index                          # 0 (not found)
      elif key < my_list[mid_index]:                # 1
          # this line: 2 + T(n/2)    (-, return, the call)
          return recursive_binary_search(my_list, key, low_index, mid_index - 1)
      else:
          # (other path, same count)
          return recursive_binary_search(my_list, key, mid_index + 1, high_index)
  ```,
  base: [An empty range ($n = 0$): $T(0) = 2$. One element: it checks it and recurses on an empty range, $T(1) = 8 + T(0) = 10$.],
  recurrence: [Only *one* of the two recursive calls runs, on (about) half the elements: $T(n) = 1 + 3 + 1 + 1 + 2 + T(n\/2) = 8 + T(n\/2)$.],
  expand: [
    $ T(n) &= 8 + T(n / 2) \
      &= 8 + 8 + T(n / 4) \
      &= 8 + 8 + 8 + T(n / 8) \
      &= 8k + T(n / 2^k) $
    The range is down to one element when $n / 2^k = 1$, i.e. $2^k = n$, so $k = log_2 n$.
  ],
  closed: [$T(n) = 8 log_2 n + T(1) = 8 log_2 n + 10$],
  result: [$T(n)$ is $O(log n)$.],
)

#fig(
  ntree(((v: "n elements", note: "8 ops"), ((v: "n/2", note: "8 ops"), ((v: "n/4", note: "8 ops"), ((v: "...", c: "dim"), (v: "1", note: "base", c: "hl"))))), box: true, w: 2.0, dy: 0.85),
  caption: [One call per level, and the size halves each time: about $log_2 n$ levels with a constant amount of work in each.],
)

#key[
  *What shrinks, and by how much, decides the Big-O.* Size $- 1$ per call (with constant work) → $n$ calls → $O(n)$. Size $div 2$ per call → $log_2 n$ calls → $O(log n)$.
]

== Trap: slicing gives $T(n) = n + T(n-1)$

Here is the slicing version of `list_sum` from section 3.6. The slice `my_list[1:]` copies $n - 1$ elements, so it costs $n - 1$ operations *in every call*.

#recanalysis(
  title: "list_sum with slicing",
  vars: [Let $n$ represent the length of `my_list`. Let $T(n)$ represent the number of operations to sum it.],
  code: ```python
  def list_sum(my_list):
      if len(my_list) == 0:                         # 2
          return 0                                  # 1 (base case only)
      return my_list[0] + list_sum(my_list[1:])     # 2 + (n - 1) + T(n-1)
      # +, return, and the slice copies n - 1 items
  ```,
  base: [$T(0) = 3$],
  recurrence: [$T(n) = 2 + 2 + (n - 1) + T(n-1) = n + 3 + T(n-1)$. The amount of work in each call is *not* a constant any more.],
  expand: [
    $ T(n) &= (n + 3) + T(n-1) \
      &= (n + 3) + (n - 1 + 3) + T(n-2) \
      &= (n + 3) + (n - 1 + 3) + (n - 2 + 3) + T(n-3) \
      &dots.v \
      &= [n + (n-1) + dots + 2 + 1] + 3n + T(0) $
    The base case is $T(0)$, at $k = n$. The bracket is the sum $1 + 2 + dots + n = n(n+1) / 2$.
  ],
  closed: [$T(n) = n(n+1)/2 + 3n + 3 = 1/2 n^2 + 7/2 n + 3$],
  result: [The dominating term is $1/2 n^2$: $T(n)$ is $O(n^2)$. The index version is $T(n) = 5 + T(n-1)$, which is $O(n)$.],
)

#trap[
  *Hidden $O(n)$ operations inside one line.* A slice, `in` on a list, `.index()`, `.count()`, `sum()`, `max()`, `+` on two lists, or `word[::-1]` all look like "1 operation" but walk or copy the whole thing. Inside a recursive call that runs $n$ times, any of them turns $O(n)$ into $O(n^2)$.
]

== Two recursive calls: Fibonacci

```python
def fib(n):
    if n <= 1:                         # 1
        return n                       # 1 (base case only)
    return fib(n - 1) + fib(n - 2)     # 4 + T(n-1) + T(n-2)   (-, -, +, return)
```

Base: $T(0) = T(1) = 2$. Recurrence: $T(n) = 5 + T(n-1) + T(n-2)$. Two calls means the recursion tree *doubles* in width at every level:

#fig(
  ntree(
    ("fib(5)",
      ("fib(4)",
        ((v: "fib(3)", c: "hl"), ((v: "fib(2)", c: "new"), "fib(1)", "fib(0)"), "fib(1)"),
        ((v: "fib(2)", c: "new"), "fib(1)", "fib(0)")),
      ((v: "fib(3)", c: "hl"), ((v: "fib(2)", c: "new"), "fib(1)", "fib(0)"), "fib(1)")),
    box: true, w: 1.1, dx: 1.25, dy: 0.95,
  ),
  caption: [`fib(5)` makes 15 calls. `fib(3)` (filled) is computed twice and `fib(2)` (outlined) three times: the same work, repeated.],
)

To get a Big-O, make it simpler with an upper bound. $T(n-2) <= T(n-1)$, so:

$ T(n) <= 5 + 2T(n-1) &= 5 + 2(5 + 2T(n-2)) = 5 + 10 + 4 T(n-2) \
  &= 5 + 10 + 20 + 8 T(n-3) \
  &= 5(1 + 2 + 4 + dots + 2^(k-1)) + 2^k T(n-k) \
  &= 5(2^k - 1) + 2^k T(n-k) $

At $k = n - 1$ we reach $T(1) = 2$: $T(n) <= 5(2^(n-1) - 1) + 2 dot 2^(n-1) = 3.5 dot 2^n - 5$. So $T(n)$ is $O(2^n)$: *exponential*. Adding 1 to $n$ roughly doubles the work. `fib(40)` makes over 300 million calls.

== Recurrence cheat sheet

#table(
  columns: (1fr, auto, 1fr),
  table.header[Recurrence (c = a constant)][Big-O][Typical code],
  [$T(n) = c + T(n-1)$], [$O(n)$], [factorial, power, sum/count/search with an index],
  [$T(n) = c + T(n-2)$], [$O(n)$], [palindrome with two indexes (both ends move in)],
  [$T(n) = c + T(n\/2)$], [$O(log n)$], [binary search, `n // 10`-style digit loops (in the *value* $n$)],
  [$T(n) = n + T(n-1)$], [$O(n^2)$], [recursion with a slice or an $O(n)$ built-in in every call],
  [$T(n) = c + T(n-1) + T(n-2)$, or $c + 2T(n-1)$], [$O(2^n)$], [`fib`, any function that calls itself twice on $n - 1$],
  [$T(n) = n + 2T(n\/2)$], [$O(n log n)$], [merge sort (guide 04)],
)

#tip[
  *"With respect to what?"* `digit_sum(n)` has $T(d) = c + T(d - 1)$ in the number of *digits* $d$: $O(d)$. But a number $n$ has about $log_10 n$ digits, so *with respect to the value $n$* it is $O(log n)$. Read the question: it always says what $n$ is.
]

#selftest[
  #q[Analyse `power(x, n)` (base case `n == 0` returns 1, recursive case `return x * power(x, n - 1)`) with respect to `n`. Give the base case, recurrence, closed form and Big-O.][Counts: `if n == 0` 1, `return 1` 1 (base only), `return x * power(x, n - 1)` 3 + $T(n-1)$. Base: $T(0) = 2$. Recurrence: $T(n) = 4 + T(n-1)$. Expand: $T(n) = 4k + T(n-k)$, $k = n$. Closed form: $T(n) = 4n + 2$. $O(n)$.]
  #q[A recursive function does a constant amount of work and then calls itself once on `n // 2`. What is the recurrence and the Big-O?][$T(n) = c + T(n\/2)$. After $k$ steps: $c k + T(n\/2^k)$, base reached at $k = log_2 n$. $O(log n)$.]
  #q[`check_palindrome` moves `left` up and `right` down by one in each call. Write its recurrence with respect to the length $n$ and give the Big-O.][Each call removes 2 characters: $T(n) = c + T(n-2)$, base $T(0)$ or $T(1)$. It takes $n\/2$ steps to reach the base case, so $T(n) = c n\/2 + T(0)$ or so: $O(n)$.]
  #q[Why is the slicing version of `list_sum` $O(n^2)$ and not $O(n)$? Write its recurrence.][The slice `my_list[1:]` copies $n - 1$ elements in every call. $T(n) = n + 3 + T(n-1)$. Expanding gives $n + (n-1) + dots + 1 = n(n+1)\/2$ plus lower terms: $O(n^2)$.]
  #q[What is the closed form of $T(n) = 7 + T(n-1)$ with $T(0) = 2$?][$T(n) = 7k + T(n-k)$, $k = n$: $T(n) = 7n + 2$. $O(n)$.]
  #q[A function calls itself *twice*, each time on $n - 1$, and does a constant amount of other work. Big-O?][$T(n) = c + 2T(n-1)$. Expanding gives $c(1 + 2 + dots + 2^(k-1)) + 2^k T(n-k)$: $O(2^n)$.]
]

= Drawbacks of recursion

== Overhead and stack space

Every call pushes a frame (parameters, local variables, where to return to) and every return pops it. That costs time *and* memory, more than one trip around a loop. The notes' advice: if the code is straightforward, an *iterative* (loop) solution is likely faster.

#side(
  [
    ```python
    def factorial(n):        # recursive
        if n <= 1:
            return 1
        return n * factorial(n - 1)
    ```
  ],
  [
    ```python
    def factorial(n):        # iterative
        rc = 1
        for i in range(2, n + 1):
            rc = rc * i
        return rc
    ```
  ],
)

Both are $O(n)$ time. But the recursive one also needs $n$ frames on the stack *at the same time* ($O(n)$ extra memory). The loop needs one.

The run-time stack is limited. If the recursion goes too deep, the program *runs out of stack space* (a *stack overflow*). This can happen because of a bug (no base case), or just because there is a lot of data. Python protects itself with a *recursion limit* (1000 frames by default):

```python
def list_sum(my_list):
    return recursive_list_sum(my_list, 0)
...
list_sum(list(range(5000)))   # RecursionError: maximum recursion depth exceeded
```

The loop version of the same sum has no problem with 5000 elements, or 5 million.

== Repeated work

Some recursive solutions are *much* slower, not just a bit slower. The recursive `fib` solves the same sub-problems over and over (section 4.7): $O(2^n)$. A loop that keeps the last two values is $O(n)$:

```python
def fib(n):                       # iterative: O(n)
    previous, current = 0, 1
    for i in range(n):
        previous, current = current, previous + current
    return previous
```

#extra[
  You can also keep recursion and remember answers you've already computed (*memoization*), which also makes `fib` $O(n)$. That is beyond this course.
]

== When to use recursion

#remember[
  From the notes: use recursion *if and only if*
  + the problem is *naturally recursive* (you can state it in terms of itself), *and*
  + a relatively straightforward *iterative* solution is *not* available.

  Even then, think about the stack: lots of data can run it out of space.
]

Good uses you'll meet in this course: merge sort and quick sort (guide 04), and almost everything on trees (BST insert/search/print, guide 10). Poor uses: factorial, sum of a list, `fib`. Those are fine as practice, but a loop is better.

#selftest[
  #q[Give two drawbacks of recursion compared with a loop.][Any two: extra overhead per call (pushing/popping frames), so it's usually slower. It uses stack space, one frame per active call ($O(n)$ memory for depth $n$). Deep recursion can run out of stack (Python: `RecursionError`, limit about 1000). Some recursive solutions repeat work (`fib` is $O(2^n)$).]
  #q[What are the two conditions the notes give for when you should use recursion?][The problem is naturally recursive (stated in terms of itself) *and* a relatively straightforward iterative solution is not available.]
  #q[`recursive_list_sum` is correct and $O(n)$. Why can it still crash on a list of 10 000 numbers?][Its recursion depth is $n$: 10 000 frames on the run-time stack at once. Python's recursion limit (about 1000) stops it with `RecursionError`.]
  #q[Why is the recursive `fib` so much slower than the iterative one, when both are "correct"?][It recomputes the same values many times (in `fib(5)`, `fib(2)` is computed 3 times). The number of calls roughly doubles with each extra $n$: $O(2^n)$. The loop computes each value once: $O(n)$.]
]

= Test-style practice

Do these on paper, with a timer (about 6 minutes each). Write the code first, *then* the analysis. Answers are in the key.

#selftest[
  #q[*Count the evens.* Write `count_even(my_list)`, which returns how many even numbers are in the list. It must be recursive, with a wrapper and a helper that takes an index. Then analyse the helper with respect to the length of the list.][
    ```python
    def count_even(my_list):
        return recursive_count_even(my_list, 0)

    def recursive_count_even(my_list, i):
        if i == len(my_list):                         # 2
            return 0                                  # 1 (base only)
        if my_list[i] % 2 == 0:                       # 2
            return 1 + recursive_count_even(my_list, i + 1)   # 3 + T(n-1)
        return recursive_count_even(my_list, i + 1)
    ```
    Let $n$ = number of elements left, $T(n)$ = operations. $T(0) = 3$. Worst case (all even): $T(n) = 2 + 2 + 3 + T(n-1) = 7 + T(n-1)$. $T(n) = 7k + T(n-k)$, $k = n$: $T(n) = 7n + 3$, $O(n)$.
  ]
  #q[*Is it sorted?* Write `is_sorted(my_list)`, which returns `True` if the list is in non-decreasing order. Recursive, index helper, no slicing.][
    ```python
    def is_sorted(my_list):
        return recursive_is_sorted(my_list, 0)

    def recursive_is_sorted(my_list, i):
        if i >= len(my_list) - 1:            # 0 or 1 elements left
            return True
        if my_list[i] > my_list[i + 1]:
            return False
        return recursive_is_sorted(my_list, i + 1)
    ```
    $T(n) = c + T(n-1)$: $O(n)$.
  ]
  #q[*Analyse this* with respect to `n`:
    ```python
    def halves(n):
        if n <= 1:
            return 0
        return 1 + halves(n // 2)
    ```
  ][Counts: `if n <= 1` 1, `return 0` 1 (base), `return 1 + halves(n // 2)` 3 + $T(n\/2)$ (`+`, `//`, return). $T(1) = 2$. $T(n) = 4 + T(n\/2)$. Expand: $T(n) = 4k + T(n\/2^k)$; $n\/2^k = 1$ at $k = log_2 n$. $T(n) = 4 log_2 n + 2$: $O(log n)$. (It returns $floor(log_2 n)$.)]
  #q[*Trace.* What does `mystery(5)` print?
    ```python
    def mystery(n):
        if n > 0:
            mystery(n - 2)
            print(n)
            mystery(n - 3)
    ```
  ][`1`, `3`, `5`, `2`, one per line. `mystery(5)` first runs `mystery(3)`. That runs `mystery(1)` (which runs `mystery(-1)`, prints `1`, runs `mystery(-2)`), then prints `3`, then runs `mystery(0)` (nothing). Back in `mystery(5)`: print `5`, then run `mystery(2)`, which runs `mystery(0)`, prints `2`, runs `mystery(-1)`.]
  #q[*Reverse a list in place.* Write `reverse_list(my_list)` that reverses the list itself (no new list, no slicing, no `.reverse()`). Recursive with two indexes.][
    ```python
    def reverse_list(my_list):
        recursive_reverse_list(my_list, 0, len(my_list) - 1)

    def recursive_reverse_list(my_list, left, right):
        if left >= right:
            return
        my_list[left], my_list[right] = my_list[right], my_list[left]
        recursive_reverse_list(my_list, left + 1, right - 1)
    ```
    $T(n) = c + T(n-2)$: $O(n)$.
  ]
]

#summary[
#table(
  columns: (auto, 1fr),
  table.header[Concept][Remember],
  [Recursion], [A function that calls itself on a *smaller* version of the same problem.],
  [Base case], [Simple input, answer returned directly, *no* recursive call. 0, 1, empty, `i == len(...)`, `low > high`, `left >= right`.],
  [Recursive case], [One small step + a call on a smaller input that moves toward the base case.],
  [Run-time stack], [Each call pushes a frame with its *own* parameters and locals. Return pops it and resumes the caller where it left off.],
  [Order of output], [Code *before* the call runs going down (call order). Code *after* the call runs coming back up (reverse order).],
  [Two calls], [Draw the recursion tree. Calls run depth first, left to right.],
  [Wrapper + helper], [Wrapper: simple public signature, calls the helper with start values (`0`, `len - 1`). Helper: recursive, has the index / `low` / `high` parameters.],
  [Slicing], [`s[1:]` copies $n - 1$ items. In recursion: $T(n) = n + T(n-1)$, $O(n^2)$. Use indexes: $T(n) = c + T(n-1)$, $O(n)$.],
  [Missing return], [`return` the recursive call's result, or it's lost (`None`).],
  [Analysis], [Let $n$ = size *left*. Count lines, recursive call = $T("smaller")$. Base: $T(0)$/$T(1)$. Recurrence. Expand to $c k + T(n - k)$ (or $T(n\/2^k)$). Solve $k$ for the base case. Closed form. Big-O.],
  [Factorial (notes)], [$T(0) = T(1) = 3$, $T(n) = 6 + T(n-1)$, $T(n) = 6n - 3$, $O(n)$.],
  [Recurrences], [$c + T(n-1)$: $O(n)$ · $c + T(n\/2)$: $O(log n)$ · $n + T(n-1)$: $O(n^2)$ · $c + 2T(n-1)$: $O(2^n)$ · $n + 2T(n\/2)$: $O(n log n)$],
  [Drawbacks], [Call overhead, $O("depth")$ stack memory, stack overflow / `RecursionError` (about 1000 deep), repeated work (`fib`).],
  [Use recursion when], [The problem is naturally recursive *and* there is no straightforward loop solution.],
)

#v(8pt)
#fig(
  side(
    ntree(((v: "f(n)", note: "c"), ((v: "f(n-1)", note: "c"), ((v: "f(n-2)", note: "c"), (v: "...", c: "dim")))), box: true, w: 1.3, dy: 0.8),
    ntree(((v: "f(n)", note: "c"), ((v: "f(n/2)", note: "c"), ((v: "f(n/4)", note: "c"), (v: "...", c: "dim")))), box: true, w: 1.3, dy: 0.8),
    ntree(("f(n)", ("f(n-1)", "f(n-2)", "f(n-2)"), ("f(n-1)", "f(n-2)", "f(n-2)")), box: true, w: 1.15, dx: 1.25, dy: 0.8),
  ),
  caption: [Left: $O(n)$, $n$ levels. Middle: $O(log n)$, $log_2 n$ levels. Right: $O(2^n)$, the width doubles every level.],
)
]
