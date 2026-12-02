// Quiz 3: recursion, analysis of recursive functions, searching and sorting.
// Guides: guides/src/03-recursion.typ (ref code REC), guides/src/04-searching-sorting.typ (ref code SS).
(function () {
const C = String.raw;   // Python source: backslashes stay as written

// shared self-marking points for recursive analyses
const P = {
  vars: { t: "Defines n (the size of the problem) and T(n) (the number of operations)", kw: ["represent|let n|n is|n =", "t\\(n\\)"], min: 2 },
  base: (t, kw) => ({ t: "Base case: " + t, kw, min: 1 }),
  rec: (t, kw) => ({ t: "Recurrence: " + t, kw, min: 1 }),
  expand: (t, kw) => ({ t: "Expands to a pattern in k: " + t, kw, min: 1 }),
  closed: (t, kw) => ({ t: "Closed form: " + t, kw, min: 1 }),
  big: (t, kw) => ({ t: "Big-O: " + t, kw, min: 1 }),
};

DSA.addBank("quiz3", {
  short: "Recursion",
  tab: "Quiz 3",
  title: "Recursion & Recursive Analysis",
  blurb: "Base cases and the run-time stack, tracing and writing recursive functions (wrapper + helper with indexes), analysing them with recurrences, plus linear and binary search and the five sorts.",
  guides: [["03-recursion", "Recursion"], ["04-searching-sorting", "Searching & Sorting"]],
  refCodes: { REC: "03-recursion", SS: "04-searching-sorting" },
  format: [["Format", "Paper, pencil"], ["Time", "About 20 minutes"], ["Covers", "Recursion, analysis of recursive functions, searching and sorting"]],
  mockMinutes: 20,
  includes: [],
  topics: [
    ["rec-basics", "Base case & recursive case"],
    ["rec-stack", "Run-time stack & order of calls"],
    ["rec-write", "Writing recursive functions"],
    ["rec-helper", "Wrapper + helper, indexes vs slicing"],
    ["rec-analysis", "Analysis of recursive functions"],
    ["rec-drawbacks", "Drawbacks of recursion"],
    ["ss-linear", "Linear search"],
    ["ss-binary", "Binary search"],
    ["ss-simple", "Bubble, selection & insertion sort"],
    ["ss-merge", "Merge sort"],
    ["ss-quick", "Quick sort"],
    ["ss-compare", "Comparing searches & sorts"],
  ],

  // ------------------------------------------------------------------ Level 1
  mcq: [
    { id: "q3-m01", topic: "rec-basics", ref: "REC §1.1",
      q: "What is a <strong>base case</strong>?",
      opts: ["An input simple enough to answer directly, without a recursive call", "The first call made to a recursive function", "The case that makes the most recursive calls", "The line that contains the recursive call"], a: 0,
      why: "The base case is the \"easy case\": the answer is returned directly, so the recursion stops there. Every recursive call must move toward it." },
    { id: "q3-m02", topic: "rec-basics", ref: "REC §1.3",
      q: "What happens when <code>f(5)</code> is called?", code: C`def f(n):
    if n == 0:
        return 0
    return n + f(n - 2)`,
      opts: ["It never reaches 0 (5, 3, 1, −1, …) and raises <code>RecursionError</code>", "It returns 9", "It returns 15", "It returns 0"], a: 0,
      why: "Subtracting 2 from an odd number skips 0. The base case checks <code>== 0</code> only, so it is never reached. Using <code>n &lt;= 0</code> would fix it." },
    { id: "q3-m03", topic: "rec-basics", ref: "REC §1.2",
      q: "In the notes' factorial (<code>rc = 1</code>, <code>if n &gt; 1: rc = n * factorial(n - 1)</code>, <code>return rc</code>), which inputs are base cases?",
      opts: ["Every <code>n &lt;= 1</code>", "Only <code>n == 0</code>", "Only <code>n == 1</code>", "There is no base case: the <code>if</code> is the recursive case"], a: 0,
      why: "When <code>n &lt;= 1</code> the <code>if</code> is false, so no recursive call happens and <code>rc</code> (1) is returned. 0 and 1 both give 1." },
    { id: "q3-m04", topic: "rec-stack", ref: "REC §2.1",
      q: "During <code>factorial(4)</code>, how many <code>factorial</code> frames are on the run-time stack at the deepest point (notes' version)?",
      opts: ["4", "1", "5", "24"], a: 0,
      why: "factorial(4), (3), (2) and (1) are all on the stack at once. Each one waits for the call above it to return. factorial(1) is the base case, so it makes no further call." },
    { id: "q3-m05", topic: "rec-stack", ref: "REC §2.1",
      q: "In <code>factorial(4)</code>, the call <code>factorial(3)</code> sets its <code>rc</code> to 6. What happens to the <code>rc</code> of <code>factorial(4)</code>?",
      opts: ["Nothing: every call has its own <code>rc</code> in its own frame", "It also becomes 6", "It becomes 6 when <code>factorial(3)</code> returns", "It is overwritten with 1"], a: 0,
      why: "Each call gets its own copy of its parameters and local variables. <code>factorial(4)</code> only changes its own <code>rc</code>, to 4 * 6 = 24, when the call returns." },
    { id: "q3-m06", topic: "rec-stack", ref: "REC §2.4",
      q: "What does <code>p(3)</code> print?", code: C`def p(n):
    if n > 0:
        p(n - 1)
        print(n, end=" ")`,
      opts: ["<code>1 2 3</code>", "<code>3 2 1</code>", "<code>3 2 1 0</code>", "<code>0 1 2 3</code>"], a: 0,
      why: "The print comes <em>after</em> the recursive call, so it runs on the way back up. The deepest call (n = 1) prints first." },
    { id: "q3-m07", topic: "rec-stack", ref: "REC §2.4",
      q: "What does <code>p(3)</code> print?", code: C`def p(n):
    if n > 0:
        print(n, end=" ")
        p(n - 1)
        print(n, end=" ")`,
      opts: ["<code>3 2 1 1 2 3</code>", "<code>3 2 1 3 2 1</code>", "<code>1 2 3 3 2 1</code>", "<code>3 3 2 2 1 1</code>"], a: 0,
      why: "The first print runs going down (3, 2, 1); the second runs coming back up, in reverse (1, 2, 3)." },
    { id: "q3-m08", topic: "rec-stack", ref: "REC §2.3",
      q: "How many calls to <code>fib</code> (including the first) does <code>fib(4)</code> make?", code: C`def fib(n):
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)`,
      opts: ["9", "4", "5", "16"], a: 0,
      why: "fib(4) → fib(3) (5 calls in its tree) + fib(2) (3 calls), plus fib(4) itself: 1 + 5 + 3 = 9." },
    { id: "q3-m09", topic: "rec-helper", ref: "REC §3.3",
      q: "Why does the course pair a public <strong>wrapper</strong> with a recursive <strong>helper</strong>?",
      opts: ["The helper needs extra parameters (an index, low/high) that the user shouldn't have to pass", "Python doesn't allow a function to call itself directly", "The wrapper makes the function faster", "The helper is needed to catch <code>RecursionError</code>"], a: 0,
      why: "The wrapper keeps the simple signature (<code>is_palindrome(word)</code>) and makes the first call with starting values (<code>0</code>, <code>len(word) - 1</code>)." },
    { id: "q3-m10", topic: "rec-helper", ref: "REC §3.6",
      q: "What is the run time of this function with respect to the length n of the list?", code: C`def total(my_list):
    if len(my_list) == 0:
        return 0
    return my_list[0] + total(my_list[1:])`,
      opts: ["<em>O</em>(n<sup>2</sup>)", "<em>O</em>(n)", "<em>O</em>(log n)", "<em>O</em>(1)"], a: 0,
      why: "The slice <code>my_list[1:]</code> copies n − 1 items in every call: T(n) = n + c + T(n − 1), which sums to about n²/2." },
    { id: "q3-m11", topic: "rec-helper", ref: "REC §3.4",
      q: "A palindrome helper uses <code>left</code> and <code>right</code> indexes moving toward each other. Which base case is correct for every length of string?",
      opts: ["<code>if left &gt;= right: return True</code>", "<code>if left == right: return True</code>", "<code>if left &gt; right: return False</code>", "<code>if right == 0: return True</code>"], a: 0,
      why: "With an even length the indexes cross (e.g. left = 2, right = 1) without ever being equal, so <code>==</code> misses the base case. <code>&gt;=</code> catches both the odd and even cases." },
    { id: "q3-m12", topic: "rec-write", ref: "REC §3.7",
      q: "What does <code>find([4, 7, 9], 7, 0)</code> return?", code: C`def find(my_list, key, i):
    if i == len(my_list):
        return -1
    if my_list[i] == key:
        return i
    find(my_list, key, i + 1)`,
      opts: ["<code>None</code>", "<code>1</code>", "<code>-1</code>", "It raises an error"], a: 0,
      why: "The last line calls the helper but doesn't <code>return</code> its result. The first call (i = 0) falls off the end and returns <code>None</code>." },
    { id: "q3-m13", topic: "rec-write", ref: "REC §3.2",
      q: "Which recursive case correctly computes the sum of the digits of <code>n</code> (base case: <code>n &lt; 10</code> returns <code>n</code>)?",
      opts: ["<code>return n % 10 + digit_sum(n // 10)</code>", "<code>return n // 10 + digit_sum(n % 10)</code>", "<code>return n % 10 + digit_sum(n - 1)</code>", "<code>return digit_sum(n // 10)</code>"], a: 0,
      why: "<code>n % 10</code> is the last digit, and <code>n // 10</code> removes it, leaving a smaller number." },
    { id: "q3-m14", topic: "rec-analysis", ref: "REC §4.1",
      q: "When counting operations in a recursive function, how is the recursive call <code>f(n - 1)</code> counted?",
      opts: ["As T(n − 1), the number of operations f does for size n − 1", "As 1, like any function call", "As n − 1", "It isn't counted"], a: 0,
      why: "By definition T(n) is the operation count for size n, so the call on size n − 1 costs T(n − 1). The other operators on that line are counted as usual." },
    { id: "q3-m15", topic: "rec-analysis", ref: "REC §4.2",
      q: "The notes' factorial gives T(1) = 3 and T(n) = 6 + T(n − 1). What is the closed form?",
      opts: ["T(n) = 6n − 3", "T(n) = 6n + 3", "T(n) = 3n + 6", "T(n) = 6n"], a: 0,
      why: "T(n) = 6k + T(n − k). The base case T(1) is reached at k = n − 1: T(n) = 6(n − 1) + 3 = 6n − 3." },
    { id: "q3-m16", topic: "rec-analysis", ref: "REC §4.5",
      q: "A recursive function does a constant amount of work and then calls itself once on half of the input. What is its run time?",
      opts: ["<em>O</em>(log n)", "<em>O</em>(n)", "<em>O</em>(n log n)", "<em>O</em>(2<sup>n</sup>)"], a: 0,
      why: "T(n) = c + T(n/2) = ck + T(n/2<sup>k</sup>). Size 1 is reached at k = log₂ n, so T(n) is about c·log₂ n." },
    { id: "q3-m17", topic: "rec-analysis", ref: "REC §4.7",
      q: "A function does a constant amount of work and calls itself <strong>twice</strong>, each time on n − 1. What is its run time?",
      opts: ["<em>O</em>(2<sup>n</sup>)", "<em>O</em>(n)", "<em>O</em>(n<sup>2</sup>)", "<em>O</em>(n log n)"], a: 0,
      why: "T(n) = c + 2T(n − 1). The recursion tree doubles at every level for n levels: about 2<sup>n</sup> calls." },
    { id: "q3-m18", topic: "rec-analysis", ref: "REC §4.8",
      q: "Which recurrence describes a recursive function that makes one call on n − 1 and also does an O(n) slice in every call?",
      opts: ["T(n) = n + T(n − 1): <em>O</em>(n<sup>2</sup>)", "T(n) = c + T(n − 1): <em>O</em>(n)", "T(n) = n + 2T(n/2): <em>O</em>(n log n)", "T(n) = c + T(n/2): <em>O</em>(log n)"], a: 0,
      why: "The non-recursive work is no longer constant: n + (n − 1) + … + 1 = n(n + 1)/2." },
    { id: "q3-m19", topic: "rec-analysis", ref: "REC §4.8",
      q: "<code>digits(n)</code> calls itself on <code>n // 10</code> with constant extra work. With respect to the <em>value</em> n, its run time is:",
      opts: ["<em>O</em>(log n)", "<em>O</em>(n)", "<em>O</em>(1)", "<em>O</em>(n<sup>2</sup>)"], a: 0,
      why: "Each call removes one digit, and n has about log₁₀ n digits. (With respect to the number of digits d, it is O(d).)" },
    { id: "q3-m20", topic: "rec-drawbacks", ref: "REC §5.1",
      q: "A correct recursive <code>list_sum</code> with an index helper crashes on a list of 10 000 numbers. Why?",
      opts: ["The recursion is 10 000 calls deep: it passes Python's recursion limit (about 1000)", "It is O(n²)", "Python lists can't be passed to recursive functions", "The base case is wrong"], a: 0,
      why: "Each active call is a frame on the run-time stack. Deep recursion runs out of stack; Python stops it with <code>RecursionError</code>." },
    { id: "q3-m21", topic: "rec-drawbacks", ref: "REC §5.3",
      q: "According to the notes, when should you use recursion?",
      opts: ["When the problem is naturally recursive and no straightforward iterative solution exists", "Whenever the function is short", "Whenever the input is small", "Always: it's faster than a loop"], a: 0,
      why: "Recursion adds call overhead and uses stack space. Use it only when both conditions hold, and even then think about the stack." },
    { id: "q3-m22", topic: "ss-linear", ref: "SS §2",
      q: "What does the notes' <code>linear_search([3, 8, 3, 1], 3)</code> return?",
      opts: ["<code>0</code>", "<code>2</code>", "<code>[0, 2]</code>", "<code>True</code>"], a: 0,
      why: "It returns the first index where the key is found." },
    { id: "q3-m23", topic: "ss-binary", ref: "SS §3.2",
      q: "Which list can binary search be used on?",
      opts: ["A sorted Python list", "An unsorted Python list", "A sorted singly linked list (fast random access isn't needed)", "Any list, if you sort it inside the loop"], a: 0,
      why: "Binary search needs a sorted list <em>and</em> fast random access to jump to the middle. A linked list doesn't have constant-time access by index." },
    { id: "q3-m24", topic: "ss-binary", ref: "SS §3.4",
      q: "Binary search on <code>[2, 4, 6, 8, 10, 12, 14]</code> for key 4. Which indexes are checked as <code>mid</code>?",
      opts: ["3, 1", "3, 2, 1", "1", "3, 0, 1"], a: 0,
      why: "low 0, high 6 → mid 3 (8): 4 &lt; 8, high = 2. low 0, high 2 → mid 1 (4): found." },
    { id: "q3-m25", topic: "ss-binary", ref: "SS §3.3",
      q: "Which mid-point formula is correct in the notes' binary search?",
      opts: ["<code>mid_index = (low_index + high_index) // 2</code>", "<code>mid_index = high_index // 2</code>", "<code>mid_index = len(my_list) // 2</code>", "<code>mid_index = (high_index - low_index) // 2</code>"], a: 0,
      why: "The middle of the remaining range. <code>high_index // 2</code> only works while low_index is 0, and the length formula never changes." },
    { id: "q3-m26", topic: "ss-binary", ref: "SS §3.6",
      q: "At most about how many elements does binary search look at in a sorted list of 1 000 000 values?",
      opts: ["About 20", "About 1000", "About 500 000", "About 1 000 000"], a: 0,
      why: "2<sup>20</sup> ≈ 1 000 000, so halving a million down to 1 takes about 20 steps: O(log n)." },
    { id: "q3-m27", topic: "ss-simple", ref: "SS §5",
      q: "After the first pass of bubble sort (notes' version) on <code>[5, 1, 4, 2, 8, 3]</code>, the list is:",
      opts: ["<code>[1, 4, 2, 5, 3, 8]</code>", "<code>[1, 5, 4, 2, 8, 3]</code>", "<code>[1, 2, 3, 4, 5, 8]</code>", "<code>[1, 4, 2, 5, 8, 3]</code>"], a: 0,
      why: "Neighbours are swapped whenever the left one is bigger: 5 bubbles to index 3, then 8 is carried to the end past 3." },
    { id: "q3-m28", topic: "ss-simple", ref: "SS §6",
      q: "After the first pass of selection sort on <code>[5, 1, 4, 2, 8, 3]</code>, the list is:",
      opts: ["<code>[1, 5, 4, 2, 8, 3]</code>", "<code>[1, 4, 2, 5, 3, 8]</code>", "<code>[1, 2, 3, 4, 5, 8]</code>", "<code>[5, 1, 4, 2, 3, 8]</code>"], a: 0,
      why: "Selection sort finds the smallest value (1, at index 1) and makes one swap with index 0." },
    { id: "q3-m29", topic: "ss-simple", ref: "SS §7",
      q: "After the first <strong>two</strong> passes of insertion sort on <code>[5, 1, 4, 2, 8, 3]</code>, the list is:",
      opts: ["<code>[1, 4, 5, 2, 8, 3]</code>", "<code>[1, 2, 5, 4, 8, 3]</code>", "<code>[1, 5, 4, 2, 8, 3]</code>", "<code>[1, 4, 2, 5, 3, 8]</code>"], a: 0,
      why: "Pass 1 inserts 1 before 5. Pass 2 inserts 4 between 1 and 5. The rest of the list is untouched." },
    { id: "q3-m30", topic: "ss-simple", ref: "SS §7",
      q: "Which sort runs in <em>O</em>(n) on a list that is already sorted (notes' versions)?",
      opts: ["Insertion sort", "Selection sort", "Bubble sort (notes' version)", "Merge sort"], a: 0,
      why: "In insertion sort the while test fails immediately in every pass. Selection sort and the notes' bubble sort always do n(n − 1)/2 comparisons; merge sort is always O(n log n)." },
    { id: "q3-m31", topic: "ss-merge", ref: "SS §8.3",
      q: "In the notes' merge sort on <code>[6, 2, 7, 4, 1, 5]</code>, which pieces are merged <strong>first</strong>?",
      opts: ["<code>[6]</code> and <code>[2]</code> (indexes 0 and 1)", "<code>[6, 2, 7]</code> and <code>[4, 1, 5]</code>", "<code>[1]</code> and <code>[5]</code>", "All the pairs at once"], a: 0,
      why: "The recursion finishes the left side first: (0–5) → (0–2) → (0–1) → (0) and (1) are the first pieces merged." },
    { id: "q3-m32", topic: "ss-merge", ref: "SS §8.4",
      q: "What is the recurrence for merge sort?",
      opts: ["T(n) = 2T(n/2) + cn", "T(n) = T(n/2) + c", "T(n) = T(n − 1) + cn", "T(n) = 2T(n − 1) + c"], a: 0,
      why: "Two recursive sorts on halves plus a linear merge. It expands to cn·log₂ n + n: O(n log n)." },
    { id: "q3-m33", topic: "ss-quick", ref: "SS §9.2",
      q: "The notes' <code>partition([4, 8, 1, 6, 3], 0, 4)</code> picks index 4 (pivot 3). What is the list afterwards?",
      opts: ["<code>[1, 3, 4, 6, 8]</code>", "<code>[1, 3, 8, 6, 4]</code>", "<code>[3, 4, 8, 1, 6]</code>", "<code>[1, 4, 8, 6, 3]</code>"], a: 0,
      why: "Only 1 is ≤ 3: it is swapped into index 0 → [1, 8, 4, 6, 3]. Then the pivot is swapped into index 1 → [1, 3, 4, 6, 8]. It returns 1." },
    { id: "q3-m34", topic: "ss-quick", ref: "SS §9.4",
      q: "When does quick sort hit its O(n²) worst case?",
      opts: ["When the pivot is the smallest or largest value every time", "Always on a reverse-sorted list, whatever the pivot", "When the list has duplicates", "When the list is smaller than the threshold"], a: 0,
      why: "A min or max pivot leaves one side empty, so T(n) = T(n − 1) + cn. The notes pick a random pivot to make this very unlikely." },
    { id: "q3-m35", topic: "ss-compare", ref: "SS §10",
      q: "Which sort is <em>O</em>(n log n) in the worst case but is <strong>not</strong> in place?",
      opts: ["Merge sort", "Quick sort", "Insertion sort", "Selection sort"], a: 0,
      why: "Merge sort needs the extra <code>empty_list</code> of size n. Quick sort is in place but O(n²) in the worst case." },
  ],

  // ------------------------------------------------------------------ Level 2
  trace: [
    { id: "q3-t01", topic: "rec-stack", ref: "REC §2.4",
      code: C`def up(n):
    if n == 0:
        print("go")
        return
    up(n - 1)
    print(n)

up(3)`,
      answer: ["go", "1", "2", "3"],
      why: "Nothing prints until the base case. Then the waiting prints run on the way back up: 1, 2, 3." },
    { id: "q3-t02", topic: "rec-stack", ref: "REC §2.4",
      code: C`def echo(word, i):
    if i < len(word):
        print(word[i])
        echo(word, i + 1)
        print(word[i])

echo("ab", 0)`,
      answer: ["a", "b", "b", "a"],
      why: "First print on the way down (a, b), second print on the way back up in reverse (b, a)." },
    { id: "q3-t03", topic: "rec-stack", ref: "REC §2.4",
      code: C`def t(n):
    if n > 0:
        t(n - 1)
        print(n, end=" ")
        t(n - 1)

t(3)
print()`,
      answer: ["1 2 1 3 1 2 1"],
      why: "Each call prints between its two calls. t(2) prints 1 2 1, so t(3) prints (1 2 1) 3 (1 2 1)." },
    { id: "q3-t04", topic: "rec-write", ref: "REC §2.5",
      code: C`def total(n):
    if n <= 0:
        return 0
    return n + total(n - 3)

print(total(10))
print(total(2))`,
      answer: ["22", "2"],
      why: "10 + 7 + 4 + 1 + 0 = 22. total(2) = 2 + total(−1) = 2." },
    { id: "q3-t05", topic: "rec-write", ref: "REC §3.2",
      code: C`def digit_sum(n):
    if n < 10:
        return n
    return n % 10 + digit_sum(n // 10)

print(digit_sum(5083))
print(digit_sum(7))`,
      answer: ["16", "7"],
      why: "3 + 8 + 0 + 5 = 16. A single digit is the base case." },
    { id: "q3-t06", topic: "rec-helper", ref: "REC §3.5",
      code: C`def build(word, i):
    if i == len(word):
        return ""
    return build(word, i + 1) + word[i]

print(build("stop", 0))
print(build("stop", 2))`,
      answer: ["pots", "po"],
      why: "Each call adds its letter after the deeper result, so the string comes out reversed, starting from index i." },
    { id: "q3-t07", topic: "rec-stack", ref: "REC §2.2",
      code: C`def factorial(n):
    print("call", n)
    rc = 1
    if n > 1:
        rc = n * factorial(n - 1)
    print("return", rc)
    return rc

x = factorial(3)`,
      answer: ["call 3", "call 2", "call 1", "return 1", "return 2", "return 6"],
      why: "All the calls happen first (going down). The returns happen in reverse order, with rc built on the way up: 1, 2, 6." },
    { id: "q3-t08", topic: "rec-stack", ref: "REC §2.3",
      code: C`count = 0
def fib(n):
    global count
    count += 1
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(5))
print(count)`,
      answer: ["5", "15"],
      why: "fib(5) = 5. The recursion tree has 15 boxes: 1 + 9 (fib(4)) + 5 (fib(3))." },
    { id: "q3-t09", topic: "rec-helper", ref: "REC §3.4",
      code: C`def check(word, left, right):
    print(left, right)
    if left >= right:
        return True
    if word[left] != word[right]:
        return False
    return check(word, left + 1, right - 1)

print(check("level", 0, 4))`,
      answer: ["0 4", "1 3", "2 2", "True"],
      why: "l = l, e = e, then left = right = 2: the base case returns True." },
    { id: "q3-t10", topic: "rec-helper", ref: "REC §3.4",
      code: C`def check(word, left, right):
    if left >= right:
        return True
    if word[left] != word[right]:
        return False
    return check(word, left + 1, right - 1)

print(check("abca", 0, 3))
print(check("abba", 0, 3))
print(check("", 0, -1))`,
      answer: ["False", "True", "True"],
      why: "abca: a = a, then b ≠ c. abba: indexes cross at (2, 1). The empty string starts with left > right." },
    { id: "q3-t11", topic: "rec-write", ref: "REC §3.8",
      code: C`def find(my_list, key, i):
    if i == len(my_list):
        return -1
    if my_list[i] == key:
        return i
    find(my_list, key, i + 1)

print(find([5, 6, 7], 5, 0))
print(find([5, 6, 7], 7, 0))`,
      answer: ["0", "None"],
      why: "When the key is at index 0, the base case returns directly. Otherwise the result of the recursive call is thrown away (no <code>return</code>), so the first call returns None." },
    { id: "q3-t12", topic: "rec-write", ref: "REC §2.5",
      code: C`def m(a, b):
    if b == 0:
        return 0
    return a + m(a, b - 1)

print(m(4, 3))
print(m(7, 0))`,
      answer: ["12", "0"],
      why: "Multiplication as repeated addition: 4 + 4 + 4 + 0." },
    { id: "q3-t13", topic: "rec-stack", ref: "REC §2.4",
      code: C`def mystery(n):
    if n > 0:
        mystery(n - 2)
        print(n)
        mystery(n - 3)

mystery(6)`,
      answer: ["2", "4", "1", "6", "1", "3"],
      why: "mystery(6) runs mystery(4) first [mystery(2) prints 2, then 4 prints, then mystery(1) prints 1], prints 6, then runs mystery(3) [mystery(1) prints 1, then 3 prints]. Every call with n &gt; 0 makes its own two calls, so mystery(3) prints 1 before 3." },
    { id: "q3-t14", topic: "rec-write", ref: "REC §4.8",
      code: C`def halves(n):
    if n <= 1:
        return 0
    return 1 + halves(n // 2)

print(halves(32))
print(halves(100))`,
      answer: ["5", "6"],
      why: "32 → 16 → 8 → 4 → 2 → 1: 5 halvings. 100 → 50 → 25 → 12 → 6 → 3 → 1: 6." },
    { id: "q3-t15", topic: "ss-binary", ref: "SS §3.5",
      code: C`def rbs(my_list, key, low_index, high_index):
    if low_index > high_index:
        return -1
    mid_index = (low_index + high_index) // 2
    print(mid_index)
    if key == my_list[mid_index]:
        return mid_index
    elif key < my_list[mid_index]:
        return rbs(my_list, key, low_index, mid_index - 1)
    else:
        return rbs(my_list, key, mid_index + 1, high_index)

nums = [4, 9, 15, 22, 30, 41, 56, 63, 70]
print(rbs(nums, 63, 0, len(nums) - 1))`,
      answer: ["4", "6", "7", "7"],
      why: "low 0 high 8 → mid 4 (30), go right. low 5 high 8 → mid 6 (56), go right. low 7 high 8 → mid 7 (63): found, returns 7." },
    { id: "q3-t16", topic: "ss-simple", ref: "SS §5",
      code: C`def bubble_sort(my_list):
    n = len(my_list)
    for i in range(n - 1):
        for j in range(n - 1 - i):
            if my_list[j] > my_list[j + 1]:
                my_list[j], my_list[j + 1] = my_list[j + 1], my_list[j]
        print(my_list)

bubble_sort([4, 3, 1, 2])`,
      answer: ["[3, 1, 2, 4]", "[1, 2, 3, 4]", "[1, 2, 3, 4]"],
      why: "Pass 1 carries 4 to the end. Pass 2 carries 3 into index 2 and the list is sorted. The notes' version still runs pass 3." },
    { id: "q3-t17", topic: "ss-simple", ref: "SS §7",
      code: C`def insertion_sort(my_list):
    for i in range(1, len(my_list)):
        curr = my_list[i]
        j = i
        while j > 0 and my_list[j - 1] > curr:
            my_list[j] = my_list[j - 1]
            j -= 1
        my_list[j] = curr
        print(my_list)

insertion_sort([7, 2, 5, 1])`,
      answer: ["[2, 7, 5, 1]", "[2, 5, 7, 1]", "[1, 2, 5, 7]"],
      why: "Each pass inserts the next value into the sorted part on the left." },
    { id: "q3-t18", topic: "ss-merge", ref: "SS §8.3",
      code: C`def merge_sort(mylist):
    empty_list = [0] * len(mylist)
    recursive_merge_sort(mylist, 0, len(mylist) - 1, empty_list)

def recursive_merge_sort(mylist, first_index, last_index, empty_list):
    if first_index < last_index:
        mid_index = (first_index + last_index) // 2
        recursive_merge_sort(mylist, first_index, mid_index, empty_list)
        recursive_merge_sort(mylist, mid_index + 1, last_index, empty_list)
        merge(mylist, first_index, mid_index + 1, last_index, empty_list)
        print(first_index, last_index, mylist)

def merge(mylist, a_first_index, b_first_index, b_last_index, empty_list):
    a_ptr = a_first_index
    b_ptr = b_first_index
    k = a_first_index
    while a_ptr < b_first_index and b_ptr <= b_last_index:
        if mylist[a_ptr] <= mylist[b_ptr]:
            empty_list[k] = mylist[a_ptr]
            a_ptr += 1
        else:
            empty_list[k] = mylist[b_ptr]
            b_ptr += 1
        k += 1
    while a_ptr < b_first_index:
        empty_list[k] = mylist[a_ptr]
        a_ptr += 1
        k += 1
    while b_ptr <= b_last_index:
        empty_list[k] = mylist[b_ptr]
        b_ptr += 1
        k += 1
    for i in range(a_first_index, b_last_index + 1):
        mylist[i] = empty_list[i]

merge_sort([5, 2, 4, 1, 3])`,
      answer: ["0 1 [2, 5, 4, 1, 3]", "0 2 [2, 4, 5, 1, 3]", "3 4 [2, 4, 5, 1, 3]", "0 4 [1, 2, 3, 4, 5]"],
      why: "mid of 0–4 is 2, so the left piece is 0–2 (three values) and is finished first: merge 0–1, then 0–2. Then the right piece 3–4, then everything." },
    { id: "q3-t19", topic: "ss-quick", ref: "SS §9.2",
      code: C`def partition(mylist, left, right, pivot_location):
    pivot = mylist[pivot_location]
    mylist[pivot_location] = mylist[right]
    mylist[right] = pivot
    end_of_smaller = left - 1
    for j in range(left, right):
        if mylist[j] <= pivot:
            end_of_smaller += 1
            mylist[end_of_smaller], mylist[j] = mylist[j], mylist[end_of_smaller]
    mylist[end_of_smaller + 1], mylist[right] = mylist[right], mylist[end_of_smaller + 1]
    return end_of_smaller + 1

nums = [5, 9, 2, 8, 1, 7]
print(partition(nums, 0, 5, 0))
print(nums)`,
      answer: ["2", "[2, 1, 5, 8, 9, 7]"],
      why: "(The notes pick the pivot at random; here the index is passed in.) Pivot 5 is swapped to the end: [7, 9, 2, 8, 1, 5]. 2 and 1 are ≤ 5 and are swapped into indexes 0 and 1: [2, 1, 7, 8, 9, 5]. The pivot goes to index 2: [2, 1, 5, 8, 9, 7]." },
  ],

  // ------------------------------------------------------------------ Level 3
  fill: [
    { id: "q3-f01", topic: "rec-basics", ref: "REC §1.2",
      title: "factorial (notes' version)",
      task: "Complete the notes' recursive factorial.",
      tpl: "def factorial(n):\n    rc = ⟦0⟧\n    if n ⟦1⟧ 1:\n        rc = n * ⟦2⟧\n    return rc",
      blanks: [["1"], [">"], ["factorial(n - 1)", "factorial(n-1)"]] },
    { id: "q3-f02", topic: "rec-write", ref: "REC §3.2",
      title: "power(x, n)",
      task: "Complete <code>power</code> so it returns x<sup>n</sup> for n ≥ 0 without <code>**</code>.",
      tpl: "def power(x, n):\n    if n == ⟦0⟧:\n        return ⟦1⟧\n    return ⟦2⟧ * power(x, ⟦3⟧)",
      blanks: [["0"], ["1"], ["x"], ["n - 1", "n-1"]] },
    { id: "q3-f03", topic: "rec-helper", ref: "REC §3.4",
      title: "is_palindrome wrapper + helper",
      task: "Complete the palindrome check with two indexes.",
      tpl: "def is_palindrome(word):\n    return check_palindrome(word, ⟦0⟧, ⟦1⟧)\n\ndef check_palindrome(word, left, right):\n    if left ⟦2⟧ right:\n        return True\n    if word[left] != word[right]:\n        return ⟦3⟧\n    return check_palindrome(word, ⟦4⟧, ⟦5⟧)",
      blanks: [["0"], ["len(word) - 1", "len(word)-1"], [">="], ["False"], ["left + 1", "left+1"], ["right - 1", "right-1"]] },
    { id: "q3-f04", topic: "rec-helper", ref: "REC §3.3",
      title: "Recursive list sum with an index",
      task: "Complete the wrapper and the helper. No slicing.",
      tpl: "def list_sum(my_list):\n    return recursive_list_sum(my_list, ⟦0⟧)\n\ndef recursive_list_sum(my_list, i):\n    if i == ⟦1⟧:\n        return 0\n    return ⟦2⟧ + recursive_list_sum(my_list, ⟦3⟧)",
      blanks: [["0"], ["len(my_list)"], ["my_list[i]"], ["i + 1", "i+1"]] },
    { id: "q3-f05", topic: "rec-write", ref: "REC §3.2",
      title: "Sum of digits",
      task: "Complete <code>digit_sum</code>.",
      tpl: "def digit_sum(n):\n    if n < ⟦0⟧:\n        return n\n    return n ⟦1⟧ 10 + digit_sum(n ⟦2⟧ 10)",
      blanks: [["10"], ["%"], ["//"]] },
    { id: "q3-f06", topic: "ss-binary", ref: "SS §3.3",
      title: "Binary search (iterative)",
      task: "Complete the notes' binary search.",
      tpl: "def binary_search(my_list, key):\n    low_index = 0\n    high_index = ⟦0⟧\n    while low_index ⟦1⟧ high_index:\n        mid_index = ⟦2⟧\n        if key == my_list[mid_index]:\n            return mid_index\n        elif key < my_list[mid_index]:\n            high_index = ⟦3⟧\n        else:\n            low_index = ⟦4⟧\n    return -1",
      blanks: [["len(my_list) - 1", "len(my_list)-1"], ["<="], ["(low_index + high_index) // 2", "(low_index+high_index)//2", "(low_index + high_index)//2"], ["mid_index - 1", "mid_index-1"], ["mid_index + 1", "mid_index+1"]] },
    { id: "q3-f07", topic: "ss-binary", ref: "SS §3.5",
      title: "Binary search (recursive)",
      task: "Complete the recursive helper and the wrapper.",
      tpl: "def binary_search(my_list, key):\n    return recursive_binary_search(my_list, key, 0, ⟦0⟧)\n\ndef recursive_binary_search(my_list, key, low_index, high_index):\n    if ⟦1⟧:\n        return -1\n    mid_index = (low_index + high_index) // 2\n    if key == my_list[mid_index]:\n        return mid_index\n    elif key < my_list[mid_index]:\n        return recursive_binary_search(my_list, key, ⟦2⟧, ⟦3⟧)\n    else:\n        return recursive_binary_search(my_list, key, ⟦4⟧, ⟦5⟧)",
      blanks: [["len(my_list) - 1", "len(my_list)-1"], ["low_index > high_index", "low_index>high_index", "high_index < low_index"], ["low_index"], ["mid_index - 1", "mid_index-1"], ["mid_index + 1", "mid_index+1"], ["high_index"]] },
    { id: "q3-f08", topic: "ss-simple", ref: "SS §6",
      title: "Selection sort",
      task: "Complete the notes' selection sort.",
      tpl: "def selection_sort(my_list):\n    n = len(my_list)\n    for i in range(n - 1):\n        min_idx = ⟦0⟧\n        for j in range(⟦1⟧, n):\n            if my_list[j] < my_list[⟦2⟧]:\n                min_idx = ⟦3⟧\n        if min_idx != i:\n            my_list[min_idx], my_list[i] = my_list[i], my_list[min_idx]",
      blanks: [["i"], ["i + 1", "i+1"], ["min_idx"], ["j"]] },
    { id: "q3-f09", topic: "ss-simple", ref: "SS §7",
      title: "Insertion sort",
      task: "Complete the notes' insertion sort.",
      tpl: "def insertion_sort(my_list):\n    for i in range(⟦0⟧, len(my_list)):\n        curr = my_list[i]\n        j = i\n        while j > 0 and ⟦1⟧ > curr:\n            my_list[j] = ⟦2⟧\n            j -= 1\n        my_list[j] = ⟦3⟧",
      blanks: [["1"], ["my_list[j - 1]", "my_list[j-1]"], ["my_list[j - 1]", "my_list[j-1]"], ["curr"]] },
    { id: "q3-f10", topic: "ss-merge", ref: "SS §8.2",
      title: "recursive_merge_sort",
      task: "Complete the notes' recursive merge sort.",
      tpl: "def recursive_merge_sort(mylist, first_index, last_index, empty_list):\n    if first_index ⟦0⟧ last_index:\n        mid_index = ⟦1⟧\n        recursive_merge_sort(mylist, first_index, ⟦2⟧, empty_list)\n        recursive_merge_sort(mylist, ⟦3⟧, last_index, empty_list)\n        merge(mylist, first_index, ⟦4⟧, last_index, empty_list)",
      blanks: [["<"], ["(first_index + last_index) // 2", "(first_index+last_index)//2", "(first_index + last_index)//2"], ["mid_index"], ["mid_index + 1", "mid_index+1"], ["mid_index + 1", "mid_index+1"]] },
    { id: "q3-f11", topic: "ss-quick", ref: "SS §9.1",
      title: "partition (notes' version)",
      task: "Complete the notes' partition.",
      tpl: "def partition(mylist, left, right):\n    pivot_location = random.randint(left, right)\n    pivot = mylist[pivot_location]\n    mylist[pivot_location] = mylist[⟦0⟧]\n    mylist[right] = pivot\n    end_of_smaller = ⟦1⟧\n    for j in range(left, ⟦2⟧):\n        if mylist[j] ⟦3⟧ pivot:\n            end_of_smaller += 1\n            mylist[end_of_smaller], mylist[j] = mylist[j], mylist[end_of_smaller]\n    mylist[end_of_smaller + 1], mylist[right] = mylist[right], mylist[end_of_smaller + 1]\n    return ⟦4⟧",
      blanks: [["right"], ["left - 1", "left-1"], ["right"], ["<="], ["end_of_smaller + 1", "end_of_smaller+1"]] },
  ],

  // ------------------------------------------------------------------ Level 4
  sim: [
    { id: "q3-s01", topic: "ss-binary", ref: "SS §3.4", title: "Binary search: key found",
      engine: "binary-search", params: { array: [5, 11, 18, 24, 29, 33, 40, 47, 52, 60, 68], key: 47 }, random: true },
    { id: "q3-s02", topic: "ss-binary", ref: "SS §3.4", title: "Binary search: key not in the list",
      engine: "binary-search", params: { array: [3, 8, 14, 19, 25, 31, 36, 44, 50, 57], key: 20 }, random: true,
      intro: "<p>When the key isn't there, keep going until <code>low_index &gt; high_index</code>, and list every mid you checked.</p>" },
    { id: "q3-s03", topic: "ss-binary", ref: "SS §3.4", title: "Binary search: first element",
      engine: "binary-search", params: { array: [2, 7, 13, 21, 34, 55, 89, 144], key: 2 }, random: true },
    { id: "q3-s04", topic: "ss-simple", ref: "SS §5", title: "Bubble sort, pass by pass",
      engine: "sort", params: { alg: "bubble", array: [9, 4, 7, 1, 8, 3], passes: 3 }, random: true },
    { id: "q3-s05", topic: "ss-simple", ref: "SS §6", title: "Selection sort, pass by pass",
      engine: "sort", params: { alg: "selection", array: [42, 17, 58, 9, 33, 21], passes: 3 }, random: true },
    { id: "q3-s06", topic: "ss-simple", ref: "SS §7", title: "Insertion sort, pass by pass",
      engine: "sort", params: { alg: "insertion", array: [26, 8, 41, 15, 3, 30], passes: 4 }, random: true },
    { id: "q3-s07", topic: "ss-simple", ref: "SS §5", title: "Bubble sort: every pass",
      engine: "sort", params: { alg: "bubble", array: [12, 5, 30, 18, 2, 25, 9], passes: 6 }, random: true,
      intro: "<p>Write every pass, even after the list is sorted: the notes' version has no early exit.</p>" },
    { id: "q3-s08", topic: "ss-simple", ref: "SS §6", title: "Selection sort: every pass",
      engine: "sort", params: { alg: "selection", array: [14, 50, 3, 27, 38, 6, 19], passes: 6 }, random: true },
    { id: "q3-s09", topic: "ss-simple", ref: "SS §7", title: "Insertion sort: every pass",
      engine: "sort", params: { alg: "insertion", array: [33, 47, 12, 5, 40, 21, 18], passes: 6 }, random: true },
  ],

  // ------------------------------------------------------------------ Level 5
  analyze: [
    { id: "q3-a01", topic: "rec-analysis", ref: "REC §4.2",
      title: "Factorial (notes' version)", kind: "recursive", wrt: "<code>n</code>", case: "",
      code: C`def factorial(n):
    rc = 1
    if n > 1:
        rc = n * factorial(n - 1)
    return rc`,
      counted: C`def factorial(n):
    rc = 1                          # 1
    if n > 1:                       # 1
        rc = n * factorial(n - 1)   # 3 + T(n-1)   (=, *, -)
    return rc                       # 1`,
      tn: "6*n - 3", bigO: "n",
      model: "<p><strong>Variables.</strong> Let n represent the number we find the factorial of. Let T(n) represent the number of operations to find n!.</p><p><strong>Base cases.</strong> For n ≤ 1 only <code>rc = 1</code>, <code>n &gt; 1</code> and <code>return rc</code> run: T(0) = T(1) = 3.</p><p><strong>Recurrence.</strong> For n ≥ 2: T(n) = 1 + 1 + 3 + 1 + T(n − 1) = 6 + T(n − 1).</p><pre>T(n) = 6 + T(n-1)\n     = 6 + 6 + T(n-2)\n     = 6 + 6 + 6 + T(n-3)\n     = 6k + T(n-k)</pre><p>T(1) is reached when n − k = 1, so k = n − 1.</p><p><strong>Closed form.</strong> T(n) = 6(n − 1) + 3 = 6n − 3.</p><p><strong>Big-O.</strong> The dominating term is 6n: T(n) is O(n).</p>",
      points: [P.vars, P.base("T(1) = 3 (and T(0) = 3)", ["t\\(1\\) ?= ?3|t\\(0\\) ?= ?3"]), P.rec("T(n) = 6 + T(n − 1)", ["6 ?\\+ ?t\\(n ?- ?1\\)|t\\(n ?- ?1\\) ?\\+ ?6"]), P.expand("6k + T(n − k), k = n − 1", ["6k|k ?= ?n ?- ?1"]), P.closed("T(n) = 6n − 3", ["6n ?- ?3"]), P.big("O(n)", ["o\\(n\\)"])] },
    { id: "q3-a02", topic: "rec-analysis", ref: "REC §4.8",
      title: "power(x, n)", kind: "recursive", wrt: "<code>n</code>", case: "",
      code: C`def power(x, n):
    if n == 0:
        return 1
    return x * power(x, n - 1)`,
      counted: C`def power(x, n):
    if n == 0:                      # 1
        return 1                    # 1 (base case only)
    return x * power(x, n - 1)      # 3 + T(n-1)   (*, -, return)`,
      tn: "4*n + 2", bigO: "n",
      model: "<p><strong>Variables.</strong> Let n represent the exponent. Let T(n) represent the number of operations to compute x<sup>n</sup>.</p><p><strong>Base case.</strong> T(0) = 2 (the test and <code>return 1</code>).</p><p><strong>Recurrence.</strong> T(n) = 1 + 3 + T(n − 1) = 4 + T(n − 1).</p><pre>T(n) = 4 + T(n-1) = 4 + 4 + T(n-2) = 4k + T(n-k)</pre><p>The base case T(0) is reached at k = n.</p><p><strong>Closed form.</strong> T(n) = 4n + 2.</p><p><strong>Big-O.</strong> O(n).</p>",
      points: [P.vars, P.base("T(0) = 2", ["t\\(0\\) ?= ?2"]), P.rec("T(n) = 4 + T(n − 1)", ["4 ?\\+ ?t\\(n ?- ?1\\)"]), P.expand("4k + T(n − k), k = n", ["4k"]), P.closed("T(n) = 4n + 2", ["4n ?\\+ ?2"]), P.big("O(n)", ["o\\(n\\)"])] },
    { id: "q3-a03", topic: "rec-analysis", ref: "REC §4.3",
      title: "Recursive linear search", kind: "recursive", wrt: "the length of <code>my_list</code>", case: "worst case: key not in the list",
      code: C`def linear_search(my_list, key):
    return recursive_linear_search(my_list, key, 0)

def recursive_linear_search(my_list, key, i):
    if i == len(my_list):
        return -1
    if my_list[i] == key:
        return i
    return recursive_linear_search(my_list, key, i + 1)`,
      counted: C`def recursive_linear_search(my_list, key, i):
    if i == len(my_list):                                 # 2   (len, ==)
        return -1                                         # 1   (base case only)
    if my_list[i] == key:                                 # 1
        return i                                          # 0   (never found)
    return recursive_linear_search(my_list, key, i + 1)   # 2 + T(n-1)   (+, return)`,
      tn: "5*n + 3", bigO: "n",
      model: "<p><strong>Variables.</strong> Let n represent the number of elements still to check (<code>len(my_list) - i</code>; for the wrapper's call, the length of the list). Let T(n) represent the number of operations to search them.</p><p><strong>Base case.</strong> n = 0: T(0) = 2 + 1 = 3.</p><p><strong>Recurrence.</strong> Not found: T(n) = 2 + 1 + 2 + T(n − 1) = 5 + T(n − 1).</p><pre>T(n) = 5 + T(n-1) = 5 + 5 + T(n-2) = 5k + T(n-k)</pre><p>T(0) is reached at k = n.</p><p><strong>Closed form.</strong> T(n) = 5n + 3 (the wrapper adds a constant).</p><p><strong>Big-O.</strong> O(n).</p>",
      points: [P.vars, P.base("T(0) = 3", ["t\\(0\\) ?= ?3"]), P.rec("T(n) = 5 + T(n − 1)", ["5 ?\\+ ?t\\(n ?- ?1\\)"]), P.expand("5k + T(n − k), k = n", ["5k"]), P.closed("T(n) = 5n + 3", ["5n ?\\+ ?3"]), P.big("O(n)", ["o\\(n\\)"])] },
    { id: "q3-a04", topic: "rec-analysis", ref: "REC §4.4",
      title: "Count a character", kind: "recursive", wrt: "the length of <code>word</code>", case: "worst case: every character matches",
      code: C`def count_char(word, ch):
    return count_from(word, ch, 0)

def count_from(word, ch, i):
    if i == len(word):
        return 0
    if word[i] == ch:
        return 1 + count_from(word, ch, i + 1)
    return count_from(word, ch, i + 1)`,
      counted: C`def count_from(word, ch, i):
    if i == len(word):                          # 2
        return 0                                # 1 (base case only)
    if word[i] == ch:                           # 1
        return 1 + count_from(word, ch, i + 1)  # 3 + T(n-1)  (+, +, return)
    return count_from(word, ch, i + 1)          # other path: 2 + T(n-1)`,
      tn: "6*n + 3", bigO: "n",
      model: "<p><strong>Variables.</strong> Let n represent the number of characters left to check (<code>len(word) - i</code>). Let T(n) represent the operations to count in them.</p><p><strong>Base case.</strong> T(0) = 3.</p><p><strong>Recurrence.</strong> Worst path (match): T(n) = 2 + 1 + 3 + T(n − 1) = 6 + T(n − 1).</p><pre>T(n) = 6 + T(n-1) = 6 + 6 + T(n-2) = 6k + T(n-k)</pre><p>k = n reaches T(0).</p><p><strong>Closed form.</strong> T(n) = 6n + 3.</p><p><strong>Big-O.</strong> O(n).</p>",
      points: [P.vars, P.base("T(0) = 3", ["t\\(0\\) ?= ?3"]), P.rec("T(n) = 6 + T(n − 1), worst path chosen", ["6 ?\\+ ?t\\(n ?- ?1\\)"]), P.expand("6k + T(n − k), k = n", ["6k"]), P.closed("T(n) = 6n + 3", ["6n ?\\+ ?3"]), P.big("O(n)", ["o\\(n\\)"])] },
    { id: "q3-a05", topic: "rec-analysis", ref: "REC §4.5",
      title: "Recursive binary search", kind: "recursive", wrt: "the number of elements between <code>low_index</code> and <code>high_index</code>", case: "worst case: unsuccessful search",
      code: C`def recursive_binary_search(my_list, key, low_index, high_index):
    if low_index > high_index:
        return -1
    mid_index = (low_index + high_index) // 2
    if key == my_list[mid_index]:
        return mid_index
    elif key < my_list[mid_index]:
        return recursive_binary_search(my_list, key, low_index, mid_index - 1)
    else:
        return recursive_binary_search(my_list, key, mid_index + 1, high_index)`,
      counted: C`def recursive_binary_search(my_list, key, low_index, high_index):
    if low_index > high_index:                       # 1
        return -1                                    # 1 (base case only)
    mid_index = (low_index + high_index) // 2        # 3
    if key == my_list[mid_index]:                    # 1
        return mid_index                             # 0 (not found)
    elif key < my_list[mid_index]:                   # 1
        return recursive_binary_search(my_list, key, low_index, mid_index - 1)   # 2 + T(n/2)
    else:
        return recursive_binary_search(my_list, key, mid_index + 1, high_index)  # (other path)`,
      tn: "8*log2(n) + 10", bigO: "log n",
      model: "<p><strong>Variables.</strong> Let n represent the number of elements from low_index to high_index. Let T(n) represent the operations to search them.</p><p><strong>Base cases.</strong> Empty range: T(0) = 2. One element: T(1) = 8 + T(0) = 10.</p><p><strong>Recurrence.</strong> Only one recursive call runs, on half the range: T(n) = 1 + 3 + 1 + 1 + 2 + T(n/2) = 8 + T(n/2).</p><pre>T(n) = 8 + T(n/2)\n     = 8 + 8 + T(n/4)\n     = 8 + 8 + 8 + T(n/8)\n     = 8k + T(n/2^k)</pre><p>One element is left when n/2<sup>k</sup> = 1, i.e. k = log₂ n.</p><p><strong>Closed form.</strong> T(n) = 8 log₂ n + T(1) = 8 log₂ n + 10.</p><p><strong>Big-O.</strong> O(log n).</p>",
      points: [P.vars, P.base("T(0) = 2 or T(1) = 10 (a constant)", ["t\\(0\\)|t\\(1\\)"]), P.rec("T(n) = 8 + T(n/2) (one call on half)", ["t\\(n ?\\/ ?2\\)"]), P.expand("8k + T(n/2^k), k = log₂ n", ["2\\^k|2k|log"]), P.closed("T(n) = 8 log₂ n + 10", ["8 ?log"]), P.big("O(log n)", ["o\\(log ?n\\)"])] },
    { id: "q3-a06", topic: "rec-analysis", ref: "REC §4.6",
      title: "Sum with a slice", kind: "recursive", wrt: "the length of <code>my_list</code>", case: "",
      code: C`def list_sum(my_list):
    if len(my_list) == 0:
        return 0
    return my_list[0] + list_sum(my_list[1:])`,
      counted: C`def list_sum(my_list):
    if len(my_list) == 0:                         # 2
        return 0                                  # 1 (base case only)
    return my_list[0] + list_sum(my_list[1:])     # 2 + (n - 1) + T(n-1)
                                                  # (+, return, slice copies n - 1)`,
      tn: "n*(n+1)/2 + 3*n + 3", bigO: "n^2",
      model: "<p><strong>Variables.</strong> Let n represent the length of my_list. Let T(n) represent the operations to sum it.</p><p><strong>Base case.</strong> T(0) = 3.</p><p><strong>Recurrence.</strong> The slice copies n − 1 elements: T(n) = 2 + 2 + (n − 1) + T(n − 1) = n + 3 + T(n − 1).</p><pre>T(n) = (n + 3) + T(n-1)\n     = (n + 3) + (n - 1 + 3) + T(n-2)\n     = (n + 3) + (n - 1 + 3) + (n - 2 + 3) + T(n-3)\n     ...\n     = [n + (n-1) + ... + 1] + 3n + T(0)</pre><p>T(0) is reached at k = n. The bracket is n(n + 1)/2.</p><p><strong>Closed form.</strong> T(n) = n(n + 1)/2 + 3n + 3 = ½n² + 3.5n + 3.</p><p><strong>Big-O.</strong> The dominating term is ½n²: O(n²). An index helper would make it T(n) = c + T(n − 1), O(n).</p>",
      points: [P.vars, { t: "Counts the slice as n − 1 (not 1)", kw: ["n ?- ?1", "slice|copy|copies"], min: 2 }, P.rec("T(n) = n + 3 + T(n − 1)", ["n ?\\+ ?3 ?\\+ ?t\\(n ?- ?1\\)|t\\(n ?- ?1\\) ?\\+ ?n"]), P.expand("sum n + (n − 1) + … + 1", ["n\\(n ?\\+ ?1\\)|\\+ ?\\.\\.\\. ?\\+ ?1"]), P.closed("n(n + 1)/2 + 3n + 3", ["n\\(n ?\\+ ?1\\) ?\\/ ?2|n\\^2 ?\\/ ?2|½"]), P.big("O(n²)", ["o\\(n\\^?2\\)|o\\(n²\\)"])] },
    { id: "q3-a07", topic: "rec-analysis", ref: "REC §4.7",
      title: "Fibonacci", kind: "recursive", wrt: "<code>n</code>", case: "",
      code: C`def fib(n):
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)`,
      counted: C`def fib(n):
    if n <= 1:                         # 1
        return n                       # 1 (base case only)
    return fib(n - 1) + fib(n - 2)     # 4 + T(n-1) + T(n-2)   (-, -, +, return)`,
      bigO: "2^n",
      model: "<p><strong>Variables.</strong> Let n represent the argument. Let T(n) represent the operations to compute fib(n).</p><p><strong>Base cases.</strong> T(0) = T(1) = 2.</p><p><strong>Recurrence.</strong> T(n) = 5 + T(n − 1) + T(n − 2).</p><p><strong>Expand (upper bound).</strong> T(n − 2) ≤ T(n − 1), so T(n) ≤ 5 + 2T(n − 1).</p><pre>T(n) <= 5 + 2T(n-1)\n     = 5 + 10 + 4T(n-2)\n     = 5 + 10 + 20 + 8T(n-3)\n     = 5(1 + 2 + ... + 2^(k-1)) + 2^k T(n-k)\n     = 5(2^k - 1) + 2^k T(n-k)</pre><p>T(1) is reached at k = n − 1.</p><p><strong>Closed form (bound).</strong> T(n) ≤ 5(2<sup>n−1</sup> − 1) + 2·2<sup>n−1</sup> = 3.5·2<sup>n</sup> − 5.</p><p><strong>Big-O.</strong> O(2<sup>n</sup>): the recursion tree doubles at every level.</p>",
      points: [P.vars, P.base("T(0) = T(1) = 2", ["t\\(0\\)|t\\(1\\)"]), P.rec("T(n) = 5 + T(n − 1) + T(n − 2)", ["t\\(n ?- ?1\\) ?\\+ ?t\\(n ?- ?2\\)"]), P.expand("bound by 5 + 2T(n − 1) → 2^k T(n − k)", ["2t\\(n ?- ?1\\)|2\\^k"]), P.closed("about 2^n (e.g. 3.5·2^n − 5)", ["2\\^n|2\\^\\(n"]), P.big("O(2^n)", ["o\\(2\\^n\\)|exponential"])] },
    { id: "q3-a08", topic: "rec-analysis", ref: "REC §4.8",
      title: "Halving", kind: "recursive", wrt: "<code>n</code>", case: "",
      code: C`def halves(n):
    if n <= 1:
        return 0
    return 1 + halves(n // 2)`,
      counted: C`def halves(n):
    if n <= 1:                     # 1
        return 0                   # 1 (base case only)
    return 1 + halves(n // 2)      # 3 + T(n/2)   (+, //, return)`,
      tn: "4*log2(n) + 2", bigO: "log n",
      model: "<p><strong>Variables.</strong> Let n represent the argument. Let T(n) represent the operations done by halves(n).</p><p><strong>Base case.</strong> T(1) = 2.</p><p><strong>Recurrence.</strong> T(n) = 1 + 3 + T(n/2) = 4 + T(n/2).</p><pre>T(n) = 4 + T(n/2) = 4 + 4 + T(n/4) = 4k + T(n/2^k)</pre><p>n/2<sup>k</sup> = 1 when k = log₂ n.</p><p><strong>Closed form.</strong> T(n) = 4 log₂ n + 2.</p><p><strong>Big-O.</strong> O(log n).</p>",
      points: [P.vars, P.base("T(1) = 2", ["t\\(1\\) ?= ?2"]), P.rec("T(n) = 4 + T(n/2)", ["t\\(n ?\\/ ?2\\)"]), P.expand("4k + T(n/2^k), k = log₂ n", ["2\\^k|log"]), P.closed("4 log₂ n + 2", ["4 ?log"]), P.big("O(log n)", ["o\\(log ?n\\)"])] },
    { id: "q3-a09", topic: "rec-analysis", ref: "REC §4.8",
      title: "Palindrome with two indexes", kind: "recursive", wrt: "the length of <code>word</code>", case: "worst case: it is a palindrome",
      code: C`def check_palindrome(word, left, right):
    if left >= right:
        return True
    if word[left] != word[right]:
        return False
    return check_palindrome(word, left + 1, right - 1)`,
      counted: C`def check_palindrome(word, left, right):
    if left >= right:                                    # 1
        return True                                      # 1 (base case only)
    if word[left] != word[right]:                        # 1
        return False                                     # 0 (worst case)
    return check_palindrome(word, left + 1, right - 1)   # 3 + T(n-2)   (+, -, return)`,
      tn: "5*n/2 + 2", bigO: "n",
      model: "<p><strong>Variables.</strong> Let n represent the number of characters between left and right (inclusive). Let T(n) represent the operations to check them.</p><p><strong>Base cases.</strong> T(0) = T(1) = 2.</p><p><strong>Recurrence.</strong> Each call removes two characters: T(n) = 1 + 1 + 3 + T(n − 2) = 5 + T(n − 2).</p><pre>T(n) = 5 + T(n-2) = 5 + 5 + T(n-4) = 5k + T(n-2k)</pre><p>The base case is reached when n − 2k = 0 (or 1), so k = n/2.</p><p><strong>Closed form.</strong> T(n) = 5n/2 + 2 (about).</p><p><strong>Big-O.</strong> O(n).</p>",
      points: [P.vars, P.base("T(0) = T(1) = 2", ["t\\(0\\)|t\\(1\\)"]), P.rec("T(n) = 5 + T(n − 2)", ["t\\(n ?- ?2\\)"]), P.expand("5k + T(n − 2k), k = n/2", ["n ?\\/ ?2|2k"]), P.closed("about 5n/2 + 2", ["5n ?\\/ ?2|2\\.5 ?n"]), P.big("O(n)", ["o\\(n\\)"])] },
    { id: "q3-a10", topic: "rec-analysis", ref: "REC §4.8",
      title: "Sum of digits (with respect to the number of digits)", kind: "recursive", wrt: "the number of digits <em>d</em> in <code>n</code> (call it n in your T)", case: "",
      code: C`def digit_sum(n):
    if n < 10:
        return n
    return n % 10 + digit_sum(n // 10)`,
      counted: C`def digit_sum(n):
    if n < 10:                              # 1
        return n                            # 1 (base case only)
    return n % 10 + digit_sum(n // 10)      # 4 + T(d-1)   (%, +, //, return)`,
      tn: "5*n - 3", bigO: "n",
      model: "<p><strong>Variables.</strong> Let d represent the number of digits in the argument. Let T(d) represent the operations to sum them.</p><p><strong>Base case.</strong> One digit: T(1) = 2.</p><p><strong>Recurrence.</strong> <code>n // 10</code> has one digit fewer: T(d) = 1 + 4 + T(d − 1) = 5 + T(d − 1).</p><pre>T(d) = 5 + T(d-1) = 5k + T(d-k)</pre><p>T(1) at k = d − 1.</p><p><strong>Closed form.</strong> T(d) = 5(d − 1) + 2 = 5d − 3.</p><p><strong>Big-O.</strong> O(d) in the number of digits. (A value n has about log₁₀ n digits, so with respect to the value it's O(log n).)</p>",
      points: [{ t: "Defines d (number of digits) and T(d)", kw: ["digit", "t\\((d|n)\\)"], min: 2 }, P.base("T(1) = 2", ["t\\(1\\) ?= ?2"]), P.rec("T(d) = 5 + T(d − 1)", ["5 ?\\+ ?t\\((d|n) ?- ?1\\)"]), P.expand("5k + T(d − k), k = d − 1", ["5k"]), P.closed("5d − 3", ["5(d|n) ?- ?3"]), P.big("O(d) (O(log n) in the value)", ["o\\((d|n)\\)|o\\(log"])] },
    { id: "q3-a11", topic: "rec-analysis", ref: "REC §4.8",
      title: "Fast power", kind: "recursive", wrt: "<code>n</code>", case: "worst case: the odd branch",
      code: C`def fast_power(x, n):
    if n == 0:
        return 1
    half = fast_power(x, n // 2)
    if n % 2 == 0:
        return half * half
    return x * half * half`,
      counted: C`def fast_power(x, n):
    if n == 0:                       # 1
        return 1                     # 1 (base case only)
    half = fast_power(x, n // 2)     # 2 + T(n/2)   (=, //)
    if n % 2 == 0:                   # 2
        return half * half           # (even path: 2)
    return x * half * half           # 3   (*, *, return)`,
      tn: "8*log2(n) + 10", bigO: "log n",
      model: "<p><strong>Variables.</strong> Let n represent the exponent. Let T(n) represent the operations to compute x<sup>n</sup>.</p><p><strong>Base case.</strong> T(0) = 2, and T(1) = 8 + T(0) = 10.</p><p><strong>Recurrence.</strong> One recursive call on n // 2 (its result is stored and reused, not recomputed): T(n) = 1 + 2 + 2 + 3 + T(n/2) = 8 + T(n/2).</p><pre>T(n) = 8 + T(n/2) = 8 + 8 + T(n/4) = 8k + T(n/2^k)</pre><p>n/2<sup>k</sup> = 1 at k = log₂ n.</p><p><strong>Closed form.</strong> T(n) = 8 log₂ n + 10.</p><p><strong>Big-O.</strong> O(log n), much better than the O(n) <code>power</code>. (Writing <code>fast_power(x, n // 2) * fast_power(x, n // 2)</code> instead would make two calls: T(n) = c + 2T(n/2), which is O(n) again.)</p>",
      points: [P.vars, P.base("T(0) = 2 (and T(1) = 10)", ["t\\(0\\)|t\\(1\\)"]), P.rec("T(n) = 8 + T(n/2): one call, result reused", ["t\\(n ?\\/ ?2\\)"]), P.expand("8k + T(n/2^k), k = log₂ n", ["2\\^k|log"]), P.closed("8 log₂ n + 10", ["8 ?log"]), P.big("O(log n)", ["o\\(log ?n\\)"])] },
    { id: "q3-a12", topic: "rec-analysis", ref: "REC §4.6",
      title: "Reverse with a slice", kind: "recursive", wrt: "the length of <code>s</code>", case: "",
      code: C`def reverse(s):
    if len(s) <= 1:
        return s
    return s[-1] + reverse(s[:-1])`,
      counted: C`def reverse(s):
    if len(s) <= 1:                 # 2
        return s                    # 1 (base case only)
    return s[-1] + reverse(s[:-1])  # (n - 1) + 1 + T(n-1) + n
                                    # slice copies n - 1, + builds a string of n chars, return`,
      tn: "n*(n+1) + n + 1", bigO: "n^2",
      model: "<p><strong>Variables.</strong> Let n represent the length of s. Let T(n) represent the operations to reverse it.</p><p><strong>Base case.</strong> T(1) = 3 (T(0) = 3 too).</p><p><strong>Recurrence.</strong> The slice <code>s[:-1]</code> copies n − 1 characters, and the <code>+</code> builds a new string of n characters (copying them). So each call does work proportional to n: T(n) ≈ 2n + 2 + T(n − 1).</p><pre>T(n) = (2n + 2) + T(n-1)\n     = (2n + 2) + (2(n-1) + 2) + T(n-2)\n     ...\n     = 2[n + (n-1) + ... + 2] + 2(n-1) + T(1)</pre><p>The sum n + (n − 1) + … is about n²/2.</p><p><strong>Closed form.</strong> T(n) ≈ n(n + 1) + n + 1 (the exact constants depend on how you count the copies).</p><p><strong>Big-O.</strong> O(n²). With an index helper it would be O(n) slices-free, but note that building a string with + still copies; a list of characters joined at the end avoids that.</p>",
      points: [P.vars, { t: "Counts the slice (and the string +) as about n, not 1", kw: ["slice|copy|copies", "n"], min: 2 }, P.rec("T(n) = cn + T(n − 1)", ["n ?\\+ ?(c ?\\+ ?)?t\\(n ?- ?1\\)|t\\(n ?- ?1\\) ?\\+ ?\\d*n"]), P.expand("sum of n + (n − 1) + … + 1", ["\\.\\.\\.|n\\(n ?\\+ ?1\\)"]), P.closed("about n²", ["n\\^2|n²|n\\(n ?\\+ ?1\\)"]), P.big("O(n²)", ["o\\(n\\^?2\\)|o\\(n²\\)"])] },
    { id: "q3-a13", topic: "ss-merge", ref: "SS §8.4",
      title: "Merge sort", kind: "recursive", wrt: "the number of elements being sorted", case: "",
      code: C`def recursive_merge_sort(mylist, first_index, last_index, empty_list):
    if first_index < last_index:
        mid_index = (first_index + last_index) // 2
        recursive_merge_sort(mylist, first_index, mid_index, empty_list)
        recursive_merge_sort(mylist, mid_index + 1, last_index, empty_list)
        merge(mylist, first_index, mid_index + 1, last_index, empty_list)`,
      counted: C`def recursive_merge_sort(mylist, first_index, last_index, empty_list):
    if first_index < last_index:                                         # 1
        mid_index = (first_index + last_index) // 2                      # 3
        recursive_merge_sort(mylist, first_index, mid_index, empty_list)      # T(n/2)
        recursive_merge_sort(mylist, mid_index + 1, last_index, empty_list)   # 1 + T(n/2)
        merge(mylist, first_index, mid_index + 1, last_index, empty_list)     # about c*n`,
      bigO: "n log n",
      model: "<p><strong>Variables.</strong> Let n represent the number of elements from first_index to last_index. Let T(n) represent the operations to sort them.</p><p><strong>Base case.</strong> n ≤ 1: one comparison, T(1) = 1.</p><p><strong>Recurrence.</strong> Two half-size sorts and a merge that copies every element (into empty_list and back): T(n) = 2T(n/2) + cn (the constant operations are absorbed into cn).</p><pre>T(n) = cn + 2T(n/2)\n     = cn + 2(cn/2 + 2T(n/4)) = 2cn + 4T(n/4)\n     = 3cn + 8T(n/8)\n     = k·cn + 2^k T(n/2^k)</pre><p>Pieces reach size 1 when n/2<sup>k</sup> = 1, k = log₂ n.</p><p><strong>Closed form.</strong> T(n) = cn log₂ n + n·T(1) = cn log₂ n + n.</p><p><strong>Big-O.</strong> O(n log n), in every case.</p>",
      points: [P.vars, P.base("T(1) is a constant", ["t\\(1\\)|t\\(0\\)"]), P.rec("T(n) = 2T(n/2) + cn (merge is linear)", ["2 ?t\\(n ?\\/ ?2\\)"]), P.expand("k·cn + 2^k T(n/2^k), k = log₂ n", ["2\\^k|kcn|k ?\\* ?c|log"]), P.closed("cn log₂ n + n", ["n ?log"]), P.big("O(n log n)", ["o\\(n ?log ?n\\)"])] },
    { id: "q3-a14", topic: "ss-simple", ref: "SS §5",
      title: "Bubble sort (notes' version)", kind: "iterative", wrt: "the length of <code>my_list</code>", case: "worst case: every comparison swaps",
      code: C`def bubble_sort(my_list):
    n = len(my_list)
    for i in range(n - 1):
        for j in range(n - 1 - i):
            if my_list[j] > my_list[j + 1]:
                my_list[j], my_list[j + 1] = my_list[j + 1], my_list[j]`,
      counted: C`def bubble_sort(my_list):
    n = len(my_list)                       # 2
    for i in range(n - 1):                 # (n - 1) + 2
        for j in range(n - 1 - i):         # sum over i of [(n - 1 - i) + 3]
            if my_list[j] > my_list[j + 1]:          # 2 per comparison
                my_list[j], my_list[j + 1] = ...      # about 3 per swap
# the inner body runs (n-1) + (n-2) + ... + 1 = n(n-1)/2 times`,
      bigO: "n^2",
      model: "<p><strong>Step 1.</strong> Let n represent the length of my_list. Let T(n) represent the operations bubble_sort performs.</p><p><strong>Step 2.</strong> The outer loop runs n − 1 times. On pass i the inner loop runs n − 1 − i times, so the inner body runs (n − 1) + (n − 2) + … + 1 = n(n − 1)/2 times in total, with a constant number of operations (the comparison with its <code>+</code>, and in the worst case the swap) each time.</p><p><strong>Step 3.</strong> T(n) = c·n(n − 1)/2 + (lower-order terms for the loop headers: about 4n) + constant.</p><p><strong>Step 4.</strong> T(n) = (c/2)n² + (terms in n) + constant.</p><p><strong>Step 5.</strong> The dominating term is (c/2)n²: T(n) is O(n²). The notes' version has no early exit, so even a sorted list makes n(n − 1)/2 comparisons: best case O(n²) too.</p>",
      points: [{ t: "Defines n and T(n)", kw: ["represent|let n", "t\\(n\\)"], min: 2 }, { t: "Inner loop runs n − 1 − i times on pass i", kw: ["n ?- ?1 ?- ?i"], min: 1 }, { t: "Total inner iterations (n − 1) + … + 1 = n(n − 1)/2", kw: ["n\\(n ?- ?1\\) ?\\/ ?2|\\.\\.\\. ?\\+ ?1"], min: 1 }, { t: "Dominating term in n²", kw: ["n\\^2|n²"], min: 1 }, { t: "T(n) is O(n²) (best case too, no early exit)", kw: ["o\\(n\\^?2\\)|o\\(n²\\)"], min: 1 }] },
  ],

  // ------------------------------------------------------------------ Level 6
  explain: [
    { id: "q3-e01", topic: "rec-stack", ref: "REC §2.2", marks: 4,
      q: "Explain what happens on the run-time stack when <code>factorial(3)</code> (notes' version) is called from main and returns 6.",
      points: [
        { t: "Each call pushes a frame with its own n and rc", kw: ["push|frame|plate", "own|separate|copy"], min: 2 },
        { t: "factorial(3) → factorial(2) → factorial(1) all on the stack at once", kw: ["factorial\\(2\\)|f\\(2\\)", "factorial\\(1\\)|f\\(1\\)"], min: 1 },
        { t: "factorial(1) is the base case and returns 1; its frame is popped", kw: ["base", "pop|remov|return"], min: 2 },
        { t: "Callers resume where they left off: rc = 2·1 = 2, then rc = 3·2 = 6", kw: ["2 ?\\* ?1|2", "3 ?\\* ?2|6"], min: 2 },
      ],
      model: "<p>Calling <code>factorial(3)</code> pushes a frame holding its own <code>n = 3</code> and <code>rc = 1</code> on top of main's frame. Since 3 &gt; 1 it must call <code>factorial(2)</code>, which pushes another frame (n = 2, rc = 1), which calls <code>factorial(1)</code> (a third frame). There, <code>n &gt; 1</code> is false: it's the base case, it returns 1 and its frame is popped. Control goes back to <code>factorial(2)</code> exactly where it left off: rc = 2 * 1 = 2, return 2, pop. Then <code>factorial(3)</code>: rc = 3 * 2 = 6, return 6, pop. Main receives 6. Each frame's n and rc are separate variables.</p>" },
    { id: "q3-e02", topic: "rec-helper", ref: "REC §3.6", marks: 3,
      q: "A student solves \"recursive palindrome check\" with <code>return s[0] == s[-1] and is_pal(s[1:-1])</code>. It works. Why might it lose marks, and how would you fix it?",
      points: [
        { t: "Each slice copies the string: O(n) work per call", kw: ["slice|copy|copies", "o\\(n\\)|n ?- ?2|linear"], min: 1 },
        { t: "So the whole function is O(n²) instead of O(n)", kw: ["o\\(n\\^?2\\)|o\\(n²\\)|quadratic|n squared"], min: 1 },
        { t: "Fix: wrapper + helper with left/right indexes", kw: ["index|left|right|helper|wrapper"], min: 1 },
      ],
      model: "<p>The slice <code>s[1:-1]</code> builds a new string of n − 2 characters in every call, so the calls cost about n + (n − 2) + (n − 4) + …, which is O(n²) instead of O(n). Fix: a wrapper <code>is_palindrome(word)</code> that calls a helper <code>check_palindrome(word, 0, len(word) - 1)</code>, which compares <code>word[left]</code> and <code>word[right]</code> and recurses with <code>left + 1, right - 1</code> (base case <code>left &gt;= right</code>). No copying: T(n) = c + T(n − 2), O(n).</p>" },
    { id: "q3-e03", topic: "rec-drawbacks", ref: "REC §5", marks: 3,
      q: "Give three drawbacks of recursion compared with a loop, with an example of a problem where recursion is a poor choice.",
      points: [
        { t: "Call overhead: pushing/popping frames is slower than a loop", kw: ["overhead|slower|push|pop"], min: 1 },
        { t: "Stack space: deep recursion can overflow / RecursionError", kw: ["stack", "overflow|recursionerror|limit|run out"], min: 2 },
        { t: "Repeated work (e.g. fib is O(2^n)) or example like factorial/sum better as a loop", kw: ["fib|repeat|factorial|sum|2\\^n|exponential"], min: 1 },
      ],
      model: "<p>(1) Each call pushes and pops a frame, so recursion has more overhead than a loop and is usually slower. (2) Every active call uses stack space; deep recursion (lots of data, or a missing base case) runs out of stack: a stack overflow, which Python stops with <code>RecursionError</code> at about 1000 calls. (3) Some recursive solutions repeat work: recursive <code>fib</code> recomputes the same values and is O(2<sup>n</sup>), while a loop is O(n). Factorial or summing a list is a poor choice for recursion: a simple loop does it with no stack growth.</p>" },
    { id: "q3-e04", topic: "rec-analysis", ref: "REC §4.5", marks: 3,
      q: "Explain why recursive binary search is O(log n) but recursive linear search is O(n), using their recurrences.",
      points: [
        { t: "Linear: T(n) = c + T(n − 1), one element removed per call → n calls", kw: ["t\\(n ?- ?1\\)", "n calls|one (element|less|fewer)|by one"], min: 1 },
        { t: "Binary: T(n) = c + T(n/2), half removed per call", kw: ["t\\(n ?\\/ ?2\\)|half|halv"], min: 1 },
        { t: "Halving reaches 1 after log₂ n steps", kw: ["log"], min: 1 },
      ],
      model: "<p>Both do a constant amount of work per call and make one recursive call. Linear search removes one element per call: T(n) = c + T(n − 1) = ck + T(n − k), and it takes n calls to reach the base case: O(n). Binary search throws away half the range per call: T(n) = c + T(n/2) = ck + T(n/2<sup>k</sup>), and n/2<sup>k</sup> = 1 at k = log₂ n: O(log n).</p>" },
    { id: "q3-e05", topic: "ss-binary", ref: "SS §3.2", marks: 2,
      q: "State the two preconditions for binary search and explain why each is needed.",
      points: [
        { t: "Sorted: one comparison tells which half can't hold the key", kw: ["sort", "half|side|eliminat|rule out|discard"], min: 2 },
        { t: "Fast random access (array-like): jump to the middle in constant time", kw: ["random access|index|array|constant"], min: 1 },
      ],
      model: "<p>The list must be <strong>sorted</strong>: comparing the key with the middle value tells you the key can only be in one half, so the other half is discarded. It must have <strong>fast random access</strong> (array-like, e.g. a Python list): jumping to <code>my_list[mid_index]</code> must take constant time. In a linked list, reaching the middle takes O(n) steps, which ruins the O(log n) run time.</p>" },
    { id: "q3-e06", topic: "ss-simple", ref: "SS §7", marks: 3,
      q: "Explain the best and worst cases of insertion sort, with the kind of input that causes each.",
      points: [
        { t: "Best: already sorted, inner while stops at once", kw: ["sorted|in order"], min: 1 },
        { t: "Best case O(n)", kw: ["o\\(n\\)|linear"], min: 1 },
        { t: "Worst: reverse sorted, every value shifted past all sorted ones: O(n²)", kw: ["revers|backward|descending", "o\\(n\\^?2\\)|o\\(n²\\)|n\\(n ?- ?1\\)"], min: 1 },
      ],
      model: "<p>Best case: the list is already sorted. In each pass <code>my_list[j - 1] &gt; curr</code> is false straight away, so there are n − 1 comparisons and no shifts: O(n). Worst case: the list is in reverse order. Pass i shifts all i values of the sorted part: 1 + 2 + … + (n − 1) = n(n − 1)/2 shifts: O(n²).</p>" },
    { id: "q3-e07", topic: "ss-quick", ref: "SS §9.4", marks: 4,
      q: "Describe how the notes' partition works, and explain why quick sort is O(n log n) on average but O(n²) in the worst case.",
      points: [
        { t: "Random pivot swapped to the end", kw: ["random", "end|last|right"], min: 2 },
        { t: "Values <= pivot are swapped to the front (end_of_smaller), pivot put after them", kw: ["smaller|<=|less", "swap"], min: 2 },
        { t: "Good pivot splits in half: 2T(n/2) + cn → O(n log n)", kw: ["half|middle", "n ?log ?n"], min: 2 },
        { t: "Pivot always min/max: T(n − 1) + cn → O(n²)", kw: ["smallest|largest|min|max", "n\\^?2|n²"], min: 2 },
      ],
      model: "<p>A pivot is chosen at random from the partition and swapped with the last value to move it out of the way. <code>end_of_smaller</code> starts at <code>left - 1</code>; walking j from left to right − 1, every value ≤ pivot is swapped into position <code>end_of_smaller + 1</code> (after incrementing it). Finally the pivot is swapped into <code>end_of_smaller + 1</code>, its final place, with smaller values before it and bigger values after it. Partitioning is O(n). If the pivot lands near the middle, T(n) = 2T(n/2) + cn → O(n log n). If it is always the smallest or largest value, one side is empty: T(n) = T(n − 1) + cn → n + (n − 1) + … → O(n²). The random pivot makes that worst case very unlikely.</p>" },
    { id: "q3-e08", topic: "ss-compare", ref: "SS §10", marks: 3,
      q: "Compare merge sort and quick sort: run times, memory, and stability.",
      points: [
        { t: "Merge sort O(n log n) in every case; quick sort O(n log n) average, O(n²) worst", kw: ["n ?log ?n", "n\\^?2|n²|worst"], min: 2 },
        { t: "Merge sort needs O(n) extra memory (empty_list); quick sort is in place", kw: ["memory|space|in place|extra|empty_list"], min: 1 },
        { t: "Merge sort is stable; quick sort is not", kw: ["stable"], min: 1 },
      ],
      model: "<p>Merge sort is O(n log n) in the best, average and worst case, because it always splits in half. Quick sort is O(n log n) on average but O(n²) when the pivots are bad. Merge sort needs an extra list of n elements (<code>empty_list</code>), so it is not in place; quick sort partitions in place. Merge sort is stable (<code>&lt;=</code> takes from the left piece on ties); quick sort is not (partition swaps can reorder equal values).</p>" },
  ],

  // ------------------------------------------------------------------ Level 7
  code: [
    { id: "q3-c01", topic: "rec-write", ref: "REC §3.2", level: "Warm-up",
      title: "power(x, n)",
      task: "<p>Write <code>power(x, n)</code> recursively. It returns x<sup>n</sup> for a whole number n ≥ 0. Don't use <code>**</code> or <code>pow</code>, and don't use a loop.</p>",
      starter: C`def power(x, n):
    pass`,
      hints: ["Base case: <code>n == 0</code> gives 1.", "x<sup>n</sup> = x · x<sup>n−1</sup>."],
      rubric: ["Base case n == 0 returns 1", "Recursive case returns x * power(x, n - 1)", "No loop, no **"],
      model: C`def power(x, n):
    if n == 0:
        return 1
    return x * power(x, n - 1)`,
      mustRecurse: "power",
      forbid: [["\\*\\*|pow\\(", "Don't use ** or pow()"], ["\\bfor\\b|\\bwhile\\b", "Use recursion, not a loop"]],
      tests: [
        { name: "2 to the 10", code: "assert power(2, 10) == 1024, f'expected 1024, got {power(2, 10)}'" },
        { name: "n = 0", code: "assert power(7, 0) == 1, f'expected 1, got {power(7, 0)}'" },
        { name: "n = 1", code: "assert power(5, 1) == 5" },
        { name: "Bigger", code: "assert power(3, 15) == 14348907, f'got {power(3, 15)}'" },
      ] },
    { id: "q3-c02", topic: "rec-write", ref: "REC §3.2", level: "Warm-up",
      title: "digit_sum(n)",
      task: "<p>Write <code>digit_sum(n)</code> recursively: the sum of the digits of a whole number n ≥ 0. <code>digit_sum(4096)</code> is 19. Don't convert to a string.</p>",
      starter: C`def digit_sum(n):
    pass`,
      hints: ["<code>n % 10</code> is the last digit; <code>n // 10</code> drops it.", "Base case: a single digit, <code>n &lt; 10</code>."],
      rubric: ["Base case n < 10 returns n", "Recursive case: n % 10 + digit_sum(n // 10)"],
      model: C`def digit_sum(n):
    if n < 10:
        return n
    return n % 10 + digit_sum(n // 10)`,
      mustRecurse: "digit_sum",
      forbid: [["str\\(", "Work with the number, not a string"], ["\\bfor\\b|\\bwhile\\b", "Use recursion, not a loop"]],
      tests: [
        { name: "4096", code: "assert digit_sum(4096) == 19, f'expected 19, got {digit_sum(4096)}'" },
        { name: "Single digit", code: "assert digit_sum(7) == 7" },
        { name: "Zero", code: "assert digit_sum(0) == 0" },
        { name: "Big number", code: "assert digit_sum(98765432123456789) == 89, f'got {digit_sum(98765432123456789)}'" },
      ] },
    { id: "q3-c03", topic: "rec-helper", ref: "REC §3.4", level: "Core",
      title: "is_palindrome(word)",
      task: "<p>Write <code>is_palindrome(word)</code>, which returns <code>True</code> if <code>word</code> reads the same forwards and backwards. It must be a wrapper that calls a recursive helper <code>check_palindrome(word, left, right)</code> using two indexes. No slicing, no loops, O(n).</p>",
      starter: C`def is_palindrome(word):
    pass

def check_palindrome(word, left, right):
    pass`,
      hints: ["The wrapper: <code>return check_palindrome(word, 0, len(word) - 1)</code>.", "Base case <code>left &gt;= right</code> (works for even lengths too). A mismatch returns False."],
      rubric: ["Wrapper calls helper with 0 and len(word) - 1", "Base case left >= right returns True", "Mismatch returns False", "Recursive call returns check_palindrome(word, left + 1, right - 1)", "No slicing: O(n)"],
      model: C`def is_palindrome(word):
    return check_palindrome(word, 0, len(word) - 1)

def check_palindrome(word, left, right):
    if left >= right:
        return True
    if word[left] != word[right]:
        return False
    return check_palindrome(word, left + 1, right - 1)`,
      mustRecurse: "check_palindrome",
      forbid: [["\\[[^\\]\\n]*:[^\\]\\n]*\\]", "No slicing: use the indexes"], ["\\bfor\\b|\\bwhile\\b", "Use recursion, not a loop"], ["reversed\\(", "Don't use reversed()"]],
      tests: [
        { name: "Odd length", code: "assert is_palindrome('racecar') is True" },
        { name: "Even length", code: "assert is_palindrome('noon') is True" },
        { name: "Not a palindrome", code: "assert is_palindrome('table') is False\nassert is_palindrome('abca') is False" },
        { name: "Empty and one letter", code: "assert is_palindrome('') is True\nassert is_palindrome('x') is True" },
        { name: "Long", code: "w = 'ab' * 200 + 'c' + 'ba' * 200\nassert is_palindrome(w) is True\nassert is_palindrome(w + 'z') is False" },
      ] },
    { id: "q3-c04", topic: "ss-binary", ref: "SS §3.5", level: "Core",
      title: "Recursive binary search",
      task: "<p>Write <code>binary_search(my_list, key)</code> as a wrapper around a recursive helper <code>recursive_binary_search(my_list, key, low_index, high_index)</code>. Return the index of <code>key</code> in the sorted list, or -1. No slicing, no loops, no <code>in</code>/<code>.index()</code>.</p>",
      starter: C`def binary_search(my_list, key):
    pass

def recursive_binary_search(my_list, key, low_index, high_index):
    pass`,
      hints: ["Base case: <code>low_index &gt; high_index</code> returns -1.", "<code>mid_index = (low_index + high_index) // 2</code>; recurse on <code>low_index, mid_index - 1</code> or <code>mid_index + 1, high_index</code>."],
      rubric: ["Wrapper passes 0 and len(my_list) - 1", "Base case low_index > high_index returns -1", "Correct mid formula", "Returns the result of exactly one recursive call on the correct half", "No slicing"],
      model: C`def binary_search(my_list, key):
    return recursive_binary_search(my_list, key, 0, len(my_list) - 1)

def recursive_binary_search(my_list, key, low_index, high_index):
    if low_index > high_index:
        return -1
    mid_index = (low_index + high_index) // 2
    if key == my_list[mid_index]:
        return mid_index
    elif key < my_list[mid_index]:
        return recursive_binary_search(my_list, key, low_index, mid_index - 1)
    else:
        return recursive_binary_search(my_list, key, mid_index + 1, high_index)`,
      mustRecurse: "recursive_binary_search",
      forbid: [["\\[[^\\]\\n]*:[^\\]\\n]*\\]", "No slicing: use low_index and high_index"], ["\\.index\\(|\\bin my_list", "Don't use .index() or in"], ["\\bfor\\b|\\bwhile\\b", "Use recursion, not a loop"]],
      tests: [
        { name: "Found in the middle and at the ends", code: "a = [3, 8, 12, 17, 21, 26, 30]\nfor i, v in enumerate(a):\n    got = binary_search(a, v)\n    assert got == i, f'key {v}: expected {i}, got {got}'" },
        { name: "Not found", code: "a = [3, 8, 12, 17, 21]\nfor k in [1, 10, 25]:\n    assert binary_search(a, k) == -1, f'key {k} should give -1'" },
        { name: "Empty list", code: "assert binary_search([], 5) == -1" },
        { name: "One element", code: "assert binary_search([9], 9) == 0\nassert binary_search([9], 4) == -1" },
        { name: "Large list", code: "a = list(range(0, 200000, 2))\nassert binary_search(a, 123456) == 61728\nassert binary_search(a, 123457) == -1" },
      ] },
    { id: "q3-c05", topic: "rec-helper", ref: "REC §3.3", level: "Core",
      title: "count(my_list, value)",
      task: "<p>Write <code>count(my_list, value)</code>, which returns how many times <code>value</code> appears, using a recursive helper <code>recursive_count(my_list, value, i)</code> with an index. Don't use <code>.count()</code>, slicing or loops.</p>",
      starter: C`def count(my_list, value):
    pass

def recursive_count(my_list, value, i):
    pass`,
      hints: ["Base case: <code>i == len(my_list)</code> returns 0.", "Add 1 when <code>my_list[i] == value</code>, then recurse on <code>i + 1</code>."],
      rubric: ["Wrapper starts at index 0", "Base case i == len(my_list) returns 0", "Adds 1 on a match and returns the recursive result", "No .count(), no slicing"],
      model: C`def count(my_list, value):
    return recursive_count(my_list, value, 0)

def recursive_count(my_list, value, i):
    if i == len(my_list):
        return 0
    if my_list[i] == value:
        return 1 + recursive_count(my_list, value, i + 1)
    return recursive_count(my_list, value, i + 1)`,
      mustRecurse: "recursive_count",
      forbid: [["\\.count\\(", "Don't use .count()"], ["\\[[^\\]\\n]*:[^\\]\\n]*\\]", "No slicing"], ["\\bfor\\b|\\bwhile\\b", "Use recursion, not a loop"]],
      tests: [
        { name: "Several matches", code: "got = count([5, 1, 5, 5, 2], 5)\nassert got == 3, f'expected 3, got {got}'" },
        { name: "No match", code: "assert count([1, 2, 3], 9) == 0" },
        { name: "Empty list", code: "assert count([], 1) == 0" },
        { name: "Strings", code: "assert count(['a', 'b', 'a'], 'a') == 2" },
        { name: "Bigger list", code: "a = [i % 7 for i in range(700)]\nassert count(a, 3) == 100, f'got {count(a, 3)}'" },
      ] },
    { id: "q3-c06", topic: "rec-helper", ref: "REC §3.5", level: "Core",
      title: "list_max(my_list)",
      task: "<p>Write <code>list_max(my_list)</code>, which returns the largest value in a non-empty list, using a recursive helper <code>recursive_max(my_list, i)</code>. Don't use <code>max()</code>, <code>sorted()</code>, slicing or loops.</p>",
      starter: C`def list_max(my_list):
    pass

def recursive_max(my_list, i):
    pass`,
      hints: ["Base case: the last element (<code>i == len(my_list) - 1</code>) is the max of itself.", "Otherwise compare <code>my_list[i]</code> with the max of the rest."],
      rubric: ["Base case at the last index", "Compares my_list[i] with the recursive result", "Calls the helper only once per level (store the result)", "No max(), no slicing"],
      model: C`def list_max(my_list):
    return recursive_max(my_list, 0)

def recursive_max(my_list, i):
    if i == len(my_list) - 1:
        return my_list[i]
    rest = recursive_max(my_list, i + 1)
    if my_list[i] > rest:
        return my_list[i]
    return rest`,
      note: "<p>Store the recursive result in a variable. Writing <code>if my_list[i] &gt; recursive_max(...): ... return recursive_max(...)</code> calls it twice per level: O(2<sup>n</sup>).</p>",
      mustRecurse: "recursive_max",
      forbid: [["\\bmax\\(|sorted\\(|\\.sort\\(", "Don't use max() or sorting"], ["\\[[^\\]\\n]*:[^\\]\\n]*\\]", "No slicing"], ["\\bfor\\b|\\bwhile\\b", "Use recursion, not a loop"]],
      tests: [
        { name: "Max in the middle", code: "assert list_max([3, 9, 2, 7]) == 9" },
        { name: "Max first / last", code: "assert list_max([10, 1, 2]) == 10\nassert list_max([1, 2, 30]) == 30" },
        { name: "One element", code: "assert list_max([4]) == 4" },
        { name: "Negatives", code: "assert list_max([-5, -2, -9]) == -2" },
        { name: "Bigger list (and not exponential)", code: "a = [(i * 37) % 501 for i in range(500)]\nassert list_max(a) == 500, f'got {list_max(a)}'" },
      ] },
    { id: "q3-c07", topic: "rec-helper", ref: "REC §3.5", level: "Core",
      title: "reverse(word)",
      task: "<p>Write <code>reverse(word)</code>, which returns the string reversed, using a recursive helper <code>recursive_reverse(word, i)</code> that takes an index. Don't use slicing (<code>[::-1]</code> included), <code>reversed()</code> or loops.</p>",
      starter: C`def reverse(word):
    pass

def recursive_reverse(word, i):
    pass`,
      hints: ["Start at the last index, <code>len(word) - 1</code>.", "Base case <code>i &lt; 0</code> returns the empty string."],
      rubric: ["Wrapper starts at len(word) - 1 (or 0, building in the other order)", "Correct base case returns \"\"", "Recursive case adds one character", "No slicing"],
      model: C`def reverse(word):
    return recursive_reverse(word, len(word) - 1)

def recursive_reverse(word, i):
    if i < 0:
        return ""
    return word[i] + recursive_reverse(word, i - 1)`,
      mustRecurse: "recursive_reverse",
      forbid: [["\\[[^\\]\\n]*:[^\\]\\n]*\\]", "No slicing"], ["reversed\\(", "Don't use reversed()"], ["\\bfor\\b|\\bwhile\\b", "Use recursion, not a loop"]],
      tests: [
        { name: "Word", code: "assert reverse('stop') == 'pots', f'got {reverse(\"stop\")}'" },
        { name: "Empty", code: "assert reverse('') == ''" },
        { name: "One char", code: "assert reverse('a') == 'a'" },
        { name: "Longer", code: "w = 'abcdefghij' * 30\nassert reverse(w) == ''.join(reversed(w))" },
      ] },
    { id: "q3-c08", topic: "ss-merge", ref: "SS §8.1", level: "Core",
      title: "merge(a, b)",
      task: "<p>Write <code>merge(a, b)</code>: given two sorted lists, return a new sorted list with all their values, using the merge algorithm (two pointers). Don't use <code>sorted()</code> or <code>.sort()</code>. It must be O(len(a) + len(b)).</p>",
      starter: C`def merge(a, b):
    pass`,
      hints: ["Keep <code>i</code> for a and <code>j</code> for b. While both have values left, append the smaller (use <code>&lt;=</code> to prefer a).", "Then copy the rest of whichever list isn't finished."],
      rubric: ["Two pointers, one per list", "Appends the smaller value and advances that pointer", "Copies the leftovers of both lists", "No sorting built-ins; O(n)"],
      model: C`def merge(a, b):
    result = []
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            result.append(a[i])
            i += 1
        else:
            result.append(b[j])
            j += 1
    while i < len(a):
        result.append(a[i])
        i += 1
    while j < len(b):
        result.append(b[j])
        j += 1
    return result`,
      forbid: [["sorted\\(|\\.sort\\(", "Don't use built-in sorting"]],
      tests: [
        { name: "Interleaved", code: "got = merge([1, 4, 7], [2, 3, 9])\nassert got == [1, 2, 3, 4, 7, 9], f'got {got}'" },
        { name: "One empty", code: "assert merge([], [1, 2]) == [1, 2]\nassert merge([5], []) == [5]" },
        { name: "Duplicates", code: "assert merge([2, 6, 9], [1, 6, 7, 10]) == [1, 2, 6, 6, 7, 9, 10]" },
        { name: "All of a first", code: "assert merge([1, 2, 3], [7, 8]) == [1, 2, 3, 7, 8]" },
        { name: "Large", code: "a = list(range(0, 20000, 2))\nb = list(range(1, 20000, 2))\nassert merge(a, b) == list(range(20000))" },
      ] },
    { id: "q3-c09", topic: "ss-simple", ref: "SS §7", level: "Core",
      title: "insertion_sort(my_list)",
      task: "<p>Write the notes' <code>insertion_sort(my_list)</code>: sort the list in place into ascending order. Don't use <code>sorted()</code> or <code>.sort()</code>.</p>",
      starter: C`def insertion_sort(my_list):
    pass`,
      hints: ["For i from 1: <code>curr = my_list[i]</code>, then shift bigger values right while <code>j &gt; 0 and my_list[j - 1] &gt; curr</code>.", "Finally <code>my_list[j] = curr</code>."],
      rubric: ["Outer loop from index 1", "Stores curr and shifts bigger values one spot right", "Places curr in the gap", "Sorts in place; no built-in sort"],
      model: C`def insertion_sort(my_list):
    for i in range(1, len(my_list)):
        curr = my_list[i]
        j = i
        while j > 0 and my_list[j - 1] > curr:
            my_list[j] = my_list[j - 1]
            j -= 1
        my_list[j] = curr`,
      forbid: [["sorted\\(|\\.sort\\(", "Don't use built-in sorting"]],
      tests: [
        { name: "Small", code: "a = [6, 2, 9, 1, 5, 3]\ninsertion_sort(a)\nassert a == [1, 2, 3, 5, 6, 9], f'got {a}'" },
        { name: "Empty and one", code: "a = []\ninsertion_sort(a)\nassert a == []\nb = [4]\ninsertion_sort(b)\nassert b == [4]" },
        { name: "Duplicates and reversed", code: "a = [5, 4, 4, 3, 1, 1]\ninsertion_sort(a)\nassert a == [1, 1, 3, 4, 4, 5], f'got {a}'" },
        { name: "Larger", code: "a = [(i * 7919) % 1000 for i in range(800)]\nexpected = sorted(a)\ninsertion_sort(a)\nassert a == expected" },
      ] },
    { id: "q3-c10", topic: "ss-quick", ref: "SS §9.1", level: "Stretch",
      title: "partition with a given pivot",
      task: "<p>Write <code>partition(mylist, left, right, pivot_location)</code> exactly like the notes' partition, except the pivot index is given instead of random: swap the pivot to <code>right</code>, move every value <code>&lt;= pivot</code> to the front with <code>end_of_smaller</code>, put the pivot after them, and return its final index.</p>",
      starter: C`def partition(mylist, left, right, pivot_location):
    pass`,
      hints: ["<code>end_of_smaller = left - 1</code>; loop <code>j</code> over <code>range(left, right)</code>.", "Restore: swap <code>mylist[end_of_smaller + 1]</code> with <code>mylist[right]</code>, return <code>end_of_smaller + 1</code>."],
      rubric: ["Swaps the pivot to the end first", "end_of_smaller starts at left - 1", "Swaps values <= pivot forward", "Places the pivot and returns its index"],
      model: C`def partition(mylist, left, right, pivot_location):
    pivot = mylist[pivot_location]
    mylist[pivot_location] = mylist[right]
    mylist[right] = pivot
    end_of_smaller = left - 1
    for j in range(left, right):
        if mylist[j] <= pivot:
            end_of_smaller += 1
            mylist[end_of_smaller], mylist[j] = mylist[j], mylist[end_of_smaller]
    mylist[end_of_smaller + 1], mylist[right] = mylist[right], mylist[end_of_smaller + 1]
    return end_of_smaller + 1`,
      forbid: [["sorted\\(|\\.sort\\(", "Don't use built-in sorting"]],
      tests: [
        { name: "Guide example", code: "a = [6, 3, 9, 1, 8, 2, 7]\np = partition(a, 0, 6, 0)\nassert p == 3, f'expected 3, got {p}'\nassert a == [3, 1, 2, 6, 8, 9, 7], f'got {a}'" },
        { name: "Pivot already last", code: "a = [5, 8, 1, 9, 3, 7, 4]\np = partition(a, 0, 6, 6)\nassert (p, a) == (2, [1, 3, 4, 9, 8, 7, 5]), f'got {p}, {a}'" },
        { name: "Sub-range only", code: "a = [9, 9, 4, 2, 3, 0]\np = partition(a, 2, 4, 2)\nassert (p, a) == (4, [9, 9, 3, 2, 4, 0]), f'got {p}, {a}'" },
        { name: "Largest pivot", code: "a = [3, 1, 2]\np = partition(a, 0, 2, 0)\nassert p == 2 and a[2] == 3" },
        { name: "Larger: everything on the right side", code: "a = [(i * 37) % 101 for i in range(101)]\np = partition(a, 0, 100, 50)\nv = a[p]\nassert all(x <= v for x in a[:p]) and all(x > v for x in a[p + 1:])" },
      ] },
  ],

  // ------------------------------------------------------------------ Level 8
  mock: [
    { id: "q3-mockA", title: "Mock Quiz 3 · A", minutes: 20,
      parts: [
        { name: "Part A · Trace", items: [
          { q: "What does <code>show(3)</code> print?", code: C`def show(n):
    if n > 0:
        show(n - 1)
        print(n * 10)
        show(n - 2)`, marks: 2,
            rubric: [{ t: "Correct output 10, 20, 30, 10 (one per line)", m: 1 }, { t: "Correct order: the first call's output comes before the print, the second call's after", m: 1 }],
            model: "<p><code>10</code>, <code>20</code>, <code>30</code>, <code>10</code>, one per line. show(3) first runs show(2): that runs show(1) (prints 10), prints 20, then runs show(0) (prints nothing). Back in show(3): print 30, then run show(1), which prints 10.</p>" },
          { q: "Binary search (notes' version) on <code>[4, 9, 13, 18, 25, 31, 37, 42, 50]</code> for key 13. List the mid indexes checked and the return value.", marks: 2,
            rubric: [{ t: "Mids 4, 1, 2", m: 1 }, { t: "Returns 2", m: 1 }],
            model: "<p>low 0, high 8 → mid 4 (25): 13 &lt; 25, high = 3. low 0, high 3 → mid 1 (9): 13 &gt; 9, low = 2. low 2, high 3 → mid 2 (13): found. Mids 4, 1, 2; returns 2.</p>" },
          { q: "Show the list after each of the first three passes of <strong>selection sort</strong> on <code>[29, 12, 45, 7, 33, 18]</code>.", marks: 3,
            rubric: [{ t: "Pass 1: [7, 12, 45, 29, 33, 18]", m: 1 }, { t: "Pass 2: [7, 12, 45, 29, 33, 18] (no swap)", m: 1 }, { t: "Pass 3: [7, 12, 18, 29, 33, 45]", m: 1 }],
            model: "<p>Pass 1: smallest is 7 (index 3), swap with 29 → <code>[7, 12, 45, 29, 33, 18]</code>. Pass 2: 12 is already the smallest of the rest → unchanged. Pass 3: smallest of indexes 2–5 is 18, swap with 45 → <code>[7, 12, 18, 29, 33, 45]</code>.</p>" },
        ]},
        { name: "Part B · Analysis", items: [
          { q: "Analyse <code>count_down</code> with respect to n: variables, counts, base case, recurrence, expansion, closed form, Big-O.", code: C`def count_down(n):
    if n == 0:
        return
    print(n)
    count_down(n - 1)`, marks: 5,
            rubric: [{ t: "Let n represent the argument; T(n) the number of operations", m: 1 }, { t: "Counts: test 1, return 1 (base), print 1, call line 1 + T(n − 1)", m: 1 }, { t: "T(0) = 2 and T(n) = 3 + T(n − 1)", m: 1 }, { t: "Expansion 3k + T(n − k), k = n", m: 1 }, { t: "T(n) = 3n + 2, O(n)", m: 1 }],
            model: "<p>Let n represent the argument and T(n) the number of operations. Counts: <code>if n == 0</code> 1; <code>return</code> 1 (base only); <code>print(n)</code> 1; <code>count_down(n - 1)</code> 1 (the <code>-</code>) + T(n − 1). Base: T(0) = 2. Recurrence: T(n) = 3 + T(n − 1). Expand: T(n) = 3 + 3 + T(n − 2) = 3k + T(n − k); k = n reaches T(0). Closed form T(n) = 3n + 2. O(n). (Constants may differ slightly with your counting; the recurrence shape is what matters.)</p>" },
        ]},
        { name: "Part C · Coding", items: [
          { q: "<p>Write <code>count_even(my_list)</code>, which returns how many even numbers are in the list. It must be a wrapper calling a recursive helper <code>recursive_count_even(my_list, i)</code>. No loops, no slicing.</p>", starter: C`def count_even(my_list):
    pass

def recursive_count_even(my_list, i):
    pass`, marks: 5,
            rubric: [{ t: "Wrapper calls the helper with index 0 and returns its result", m: 1 }, { t: "Base case i == len(my_list) returns 0", m: 1 }, { t: "Tests evenness with % 2 == 0 and adds 1", m: 1 }, { t: "Recursive call on i + 1 is returned on both paths", m: 1 }, { t: "No loops or slicing; O(n)", m: 1 }],
            modelCode: C`def count_even(my_list):
    return recursive_count_even(my_list, 0)

def recursive_count_even(my_list, i):
    if i == len(my_list):
        return 0
    if my_list[i] % 2 == 0:
        return 1 + recursive_count_even(my_list, i + 1)
    return recursive_count_even(my_list, i + 1)`,
            tests: [
              { name: "Mixed", code: "assert count_even([1, 2, 3, 4, 6]) == 3" },
              { name: "Empty", code: "assert count_even([]) == 0" },
              { name: "No evens", code: "assert count_even([1, 3, 5]) == 0" },
              { name: "Bigger", code: "assert count_even(list(range(600))) == 300" },
            ] },
        ]},
      ] },
    { id: "q3-mockB", title: "Mock Quiz 3 · B", minutes: 20,
      parts: [
        { name: "Part A · Short answer", items: [
          { q: "What does this print?", code: C`def f(word, i):
    if i < len(word):
        f(word, i + 2)
        print(word[i], end="")

f("abcdef", 0)
print()`, marks: 2,
            rubric: [{ t: "ec a: prints eca", m: 2 }],
            model: "<p><code>eca</code>. The calls visit indexes 0, 2, 4, 6 (6 is the base case). The prints happen on the way back up: index 4 (e), then 2 (c), then 0 (a).</p>" },
          { q: "Partition <code>[7, 2, 9, 4, 1, 8]</code> with the notes' algorithm (left = 0, right = 5), when the random pick is index 3 (pivot 4). Show the list after the partition and the returned index.", marks: 3,
            rubric: [{ t: "Swaps pivot to the end first: [7, 2, 9, 8, 1, 4]", m: 1 }, { t: "Final list [2, 1, 4, 8, 7, 9]", m: 1 }, { t: "Returns 2", m: 1 }],
            model: "<p>Swap pivot to the end: <code>[7, 2, 9, 8, 1, 4]</code>. j = 0: 7 &gt; 4. j = 1: 2 ≤ 4, end = 0, swap → <code>[2, 7, 9, 8, 1, 4]</code>. j = 2, 3: 9, 8 &gt; 4. j = 4: 1 ≤ 4, end = 1, swap → <code>[2, 1, 9, 8, 7, 4]</code>. Restore: swap index 2 and 5 → <code>[2, 1, 4, 8, 7, 9]</code>. Returns 2.</p>" },
          { q: "Give the best and worst case run times of insertion sort and of merge sort, and say which one needs extra memory.", marks: 2,
            points: [{ t: "Insertion: best O(n) (sorted), worst O(n²)", kw: ["o\\(n\\)", "n\\^?2|n²"], min: 2 }, { t: "Merge: O(n log n) in both; needs O(n) extra memory", kw: ["n ?log ?n", "memory|extra|space|empty_list"], min: 2 }],
            model: "<p>Insertion sort: best O(n) on an already-sorted list, worst O(n²) on a reverse-sorted list; in place. Merge sort: O(n log n) best and worst; it needs an extra list of size n (O(n) memory).</p>" },
        ]},
        { name: "Part B · Analysis", items: [
          { q: "Analyse <code>recursive_search</code> with respect to the length n of the list (worst case: key not found). Then say what happens to the Big-O if the call were written <code>recursive_search(my_list[1:], key)</code> on a function without an index.", code: C`def recursive_search(my_list, key, i):
    if i == len(my_list):
        return False
    if my_list[i] == key:
        return True
    return recursive_search(my_list, key, i + 1)`, marks: 5,
            rubric: [{ t: "Defines n (elements left) and T(n)", m: 1 }, { t: "Base T(0) = 3 and recurrence T(n) = 5 + T(n − 1) (or equivalent constants)", m: 1 }, { t: "Expansion 5k + T(n − k), k = n", m: 1 }, { t: "T(n) = 5n + 3, O(n)", m: 1 }, { t: "With slicing: T(n) = n + c + T(n − 1) → O(n²)", m: 1 }],
            model: "<p>Let n represent the number of elements left (<code>len(my_list) - i</code>), T(n) the operations. Counts: <code>i == len(my_list)</code> 2; <code>return False</code> 1 (base only); <code>my_list[i] == key</code> 1; <code>return True</code> 0 (not found); last line 2 (<code>+</code>, return) + T(n − 1). T(0) = 3, T(n) = 5 + T(n − 1) = 5k + T(n − k), k = n: T(n) = 5n + 3, O(n). With a slice the call copies n − 1 elements each time: T(n) = n + c + T(n − 1), which sums to about n²/2: O(n²).</p>" },
        ]},
        { name: "Part C · Coding", items: [
          { q: "<p>Write <code>is_sorted(my_list)</code>, which returns <code>True</code> if the list is in non-decreasing order, using a recursive helper <code>recursive_is_sorted(my_list, i)</code>. No loops, no slicing, no sorting built-ins.</p>", starter: C`def is_sorted(my_list):
    pass

def recursive_is_sorted(my_list, i):
    pass`, marks: 6,
            rubric: [{ t: "Wrapper calls helper with 0", m: 1 }, { t: "Base case: i >= len(my_list) - 1 returns True (handles empty and one-element lists)", m: 2 }, { t: "Returns False when my_list[i] > my_list[i + 1]", m: 1 }, { t: "Returns the recursive call on i + 1", m: 1 }, { t: "No loops / slicing / sorted()", m: 1 }],
            modelCode: C`def is_sorted(my_list):
    return recursive_is_sorted(my_list, 0)

def recursive_is_sorted(my_list, i):
    if i >= len(my_list) - 1:
        return True
    if my_list[i] > my_list[i + 1]:
        return False
    return recursive_is_sorted(my_list, i + 1)`,
            tests: [
              { name: "Sorted", code: "assert is_sorted([1, 2, 2, 5]) is True" },
              { name: "Not sorted", code: "assert is_sorted([1, 3, 2]) is False" },
              { name: "Empty and one", code: "assert is_sorted([]) is True\nassert is_sorted([7]) is True" },
              { name: "Bigger", code: "assert is_sorted(list(range(500))) is True\nassert is_sorted(list(range(500)) + [0]) is False" },
            ] },
        ]},
      ] },
  ],
});
})();
