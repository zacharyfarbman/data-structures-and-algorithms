#import "template.typ": *

// ---------------------------------------------------------------------
// Diagrams used only in this guide (drawn with CeTZ, same palette)
// ---------------------------------------------------------------------

// a string or list with its positive indexes below and negative indexes above
#let strdiag(cells, w: 0.62, h: 0.52, hl: ()) = cetz.canvas(length: 1cm, {
  import cetz.draw: *
  let n = cells.len()
  for (i, v) in cells.enumerate() {
    let x = i * w
    rect((x, 0), (x + w, h), fill: if i in hl { c-cinnamon } else { c-sulphur }, stroke: 0.8pt + c-slate)
    content((x + w / 2, h / 2), _t(str(v), size: 8.5pt, weight: "bold", font: _dmono))
    content((x + w / 2, -0.22), _t(str(i), size: 7pt, fill: c-olive-ink, font: _dmono))
    content((x + w / 2, h + 0.22), _t(str(i - n), size: 7pt, fill: c-cinnamon-ink, font: _dmono))
  }
  content((-0.15, -0.22), anchor: "east", _t("index", size: 6.5pt, fill: c-olive-ink))
  content((-0.15, h + 0.22), anchor: "east", _t("negative index", size: 6.5pt, fill: c-cinnamon-ink))
})

// names (left) pointing at list objects (right)
//   #refdiag(((("a", "b"), (1, 2, 3)),))                    two names, one list
//   #refdiag(((("a",), (1, 2, 3)), (("c",), (1, 2, 3))))    two separate lists
#let refdiag(rows, w: 0.55, h: 0.46, gap: 0.55) = cetz.canvas(length: 1cm, {
  import cetz.draw: *
  let y = 0
  for (names, cells) in rows {
    let k = names.len()
    let ymid = y - (k - 1) * gap / 2
    let x0 = 1.7
    for (i, v) in cells.enumerate() {
      rect((x0 + i * w, ymid - h / 2), (x0 + (i + 1) * w, ymid + h / 2), fill: c-sulphur, stroke: 0.8pt + c-slate)
      content((x0 + i * w + w / 2, ymid), _t(str(v), size: 8.5pt, weight: "bold"))
    }
    for (j, nm) in names.enumerate() {
      let ny = y - j * gap
      content((0, ny), anchor: "east", _t(nm, size: 8.5pt, weight: "bold", fill: c-cinnamon-ink, font: _dmono))
      line((0.08, ny), (x0 - 0.06, ymid), stroke: 0.8pt + c-cinnamon-ink, mark: (end: "stealth", fill: c-cinnamon-ink, scale: 0.5))
    }
    y = y - k * gap - 0.3
  }
})

// a list of lists: the outer list (drawn down the left) holds references to row lists.
//   shared: true draws every outer cell pointing at ONE row: the [[0] * 3] * 2 trap
#let gridshare(rows, shared: false, name: "grid", w: 0.5, h: 0.44) = cetz.canvas(length: 1cm, {
  import cetz.draw: *
  let n = rows.len()
  let step = h + 0.3
  content((w / 2, h + 0.12), anchor: "south", _t(name, size: 8pt, weight: "bold", fill: c-cinnamon-ink, font: _dmono))
  for i in range(n) {
    let y = -i * step
    rect((0, y), (w, y + h), fill: c-sulphur, stroke: 0.8pt + c-slate)
    circle((w / 2, y + h / 2), radius: 0.05, fill: c-slate, stroke: none)
    content((-0.12, y + h / 2), anchor: "east", _t(str(i), size: 6.5pt, fill: luma(120), font: _dmono))
  }
  let xr = w + 1.3
  let rowy(i) = if shared { -(n - 1) * step / 2 } else { -i * step }
  for r in range(if shared { 1 } else { n }) {
    let y = rowy(r)
    for (j, v) in rows.at(r).enumerate() {
      rect((xr + j * w, y), (xr + (j + 1) * w, y + h), fill: white, stroke: 0.8pt + c-slate)
      content((xr + j * w + w / 2, y + h / 2), _t(str(v), size: 8pt, weight: "bold"))
    }
  }
  for i in range(n) {
    let y = -i * step
    line((w / 2, y + h / 2), (xr - 0.04, rowy(i) + h / 2), stroke: 0.8pt + c-cinnamon-ink, mark: (end: "stealth", fill: c-cinnamon-ink, scale: 0.5))
  }
})

#show: guide.with(
  title: "Python Refresher",
  subtitle: "Types, strings, lists, loops, functions and classes, for C++ programmers",
  accent: c-unit-a,
  assessment: "Quiz 1",
  intro: callout("Quiz 1 and this guide", c-key)[
    *Quiz 1* is a Python refresher: paper and pencil, about 20 minutes. Expect *"what does this print?"* questions and *short functions or a small class written by hand*. No computer will catch your typos or your indentation, so the ✗ Wrong / ✓ Right comparisons and the trap boxes are the things worth memorizing.

    Coming from C or C++? Each section points out what changes, and section 12 puts every difference in one table.

    #text(size: 8.5pt, fill: c-muted)[Adapted in part from the Seneca DSA course notes (#link("https://seneca-ictoer.github.io/data-structures-and-algorithms/")[seneca-ictoer.github.io/data-structures-and-algorithms]), licensed CC BY 2.5 Canada. All examples and questions are original.]
  ],
)

= Running Python

Python is the language of every lab, quiz and test in this course. If you know C or C++, most ideas carry over. The syntax is shorter, and a handful of rules are different in ways that cost marks.

== Running a program

C++ is *compiled*: the compiler turns your whole program into an executable, and only then do you run it. Python has no separate step. You run the source file directly:

```bash
python3 hello.py      # Windows: python hello.py  (or py hello.py)
```

Behind the scenes Python translates the file into *bytecode*, and the Python interpreter runs that bytecode one statement at a time.

#flow[`hello.py` (your source)][bytecode][the interpreter runs it, top to bottom]

Two things follow from this:
- *Errors appear when a line runs*, not before. A typo inside an `else` that never runs goes unnoticed until the day it does run.
- *Lines before an error still run.* If line 5 crashes, lines 1–4 have already printed their output.

Type `python3` on its own to open the *Python shell*, the `>>>` prompt. It runs each line as soon as you press Enter, which is handy for checking a small piece of code. A program is just a `.py` file:

```python
# hello.py: a complete Python program
name = "Ada"
print("Hello,", name)
print("Bye")
```
```text
Hello, Ada
Bye
```

No `#include`, no `main()`, no semicolons, no type names. Top-level code simply runs from top to bottom. A comment starts with `#` and runs to the end of the line. `print()` puts a space between the items you give it and a newline at the end.

== Indentation is the block

C++ marks a block with braces and ignores indentation. Python has no braces: *the indentation is the block*.

#compare(
  wrong-label: "C++: braces decide",
  right-label: "Python: indentation decides",
  ```cpp
  if (x == 3)
      printf("bananas\n");
      printf("oranges\n");
  // only "bananas" is in the if:
  // "oranges" prints every time
  ```,
  ```python
  if x == 3:
      print("bananas")
      print("oranges")   # in the if
  print("done")          # after the if
  ```,
)

The rules:
- A line that *opens* a block ends with a colon `:`. That's `if`, `elif`, `else`, `for`, `while`, `def` and `class`.
- Every line of the block is indented by the *same* amount (4 spaces is the standard).
- The block ends at the first line that goes back to the outer indentation.
- A block can't be empty. Write `pass` ("do nothing") as a placeholder.

#trap[
  - Forgetting the colon (`if x == 3`) is a `SyntaxError`.
  - Indenting one line by 4 spaces and the next by 3 is an `IndentationError`.
  - On paper, *make your indentation obvious*. Draw faint vertical lines if it helps. If the marker can't tell whether a line is inside the loop, they can't give you the mark.
]

#tip[
  The midterm comes with a printed reference sheet. Its Python part is short: the operators `//`, `%` and `**`, the shape of `if`/`elif`/`else`, `for ... in range(start, end)` (end not included), `for x in list`, `while`, list initialization, `def`, and a class with `__init__`. It also shows the course's doubly linked `LinkedList` with a nested `Node` class (section 10.2).

  Everything else in this guide you must *know*: what `/` returns, slicing, string methods, aliasing, `range` with a step, how many times a loop runs, `self`, default arguments, `is None`. Quiz 1 checks exactly these basics.
]

#selftest[
  #q[A Python file has a typo on line 8, inside an `else` block. Lines 1–7 print things. The `if` condition is true when you run it. What happens?][It runs normally and prints everything. The typo is only found when the `else` block actually runs, because Python reports errors when a line runs.]
  #q[What prints?
    ```python
    x = 4
    if x > 5:
        print("big")
        print("very")
    print("end")
    ```
  ][Only `end`. Both indented lines belong to the `if`, and the condition is false.]
  #q[Which keyword do you write in a block that should do nothing yet?][`pass`]
]

= Variables and types

== Names and types

In C++, `int x;` reserves a box in memory that can only ever hold an `int`. Python has no declarations. A variable is created the first time you assign to it, and it is just a *name* (a label) that refers to a value.

```python
x = 5            # x refers to the int 5
x = "five"       # now x refers to a string: allowed
print(type(x))   # <class 'str'>
```

This is *dynamic typing*: values have types, names don't. `type(value)` tells you a value's type.

#table(
  columns: (auto, auto, 1fr),
  table.header[Type][Examples][Notes],
  [`int`], [`5`, `-12`, `1_000_000`], [Whole numbers with *no size limit* (no overflow). The `_` is only there to make long numbers easier to read.],
  [`float`], [`3.14`, `5.0`, `2e3`], [Decimal numbers, like a C++ `double`. A decimal point makes a float: `5.0` is a float, `5` is an int.],
  [`str`], [`"hi"`, `'hi'`], [Text. There is *no separate `char` type*: `"a"` is a string of length 1.],
  [`bool`], [`True`, `False`], [Capital `T`, capital `F`.],
  [`NoneType`], [`None`], [The one "no value" value. Python's version of `nullptr`.],
)

#trap[`true`, `false`, `null`, `NULL` and `nullptr` don't exist in Python. Writing them gives `NameError: name 'true' is not defined`.]

== Conversions and truthiness

```python
print(int("42") + 1)    # 43
print(int(3.99))        # 3      int() chops the decimals off; it does NOT round
print(int(-3.99))       # -3     (chops toward zero)
print(float("2.5"))     # 2.5
print(float(3))         # 3.0
print(str(10) + "5")    # 105    (two strings joined)
print(int("3.5"))       # ValueError: invalid literal for int() with base 10: '3.5'
```

*What counts as true and false.* Any value can be used as a condition. These count as *false*: `False`, `None`, `0`, `0.0`, `""` (the empty string), `[]` (the empty list), `{}` and `()`. *Everything else is true*, including `"0"`, `" "` and `[0]`.

```python
ref = None
if ref:
    print("refers to something")
else:
    print("refers to nothing")     # this runs: None counts as false
```

#key[The course's linked-list code writes the test out in full: `if self.front is None:`. It reads better than `if not self.front:`, and the marker can see you handled the empty case.]

#block(sticky: true)[*Naming rules.*]
- Names use letters, digits and `_`. They can't start with a digit, can't contain spaces, and can't be a keyword (`class`, `for`, `in`, `is`, `def`, `None`, …).
- Case matters: `count` and `Count` are two different names.
- Conventions: `snake_case` for variables and functions (`push_front`), `ALL_CAPS` for constants (`MAX_SIZE`), `CapWords` for classes (`LinkedList`).

#selftest[
  #q[What does `print(type(8 / 4))` print?][`<class 'float'>`. The value is `2.0`: `/` always gives a float (section 3.1).]
  #q[What does `print(int("7") + int(7.9))` print?][`14`. `int(7.9)` chops to `7`.]
  #q[Which of these count as false in an `if`? `0`, `"0"`, `[]`, `[0]`, `None`, `" "`][`0`, `[]` and `None`. The string `"0"`, the list `[0]` and the string `" "` are not empty, so they count as true.]
]

= Operators

== Arithmetic

#table(
  columns: (auto, 1fr, auto, auto),
  table.header[Operator][Meaning][Example][Result],
  [`+`  `-`  `*`], [add, subtract, multiply], [`7 * 2`], [`14`],
  [`/`], [division: *always a float*], [`7 / 2` #h(4pt) `8 / 2`], [`3.5` #h(4pt) `4.0`],
  [`//`], [integer (floor) division], [`7 // 2`], [`3`],
  [`%`], [remainder (modulus)], [`7 % 2`], [`1`],
  [`**`], [power], [`2 ** 10`], [`1024`],
)

#remember[
  `/` *always* gives a float, even when it divides evenly: `8 / 2` is `4.0`, not `4`. When you need a whole number, such as a list index, use `//`.
]

#compare(
  ```python
  mid = (low + high) / 2
  print(nums[mid])
  # TypeError: list indices must
  # be integers or slices, not float
  ```,
  ```python
  mid = (low + high) // 2
  print(nums[mid])
  ```,
)

More rules:
- An int combined with a float gives a float: `7.0 // 2` is `3.0` (floor division, but a float result).
- Precedence is the usual maths order: `**` first, then `*`, `/`, `//`, `%`, then `+` and `-`. So `2 + 3 * 4` is `14`. Use brackets when in doubt.
- `**` binds tighter than a minus sign: `-2 ** 2` is `-4`.

What `%` and `//` are good for: `n % 2 == 0` tests for even, `n % 10` is the last digit, `n // 10` drops the last digit, and `(i + 1) % capacity` wraps an index back to 0 (circular queues, hash tables).

#extra[
  *Negative numbers.* `//` rounds *down* (toward minus infinity), while C++ integer division chops toward zero. So `-7 // 2` is `-4` in Python but `-7 / 2` is `-3` in C++. `%` matches `//`: the result takes the sign of the right-hand number. The course notes give the example `-9 % 5`, which is `1` in Python (because −9 = −2 × 5 + 1) and −4 in C++. `int(-7 / 2)` chops toward zero and gives `-3`, like C++.
]

== Comparisons and logic

Comparisons are the same as C++: `==`, `!=`, `<`, `>`, `<=`, `>=`. They give `True` or `False`. Two extras:
- *Chains work like maths*: `0 <= i < n` means `0 <= i and i < n`.
- *Strings compare alphabetically*, character by character, by character code. Every uppercase letter comes before every lowercase one, so `"apple" < "banana"` is `True`, and so is `"Banana" < "apple"`. Digits in strings are characters too: `"10" < "9"` is `True`, because `"1"` comes before `"9"`.

The logic operators are words: `and`, `or` and `not` instead of `&&`, `||` and `!`.

They are *lazy* (short-circuit), like in C++. `and` stops as soon as the left side is false, and `or` stops as soon as the left side is true:

```python
def check(name, result):
    print("checking", name)
    return result

if check("A", False) and check("B", True):
    print("both")
print("---")
if check("C", True) or check("D", True):
    print("at least one")
```
```text
checking A
---
checking C
at least one
```

#key[
  Laziness makes safe tests possible. In `while curr is not None and curr.data != key:`, when `curr` is `None` the right side is *never evaluated*, so `curr.data` can't crash. *Order matters*: write the safety check first.
]

== `==` versus `is`

`==` asks "*same value*?" `is` asks "*the very same object*?" (two names for one thing).

```python
a = [1, 2, 3]
b = [1, 2, 3]
c = a
print(a == b)   # True:  equal contents
print(a is b)   # False: two different lists
print(a is c)   # True:  c is another name for a's list
```

#remember[Compare with `None` using `is None` and `is not None`. There is only one `None` object, so `is` is exactly right, and it's the course's style.]

#trap[Don't use `is` for numbers or strings. `x is 5` might seem to work for small numbers and then fail for big ones (Python even prints a `SyntaxWarning`). Use `==` for values.]

*Assignment shortcuts.* `+=`, `-=`, `*=`, `/=`, `//=`, `%=` and `**=` all work: `total += x` means `total = total + x`. But there is *no `++` or `--`*.

#compare(
  ```python
  count++      # SyntaxError
  ++count      # legal, but does NOTHING
               # (it is +(+count))
  ```,
  ```python
  count += 1
  ```,
)

You can assign several names at once: `a, b = 0, 1`. That gives a neat swap with no temporary variable: `a, b = b, a`.

#selftest[
  #q[Give the value of each: `17 // 5`, `17 % 5`, `17 / 5`, `2 ** 4`, `9 / 3`][`3`, `2`, `3.4`, `16`, `3.0`]
  #q[What is wrong with this code, and how do you fix it?
    ```python
    low = 0
    high = 9
    mid = (low + high) / 2
    print(nums[mid])
    ```
  ][`/` gives the float `4.5`, and list indexes must be ints, so this is a `TypeError`. Use `mid = (low + high) // 2`, which gives `4`.]
  #q[Why is `while i < len(nums) and nums[i] != 0:` safe, but `while nums[i] != 0 and i < len(nums):` can crash?][`and` stops at the first false part. In the first version, when `i` reaches `len(nums)` the length check is false, so `nums[i]` is never read. The second version reads `nums[i]` first, and that's an `IndexError` once `i` is past the end.]
  #q[`True` or `False`? (a) `"cat" < "dog"` (b) `"Cat" < "cat"` (c) `"100" < "25"`][(a) `True` (b) `True`: uppercase letters come before lowercase. (c) `True`: strings compare character by character, and `"1"` comes before `"2"`.]
]

= Strings

Single and double quotes do exactly the same job. Pick whichever avoids escaping the other kind: `"Python's neat"` or `'She said "hi"'`. If you need both, escape with a backslash: `"It\'s \"fine\""`. Other escapes: `\n` (newline), `\t` (tab), `\\` (a backslash).

`+` joins strings and `*` repeats them: `"ab" + "cd"` is `"abcd"`, and `"ab" * 3` is `"ababab"`.

#trap[
  `+` won't join a string and a number. Convert first, or use an f-string (section 4.4):
  ```python
  "Age: " + 20        # TypeError: can only concatenate str (not "int") to str
  "Age: " + str(20)   # 'Age: 20'
  ```
]

== Indexing and slicing

Each character has an index starting at 0. Python also counts *from the end* with negative indexes: `-1` is the last character, `-2` the one before it, and so on.

#fig(strdiag(("p", "y", "t", "h", "o", "n")), caption: [`s = "python"`: indexes 0 to 5 below, negative indexes above])

```python
s = "python"
print(s[0], s[5], s[-1], s[-2])   # p n n o
print(len(s))                     # 6
print(s[1:4])                     # yth   (indexes 1, 2, 3)
print(s[:2])                      # py    (from the start)
print(s[2:])                      # thon  (to the end)
print(s[-3:])                     # hon   (the last three)
print(s[::2])                     # pto   (every second character)
print(s[::-1])                    # nohtyp (reversed)
print(s[2:100])                   # thon  (a slice never crashes)
print(s[6])                       # IndexError: string index out of range
```

#key[
  A slice `s[start:end]` starts *at* `start` and stops *before* `end`: the same rule as `range` (section 8.1). The slice has `end − start` characters. Leave out `start` to begin at the start. Leave out `end` to go to the end. A third number is the step.
]

#trap[
  - The last index is `len(s) - 1`, not `len(s)`. `s[len(s)]` is an `IndexError`. `s[-1]` is the easy way to get the last character.
  - *Indexing* past the end crashes, but *slicing* past the end doesn't: `s[2:100]` just stops at the end.
]

`in` checks for a piece of text: `"th" in "python"` is `True`.

== Strings are immutable

You can't change a string in place. Every "change" builds a *new* string.

```python
word = "jello"
word[0] = "h"          # TypeError: 'str' object does not support item assignment
word = "h" + word[1:]  # build a new string and point word at it
print(word)            # hello
```

So string methods *return* a new string and leave the original alone. If you don't store the result, it's lost:

#compare(
  ```python
  name = "ada"
  name.upper()    # result thrown away
  print(name)     # ada
  ```,
  ```python
  name = "ada"
  name = name.upper()
  print(name)     # ADA
  ```,
)

Building a string in a loop works the same way. Each `+` makes a new string:

```python
word = "stack"
backwards = ""
for ch in word:
    backwards = ch + backwards     # put each letter in FRONT
print(backwards)                   # kcats
```

== String methods

#table(
  columns: (1fr, 1fr),
  table.header[Example][Result],
  [`"Hi".lower()` / `"Hi".upper()`], [`"hi"` / `"HI"`],
  [`"  hi ".strip()`], [`"hi"` (spaces at both ends removed)],
  [`"a b  c".split()`], [`['a', 'b', 'c']`: a *list* of the words],
  [`"x,y".split(",")`], [`['x', 'y']`: split at each `,`],
  [`"-".join(['a', 'b'])`], [`"a-b"`: the items glued with the separator],
  [`"banana".replace("a", "o")`], [`"bonono"`: every match replaced],
  [`"banana".find("n")`], [`2`: first index, or `-1` if not found],
  [`"banana".count("a")`], [`3`],
  [`"hello".startswith("he")`], [`True` (also `endswith`)],
  [`"42".isdigit()`, `"ab".isalpha()`, `"A".isupper()`], [`True`],
)

#trap[
  `join` is called *on the separator*, with the list inside the brackets: `", ".join(words)`, never `words.join(", ")`. Every item must already be a string: `", ".join([1, 2])` is a `TypeError`.
]

#tip[If a question says "don't use built-in functions" or "write it with a loop", then `count`, `find`, `replace` and slicing with `[::-1]` are exactly what they mean you can't use. Loop over the characters yourself.]

== f-strings and `print`

Put an `f` before the opening quote, and anything inside `{ }` is *evaluated* and inserted:

```python
name = "Ada"
score = 18
print(f"{name} scored {score}/20")        # Ada scored 18/20
print(f"That is {score / 20 * 100}%")     # That is 90.0%
print(f"Two decimals: {2 / 3:.2f}")       # Two decimals: 0.67
print("a", "b", "c")                      # a b c     (a space between items)
print("a", "b", "c", sep="-")             # a-b-c
print("no newline", end=" ")
print("same line")                        # no newline same line
```

#trap[Forget the `f` and the braces print literally: `print("{name}")` prints `{name}`.]

#selftest[
  #q[`s = "algorithm"`. Give `s[0]`, `s[-1]`, `s[2:5]`, `s[:3]`, `s[5:]` and `len(s)`.][`a`, `m`, `gor`, `alg`, `ithm`, `9`]
  #q[What prints?
    ```python
    t = "Hello"
    t.lower()
    print(t)
    print(t.replace("l", "L"))
    print(t)
    ```
  ][`Hello`, `HeLLo`, `Hello`. Strings are immutable, so the methods return new strings and `t` never changes.]
  #q[What does `"-".join("to be  or".split())` give?][`"to-be-or"`. `split()` with no argument splits on any run of spaces: `['to', 'be', 'or']`.]
  #q[Fix: `print("Total: " + 5 * 3)`][`print("Total: " + str(5 * 3))`, or `print(f"Total: {5 * 3}")`. Both print `Total: 15`.]
]

= Lists

== Creating and changing lists

A list is Python's array, with two big differences from a C++ array: it *grows as you add items* (you never give a capacity), and its items can be *different types*.

```python
nums = [10, 20, 30, 40, 50]
mixed = [1, "two", 3.0, None]      # allowed
empty = []
zeros = [0] * 5                    # [0, 0, 0, 0, 0]: list initialization
slots = [None] * 3                 # [None, None, None]
```

Indexing and slicing work exactly as they do for strings, negative indexes included. Unlike strings, *lists are mutable*: you can change an item in place.

#fig(arr((10, 20, 99, 40, 50), hl: (2,)), caption: [`nums` after `nums[2] = 99`])

```python
nums = [10, 20, 30, 40, 50]
print(nums[0], nums[-1])    # 10 50
print(nums[1:3])            # [20, 30]
print(len(nums))            # 5
nums[2] = 99
print(nums)                 # [10, 20, 99, 40, 50]
print(nums[5])              # IndexError: list index out of range
```

#table(
  columns: (auto, 1fr),
  table.header[Call][What it does],
  [`lst.append(x)`], [Adds `x` at the *end*. Returns `None`.],
  [`lst.insert(i, x)`], [Puts `x` at index `i`, and shifts the later items right.],
  [`lst.pop()`], [Removes and *returns* the last item. On an empty list: `IndexError: pop from empty list`.],
  [`lst.pop(i)`], [Removes and returns the item at index `i`, and shifts the later items left.],
  [`lst.remove(x)`], [Removes the first `x` (by value). If `x` isn't there: `ValueError`.],
  [`del lst[i]`], [Deletes the item at index `i`.],
  [`x in lst`], [`True` if `x` is in the list. It checks the items one by one: a linear search.],
  [`a + b`], [A *new* list: `a`'s items followed by `b`'s. Neither `a` nor `b` changes.],
)

```python
pets = ["cat", "dog"]
pets.append("fish")       # ['cat', 'dog', 'fish']
pets.insert(0, "bird")    # ['bird', 'cat', 'dog', 'fish']
last = pets.pop()         # last is 'fish'   pets: ['bird', 'cat', 'dog']
first = pets.pop(0)       # first is 'bird'  pets: ['cat', 'dog']
pets.remove("dog")        # ['cat']
print("cat" in pets)      # True
```

#trap[
  - `append` returns `None`. `nums = nums.append(4)` throws your list away and leaves `nums` as `None`. Just write `nums.append(4)`.
  - `append` adds *one* item. `[1, 2].append([3, 4])` gives `[1, 2, [3, 4]]`: a list inside a list. To join two lists, use `a + b`.
]

#extra[Adding or removing at the *end* (`append`, `pop()`) is fast. `insert(0, x)` and `pop(0)` must shift every other item, so they get slower as the list grows. You'll see why when you analyze array-based lists later in the course.]

== Aliasing: two names, one list

Assigning a list to another variable *does not copy it*. Both names refer to the same list, so a change made through one name shows up through the other.

```python
list1 = [1, 2, 3, 4]
list2 = list1          # NOT a copy: a second name for the same list
list2[1] = 50
print(list1)           # [1, 50, 3, 4]
print(list1 is list2)  # True
```

To get a real, separate copy, use a full slice `a[:]`, `a.copy()` or `list(a)`:

```python
a = [1, 2, 3]
b = a          # alias
c = a[:]       # copy
b.append(4)
c.append(5)
print(a)       # [1, 2, 3, 4]      b's change shows in a
print(c)       # [1, 2, 3, 5]      c is separate
```

#side(
  fig(refdiag(((("a", "b"), (1, 2, 3, 4)),)), caption: [`b = a`: one list, two names]),
  fig(refdiag(((("a",), (1, 2, 3, 4)), (("c",), (1, 2, 3, 5)))), caption: [`c = a[:]`: two lists]),
)

#key[
  `=` never copies anything. It only makes a name refer to a value. This matters for lists (and every other object you can change) because two names can then change the same thing.
]

Two more facts complete the picture:
- *Reassigning* a name breaks the link. After `b = a`, writing `b = [9]` points `b` at a brand-new list, and `a` is untouched. Only *changing* the shared list (`b.append`, `b[0] = …`) affects both names.
- Numbers and strings can't be changed, so aliasing never surprises you with them. After `x = 5; y = x; y += 1`, `x` is still `5`, because `y += 1` makes `y` refer to a new int.

== Lists of lists

A 2-D grid is a list whose items are lists. `grid[r]` is a whole row, and `grid[r][c]` is one cell.

```python
grid = [[1, 2, 3],
        [4, 5, 6]]
print(grid[1][2])               # 6       row 1, column 2
print(len(grid), len(grid[0]))  # 2 3     rows, columns
for row in grid:
    for value in row:
        print(value, end=" ")
    print()                     # newline after each row
```
```text
6
2 3
1 2 3
4 5 6
```

#trap[
  `[[0] * 3] * 2` does *not* make two separate rows. `* 2` copies the *reference* to one row, so both rows are the same list:
  ```python
  bad = [[0] * 3] * 2
  bad[0][0] = 7
  print(bad)        # [[7, 0, 0], [7, 0, 0]]   both rows changed!
  ```
  Build each row separately instead:
  ```python
  good = []
  for r in range(2):
      good.append([0] * 3)      # a NEW row each time
  good[0][0] = 7
  print(good)       # [[7, 0, 0], [0, 0, 0]]
  ```
]

#side(
  fig(gridshare(((7, 0, 0), (7, 0, 0)), shared: true, name: "bad"), caption: [`[[0] * 3] * 2`: one shared row]),
  fig(gridshare(((7, 0, 0), (0, 0, 0)), name: "good"), caption: [one new row per pass]),
)

#selftest[
  #q[What prints?
    ```python
    a = [5, 6, 7]
    b = a
    b[0] = 0
    c = a[:]
    c[1] = 0
    print(a, b, c)
    ```
  ][`[0, 6, 7] [0, 6, 7] [0, 0, 7]`. `b` is an alias of `a`, but `c` is a copy made after `b[0] = 0`.]
  #q[What prints?
    ```python
    nums = [3, 1, 4, 1, 5]
    x = nums.pop()
    y = nums.pop(0)
    nums.insert(1, 9)
    print(x, y, nums)
    ```
  ][`5 3 [1, 9, 4, 1]`]
  #q[`grid = [[1, 2], [3, 4], [5, 6]]`. Give `grid[2][0]`, `len(grid)`, `len(grid[0])` and `grid[-1][-1]`.][`5`, `3`, `2`, `6`]
  #q[Write code that makes a 3-row, 4-column grid of zeros where each row is a separate list.][
    ```python
    grid = []
    for r in range(3):
        grid.append([0] * 4)
    ```
    Not `[[0] * 4] * 3`, which makes three references to one row.
  ]
]

= Tuples and dictionaries

== Tuples

A *tuple* is like a list that can't be changed. Write it with round brackets (or just commas).

```python
point = (3, 4)
print(point[0])     # 3
x, y = point        # unpacking: x = 3, y = 4
a, b = 1, 2         # really a tuple on each side
a, b = b, a         # swap
print(a, b)         # 2 1
point[0] = 5        # TypeError: 'tuple' object does not support item assignment
```

You'll mostly meet tuples when a function returns several values (section 9.3).

#trap[A one-item tuple needs a comma: `(5,)`. Plain `(5)` is just the number 5 in brackets.]

== Dictionaries

A *dictionary* (`dict`) stores *key → value* pairs. You look a value up by its key instead of by a position. Keys are usually strings or numbers.

```python
ages = {"Ann": 20, "Bo": 31}
print(ages["Ann"])         # 20
ages["Cy"] = 25            # a new key adds a pair
ages["Ann"] = 21           # an existing key updates its value
print(len(ages))           # 3
print("Bo" in ages)        # True     `in` checks the KEYS
print(31 in ages)          # False    31 is a value, not a key
print(ages.get("Zed"))     # None     get() doesn't crash on a missing key
print(ages.get("Zed", 0))  # 0        ...and can give a default
print(ages["Zed"])         # KeyError: 'Zed'
```

Looping over a dictionary gives you its *keys*, in the order they were added:

```python
del ages["Bo"]
for name in ages:
    print(name, ages[name])     # Ann 21, then Cy 25
for name, age in ages.items():  # key and value together
    print(name, age)
```

The classic dictionary job is *counting*:

```python
counts = {}
for word in "to be or not to be".split():
    counts[word] = counts.get(word, 0) + 1
print(counts)    # {'to': 2, 'be': 2, 'or': 1, 'not': 1}
```

#tip[`counts[word] = counts.get(word, 0) + 1` is the one line to memorize. `counts[word] += 1` alone crashes with `KeyError` the first time a word appears. Hash tables, later in the course, are how dictionaries find a key this quickly.]

#selftest[
  #q[What prints?
    ```python
    d = {"a": 1}
    d["b"] = 2
    d["a"] += 5
    print(d, len(d))
    ```
  ][`{'a': 6, 'b': 2} 2`]
  #q[What happens with `d["z"]` when `"z"` isn't a key? Give two ways to avoid it.][`KeyError: 'z'`. Check first with `if "z" in d:`, or use `d.get("z")` / `d.get("z", default)`.]
  #q[Write code that builds a dictionary counting each letter of `"level"`. What is the result?][
    ```python
    counts = {}
    for ch in "level":
        counts[ch] = counts.get(ch, 0) + 1
    ```
    `{'l': 2, 'e': 2, 'v': 1}`
  ]
]

= Making decisions: `if`, `elif`, `else`

```python
def grade(mark):
    if mark >= 80:
        return "A"
    elif mark >= 70:
        return "B"
    elif mark >= 60:
        return "C"
    else:
        return "F"
```

- It's `elif`, not `else if`. Each condition line ends with a colon.
- No brackets are needed around the condition: `if mark >= 80:`. They're allowed but not the style.
- Python checks the conditions *in order* and runs *only the first* block whose condition is true. `else` runs when none were true.

#trap[
  The order of the conditions matters:
  #compare(
    ```python
    if mark >= 60:
        return "C"
    elif mark >= 80:    # never reached
        return "A"      # for 95 -> "C"
    ```,
    ```python
    if mark >= 80:
        return "A"
    elif mark >= 60:
        return "C"
    ```,
  )
]

`elif` and a second `if` are not the same thing. With separate `if`s, *every* true condition runs its block:

#compare(
  wrong-label: "Two ifs: both can run",
  right-label: "if / elif: at most one runs",
  ```python
  x = 85
  if x > 50:
      print("big")
  if x > 80:
      print("huge")
  # prints big, then huge
  ```,
  ```python
  x = 85
  if x > 50:
      print("big")
  elif x > 80:
      print("huge")
  # prints only big
  ```,
)

#trap[`if x = 5:` is a `SyntaxError`. `=` assigns and `==` compares. Python refuses to accept the C bug instead of silently assigning.]

#selftest[
  #q[What prints when `x = 15`?
    ```python
    if x > 10:
        print("A")
    elif x > 5:
        print("B")
    if x > 12:
        print("C")
    else:
        print("D")
    ```
  ][`A`, then `C`. The first `if`/`elif` chain prints `A` only. The second `if` is a separate statement, and its condition is true.]
  #q[Write `sign(n)` that returns `"positive"`, `"negative"` or `"zero"`.][
    ```python
    def sign(n):
        if n > 0:
            return "positive"
        elif n < 0:
            return "negative"
        else:
            return "zero"
    ```
  ]
  #q[Find the two syntax errors: `if x == 3 { print("yes") } else if x == 4: print("four")`][Python uses a colon and indentation, not braces: `if x == 3:` with `print("yes")` indented on the next line. And `else if` must be `elif`.]
]

= Loops

== `for` with `range`

```python
for i in range(start, end):
    ...
```
is the same as the C++ loop `for (int i = start; i < end; i++)`. The loop variable takes each value that `range` produces.

#remember[
  `range(start, end)` *stops before `end`*. `range(1, 5)` gives `1 2 3 4`, not `1 2 3 4 5`. To include `n`, write `range(1, n + 1)`. `range(n)` is short for `range(0, n)`.
]

A third argument is the *step*. A negative step counts down, and it still stops *before* `end`.

#table(
  columns: (auto, 1fr, auto),
  table.header[Loop header][Values of `i`][How many],
  [`range(5)`], [`0 1 2 3 4`], [5],
  [`range(2, 6)`], [`2 3 4 5`], [4],
  [`range(1, n + 1)`], [`1 2 … n`], [$n$],
  [`range(0, 10, 3)`], [`0 3 6 9`], [4],
  [`range(10, 0, -2)`], [`10 8 6 4 2` (not 0)], [5],
  [`range(5, 0, -1)`], [`5 4 3 2 1`], [5],
  [`range(4, -1, -1)`], [`4 3 2 1 0`], [5],
  [`range(5, 5)` or `range(6, 2)`], [nothing: the loop body never runs], [0],
)

#trap[
  - Counting down needs a negative step. `range(5, 0)` is *empty*: it doesn't count down by itself.
  - `range` only takes ints, so `range(n / 2)` is a `TypeError`. Use `range(n // 2)`.
]

#trap[
  In C++ you can change `i` inside the loop to skip ahead. In Python, the `for` line *hands out the next value from `range` every pass*, whatever you did to `i`:
  ```python
  for i in range(3):
      print(i)
      i = i + 10       # no effect on the next pass
  ```
  This prints `0 1 2`. If you need to control the counter yourself, use a `while` loop.
]

== Counting how many times a loop runs

Quiz 2 is all about counting operations, and that starts with counting *how many times a loop body runs*.

#remember[
  With step 1, `range(start, end)` runs $"end" - "start"$ times (0 if `end` ≤ `start`). With step $k$, it runs $(("end" - "start") \/ k)$ times, *rounded up*. When unsure, list the values for a small case and count them.
]

#table(
  columns: (auto, auto, auto),
  table.header[Loop][Values][Times],
  [`for i in range(0, n)`], [`0 … n-1`], [$n$],
  [`for i in range(1, n)`], [`1 … n-1`], [$n - 1$],
  [`for i in range(2, n + 1)`], [`2 … n`], [$n - 1$],
  [`for i in range(0, n, 2)`], [`0 2 4 …`], [$n \/ 2$ (rounded up)],
)

*Nested loops.* When the inner loop doesn't depend on the outer one, *multiply*:

```python
count = 0
for i in range(4):
    for j in range(3):
        count += 1
print(count)    # 12 = 4 × 3
```

When the inner loop *depends* on the outer variable, *add up* the inner counts pass by pass. Here's a hand trace with `n = 5`:

```python
count = 0
for i in range(5):
    for j in range(i):
        count += 1
print(count)    # 10
```

#table(
  columns: (auto, auto, auto, auto, auto, auto),
  table.header[`i`][0][1][2][3][4],
  [values of `j`], [none], [`0`], [`0 1`], [`0 1 2`], [`0 1 2 3`],
  [inner runs], [0], [1], [2], [3], [4],
  [`count` after], [0], [1], [3], [6], [10],
)

The total is $0 + 1 + 2 + 3 + 4 = 10$. In general $0 + 1 + dots + (n - 1) = n(n - 1) \/ 2$.

*A halving loop.* When the variable is divided each pass, count the passes by hand:

```python
n = 40
count = 0
while n > 1:
    n = n // 2
    count += 1
print(count)    # 5
```

#table(
  columns: (auto, auto, auto, auto, auto, auto, auto),
  table.header[pass][start][1][2][3][4][5],
  [`n`], [40], [20], [10], [5], [2], [1],
  [`count`], [0], [1], [2], [3], [4], [5],
)

After pass 5, `n` is 1 and `n > 1` is false, so the loop stops. Halving loops run about $log_2 n$ times.

*Preview of Quiz 2.* The course turns these counts into a running time with its 5-step method. Every operator, assignment, comparison, function call and `return` counts as 1. A `for ... in range(...)` line counts one per pass, plus 1 for the `range` call, plus 1 for each operator or call in its arguments.

#analysis(
  vars: [Let $n$ represent the length of `nums`. Let $T(n)$ represent the number of operations `total_of` performs.],
  code: ```python
  def total_of(nums):
      total = 0                        # 1
      for i in range(0, len(nums)):    # n + 2   (n passes, range, len)
          total = total + nums[i]      # 2n      (+ and =, n times)
      return total                     # 1
  ```,
  expr: $T(n) = 1 + (n + 2) + 2n + 1$,
  simplify: $T(n) = 3n + 4$,
  result: [$T(n)$ is $O(n)$],
)

== Looping over a list or string

`for x in sequence` gives you each *item* in turn. No index is needed:

```python
for name in ["Ann", "Bo"]:
    print("Hi", name)
for ch in "abc":
    print(ch.upper(), end="")      # ABC
```

When you need the *position* (to change items, or to compare neighbours), loop over the indexes with `range(len(...))`:

#compare(
  wrong-label: "✗ Changes nothing",
  right-label: "✓ Changes the list",
  ```python
  nums = [1, 2, 3]
  for x in nums:
      x = x * 10   # x is just a name
  print(nums)      # [1, 2, 3]
  ```,
  ```python
  nums = [1, 2, 3]
  for i in range(len(nums)):
      nums[i] = nums[i] * 10
  print(nums)      # [10, 20, 30]
  ```,
)

#extra[`for i, x in enumerate(nums):` gives the index and the item together.]

== `while`, `break` and `continue`

```python
i = 1
while i < 10:
    print(i)
    i += 1
```

Use `while` when the counter doesn't move by a fixed step (it doubles or halves), or when you don't know how many passes you'll need. Walking a linked list until you reach `None` is the most important example in this course:

```python
curr = self.front
while curr is not None:
    print(curr.data)
    curr = curr.next       # forget this line and the loop never ends
```

#trap[A `while` loop must change something its condition checks. Forgetting `i += 1` or `curr = curr.next` gives an *infinite loop*.]

`break` leaves the loop at once. `continue` skips the rest of this pass and moves on to the next one.

```python
for n in range(1, 10):
    if n % 2 == 0:
        continue          # skip even numbers
    if n > 6:
        break             # stop completely at 7
    print(n)              # prints 1, 3, 5
```

`return` inside a loop ends the *whole function*, loop and all. That's the usual way to stop a search once you've found the item.

#selftest[
  #q[How many times does each loop body run? (a) `range(3, 10)` (b) `range(0, 20, 5)` (c) `range(10, 0, -3)` (d) `range(1, n + 1)` (e) `range(n, n)`][(a) 7 (b) 4: `0 5 10 15` (c) 4: `10 7 4 1` (d) $n$ (e) 0]
  #q[Write the C++ loop `for (int i = 10; i >= 0; i -= 2)` in Python.][`for i in range(10, -1, -2):`. The end must be −1 so that 0 is included.]
  #q[How many times does the body run when `n = 4`? What about for any `n`?
    ```python
    for i in range(n):
        for j in range(i, n):
            print(i, j)
    ```
  ][For `n = 4`: 4 + 3 + 2 + 1 = 10. In general $n + (n - 1) + dots + 1 = n(n + 1) \/ 2$.]
  #q[`i = 1`, then `while i < 100: i = i * 2`. How many passes, and what is `i` at the end?][7 passes (`i` goes 1, 2, 4, 8, 16, 32, 64, 128). At the end `i` is `128`.]
  #q[What prints?
    ```python
    for k in range(6):
        if k == 4:
            break
        if k % 2 == 1:
            continue
        print(k)
    ```
  ][`0`, then `2`.]
]

= Functions

== `def` and `return`

```python
def area(width, height):
    return width * height

print(area(3, 4))      # 12
```

There are no return types or parameter types. A function that ends without `return` (or with a bare `return`) gives back `None`.

#compare(
  wrong-label: "✗ Prints, returns None",
  right-label: "✓ Returns the value",
  ```python
  def double(x):
      print(x * 2)

  y = double(5)    # prints 10
  print(y + 1)     # TypeError:
                   # None + 1
  ```,
  ```python
  def double(x):
      return x * 2

  y = double(5)
  print(y + 1)     # 11
  ```,
)

#trap[
  *Returning too early inside a loop.* The function below only ever looks at the first item:
  #compare(
    ```python
    def all_positive(nums):
        for x in nums:
            if x > 0:
                return True
            else:
                return False
    ```,
    ```python
    def all_positive(nums):
        for x in nums:
            if x <= 0:
                return False
        return True    # after the loop
    ```,
  )
  Return `False` as soon as one item fails. Return `True` only *after* the loop, once every item has been checked.
]

A `def` must run before the function is called, so put your functions above the code that uses them.

== Default arguments

A parameter can have a *default value* that's used when the caller leaves it out. Parameters with defaults must come *after* those without.

```python
def greet(name, greeting="Hello"):
    return f"{greeting}, {name}!"

print(greet("Sam"))                       # Hello, Sam!
print(greet("Sam", "Hi"))                 # Hi, Sam!
print(greet(greeting="Yo", name="Kim"))   # Yo, Kim!   (by name, any order)
```

You'll see defaults in every node class in this course: `def __init__(self, data, next=None, prev=None)`.

#trap[
  *A list (or dict) as a default value is created once*, when the `def` runs, and then shared by every call:
  ```python
  def add_item(item, items=[]):
      items.append(item)
      return items

  print(add_item("a"))   # ['a']
  print(add_item("b"))   # ['a', 'b']   the same list again!
  ```
  The fix is the pattern the course uses everywhere: default to `None`, then make a new list inside.
  ```python
  def add_item(item, items=None):
      if items is None:
          items = []
      items.append(item)
      return items
  ```
]

== Returning several values

Separate the values with commas. Python packs them into a tuple, and the caller can unpack them:

```python
def min_max(nums):
    lo = nums[0]
    hi = nums[0]
    for x in nums:
        if x < lo:
            lo = x
        if x > hi:
            hi = x
    return lo, hi

low, high = min_max([4, 9, 1, 7])
print(low, high)          # 1 9
print(min_max([5]))       # (5, 5)
```

== Scope and passing lists

A variable you *assign* inside a function is *local*: it exists only during that call. It doesn't touch a global variable with the same name.

```python
count = 0
def bump():
    count = 99              # a NEW local variable
    print("inside:", count)

bump()
print("outside:", count)
```
```text
inside: 99
outside: 0
```

A function *can read* a global without assigning it. But if the function assigns the name anywhere, Python treats it as local *everywhere* in that function. So `total = total + x` inside a function crashes with `UnboundLocalError` when `total` is a global.

#key[In this course you don't need globals. Keep state inside objects (`self.count`), or pass values in and return them.]

#extra[`global count` at the top of a function lets it assign the global. Avoid it: it makes code hard to follow.]

*Passing lists to functions.* Python passes every argument the same way: the function's parameter becomes *another name for the caller's object*. That's like passing a pointer by value in C++. So:
- *changing* the object (`lst.append`, `lst[0] = …`) is visible to the caller;
- *reassigning* the parameter (`lst = [...]`) only moves the local name.

```python
def add_zero(lst):
    lst.append(0)          # changes the caller's list

def replace(lst):
    lst = [9, 9]           # only the local name moves

nums = [1, 2]
add_zero(nums)
replace(nums)
print(nums)                # [1, 2, 0]
```

#selftest[
  #q[What prints?
    ```python
    def f(x):
        x = x * 2
        return x
    a = 5
    b = f(a)
    print(a, b)
    ```
  ][`5 10`. The `x` inside `f` is local. Making it refer to 10 doesn't change `a`.]
  #q[Write `evens_info(nums)`, which returns two values: how many even numbers are in `nums`, and their sum.][
    ```python
    def evens_info(nums):
        count = 0
        total = 0
        for x in nums:
            if x % 2 == 0:
                count += 1
                total += x
        return count, total
    ```
  ]
  #q[What prints, and why?
    ```python
    def tag(word, tags=[]):
        tags.append(word)
        return len(tags)
    print(tag("x"), tag("y"), tag("z"))
    ```
  ][`1 2 3`. The default list is created once and shared by every call, so it keeps growing. Fix: `tags=None`, then `if tags is None: tags = []`.]
  #q[What prints?
    ```python
    def clear_it(lst):
        lst = []
    def empty_it(lst):
        while len(lst) > 0:
            lst.pop()
    a = [1, 2]
    b = [3, 4]
    clear_it(a)
    empty_it(b)
    print(a, b)
    ```
  ][`[1, 2] []`. `clear_it` only rebinds its local name. `empty_it` changes the list itself.]
]

= Classes and objects

== A first class, and `self`

```python
class Rectangle:
    def __init__(self, width, height):     # the constructor
        self.width = width                 # data members are created here
        self.height = height

    def area(self):                        # a method
        return self.width * self.height

    def scale(self, factor):
        self.width = self.width * factor
        self.height = self.height * factor

r = Rectangle(3, 4)       # no "new": call the class like a function
print(r.area())           # 12
r.scale(2)
print(r.width, r.height, r.area())     # 6 8 48
```

- `__init__` (two underscores on each side) is the constructor. Python calls it for you when you write `Rectangle(3, 4)`.
- *Data members are created by assigning to `self.something`*, usually in `__init__`. You don't declare them.
- There's no `public` or `private`: everything is reachable as `r.width`.
- You never `delete` an object. Python frees it once no name refers to it any more.

`self` is the object the method was called on: Python's `this`. Unlike C++, you must write it *every time*:
- it is the *first parameter* of every method, including `__init__`;
- every data member is reached as `self.name`, even inside the class.

`r.area()` is really `Rectangle.area(r)`: Python passes `r` in as `self` for you.

#compare(
  ```python
  class Counter:
      def __init__(self):
          count = 0      # a local: lost!
      def increment():   # no self
          self.count += 1
  ```,
  ```python
  class Counter:
      def __init__(self):
          self.count = 0
      def increment(self):
          self.count += 1
  ```,
)

#trap[
  - Missing `self` in the parameter list: `c.increment()` gives `TypeError: Counter.increment() takes 0 positional arguments but 1 was given`.
  - Missing `self.` on a member: `count = 0` makes a local variable that vanishes when `__init__` ends. Later, `self.count` is an `AttributeError`.
  - Missing `()` on a call: `print(r.area)` prints `<bound method ...>` instead of calling it.
]

#extra[Add a `__str__(self)` method that returns a string, and `print(r)` will show that string instead of `<__main__.Rectangle object at 0x...>`.]

== Nested classes: `LinkedList.Node`

The course defines a node class *inside* the class that uses it. A linked list is made of nodes, but code outside the list never needs to know nodes exist, so the `Node` class is tucked inside. This is the version on the midterm reference sheet:

```python
class LinkedList:
    class Node:
        def __init__(self, data, next=None, prev=None):
            self.data = data
            self.next = next       # the node after this one (or None)
            self.prev = prev       # the node before this one (or None)

    def __init__(self):
        self.front = None          # an empty list: no nodes yet
        self.back = None
```

Outside the class, the node class is `LinkedList.Node`. Inside a method, write `self.Node(...)`. A node's `next` and `prev` hold references to other nodes (like pointers in C++), or `None`.

```python
ll = LinkedList()
a = LinkedList.Node(10)
b = LinkedList.Node(20, None, a)   # next=None, prev=a
a.next = b
ll.front = a
ll.back = b
print(ll.front.data)           # 10
print(ll.front.next.data)      # 20
print(ll.back.prev.data)       # 10
print(ll.back.next)            # None
```

Walking the list is the `while` loop from section 8.4, written as a method:

```python
    def print_all(self):
        curr = self.front
        while curr is not None:
            print(curr.data)
            curr = curr.next
```

The reference sheet's `push_front` shows `self.Node(...)` in use. It makes a node whose `next` is the old front, then fixes the links:

```python
    def push_front(self, data):
        nn = self.Node(data, self.front)   # new node; its next is the old front
        if self.front is None:             # list was empty:
            self.back = nn                 #   the new node is also the back
        else:
            self.front.prev = nn           # old front points back to it
        self.front = nn
```

#side(
  fig(llist((10, 20), double: true, back: true), caption: [before `push_front(5)`]),
  fig(llist((5, 10, 20), double: true, back: true, new: 0), caption: [after: the dashed node is new]),
)

#tip[Quiz 4 and the linked-list guide cover these methods properly. For Quiz 1, be able to *read* this code: say what `ll.front.next.data` is, and know that `curr = curr.next` moves one node along.]

#trap[
  `curr.data` when `curr` is `None` is the most common crash in the course: `AttributeError: 'NoneType' object has no attribute 'data'`. Before you follow a link, make sure it isn't `None`.
]

== Inheritance

A class can extend another one. Put the base class in brackets, and call the base constructor with `super().__init__(...)` (no `self` inside the brackets):

```python
class Shape:
    def __init__(self, name):
        self.name = name
    def describe(self):
        return f"I am a {self.name}"

class Square(Shape):
    def __init__(self, side):
        super().__init__("square")
        self.side = side
    def area(self):
        return self.side ** 2

s = Square(3)
print(s.describe())     # I am a square    (inherited)
print(s.area())         # 9
```

#selftest[
  #q[What prints?
    ```python
    class Tally:
        def __init__(self, start=0):
            self.total = start
        def add(self, amount=1):
            self.total += amount
            return self.total
    t = Tally(5)
    t.add()
    print(t.add(3))
    u = Tally()
    print(u.add(), t.total)
    ```
  ][`9`, then `1 9`. `t` goes 5 → 6 → 9. `u` starts at 0 and goes to 1.]
  #q[Find the two bugs.
    ```python
    class Pet:
        def __init__(self, name):
            name = name
        def speak():
            return self.name + " says hi"
    ```
  ][`__init__` must store the name as `self.name = name` (otherwise it's a local that's lost). `speak` needs `self` as its parameter: `def speak(self):`.]
  #q[Write a class `BankAccount` with a `balance` that starts at 0, a `deposit(amount)` method, and a `withdraw(amount)` method that raises `ValueError` if there isn't enough money.][
    ```python
    class BankAccount:
        def __init__(self):
            self.balance = 0
        def deposit(self, amount):
            self.balance += amount
        def withdraw(self, amount):
            if amount > self.balance:
                raise ValueError("insufficient funds")
            self.balance -= amount
    ```
  ]
  #q[A doubly linked `LinkedList` holds 5 ⇄ 8 ⇄ 13. Give `ll.front.next.next.data`, `ll.back.prev.prev.data`, `ll.front.prev` and `ll.back.prev.next.data`.][`13`, `5`, `None`, `13`]
]

= Errors and exceptions

== Common errors

When something goes wrong, Python stops and prints a *traceback*. Read its *last line* first: it names the exception and says what went wrong.

#table(
  columns: (auto, 1fr, auto),
  table.header[Exception][Usual cause][Example],
  [`IndexError`], [Index past the end; `pop` from an empty list], [`[1, 2][2]`],
  [`KeyError`], [Dictionary key that isn't there], [`{"a": 1}["b"]`],
  [`TypeError`], [Wrong type for the operation; wrong number of arguments], [`"3" + 4`],
  [`ValueError`], [Right type, bad value], [`int("abc")`],
  [`NameError`], [Misspelled or undefined name], [`print(totl)`],
  [`ZeroDivisionError`], [Dividing by zero (also with `//` and `%`)], [`10 // 0`],
  [`AttributeError`], [The object has no such member: often `None.data`], [`curr.next` when `curr` is `None`],
  [`IndentationError`], [Inconsistent indentation], [],
)

== `raise`, `try` and `except`

Your own code can signal an error with `raise`, just like `throw` in C++. Data structures do this when an operation makes no sense, such as popping from an empty stack:

```python
class Stack:
    def __init__(self):
        self.items = []

    def push(self, data):
        self.items.append(data)

    def pop(self):
        if len(self.items) == 0:
            raise IndexError("pop from an empty stack")
        return self.items.pop()
```

`raise` stops the method at once, so nothing after it runs. Use the exception type that fits: `IndexError` for a bad position or an empty container, `ValueError` for a bad value, `KeyError` for a missing key.

#trap[
  *Printing an error message is not raising one.* `print("Error: empty")` lets the method carry on (and return `None`). If the question says "raise an `IndexError`", write `raise IndexError("...")`. And if it says "do nothing when the list is empty", don't raise: the notes' `pop_front` simply does nothing when the list is empty.
]

*Catching exceptions.* `try`/`except` runs code that might fail, and handles the failure instead of crashing:

```python
s = Stack()
try:
    s.pop()
    print("not printed")       # skipped: pop raised
except IndexError as e:
    print("Error:", e)
print("still running")
```
```text
Error: pop from an empty stack
still running
```

#selftest[
  #q[Name the exception each one raises: (a) `[1, 2][2]` (b) `{"a": 1}["b"]` (c) `"3" + 4` (d) `int("x")` (e) `None.next` (f) `10 // 0`][(a) `IndexError` (b) `KeyError` (c) `TypeError` (d) `ValueError` (e) `AttributeError` (f) `ZeroDivisionError`]
  #q[Write `get_first(lst)`, which returns the first item, or raises an `IndexError` with the message `"empty list"` when `lst` is empty.][
    ```python
    def get_first(lst):
        if len(lst) == 0:
            raise IndexError("empty list")
        return lst[0]
    ```
  ]
  #q[What prints?
    ```python
    def safe_div(a, b):
        if b == 0:
            raise ValueError("b is zero")
        return a // b
    try:
        print(safe_div(9, 2))
        print(safe_div(1, 0))
        print("after")
    except ValueError as e:
        print("caught", e)
    ```
  ][`4`, then `caught b is zero`. `"after"` never prints, because the `raise` jumps straight to `except`.]
]

= C++ to Python: the differences in one table

#table(
  columns: (auto, 1fr, 1fr),
  table.header[Idea][C++][Python],
  [Blocks], [`{ }`], [colon `:` + indentation],
  [End of statement], [`;`], [end of the line],
  [Comments], [`//` and `/* */`], [`#`],
  [Declare a variable], [`int x = 5;`], [`x = 5` (no type: dynamic typing)],
  [Booleans, null], [`true`, `false`, `nullptr`], [`True`, `False`, `None`],
  [Integer division], [`7 / 2` is `3`], [`7 / 2` is `3.5`, `7 // 2` is `3`],
  [Negative remainder], [`-9 % 5` is `-4`], [`-9 % 5` is `1`],
  [Power], [`pow(2, 10)`], [`2 ** 10`],
  [Logic], [`&&`  `||`  `!`], [`and`  `or`  `not`],
  [Increment], [`i++`], [`i += 1` (no `++`)],
  [Else-if], [`else if`], [`elif`],
  [Counting loop], [`for (int i = 0; i < n; i++)`], [`for i in range(0, n):`],
  [Loop over items], [`for (auto x : v)`], [`for x in lst:`],
  [Array], [fixed size, one type], [list: grows, any mix of types],
  [Length], [track it yourself, or `v.size()`], [`len(lst)`],
  [Strings], [`std::string` can be changed], [`str` is immutable; methods return new strings],
  [Character], [`char`], [a string of length 1],
  [Function], [`int f(int x) { ... }`], [`def f(x):`],
  [Constructor], [`ClassName(...)`], [`def __init__(self, ...):`],
  [This object], [`this->x` (often implicit)], [`self.x` (always written)],
  [Create an object], [`new Node(5)` or `Node n(5);`], [`Node(5)`],
  [Free memory], [`delete`], [automatic (garbage collection)],
  [Nested node type], [`struct Node` inside the class], [`class Node` inside the class; `self.Node(...)`],
  [Access control], [`private:` / `public:`], [none (a leading `_` means "internal" by convention)],
  [Arguments], [by value, `&` reference, or pointer], [always the object reference: changing the object is visible, reassigning isn't],
  [Errors], [`throw std::out_of_range(...)`], [`raise IndexError("...")`],
  [Program start], [`int main()`], [top-level code runs top to bottom],
)

#selftest[
  #q[Translate to Python:
    ```cpp
    int total = 0;
    for (int i = 1; i <= n; i++) {
        if (i % 3 == 0 && i % 5 != 0) {
            total += i;
        }
    }
    ```
  ][
    ```python
    total = 0
    for i in range(1, n + 1):
        if i % 3 == 0 and i % 5 != 0:
            total += i
    ```
  ]
  #q[In C++, `7 / 2` gives `3`. Which Python expression gives the same answer, and what does `7 / 2` give in Python?][`7 // 2` gives `3`. In Python, `7 / 2` gives `3.5`.]
]

= Quiz-style practice

Write each answer by hand, then check the answer key. Allow about 4 minutes for each "what prints" and 6–8 minutes for each function.

#selftest[
  #q[What prints?
    ```python
    words = ["data", "structures", "and", "algorithms"]
    result = []
    for w in words:
        if len(w) > 3:
            result.append(w[0].upper())
    print("".join(result), len(result))
    ```
  ][`DSA 3`]
  #q[What prints?
    ```python
    x = [1, 2, 3]
    y = x
    x = x + [4]
    y.append(5)
    print(x)
    print(y)
    ```
  ][`[1, 2, 3, 4]`, then `[1, 2, 3, 5]`. `x + [4]` builds a *new* list and points `x` at it, so after that line `x` and `y` are separate lists.]
  #q[Write `reverse_list(lst)`, which returns a *new* list with the items in reverse order. Don't use slicing, `reverse` or `reversed`, and don't change `lst`.][
    ```python
    def reverse_list(lst):
        result = []
        for i in range(len(lst) - 1, -1, -1):
            result.append(lst[i])
        return result
    ```
  ]
  #q[Write a class `Playlist`. The constructor takes a `name` and starts with an empty list of songs. `add(title)` adds a song to the end. `play_next()` removes and returns the first song, or raises `IndexError("playlist is empty")` when there are none. `size()` returns the number of songs.][
    ```python
    class Playlist:
        def __init__(self, name):
            self.name = name
            self.songs = []

        def add(self, title):
            self.songs.append(title)

        def play_next(self):
            if len(self.songs) == 0:
                raise IndexError("playlist is empty")
            return self.songs.pop(0)

        def size(self):
            return len(self.songs)
    ```
  ]
]

#summary[
#table(
  columns: (auto, 1fr),
  table.header[Concept][Remember],
  [Blocks], [Colon at the end of the opening line, then indent. `elif`, not `else if`. `pass` for an empty block.],
  [Types], [`int` (no overflow), `float`, `str` (no char type), `bool` (`True`/`False`), `None`. Check with `type(x)`.],
  [False values], [`False`, `None`, `0`, `0.0`, `""`, `[]`, `{}`. Everything else is true (even `"0"` and `[0]`).],
  [Conversions], [`int("42")`, `int(3.9)` → `3` (chops), `float("2.5")`, `str(10)`. `int("3.5")` → `ValueError`.],
  [Division], [`/` always a float (`8 / 2` → `4.0`). `//` floor division. `%` remainder. `**` power. Indexes need `//`.],
  [Logic], [`and`, `or`, `not` (lazy: put the safety check first). No `++`: use `+= 1`.],
  [`==` vs `is`], [`==` same value. `is` same object. Always `is None` / `is not None`.],
  [Indexing], [From 0. `-1` is the last item. Indexing past the end → `IndexError`. Slicing never crashes.],
  [Slicing], [`s[start:end]` stops before `end`. `s[:3]` first three, `s[-3:]` last three, `s[::-1]` reversed.],
  [Strings], [Immutable: methods *return* new strings. `lower`, `upper`, `strip`, `split`, `sep.join(lst)`, `replace`, `find` (−1), `count`.],
  [f-strings], [`f"{name} has {n * 2}"`. `{x:.2f}` for 2 decimals. `print(a, b, sep="-", end="")`.],
  [Lists], [`[0] * n`. `append` (returns `None`!), `insert(i, x)`, `pop()`, `pop(i)`, `remove(x)`, `len`, `in`.],
  [Aliasing], [`b = a` is the SAME list. Copy with `a[:]`, `a.copy()`, `list(a)`. Grid rows: build each one in a loop, never `[[0] * c] * r`.],
  [Tuples], [Immutable. `a, b = b, a` swaps. `(5,)` is a one-item tuple.],
  [Dicts], [`d[k] = v` adds or updates. `k in d` checks keys. `d.get(k, 0)`. Missing `d[k]` → `KeyError`. Count: `d[k] = d.get(k, 0) + 1`.],
  [`range`], [`range(start, end, step)`: end NOT included. `range(1, n + 1)` is 1…n. Count down: `range(n - 1, -1, -1)`.],
  [Loop counts], [Step 1: `end − start`. Step $k$: divide by $k$, round up. Nested: multiply, or add up when the inner loop depends on the outer one ($n(n-1)\/2$). Halving: about $log_2 n$.],
  [for vs while], [`for x in lst` reads items (assigning to `x` changes nothing). `range(len(lst))` when you need the index. `while` for doubling/halving or walking `curr = curr.next`.],
  [Functions], [`def f(a, b=0):`. No `return` → `None`. Return several values with `return x, y`. Return `True` only after the loop.],
  [Defaults], [Never `items=[]`: use `items=None`, then `if items is None: items = []`.],
  [Scope], [Assigning inside a function makes a local. Changing a passed-in list is visible to the caller. Reassigning the parameter isn't.],
  [Classes], [`__init__(self, ...)`, `self.x = ...` creates members, `self` is the first parameter of every method. Create with `C(...)`, no `new`.],
  [Nested Node], [`class Node` inside `LinkedList`. `self.Node(...)` inside methods, `LinkedList.Node(...)` outside. `self.front`, `self.back`; nodes hold `data`, `next`, `prev`.],
  [Exceptions], [`raise IndexError("msg")` stops the method. `try:` / `except IndexError as e:`. `None.data` → `AttributeError`.],
)
]
