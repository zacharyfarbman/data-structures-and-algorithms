// Quiz 1: Python refresher. Guide: guides/src/01-python.typ (ref code PY).
(function () {
const C = String.raw;   // Python source: backslashes stay as written

DSA.addBank("quiz1", {
  short: "Python refresher",
  tab: "Quiz 1",
  title: "Python Refresher",
  blurb: "Types, operators, strings, lists, dictionaries, loops and range, functions, classes with a nested Node, and exceptions: the Python every later unit is written in.",
  guides: [["01-python", "Python Refresher"]],
  refCodes: { PY: "01-python" },
  format: [["Format", "Paper, pencil"], ["Time", "About 20 minutes"], ["Covers", "Python basics: types, strings, lists, loops, functions, classes"]],
  mockMinutes: 20,
  includes: [],
  topics: [
    ["py-run", "Running Python & indentation"],
    ["py-types", "Variables, types & conversions"],
    ["py-ops", "Operators: / // % ** and/or/not, == vs is"],
    ["py-str", "Strings: slicing, methods, f-strings"],
    ["py-list", "Lists & lists of lists"],
    ["py-alias", "Aliasing vs copying"],
    ["py-dict", "Tuples & dictionaries"],
    ["py-if", "if / elif / else"],
    ["py-loop", "Loops, range & counting passes"],
    ["py-func", "Functions, defaults & scope"],
    ["py-class", "Classes, self & nested Node"],
    ["py-exc", "Exceptions: raise, try/except"],
  ],

  // ------------------------------------------------------------------ Level 1
  mcq: [
    { id: "q1-m01", topic: "py-run", ref: "PY §1.2",
      q: "What does this print?", code: C`x = 2
if x > 5:
    print("A")
    print("B")
print("C")`,
      opts: ["<code>C</code>", "<code>B</code> then <code>C</code>", "<code>A</code>, <code>B</code>, <code>C</code>", "Nothing: it's an IndentationError"], a: 0,
      why: "Indentation is the block. Both indented lines belong to the <code>if</code>, and <code>2 &gt; 5</code> is false. Only the unindented <code>print(\"C\")</code> runs. (In C++ without braces, only the first line would be in the if: that's the habit to unlearn.)" },
    { id: "q1-m02", topic: "py-run", ref: "PY §1.1",
      q: "A script prints on lines 1–3 and has a typo on line 9 inside an <code>else</code> block that doesn't run. What happens when you run it?",
      opts: ["Lines 1–3 print and the program finishes normally", "Nothing runs: Python reports the typo before starting", "Lines 1–3 print, then it crashes at line 9", "It crashes immediately at line 1"], a: 0,
      why: "Python reports most errors (NameError, TypeError…) only when the line actually runs. A misspelled name in a branch that never runs is never noticed. (Pure syntax errors like a missing colon are the exception: those stop the whole file.)" },
    { id: "q1-m03", topic: "py-types", ref: "PY §2.1",
      q: "Which line is a valid Python statement that stores \"no value\" in <code>ref</code>?",
      opts: ["<code>ref = None</code>", "<code>ref = null</code>", "<code>ref = nullptr</code>", "<code>ref = NULL</code>"], a: 0,
      why: "Python's only \"no value\" is <code>None</code> (capital N). <code>null</code>, <code>nullptr</code> and <code>NULL</code> are just undefined names: <code>NameError</code>." },
    { id: "q1-m04", topic: "py-types", ref: "PY §2.2",
      q: "What is <code>int(-7.9)</code>?",
      opts: ["<code>-7</code>", "<code>-8</code>", "<code>-7.9</code>", "<code>ValueError</code>"], a: 0,
      why: "<code>int()</code> chops the decimals off toward zero; it doesn't round, and it doesn't floor. <code>-8</code> is what <code>-7.9 // 1</code> (as an int) or <code>math.floor</code> would give." },
    { id: "q1-m05", topic: "py-types", ref: "PY §2.2",
      q: "Which value counts as <strong>true</strong> in an <code>if</code>?",
      opts: ["<code>\"0\"</code>", "<code>0</code>", "<code>[]</code>", "<code>None</code>"], a: 0,
      why: "<code>\"0\"</code> is a non-empty string, so it's true. The false values are <code>False</code>, <code>None</code>, zero, and empty containers (<code>\"\"</code>, <code>[]</code>, <code>{}</code>)." },
    { id: "q1-m06", topic: "py-ops", ref: "PY §3.1",
      q: "What is the value of <code>9 / 3</code>?",
      opts: ["<code>3.0</code>", "<code>3</code>", "<code>0</code>", "<code>3.333</code>"], a: 0,
      why: "<code>/</code> always produces a float in Python 3, even when it divides evenly. Use <code>//</code> for a whole-number result." },
    { id: "q1-m07", topic: "py-ops", ref: "PY §3.1",
      q: "<code>nums</code> has 10 items, <code>low = 0</code>, <code>high = 9</code>. Which line correctly picks the middle item?",
      opts: ["<code>nums[(low + high) // 2]</code>", "<code>nums[(low + high) / 2]</code>", "<code>nums[low + high / 2]</code>", "<code>nums[(low + high) % 2]</code>"], a: 0,
      why: "List indexes must be ints. <code>(0 + 9) / 2</code> is <code>4.5</code> → <code>TypeError</code>. <code>low + high / 2</code> divides only <code>high</code> (precedence). <code>% 2</code> is the remainder, 1." },
    { id: "q1-m08", topic: "py-ops", ref: "PY §3.1",
      q: "Which gives <code>1</code>?",
      opts: ["<code>13 % 4</code>", "<code>13 // 4</code>", "<code>13 / 4</code>", "<code>4 ** 0.5</code>"], a: 0,
      why: "13 = 3 × 4 + 1, so <code>13 % 4</code> is the remainder 1 and <code>13 // 4</code> is the quotient 3. <code>13 / 4</code> is 3.25, and <code>4 ** 0.5</code> is 2.0." },
    { id: "q1-m09", topic: "py-ops", ref: "PY §3.1",
      q: "How do you add 1 to <code>count</code> in Python?",
      opts: ["<code>count += 1</code>", "<code>count++</code>", "<code>++count</code>", "<code>count =+ 1</code>"], a: 0,
      why: "Python has no <code>++</code>. <code>count++</code> is a SyntaxError, and <code>++count</code> is legal but means <code>+(+count)</code>: it changes nothing. <code>count =+ 1</code> sets count to <code>+1</code>." },
    { id: "q1-m10", topic: "py-ops", ref: "PY §3.2",
      q: "Which loop condition can never crash with an <code>IndexError</code> when <code>i</code> runs past the end?",
      opts: ["<code>while i &lt; len(nums) and nums[i] != 0:</code>", "<code>while nums[i] != 0 and i &lt; len(nums):</code>", "<code>while nums[i] != 0 or i &lt; len(nums):</code>", "All three are safe"], a: 0,
      why: "<code>and</code> is lazy: if the left side is false, the right side is never evaluated. So put the bounds check first. The other two read <code>nums[i]</code> before checking <code>i</code>." },
    { id: "q1-m11", topic: "py-ops", ref: "PY §3.3",
      q: "<code>a = [1, 2]</code>, <code>b = [1, 2]</code>. What are <code>a == b</code> and <code>a is b</code>?",
      opts: ["<code>True</code>, <code>False</code>", "<code>True</code>, <code>True</code>", "<code>False</code>, <code>False</code>", "<code>False</code>, <code>True</code>"], a: 0,
      why: "<code>==</code> compares values (same contents: True). <code>is</code> asks whether they're the very same object, and two list literals make two different lists." },
    { id: "q1-m12", topic: "py-ops", ref: "PY §3.3",
      q: "Which is the course style for testing whether a linked list is empty?",
      opts: ["<code>if self.front is None:</code>", "<code>if self.front == null:</code>", "<code>if self.front = None:</code>", "<code>if self.front is 0:</code>"], a: 0,
      why: "Compare with <code>None</code> using <code>is</code> / <code>is not</code>. <code>null</code> doesn't exist, <code>=</code> inside an if is a SyntaxError, and an empty list's front is <code>None</code>, not 0." },
    { id: "q1-m13", topic: "py-str", ref: "PY §4.1",
      q: "<code>s = \"structure\"</code>. What is <code>s[2:5]</code>?",
      opts: ["<code>\"ruc\"</code>", "<code>\"truc\"</code>", "<code>\"ruct\"</code>", "<code>\"tru\"</code>"], a: 0,
      why: "Indexes 2, 3, 4 (the end index 5 is excluded): s-t-<strong>r-u-c</strong>-t-u-r-e. A slice has end − start = 3 characters." },
    { id: "q1-m14", topic: "py-str", ref: "PY §4.1",
      q: "<code>s = \"queue\"</code>. Which expression is an error?",
      opts: ["<code>s[5]</code>", "<code>s[-5]</code>", "<code>s[3:10]</code>", "<code>s[-1]</code>"], a: 0,
      why: "Valid indexes are 0–4 (and −1 to −5). <code>s[5]</code> is an IndexError. Slices never crash: <code>s[3:10]</code> is just <code>\"ue\"</code>." },
    { id: "q1-m15", topic: "py-str", ref: "PY §4.2",
      q: "What does this print?", code: C`name = "grace"
name.upper()
print(name)`,
      opts: ["<code>grace</code>", "<code>GRACE</code>", "<code>Grace</code>", "<code>None</code>"], a: 0,
      why: "Strings are immutable. <code>upper()</code> returns a new string, which is thrown away here. Write <code>name = name.upper()</code> to keep it." },
    { id: "q1-m16", topic: "py-str", ref: "PY §4.3",
      q: "<code>words = [\"a\", \"b\", \"c\"]</code>. Which gives <code>\"a, b, c\"</code>?",
      opts: ["<code>\", \".join(words)</code>", "<code>words.join(\", \")</code>", "<code>join(words, \", \")</code>", "<code>\", \".split(words)</code>"], a: 0,
      why: "<code>join</code> is a string method called on the separator, with the list as the argument." },
    { id: "q1-m17", topic: "py-str", ref: "PY §4.4",
      q: "<code>n = 4</code>. What does <code>print(f\"{n} squared is {n ** 2}\")</code> print?",
      opts: ["<code>4 squared is 16</code>", "<code>{n} squared is {n ** 2}</code>", "<code>4 squared is 8</code>", "<code>n squared is n ** 2</code>"], a: 0,
      why: "In an f-string, whatever is inside <code>{ }</code> is evaluated and inserted. <code>4 ** 2</code> is 16. Without the <code>f</code>, the braces would print literally." },
    { id: "q1-m18", topic: "py-list", ref: "PY §5.1",
      q: "What is <code>nums</code> after <code>nums = [1, 2, 3]</code> then <code>nums = nums.append(4)</code>?",
      opts: ["<code>None</code>", "<code>[1, 2, 3, 4]</code>", "<code>[1, 2, 3]</code>", "<code>[4]</code>"], a: 0,
      why: "<code>append</code> changes the list in place and returns <code>None</code>. Assigning that result back throws the list away." },
    { id: "q1-m19", topic: "py-list", ref: "PY §5.1",
      q: "<code>q = [5, 6, 7]</code>. What does <code>q.pop(0)</code> return, and what is <code>q</code> afterwards?",
      opts: ["<code>5</code>; <code>[6, 7]</code>", "<code>7</code>; <code>[5, 6]</code>", "<code>5</code>; <code>[5, 6, 7]</code>", "<code>0</code>; <code>[5, 6, 7]</code>"], a: 0,
      why: "<code>pop(i)</code> removes and returns the item at index <code>i</code>. <code>pop()</code> with no argument would take the last one (7)." },
    { id: "q1-m20", topic: "py-list", ref: "PY §5.1",
      q: "<code>a = [1, 2]</code>. What is <code>a</code> after <code>a.append([3, 4])</code>?",
      opts: ["<code>[1, 2, [3, 4]]</code>", "<code>[1, 2, 3, 4]</code>", "<code>[[1, 2], [3, 4]]</code>", "TypeError"], a: 0,
      why: "<code>append</code> adds exactly one item, here a list. To join lists use <code>a + [3, 4]</code> (a new list)." },
    { id: "q1-m21", topic: "py-alias", ref: "PY §5.2",
      q: "What does this print?", code: C`a = [1, 2, 3]
b = a
b[0] = 9
print(a)`,
      opts: ["<code>[9, 2, 3]</code>", "<code>[1, 2, 3]</code>", "<code>[9]</code>", "<code>[1, 9, 2, 3]</code>"], a: 0,
      why: "<code>b = a</code> doesn't copy: both names refer to the same list, so a change through <code>b</code> shows through <code>a</code>.",
      draw: null },
    { id: "q1-m22", topic: "py-alias", ref: "PY §5.2",
      q: "Which one does <strong>not</strong> make a separate copy of the list <code>a</code>?",
      opts: ["<code>b = a</code>", "<code>b = a[:]</code>", "<code>b = a.copy()</code>", "<code>b = list(a)</code>"], a: 0,
      why: "<code>=</code> never copies; it only makes <code>b</code> a second name. A full slice, <code>.copy()</code> and <code>list(a)</code> all build a new list." },
    { id: "q1-m23", topic: "py-alias", ref: "PY §5.3",
      q: "What does this print?", code: C`grid = [[0] * 2] * 3
grid[1][0] = 5
print(grid)`,
      opts: ["<code>[[5, 0], [5, 0], [5, 0]]</code>", "<code>[[0, 0], [5, 0], [0, 0]]</code>", "<code>[[0, 5], [0, 0], [0, 0]]</code>", "IndexError"], a: 0,
      why: "<code>* 3</code> copies the reference to one row three times, so all three \"rows\" are the same list. Build rows in a loop with <code>append([0] * 2)</code> instead." },
    { id: "q1-m24", topic: "py-dict", ref: "PY §6.2",
      q: "<code>d = {\"x\": 1}</code>. What does <code>d[\"y\"]</code> do?",
      opts: ["Raises <code>KeyError</code>", "Returns <code>None</code>", "Returns <code>0</code>", "Adds <code>\"y\"</code> with value <code>None</code>"], a: 0,
      why: "Reading a missing key with <code>[ ]</code> raises KeyError. <code>d.get(\"y\")</code> returns None instead, and <code>d.get(\"y\", 0)</code> returns 0." },
    { id: "q1-m25", topic: "py-dict", ref: "PY §6.2",
      q: "<code>ages = {\"Ann\": 20}</code>. What is <code>20 in ages</code>?",
      opts: ["<code>False</code>", "<code>True</code>", "<code>KeyError</code>", "<code>\"Ann\"</code>"], a: 0,
      why: "<code>in</code> on a dictionary checks the <strong>keys</strong>. 20 is a value, not a key." },
    { id: "q1-m26", topic: "py-dict", ref: "PY §6.1",
      q: "After <code>a, b = 3, 8</code> and then <code>a, b = b, a</code>, what are <code>a</code> and <code>b</code>?",
      opts: ["<code>8</code> and <code>3</code>", "<code>8</code> and <code>8</code>", "<code>3</code> and <code>3</code>", "<code>3</code> and <code>8</code>"], a: 0,
      why: "The right side <code>(b, a)</code> is built first as a tuple <code>(8, 3)</code>, then unpacked. That's a swap with no temporary variable." },
    { id: "q1-m27", topic: "py-if", ref: "PY §7",
      q: "<code>mark = 92</code>. What does this return?", code: C`if mark >= 50:
    return "pass"
elif mark >= 90:
    return "honours"
else:
    return "fail"`,
      opts: ["<code>\"pass\"</code>", "<code>\"honours\"</code>", "<code>\"fail\"</code>", "Both \"pass\" and \"honours\""], a: 0,
      why: "Only the first true branch runs. 92 ≥ 50 is checked first, so <code>\"honours\"</code> can never be reached. Put the strictest condition first." },
    { id: "q1-m28", topic: "py-loop", ref: "PY §8.1",
      q: "Which values does <code>range(2, 8, 2)</code> produce?",
      opts: ["<code>2 4 6</code>", "<code>2 4 6 8</code>", "<code>2 3 4 5 6 7</code>", "<code>4 6 8</code>"], a: 0,
      why: "Start at 2, step 2, stop <strong>before</strong> 8." },
    { id: "q1-m29", topic: "py-loop", ref: "PY §8.1",
      q: "Which loop prints <code>5 4 3 2 1 0</code>?",
      opts: ["<code>for i in range(5, -1, -1):</code>", "<code>for i in range(5, 0, -1):</code>", "<code>for i in range(5, 0):</code>", "<code>for i in range(0, 6, -1):</code>"], a: 0,
      why: "The end is excluded, so to include 0 the end must be −1. <code>range(5, 0, -1)</code> stops at 1. <code>range(5, 0)</code> and <code>range(0, 6, -1)</code> are empty." },
    { id: "q1-m30", topic: "py-loop", ref: "PY §8.2",
      q: "How many times does the body of <code>for i in range(3, n):</code> run (for <code>n</code> ≥ 3)?",
      opts: ["<code>n - 3</code>", "<code>n - 2</code>", "<code>n</code>", "<code>n - 4</code>"], a: 0,
      why: "With step 1, <code>range(start, end)</code> runs end − start times: 3, 4, …, n − 1 is n − 3 values. Check with n = 5: 3, 4 → 2 passes." },
    { id: "q1-m31", topic: "py-loop", ref: "PY §8.2",
      q: "How many times does <code>print</code> run?", code: C`for i in range(4):
    for j in range(i):
        print(i, j)`,
      opts: ["6", "16", "12", "10"], a: 0,
      why: "The inner loop runs i times: 0 + 1 + 2 + 3 = 6. Multiplying (4 × 4) only works when the inner loop doesn't depend on the outer one." },
    { id: "q1-m32", topic: "py-loop", ref: "PY §8.1",
      q: "What does this print?", code: C`for i in range(3):
    print(i, end=" ")
    i = i + 2`,
      opts: ["<code>0 1 2</code>", "<code>0 2</code>", "<code>0</code>", "<code>0 3</code>"], a: 0,
      why: "The <code>for</code> line hands out the next value from <code>range</code> every pass. Changing <code>i</code> in the body has no effect on the next pass (unlike a C++ for loop)." },
    { id: "q1-m33", topic: "py-loop", ref: "PY §8.3",
      q: "<code>nums = [1, 2, 3]</code>. After <code>for x in nums: x = x * 2</code>, what is <code>nums</code>?",
      opts: ["<code>[1, 2, 3]</code>", "<code>[2, 4, 6]</code>", "<code>[1, 2, 3, 2, 4, 6]</code>", "<code>[6]</code>"], a: 0,
      why: "<code>x</code> is just a name for each item. Pointing it at a new number doesn't change the list. Use <code>for i in range(len(nums)): nums[i] = nums[i] * 2</code>." },
    { id: "q1-m34", topic: "py-func", ref: "PY §9.1",
      q: "What does this print?", code: C`def half(x):
    x // 2

print(half(10))`,
      opts: ["<code>None</code>", "<code>5</code>", "<code>5.0</code>", "Nothing"], a: 0,
      why: "The function computes <code>x // 2</code> and throws it away. With no <code>return</code>, a function returns <code>None</code>." },
    { id: "q1-m35", topic: "py-func", ref: "PY §9.2",
      q: "What does the second call print?", code: C`def collect(x, seen=[]):
    seen.append(x)
    return seen

print(collect(1))
print(collect(2))`,
      opts: ["<code>[1, 2]</code>", "<code>[2]</code>", "<code>[1]</code>", "TypeError"], a: 0,
      why: "A default list is created once, when <code>def</code> runs, and shared by every call. Use <code>seen=None</code> and create a new list inside." },
    { id: "q1-m36", topic: "py-func", ref: "PY §9.4",
      q: "What does this print?", code: C`def reset(lst):
    lst = []

data = [4, 5]
reset(data)
print(data)`,
      opts: ["<code>[4, 5]</code>", "<code>[]</code>", "<code>None</code>", "UnboundLocalError"], a: 0,
      why: "Reassigning the parameter only moves the local name. To empty the caller's list you must change the list itself (e.g. <code>lst.clear()</code> or pop in a loop)." },
    { id: "q1-m37", topic: "py-class", ref: "PY §10.1",
      q: "What goes wrong?", code: C`class Dog:
    def __init__(self, name):
        name = name
    def speak(self):
        return self.name

print(Dog("Rex").speak())`,
      opts: ["<code>AttributeError</code>: the object has no <code>name</code>", "It prints <code>Rex</code>", "<code>TypeError</code>: speak takes no arguments", "It prints <code>None</code>"], a: 0,
      why: "<code>name = name</code> just assigns a local variable. The data member must be created with <code>self.name = name</code>." },
    { id: "q1-m38", topic: "py-class", ref: "PY §10.1",
      q: "A method is written <code>def area():</code> (no parameters). What happens on <code>r.area()</code>?",
      opts: ["<code>TypeError</code>: takes 0 positional arguments but 1 was given", "It runs normally", "<code>NameError: self</code>", "It returns <code>None</code>"], a: 0,
      why: "<code>r.area()</code> is really <code>Rect.area(r)</code>: Python always passes the object as the first argument, so every method needs <code>self</code>." },
    { id: "q1-m39", topic: "py-class", ref: "PY §10.2",
      q: "Inside a <code>LinkedList</code> method, which line makes a new node holding <code>data</code> whose <code>next</code> is the current front?",
      opts: ["<code>nn = self.Node(data, self.front)</code>", "<code>nn = new Node(data, front)</code>", "<code>nn = Node(data, self.front)</code>", "<code>nn = self.Node(self.front, data)</code>"], a: 0,
      why: "Node is nested inside LinkedList, so inside a method it's reached as <code>self.Node</code> (a bare <code>Node</code> is a NameError). There's no <code>new</code>, and the parameters are <code>(data, next=None, prev=None)</code>." },
    { id: "q1-m40", topic: "py-class", ref: "PY §10.2",
      q: "The doubly linked list below is <code>ll</code>. What is <code>ll.back.prev.prev.data</code>?",
      draw: { kind: "list", items: [4, 9, 2], double: true, back: true },
      opts: ["<code>4</code>", "<code>9</code>", "<code>2</code>", "AttributeError"], a: 0,
      why: "<code>back</code> is the 2 node; one <code>prev</code> is 9; another <code>prev</code> is 4." },
    { id: "q1-m41", topic: "py-exc", ref: "PY §11.1",
      q: "<code>curr</code> walked off the end of a linked list and is <code>None</code>. What does <code>curr.data</code> raise?",
      opts: ["<code>AttributeError</code>", "<code>IndexError</code>", "<code>KeyError</code>", "<code>ValueError</code>"], a: 0,
      why: "<code>'NoneType' object has no attribute 'data'</code>: the most common crash in the course. Check <code>curr is not None</code> before following it." },
    { id: "q1-m42", topic: "py-exc", ref: "PY §11.2",
      q: "A method must \"raise an IndexError if the stack is empty\". Which body is right?",
      opts: ["<code>if len(self.items) == 0: raise IndexError(\"empty\")</code>", "<code>if len(self.items) == 0: print(\"IndexError\")</code>", "<code>if len(self.items) == 0: return IndexError</code>", "<code>if len(self.items) == 0: throw IndexError(\"empty\")</code>"], a: 0,
      why: "Printing or returning an error isn't raising one. Python uses <code>raise</code>, not <code>throw</code>." },
  ],

  // ------------------------------------------------------------------ Level 2
  trace: [
    { id: "q1-t01", topic: "py-ops", ref: "PY §3.1",
      code: C`print(7 / 2)
print(7 // 2)
print(7 % 2)
print(2 ** 5)
print(8 / 4)`,
      answer: ["3.5", "3", "1", "32", "2.0"],
      why: "<code>/</code> always gives a float (even <code>8 / 4</code> is <code>2.0</code>); <code>//</code> is floor division; <code>%</code> the remainder; <code>**</code> power." },
    { id: "q1-t02", topic: "py-loop", ref: "PY §8.1",
      code: C`for i in range(1, 5):
    print(i, end=" ")
print()
for i in range(10, 0, -3):
    print(i, end=" ")`,
      answer: ["1 2 3 4", "10 7 4 1"],
      why: "<code>range</code> stops before the end: 5 isn't printed, and counting down by 3 from 10 stops before 0." },
    { id: "q1-t03", topic: "py-str", ref: "PY §4.1",
      code: C`s = "algorithm"
print(s[0], s[-1])
print(s[2:6])
print(s[:3] + s[-3:])
print(s[::3])
print(len(s))`,
      answer: ["a m", "gori", "algthm", "aot", "9"],
      why: "a-l-g-o-r-i-t-h-m: <code>s[2:6]</code> is indexes 2–5; <code>s[:3]</code> is \"alg\", <code>s[-3:]</code> is \"thm\"; <code>s[::3]</code> takes indexes 0, 3, 6." },
    { id: "q1-t04", topic: "py-alias", ref: "PY §5.2",
      code: C`a = [1, 2, 3]
b = a
c = a[:]
b.append(4)
c.append(5)
print(a)
print(b)
print(c)`,
      answer: ["[1, 2, 3, 4]", "[1, 2, 3, 4]", "[1, 2, 3, 5]"],
      why: "<code>b</code> is another name for <code>a</code>'s list; <code>c</code> is a separate copy." },
    { id: "q1-t05", topic: "py-loop", ref: "PY §8.2",
      code: C`count = 0
for i in range(3, 20, 4):
    count += 1
print(count)
total = 0
for i in range(5):
    for j in range(i, 5):
        total += 1
print(total)`,
      answer: ["5", "15"],
      why: "<code>range(3, 20, 4)</code> is 3, 7, 11, 15, 19: five passes. The inner loop runs 5 + 4 + 3 + 2 + 1 = 15 times." },
    { id: "q1-t06", topic: "py-loop", ref: "PY §8.4",
      code: C`n = 100
steps = 0
while n > 1:
    n = n // 2
    steps += 1
print(steps, n)`,
      answer: ["6 1"],
      why: "100 → 50 → 25 → 12 → 6 → 3 → 1: six halvings. A halving loop runs about log<sub>2</sub> n times." },
    { id: "q1-t07", topic: "py-str", ref: "PY §4.3",
      code: C`s = "  Hello World  "
t = s.strip().lower()
print(t)
words = t.split()
print(words)
print("-".join(words))
print(t.find("o"), t.count("o"))`,
      answer: ["hello world", "['hello', 'world']", "hello-world", "4 2"],
      why: "<code>strip</code> removes outer spaces, <code>split()</code> gives a list of words, <code>join</code> glues them with the separator, and <code>find</code> gives the first index (4)." },
    { id: "q1-t08", topic: "py-func", ref: "PY §9.1",
      code: C`def show_double(x):
    print(x * 2)

result = show_double(6)
print(result)`,
      answer: ["12", "None"],
      why: "The function prints 12 but returns nothing, so <code>result</code> is <code>None</code>." },
    { id: "q1-t09", topic: "py-func", ref: "PY §9.2",
      code: C`def add(item, bag=[]):
    bag.append(item)
    return bag

print(add(1))
print(add(2))
print(add(3, []))`,
      answer: ["[1]", "[1, 2]", "[3]"],
      why: "The default list is made once and shared between calls that don't pass a bag. The third call passes its own new list." },
    { id: "q1-t10", topic: "py-ops", ref: "PY §3.3",
      code: C`a = [1, 2]
b = [1, 2]
c = a
print(a == b, a is b)
print(c is a)
x = None
print(x is None, x == 0)`,
      answer: ["True False", "True", "True False"],
      why: "<code>==</code> compares values, <code>is</code> compares identity. <code>None</code> is not equal to 0." },
    { id: "q1-t11", topic: "py-alias", ref: "PY §5.3",
      code: C`grid = [[0] * 3] * 2
grid[0][1] = 5
print(grid)
rows = []
for r in range(2):
    rows.append([0] * 3)
rows[0][1] = 5
print(rows)`,
      answer: ["[[0, 5, 0], [0, 5, 0]]", "[[0, 5, 0], [0, 0, 0]]"],
      why: "<code>* 2</code> repeats a reference to one row. Appending <code>[0] * 3</code> in a loop makes a new row each pass." },
    { id: "q1-t12", topic: "py-dict", ref: "PY §6.2",
      code: C`counts = {}
for ch in "banana":
    counts[ch] = counts.get(ch, 0) + 1
print(counts)
print(len(counts), counts["a"])
print("z" in counts, counts.get("z", 0))`,
      answer: ["{'b': 1, 'a': 3, 'n': 2}", "3 3", "False 0"],
      why: "Keys keep the order they were first added. <code>get(key, 0)</code> avoids a KeyError on a new key." },
    { id: "q1-t13", topic: "py-func", ref: "PY §9.3",
      code: C`def min_max(nums):
    lo = nums[0]
    hi = nums[0]
    for x in nums:
        if x < lo:
            lo = x
        if x > hi:
            hi = x
    return lo, hi

r = min_max([6, 2, 9, 4])
print(r)
a, b = r
print(b - a)`,
      answer: ["(2, 9)", "7"],
      why: "Returning two values returns a tuple, which can be unpacked into two names." },
    { id: "q1-t14", topic: "py-func", ref: "PY §9.4",
      code: C`x = 10
def change():
    x = 5
    print("inside", x)

change()
print("outside", x)`,
      answer: ["inside 5", "outside 10"],
      why: "Assigning <code>x</code> inside the function makes a new local variable; the global <code>x</code> is untouched." },
    { id: "q1-t15", topic: "py-func", ref: "PY §9.4",
      code: C`def f(lst):
    lst.append(9)
    lst = [0]
    lst.append(1)
    return lst

nums = [1, 2]
out = f(nums)
print(nums)
print(out)`,
      answer: ["[1, 2, 9]", "[0, 1]"],
      why: "The <code>append(9)</code> changes the caller's list. After <code>lst = [0]</code>, the local name refers to a new list, so later changes don't reach <code>nums</code>." },
    { id: "q1-t16", topic: "py-class", ref: "PY §10.1",
      code: C`class Counter:
    def __init__(self, start=0):
        self.count = start

    def increment(self, by=1):
        self.count += by
        return self.count

c = Counter(5)
c.increment()
print(c.increment(3))
d = Counter()
print(d.increment(), c.count)`,
      answer: ["9", "1 9"],
      why: "Each object has its own <code>self.count</code>: c goes 5 → 6 → 9; d starts at 0 and goes to 1." },
    { id: "q1-t17", topic: "py-class", ref: "PY §10.2",
      code: C`class LinkedList:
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

ll = LinkedList()
for v in [3, 6, 9]:
    ll.push_front(v)
print(ll.front.data, ll.back.data)
print(ll.front.next.data)
curr = ll.front
while curr is not None:
    print(curr.data, end=" ")
    curr = curr.next`,
      answer: ["9 3", "6", "9 6 3"],
      why: "Each <code>push_front</code> puts the new value at the front, so the list ends up 9 ⇄ 6 ⇄ 3; the first value pushed is the back." },
    { id: "q1-t18", topic: "py-loop", ref: "PY §8.4",
      code: C`for n in range(10):
    if n % 3 == 0:
        continue
    if n > 7:
        break
    print(n, end=" ")`,
      answer: ["1 2 4 5 7"],
      why: "Multiples of 3 (0, 3, 6) are skipped by <code>continue</code>; 8 triggers <code>break</code>." },
    { id: "q1-t19", topic: "py-types", ref: "PY §2.2",
      code: C`print(int(7.9), int("42") + 1)
print(str(5) + "5", float(3))
print(bool(""), bool("0"), bool([]), bool(None))`,
      answer: ["7 43", "55 3.0", "False True False False"],
      why: "<code>int()</code> chops decimals; <code>str(5) + \"5\"</code> joins text; empty values and <code>None</code> are false, but <code>\"0\"</code> is a non-empty string." },
    { id: "q1-t20", topic: "py-exc", ref: "PY §11.2",
      code: C`def get(lst, i):
    if i < 0 or i >= len(lst):
        raise IndexError("bad index " + str(i))
    return lst[i]

try:
    print(get([4, 5, 6], 2))
    print(get([4, 5, 6], 3))
    print("after")
except IndexError as e:
    print("caught:", e)
print("done")`,
      answer: ["6", "caught: bad index 3", "done"],
      why: "The second call raises, so <code>\"after\"</code> is skipped and control jumps to <code>except</code>. Code after the try/except carries on." },
    { id: "q1-t21", topic: "py-list", ref: "PY §5.1",
      code: C`nums = [4, 8, 15, 16, 23]
print(nums[-2])
x = nums.pop()
y = nums.pop(0)
print(x, y, nums)
nums.insert(1, 99)
print(nums, len(nums))`,
      answer: ["16", "23 4 [8, 15, 16]", "[8, 99, 15, 16] 4"],
      why: "<code>pop()</code> removes the last item, <code>pop(0)</code> the first; <code>insert(1, 99)</code> puts 99 at index 1." },
    { id: "q1-t22", topic: "py-dict", ref: "PY §6.1",
      code: C`a, b = 0, 1
for i in range(6):
    a, b = b, a + b
print(a, b)`,
      answer: ["8 13"],
      why: "Both right-hand values are computed before assigning: (1,1), (1,2), (2,3), (3,5), (5,8), (8,13)." },
  ],

  // ------------------------------------------------------------------ Level 3
  fill: [
    { id: "q1-f01", topic: "py-loop", ref: "PY §8.1", title: "Sum with indexes",
      task: "Add up every item of <code>nums</code> using the index.",
      tpl: "def total(nums):\n    t = 0\n    for i in range(⟦0⟧):\n        t = t + nums[⟦1⟧]\n    return t",
      blanks: [["len(nums)", "0, len(nums)"], ["i"]] },
    { id: "q1-f02", topic: "py-loop", ref: "PY §8.1", title: "Count down",
      task: "Print 10, 9, 8, …, 1 (one per line).",
      tpl: "for i in range(⟦0⟧, ⟦1⟧, ⟦2⟧):\n    print(i)",
      blanks: [["10"], ["0"], ["-1"]] },
    { id: "q1-f03", topic: "py-class", ref: "PY §10.1", title: "A Point class",
      task: "Complete the class so that <code>Point(3, 4).dist2()</code> returns 25.",
      tpl: "class Point:\n    def __init__(⟦0⟧, x, y):\n        ⟦1⟧ = x\n        self.y = y\n\n    def dist2(⟦2⟧):\n        return self.x ** 2 + ⟦3⟧ ** 2",
      blanks: [["self"], ["self.x"], ["self"], ["self.y"]] },
    { id: "q1-f04", topic: "py-class", ref: "PY §10.2", title: "Nested Node and an empty list",
      task: "Complete the course-style declarations: a nested <code>Node</code> with defaults, and an empty list.",
      tpl: "class LinkedList:\n    class Node:\n        def __init__(self, data, next=⟦0⟧, prev=None):\n            self.data = data\n            self.next = next\n            self.prev = prev\n\n    def __init__(self):\n        self.front = ⟦1⟧\n        self.back = None\n\n    def push_front(self, data):\n        nn = ⟦2⟧(data, self.front)\n        if self.front is None:\n            self.back = nn\n        else:\n            self.front.prev = nn\n        self.front = nn",
      blanks: [["None"], ["None"], ["self.Node"]] },
    { id: "q1-f05", topic: "py-exc", ref: "PY §11.2", title: "pop that raises",
      task: "<code>pop</code> must raise an <code>IndexError</code> when the stack is empty.",
      tpl: "class Stack:\n    def __init__(self):\n        self.items = []\n\n    def pop(self):\n        if ⟦0⟧:\n            ⟦1⟧ IndexError(\"pop from an empty stack\")\n        return self.items.⟦2⟧",
      blanks: [["len(self.items) == 0", "len(self.items) < 1", "not self.items", "self.items == []"], ["raise"], ["pop()"]] },
    { id: "q1-f06", topic: "py-dict", ref: "PY §6.2", title: "Count words",
      task: "Build a dictionary mapping each word to how many times it appears.",
      tpl: "def word_counts(sentence):\n    counts = {}\n    for w in sentence.⟦0⟧:\n        counts[w] = counts.⟦1⟧(w, 0) + 1\n    return counts",
      blanks: [["split()"], ["get"]] },
    { id: "q1-f07", topic: "py-alias", ref: "PY §5.2", title: "A real copy",
      task: "Make <code>backup</code> a separate copy of <code>nums</code>, so changing <code>nums</code> afterwards doesn't change <code>backup</code>.",
      tpl: "nums = [3, 1, 2]\nbackup = ⟦0⟧\nnums.append(9)",
      blanks: [["nums[:]", "nums.copy()", "list(nums)", "nums[0:]"]] },
    { id: "q1-f08", topic: "py-func", ref: "PY §9.3", title: "Two return values",
      task: "Return the quotient and the remainder of <code>a</code> divided by <code>b</code> (both ints).",
      tpl: "def divide(a, b):\n    return ⟦0⟧, ⟦1⟧\n\nq, r = divide(17, 5)   # q is 3, r is 2",
      blanks: [["a // b"], ["a % b"]] },
    { id: "q1-f09", topic: "py-str", ref: "PY §4.2", title: "Reverse a string with a loop",
      task: "Build the reversed string one character at a time (no slicing).",
      tpl: "def backwards(s):\n    result = ⟦0⟧\n    for ch in s:\n        result = ⟦1⟧\n    return result",
      blanks: [["\"\""], ["ch + result"]] },
    { id: "q1-f10", topic: "py-loop", ref: "PY §8.4", title: "Walk a linked list",
      task: "Count the nodes of a linked list (course style).",
      tpl: "def count(self):\n    n = 0\n    curr = self.front\n    while curr ⟦0⟧:\n        n += 1\n        curr = ⟦1⟧\n    return n",
      blanks: [["is not None"], ["curr.next"]] },
    { id: "q1-f11", topic: "py-func", ref: "PY §9.2", title: "Safe default list",
      task: "Fix the mutable-default bug: each call without <code>items</code> must start from a new empty list.",
      tpl: "def add_item(item, items=⟦0⟧):\n    if items ⟦1⟧:\n        items = []\n    items.append(item)\n    return items",
      blanks: [["None"], ["is None"]] },
  ],

  // ------------------------------------------------------------------ Level 5
  analyze: [
    { id: "q1-a01", topic: "py-loop", ref: "PY §8.2",
      title: "Sum of a list", kind: "iterative", wrt: "the length of <code>nums</code>", case: "",
      code: C`def total_of(nums):
    total = 0
    for i in range(0, len(nums)):
        total = total + nums[i]
    return total`,
      counted: C`def total_of(nums):
    total = 0                          # 1
    for i in range(0, len(nums)):      # n + 2  (n passes, range call, len call)
        total = total + nums[i]        # 2n     (+ and =, n times)
    return total                       # 1`,
      tn: "3*n + 4", bigO: "n",
      model: "<p><strong>Step 1.</strong> Let <em>n</em> represent the length of <code>nums</code>. Let T(n) represent the number of operations <code>total_of</code> performs.</p><p><strong>Step 2.</strong> <code>total = 0</code>: 1. The for line: the loop runs n times, plus 1 for calling <code>range</code> and 1 for calling <code>len</code>: n + 2. The body has 2 operators (+ and =) and runs n times: 2n. <code>return</code>: 1.</p><p><strong>Step 3.</strong></p><pre>T(n) = 1 + (n + 2) + 2n + 1</pre><p><strong>Step 4.</strong></p><pre>T(n) = 3n + 4</pre><p><strong>Step 5.</strong> T(n) is O(n).</p>",
      points: [
        { t: "Defines n (length of nums) and T(n) (number of operations)", kw: ["represent|let n|n is"], min: 1 },
        { t: "Loop line counted as n + 2", kw: ["n ?\\+ ?2"], min: 1 },
        { t: "Body counted as 2n", kw: ["2n"], min: 1 },
        { t: "T(n) = 3n + 4", kw: ["3n ?\\+ ?4"], min: 1 },
        { t: "States T(n) is O(n)", kw: ["o\\(n\\)"], min: 1 },
      ] },
    { id: "q1-a02", topic: "py-loop", ref: "PY §8.2",
      title: "All pairs", kind: "iterative", wrt: "<code>n</code>", case: "",
      code: C`def print_pairs(n):
    for i in range(0, n):
        for j in range(0, n):
            print(i, j)`,
      counted: C`def print_pairs(n):
    for i in range(0, n):          # n + 1        (n passes, 1 range call)
        for j in range(0, n):      # n(n + 1)     (the whole line runs n times)
            print(i, j)            # n * n = n^2  (1 call, n^2 times)`,
      tn: "2*n**2 + 2*n + 1", bigO: "n^2",
      model: "<p><strong>Step 1.</strong> Let <em>n</em> represent the value passed in. Let T(n) represent the number of operations <code>print_pairs</code> performs.</p><p><strong>Step 2.</strong> Outer for line: n passes + 1 range call = n + 1. The inner for line costs n + 1 each time it is reached, and it is reached n times: n(n + 1). The print call runs n × n times: n<sup>2</sup>.</p><p><strong>Step 3.</strong></p><pre>T(n) = (n + 1) + n(n + 1) + n^2</pre><p><strong>Step 4.</strong></p><pre>T(n) = n + 1 + n^2 + n + n^2\n     = 2n^2 + 2n + 1</pre><p><strong>Step 5.</strong> T(n) is O(n<sup>2</sup>).</p>",
      points: [
        { t: "Defines n and T(n)", kw: ["represent|let n"], min: 1 },
        { t: "Outer loop line: n + 1", kw: ["n ?\\+ ?1"], min: 1 },
        { t: "Inner loop line multiplied by n: n(n + 1)", kw: ["n ?\\( ?n ?\\+ ?1 ?\\)"], min: 1 },
        { t: "Body runs n² times", kw: ["n\\^2|n²|n ?\\* ?n"], min: 1 },
        { t: "T(n) = 2n² + 2n + 1, O(n²)", kw: ["2n\\^2|2n²", "o\\(n\\^2\\)|o\\(n²\\)"], min: 1 },
      ] },
  ],

  // ------------------------------------------------------------------ Level 6
  explain: [
    { id: "q1-e01", topic: "py-ops", ref: "PY §3.3", marks: 3,
      q: "Explain the difference between <code>==</code> and <code>is</code>. Why does the course write <code>if curr is None:</code>?",
      points: [
        { t: "== compares values (equal contents)", kw: ["value|content|equal"], min: 1 },
        { t: "is checks whether both refer to the same object (identity)", kw: ["same object|identity|same thing|same list|same memory"], min: 1 },
        { t: "There is only one None object, so `is None` is the exact test (course style)", kw: ["one|single|only"], min: 1 },
      ],
      model: "<p><code>==</code> asks whether two values are equal: two separate lists with the same contents are <code>==</code>. <code>is</code> asks whether both names refer to the very same object. There is exactly one <code>None</code> object in Python, so \"is this <code>None</code>?\" is an identity question, and <code>is None</code> / <code>is not None</code> is the precise test (and the course's style).</p>" },
    { id: "q1-e02", topic: "py-alias", ref: "PY §5.2", marks: 4,
      q: "A student writes <code>b = a</code> to back up the list <code>a</code>, then changes <code>a</code>, and the \"backup\" changes too. Explain why, give two correct ways to copy, and explain what goes wrong with <code>grid = [[0] * 3] * 3</code>.",
      points: [
        { t: "= doesn't copy: both names refer to the same list (alias)", kw: ["same list|same object|alias|refer"], min: 1 },
        { t: "Copy with a[:], a.copy() or list(a)", kw: ["\\[:\\]|copy\\(|list\\(a"], min: 1 },
        { t: "* 3 repeats a reference to one inner row", kw: ["same row|one row|reference|same list"], min: 1 },
        { t: "Changing one cell changes every row; build rows in a loop", kw: ["loop|append|every row|all rows"], min: 1 },
      ],
      model: "<p>Assignment never copies. <code>b = a</code> makes <code>b</code> a second name for the same list, so a change through either name shows through both. Real copies: <code>b = a[:]</code>, <code>b = a.copy()</code> or <code>b = list(a)</code>.</p><p><code>[[0] * 3] * 3</code> builds one row and puts three references to it in the outer list, so <code>grid[0][0] = 7</code> changes all three rows. Build each row separately: <code>for r in range(3): grid.append([0] * 3)</code>.</p>" },
    { id: "q1-e03", topic: "py-func", ref: "PY §9.2", marks: 3,
      q: "Why does <code>def add(x, items=[])</code> behave strangely when called several times? How do you fix it?",
      code: C`def add(x, items=[]):
    items.append(x)
    return items`,
      points: [
        { t: "The default list is created once, when def runs", kw: ["once|when (the )?def|defin"], min: 1 },
        { t: "Every call without items shares/keeps growing that same list", kw: ["share|same list|grow|remember|keeps"], min: 1 },
        { t: "Fix: default to None, then create a new list inside", kw: ["none"], min: 1 },
      ],
      model: "<p>Default values are evaluated once, when the <code>def</code> line runs, not on every call. So every call that leaves out <code>items</code> gets the same list, and it keeps growing: <code>add(1)</code> → <code>[1]</code>, <code>add(2)</code> → <code>[1, 2]</code>. Fix: <code>def add(x, items=None):</code> then <code>if items is None: items = []</code>.</p>" },
    { id: "q1-e04", topic: "py-run", ref: "PY §12", marks: 4,
      q: "You're translating C++ code to Python. Explain four differences you must watch for.",
      points: [
        { t: "Blocks: colon + indentation instead of braces", kw: ["indent|brace|colon"], min: 1 },
        { t: "Division: / gives a float; // for integer division", kw: ["//|float|division"], min: 1 },
        { t: "for loops use range, end excluded; no ++", kw: ["range|\\+\\+|exclu"], min: 1 },
        { t: "self is explicit / no new / None instead of nullptr / and-or-not / elif", kw: ["self|new|none|nullptr|elif|and|not"], min: 1 },
      ],
      model: "<p>Any four, e.g.: blocks use a colon and indentation instead of braces; <code>/</code> always gives a float, so integer division is <code>//</code>; counting loops are <code>for i in range(start, end)</code> with the end excluded, and there's no <code>++</code>; <code>&amp;&amp; || !</code> become <code>and or not</code>; <code>else if</code> is <code>elif</code>; <code>nullptr</code> is <code>None</code>; objects are made without <code>new</code>; methods take <code>self</code> explicitly and members are always <code>self.x</code>; there are no type declarations.</p>" },
    { id: "q1-e05", topic: "py-ops", ref: "PY §3.1", marks: 3,
      q: "Explain what <code>/</code>, <code>//</code> and <code>%</code> do, with an example of each, and say which you'd use to find the middle index of a list.",
      points: [
        { t: "/ is true division, always a float (e.g. 7 / 2 = 3.5)", kw: ["float|3\\.5|decimal"], min: 1 },
        { t: "// is integer/floor division (7 // 2 = 3)", kw: ["floor|integer|whole|// ?2 ?= ?3"], min: 1 },
        { t: "% is the remainder (7 % 2 = 1); use // for the middle index", kw: ["remainder|mod", "//"], min: 2 },
      ],
      model: "<p><code>/</code> divides and always gives a float: <code>7 / 2</code> is <code>3.5</code>, <code>8 / 2</code> is <code>4.0</code>. <code>//</code> is floor (integer) division: <code>7 // 2</code> is <code>3</code>. <code>%</code> is the remainder: <code>7 % 2</code> is <code>1</code>. A middle index must be an int, so use <code>mid = (low + high) // 2</code>.</p>" },
    { id: "q1-e06", topic: "py-class", ref: "PY §10.1", marks: 3,
      q: "What is <code>self</code>? What goes wrong if you write <code>count = 0</code> instead of <code>self.count = 0</code> in <code>__init__</code>, or leave <code>self</code> out of a method's parameters?",
      points: [
        { t: "self is the object the method was called on (like this)", kw: ["object|instance|this"], min: 1 },
        { t: "count = 0 makes a local variable that disappears; later self.count → AttributeError", kw: ["local|attributeerror|lost|disappear"], min: 1 },
        { t: "Without self as a parameter, obj.m() fails with TypeError (Python passes the object automatically)", kw: ["typeerror|argument|pass"], min: 1 },
      ],
      model: "<p><code>self</code> is the object the method was called on, Python's version of <code>this</code>, and it must be written explicitly. <code>count = 0</code> in <code>__init__</code> creates a local variable that vanishes when <code>__init__</code> ends, so a later <code>self.count</code> raises <code>AttributeError</code>. <code>obj.m()</code> is really <code>Class.m(obj)</code>, so a method declared without <code>self</code> gets one argument too many: <code>TypeError</code>.</p>" },
    { id: "q1-e07", topic: "py-str", ref: "PY §4.2", marks: 2,
      q: "Strings are immutable. What does that mean, and what does it mean for a line like <code>name.upper()</code>?",
      points: [
        { t: "A string can't be changed in place (s[0] = ... is a TypeError)", kw: ["can.?t|cannot|not be changed|typeerror|in place"], min: 1 },
        { t: "Methods return a new string; you must store it (name = name.upper())", kw: ["new string|return|store|assign|name = name"], min: 1 },
      ],
      model: "<p>An immutable string can't be changed after it's created: <code>s[0] = \"J\"</code> is a <code>TypeError</code>. String methods therefore build and <em>return</em> a new string. <code>name.upper()</code> on its own does nothing useful; write <code>name = name.upper()</code>.</p>" },
    { id: "q1-e08", topic: "py-class", ref: "PY §10.2", marks: 2,
      q: "Why does the course declare <code>Node</code> inside <code>LinkedList</code>, and how do you create a node inside a method versus outside the class?",
      draw: { kind: "list", items: [10, 20], double: true, back: true },
      points: [
        { t: "Hides the idea of nodes from code using the list (only the list needs them)", kw: ["hide|hidden|private|outside|user"], min: 1 },
        { t: "self.Node(...) inside a method; LinkedList.Node(...) outside", kw: ["self\\.node", "linkedlist\\.node"], min: 1 },
      ],
      model: "<p>Nodes are an implementation detail: code that uses the list shouldn't need to know nodes exist, so <code>Node</code> is nested (hidden) inside <code>LinkedList</code>. Inside a method write <code>self.Node(data, ...)</code>; outside the class it's <code>LinkedList.Node(data, ...)</code>.</p>" },
  ],

  // ------------------------------------------------------------------ Level 7
  code: [
    { id: "q1-c01", topic: "py-str", ref: "PY §4.3", level: "Warm-up", title: "count_vowels(s)",
      task: "<p>Write <code>count_vowels(s)</code> that returns how many vowels (<code>a e i o u</code>, upper or lower case) are in the string <code>s</code>. Use a loop; don't use <code>count</code>.</p>",
      starter: C`def count_vowels(s):
    pass`,
      hints: ["Loop with <code>for ch in s:</code> and keep a counter.", "<code>ch.lower() in \"aeiou\"</code> checks one character."],
      rubric: ["Counter starts at 0 and is returned after the loop", "Handles upper case", "Doesn't use count()"],
      model: C`def count_vowels(s):
    total = 0
    for ch in s:
        if ch.lower() in "aeiou":
            total += 1
    return total`,
      forbid: [["\\.count\\(", "Use a loop, not count()"]],
      tests: [
        { name: "Empty string", code: "assert count_vowels('') == 0, f\"expected 0, got {count_vowels('')}\"" },
        { name: "No vowels", code: "assert count_vowels('rhythm') == 0, f\"expected 0, got {count_vowels('rhythm')}\"" },
        { name: "Mixed case", code: "got = count_vowels('Data Structures')\nassert got == 5, f'expected 5, got {got}'" },
        { name: "Long string", code: "got = count_vowels('aE' * 500 + 'xyz')\nassert got == 1000, f'expected 1000, got {got}'" },
      ] },
    { id: "q1-c02", topic: "py-loop", ref: "PY §8.3", level: "Warm-up", title: "sum_evens(nums)",
      task: "<p>Write <code>sum_evens(nums)</code> that returns the sum of the even numbers in the list <code>nums</code> (0 if there are none). Use a loop, not <code>sum()</code>.</p>",
      starter: C`def sum_evens(nums):
    pass`,
      hints: ["A number is even when <code>x % 2 == 0</code>."],
      rubric: ["Total starts at 0", "Tests evenness with % 2", "Returns after the loop"],
      model: C`def sum_evens(nums):
    total = 0
    for x in nums:
        if x % 2 == 0:
            total += x
    return total`,
      forbid: [["sum\\(", "Use a loop, not sum()"]],
      tests: [
        { name: "Empty list", code: "assert sum_evens([]) == 0, f'expected 0, got {sum_evens([])}'" },
        { name: "All odd", code: "assert sum_evens([1, 3, 5]) == 0, f'expected 0, got {sum_evens([1, 3, 5])}'" },
        { name: "Mixed with negatives", code: "got = sum_evens([1, 2, 3, 4, -6])\nassert got == 0, f'expected 0, got {got}'" },
        { name: "Mixed", code: "got = sum_evens([10, 3, 8, 7])\nassert got == 18, f'expected 18, got {got}'" },
        { name: "Big list", code: "got = sum_evens(list(range(1001)))\nassert got == 250500, f'expected 250500, got {got}'" },
      ] },
    { id: "q1-c03", topic: "py-list", ref: "PY §9.1", level: "Core", title: "find_max(nums)",
      task: "<p>Write <code>find_max(nums)</code> that returns the largest number in <code>nums</code>, or <code>None</code> if the list is empty. Don't use <code>max</code> or sorting.</p>",
      starter: C`def find_max(nums):
    pass`,
      hints: ["Start with <code>best = nums[0]</code> (after checking the list isn't empty).", "Don't start <code>best</code> at 0: every number might be negative."],
      rubric: ["Handles the empty list (returns None)", "Starts from nums[0], not 0", "One pass over the list"],
      model: C`def find_max(nums):
    if len(nums) == 0:
        return None
    best = nums[0]
    for x in nums:
        if x > best:
            best = x
    return best`,
      forbid: [["(^|[^\\w])max\\(", "Don't use max()"], ["sorted\\(|\\.sort\\(", "Don't sort"]],
      tests: [
        { name: "Empty list", code: "assert find_max([]) is None, f'expected None, got {find_max([])}'" },
        { name: "One item", code: "assert find_max([7]) == 7, f'expected 7, got {find_max([7])}'" },
        { name: "All negative", code: "got = find_max([-5, -2, -9])\nassert got == -2, f'expected -2, got {got}'" },
        { name: "Max at the end", code: "got = find_max([3, 1, 4, 1, 5, 9])\nassert got == 9, f'expected 9, got {got}'" },
        { name: "Big list", code: "data = [(i * 37) % 1009 for i in range(5000)]\ngot = find_max(data)\nassert got == 1008, f'expected 1008, got {got}'" },
      ] },
    { id: "q1-c04", topic: "py-str", ref: "PY §4.1", level: "Core", title: "is_palindrome(word)",
      task: "<p>Write <code>is_palindrome(word)</code> that returns <code>True</code> if <code>word</code> reads the same forwards and backwards (<code>\"noon\"</code>, <code>\"level\"</code>) and <code>False</code> otherwise. Compare characters with a loop: no slicing with <code>[::-1]</code> and no <code>reversed</code>.</p>",
      starter: C`def is_palindrome(word):
    pass`,
      hints: ["Compare <code>word[i]</code> with <code>word[len(word) - 1 - i]</code>.", "You only need to go halfway: <code>range(len(word) // 2)</code>.", "Return <code>False</code> at the first mismatch; return <code>True</code> only after the loop."],
      rubric: ["Compares matching positions from both ends", "Returns False at the first mismatch", "Returns True only after the loop", "Empty string and one letter are palindromes"],
      model: C`def is_palindrome(word):
    for i in range(len(word) // 2):
        if word[i] != word[len(word) - 1 - i]:
            return False
    return True`,
      forbid: [["\\[::-1\\]", "Don't reverse with slicing"], ["reversed\\(", "Don't use reversed()"]],
      tests: [
        { name: "Empty and one letter", code: "assert is_palindrome('') is True, 'empty string is a palindrome'\nassert is_palindrome('a') is True, 'one letter is a palindrome'" },
        { name: "Even length", code: "assert is_palindrome('noon') is True, 'noon is a palindrome'\nassert is_palindrome('moan') is False, 'moan is not'" },
        { name: "Odd length", code: "assert is_palindrome('level') is True, 'level is a palindrome'\nassert is_palindrome('table') is False, 'table is not'" },
        { name: "Differs only in the middle pair", code: "assert is_palindrome('abcxba') is False, 'abcxba is not a palindrome'" },
        { name: "Long word", code: "w = 'ab' * 2000 + 'c' + 'ba' * 2000\nassert is_palindrome(w) is True, 'long palindrome'\nassert is_palindrome(w + 'x') is False, 'long non-palindrome'" },
      ] },
    { id: "q1-c05", topic: "py-dict", ref: "PY §6.2", level: "Core", title: "word_counts(sentence)",
      task: "<p>Write <code>word_counts(sentence)</code> that returns a dictionary mapping each word (lower-cased) to the number of times it appears. Words are separated by spaces. Don't use <code>Counter</code> or <code>count</code>.</p><p><code>word_counts(\"The cat saw the dog\")</code> → <code>{'the': 2, 'cat': 1, 'saw': 1, 'dog': 1}</code></p>",
      starter: C`def word_counts(sentence):
    pass`,
      hints: ["<code>sentence.lower().split()</code> gives the words.", "<code>counts[w] = counts.get(w, 0) + 1</code>"],
      rubric: ["Splits into words", "Lower-cases", "Uses get (or an in check) so new words don't KeyError"],
      model: C`def word_counts(sentence):
    counts = {}
    for w in sentence.lower().split():
        counts[w] = counts.get(w, 0) + 1
    return counts`,
      forbid: [["Counter", "Don't use collections.Counter"], ["\\.count\\(", "Don't use count()"]],
      tests: [
        { name: "Empty sentence", code: "assert word_counts('') == {}, f\"expected {{}}, got {word_counts('')}\"" },
        { name: "Example", code: "got = word_counts('The cat saw the dog')\nassert got == {'the': 2, 'cat': 1, 'saw': 1, 'dog': 1}, f'got {got}'" },
        { name: "Extra spaces", code: "got = word_counts('  a  b a ')\nassert got == {'a': 2, 'b': 1}, f'got {got}'" },
        { name: "Many words", code: "got = word_counts('x y ' * 1000)\nassert got == {'x': 1000, 'y': 1000}, f'got {got}'" },
      ] },
    { id: "q1-c06", topic: "py-alias", ref: "PY §5.3", level: "Core", title: "transpose(grid)",
      task: "<p>Write <code>transpose(grid)</code>. <code>grid</code> is a list of rows (all the same length, at least one row). Return a <strong>new</strong> grid whose row <code>c</code> is the original column <code>c</code>. Don't change <code>grid</code>, and don't use <code>zip</code>.</p><p><code>transpose([[1, 2, 3], [4, 5, 6]])</code> → <code>[[1, 4], [2, 5], [3, 6]]</code></p>",
      starter: C`def transpose(grid):
    pass`,
      hints: ["The result has <code>len(grid[0])</code> rows and <code>len(grid)</code> columns.", "Build each new row in a loop, appending <code>grid[r][c]</code> for every <code>r</code>."],
      rubric: ["Right number of rows and columns", "Builds a separate list for each row (no [[0]*m]*n trap)", "Doesn't modify the input"],
      model: C`def transpose(grid):
    rows = len(grid)
    cols = len(grid[0])
    result = []
    for c in range(cols):
        new_row = []
        for r in range(rows):
            new_row.append(grid[r][c])
        result.append(new_row)
    return result`,
      forbid: [["zip\\(", "Don't use zip()"], ["numpy", "No numpy"]],
      tests: [
        { name: "Example", code: "got = transpose([[1, 2, 3], [4, 5, 6]])\nassert got == [[1, 4], [2, 5], [3, 6]], f'got {got}'" },
        { name: "One row", code: "got = transpose([[7, 8]])\nassert got == [[7], [8]], f'got {got}'" },
        { name: "Input unchanged", code: "g = [[1, 2], [3, 4]]\ntranspose(g)\nassert g == [[1, 2], [3, 4]], f'input changed to {g}'" },
        { name: "Rows are separate lists", code: "t = transpose([[1, 2], [3, 4]])\nt[0][0] = 99\nassert t[1][0] == 2, f'rows share a list: {t}'" },
        { name: "Bigger grid", code: "g = [[r * 50 + c for c in range(50)] for r in range(40)]\nt = transpose(g)\nassert len(t) == 50 and len(t[0]) == 40, 'wrong size'\nassert t[49][39] == g[39][49], 'wrong value'" },
      ] },
    { id: "q1-c07", topic: "py-exc", ref: "PY §11.2", level: "Core", title: "class Stack",
      task: "<p>Write a class <code>Stack</code> that stores its items in a Python list:</p><ul><li><code>push(data)</code> adds to the top</li><li><code>pop()</code> removes and returns the top item, or raises <code>IndexError</code> if the stack is empty</li><li><code>peek()</code> returns the top item without removing it (<code>IndexError</code> if empty)</li><li><code>is_empty()</code> returns <code>True</code>/<code>False</code></li><li><code>size()</code> returns the number of items</li></ul>",
      starter: C`class Stack:
    def __init__(self):
        pass

    def push(self, data):
        pass

    def pop(self):
        pass

    def peek(self):
        pass

    def is_empty(self):
        pass

    def size(self):
        pass`,
      hints: ["Make the list in <code>__init__</code>: <code>self.items = []</code>.", "Use the end of the list as the top: <code>append</code> and <code>pop()</code> are fast there.", "<code>raise IndexError(\"pop from an empty stack\")</code>"],
      rubric: ["self.items created in __init__", "push/pop use the end of the list", "pop and peek raise IndexError when empty", "is_empty and size correct"],
      model: C`class Stack:
    def __init__(self):
        self.items = []

    def push(self, data):
        self.items.append(data)

    def pop(self):
        if len(self.items) == 0:
            raise IndexError("pop from an empty stack")
        return self.items.pop()

    def peek(self):
        if len(self.items) == 0:
            raise IndexError("peek at an empty stack")
        return self.items[-1]

    def is_empty(self):
        return len(self.items) == 0

    def size(self):
        return len(self.items)`,
      tests: [
        { name: "New stack is empty", code: "s = Stack()\nassert s.is_empty() is True, 'new stack should be empty'\nassert s.size() == 0, f'size should be 0, got {s.size()}'" },
        { name: "LIFO order", code: "s = Stack()\nfor x in [1, 2, 3]:\n    s.push(x)\nassert s.peek() == 3, f'peek should be 3, got {s.peek()}'\ngot = [s.pop(), s.pop(), s.pop()]\nassert got == [3, 2, 1], f'pops gave {got}'\nassert s.is_empty(), 'should be empty again'" },
        { name: "pop on empty raises IndexError", code: "s = Stack()\ntry:\n    s.pop()\n    assert False, 'pop on empty did not raise'\nexcept IndexError:\n    pass" },
        { name: "peek on empty raises IndexError", code: "s = Stack()\ntry:\n    s.peek()\n    assert False, 'peek on empty did not raise'\nexcept IndexError:\n    pass" },
        { name: "Two stacks are independent", code: "a = Stack()\nb = Stack()\na.push(1)\nassert b.size() == 0, 'stacks share their items list'" },
        { name: "Many items", code: "s = Stack()\nfor i in range(10000):\n    s.push(i)\nassert s.size() == 10000, 'size wrong'\nassert s.pop() == 9999, 'top wrong'" },
      ] },
    { id: "q1-c08", topic: "py-list", ref: "PY §8.3", level: "Stretch", title: "second_largest(nums)",
      task: "<p>Write <code>second_largest(nums)</code> that returns the second-largest <strong>distinct</strong> value in <code>nums</code>, or <code>None</code> if there isn't one (fewer than two different values). Do it in one pass: no sorting, no <code>max</code>, no <code>set</code>.</p><p><code>second_largest([4, 9, 9, 2])</code> → <code>4</code></p>",
      starter: C`def second_largest(nums):
    pass`,
      hints: ["Track two values, <code>first</code> and <code>second</code>, both starting at <code>None</code>.", "A new biggest value pushes the old <code>first</code> down to <code>second</code>.", "Skip a value equal to <code>first</code>."],
      rubric: ["Tracks largest and second largest in one pass", "Ignores duplicates of the largest", "Returns None when there is no second value", "Works with negatives"],
      model: C`def second_largest(nums):
    first = None
    second = None
    for x in nums:
        if first is None or x > first:
            second = first
            first = x
        elif x != first and (second is None or x > second):
            second = x
    return second`,
      forbid: [["sorted\\(|\\.sort\\(", "Don't sort"], ["(^|[^\\w])max\\(", "Don't use max()"], ["set\\(", "Don't use set()"]],
      tests: [
        { name: "Empty / one value", code: "assert second_largest([]) is None, 'empty → None'\nassert second_largest([5]) is None, 'one item → None'\nassert second_largest([5, 5, 5]) is None, 'all equal → None'" },
        { name: "Example", code: "got = second_largest([4, 9, 9, 2])\nassert got == 4, f'expected 4, got {got}'" },
        { name: "Largest first", code: "got = second_largest([10, 3, 7])\nassert got == 7, f'expected 7, got {got}'" },
        { name: "Negatives", code: "got = second_largest([-8, -3, -5])\nassert got == -5, f'expected -5, got {got}'" },
        { name: "Big list", code: "data = list(range(20000)) + [19999]\ngot = second_largest(data)\nassert got == 19998, f'expected 19998, got {got}'" },
      ] },
    { id: "q1-c09", topic: "py-class", ref: "PY §10.2", level: "Stretch", title: "A tiny linked list",
      task: "<p>Complete a singly linked list in the course style. <code>push_front(data)</code> adds a node at the front. <code>to_list()</code> returns a Python list of the data, front to back. <code>count(value)</code> returns how many nodes hold <code>value</code>. Don't store a Python list inside the linked list.</p>",
      starter: C`class LinkedList:
    class Node:
        def __init__(self, data, next=None):
            self.data = data
            self.next = next

    def __init__(self):
        self.front = None

    def push_front(self, data):
        pass

    def to_list(self):
        pass

    def count(self, value):
        pass`,
      hints: ["<code>self.front = self.Node(data, self.front)</code>", "Walk with <code>curr = self.front</code> and <code>while curr is not None:</code>, moving <code>curr = curr.next</code>."],
      rubric: ["push_front links the new node to the old front", "Walks with curr until None", "Handles the empty list", "No Python list stored in the object"],
      model: C`class LinkedList:
    class Node:
        def __init__(self, data, next=None):
            self.data = data
            self.next = next

    def __init__(self):
        self.front = None

    def push_front(self, data):
        self.front = self.Node(data, self.front)

    def to_list(self):
        result = []
        curr = self.front
        while curr is not None:
            result.append(curr.data)
            curr = curr.next
        return result

    def count(self, value):
        n = 0
        curr = self.front
        while curr is not None:
            if curr.data == value:
                n += 1
            curr = curr.next
        return n`,
      forbid: [["self\\.(items|data_list|lst|values)\\s*=", "Don't keep a Python list inside the linked list"]],
      tests: [
        { name: "Empty list", code: "ll = LinkedList()\nassert ll.to_list() == [], f'got {ll.to_list()}'\nassert ll.count(1) == 0, 'count on empty should be 0'" },
        { name: "push_front order", code: "ll = LinkedList()\nfor x in [1, 2, 3]:\n    ll.push_front(x)\nassert ll.to_list() == [3, 2, 1], f'got {ll.to_list()}'\nassert ll.front.data == 3, 'front should hold 3'" },
        { name: "count", code: "ll = LinkedList()\nfor x in [5, 1, 5, 5, 2]:\n    ll.push_front(x)\nassert ll.count(5) == 3, f'expected 3, got {ll.count(5)}'\nassert ll.count(9) == 0, 'value not present'" },
        { name: "Uses real nodes", code: "ll = LinkedList()\nll.push_front('a')\nll.push_front('b')\nassert ll.front.next.data == 'a', 'front.next should hold a'\nassert ll.front.next.next is None, 'last node next should be None'" },
        { name: "Many nodes", code: "ll = LinkedList()\nfor i in range(5000):\n    ll.push_front(i % 7)\nassert len(ll.to_list()) == 5000, 'wrong length'\nassert ll.count(0) == 715, f'expected 715, got {ll.count(0)}'" },
      ] },
  ],

  // ------------------------------------------------------------------ Level 8
  mock: [
    { id: "q1-mockA", title: "Mock Quiz 1 · A", minutes: 20,
      parts: [
        { name: "Part A · What does it print?", items: [
          { q: "<p>What does this print?</p>", marks: 3,
            code: C`print(17 // 4, 17 % 4, 17 / 4)
s = "recursion"
print(s[2:5], s[-3:])
for i in range(8, 0, -3):
    print(i, end=" ")`,
            points: [
              { t: "4 1 4.25", kw: ["4 1 4\\.25"], min: 1 },
              { t: "cur ion", kw: ["cur ion"], min: 1 },
              { t: "8 5 2", kw: ["8 5 2"], min: 1 },
            ],
            model: "<pre>4 1 4.25\ncur ion\n8 5 2</pre><p><code>//</code> floors, <code>%</code> is the remainder, <code>/</code> gives a float. Slices stop before the end index. <code>range</code> stops before 0.</p>" },
          { q: "<p>What does this print?</p>", marks: 3,
            code: C`a = [1, 2]
b = a
c = a[:]
b.append(3)
c.append(4)
print(a, b, c)
def f(lst, x=None):
    lst.append(x)
print(f(a), a)`,
            points: [
              { t: "[1, 2, 3] [1, 2, 3] [1, 2, 4]", kw: ["\\[1, 2, 3\\] \\[1, 2, 3\\] \\[1, 2, 4\\]"], min: 1 },
              { t: "f returns None", kw: ["none"], min: 1 },
              { t: "a is now [1, 2, 3, None]", kw: ["\\[1, 2, 3, none\\]"], min: 1 },
            ],
            model: "<pre>[1, 2, 3] [1, 2, 3] [1, 2, 4]\nNone [1, 2, 3, None]</pre><p><code>b</code> is an alias, <code>c</code> a copy. <code>f</code> has no return (→ <code>None</code>) but changes the caller's list.</p>" },
          { q: "<p>How many times does <code>print</code> run when <code>n = 6</code>? Give a formula for any <code>n</code>.</p>", marks: 2,
            code: C`for i in range(n):
    for j in range(i + 1, n):
        print(i, j)`,
            points: [
              { t: "15 for n = 6", kw: ["15"], min: 1 },
              { t: "n(n − 1)/2 in general", kw: ["n ?\\( ?n ?- ?1 ?\\) ?/ ?2|\\(n\\^?2 ?- ?n\\) ?/ ?2"], min: 1 },
            ],
            model: "<p>The inner loop runs n − 1 − i times: 5 + 4 + 3 + 2 + 1 + 0 = 15. In general (n − 1) + … + 1 + 0 = n(n − 1)/2.</p>" },
        ]},
        { name: "Part B · Coding", items: [
          { q: "<p>Write <code>count_long(words, k)</code> that returns how many strings in the list <code>words</code> have more than <code>k</code> characters. Use a loop.</p>", marks: 4,
            starter: C`def count_long(words, k):
    pass`,
            rubric: [{ t: "Counter starts at 0", m: 1 }, { t: "Loops over every word", m: 1 }, { t: "Uses len(w) > k (strictly more)", m: 1 }, { t: "Returns the count after the loop", m: 1 }],
            modelCode: C`def count_long(words, k):
    count = 0
    for w in words:
        if len(w) > k:
            count += 1
    return count`,
            tests: [
              { name: "Empty", code: "assert count_long([], 3) == 0, 'empty list → 0'" },
              { name: "Strictly longer", code: "got = count_long(['abc', 'abcd', 'a', 'hello'], 3)\nassert got == 2, f'expected 2, got {got}'" },
            ] },
          { q: "<p>Write a class <code>Thermostat</code>. The constructor takes a starting <code>temp</code> (default 20). <code>raise_by(d)</code> adds <code>d</code> to the temperature and returns the new temperature. <code>set_to(t)</code> sets it, but raises <code>ValueError</code> if <code>t</code> is below 5 or above 30.</p>", marks: 6,
            starter: C`class Thermostat:
    pass`,
            rubric: [{ t: "__init__(self, temp=20) stores self.temp", m: 2 }, { t: "raise_by updates self.temp and returns it", m: 1 }, { t: "set_to checks the range with a correct condition", m: 1 }, { t: "raise ValueError(...) (not print/return)", m: 1 }, { t: "self used correctly everywhere", m: 1 }],
            modelCode: C`class Thermostat:
    def __init__(self, temp=20):
        self.temp = temp

    def raise_by(self, d):
        self.temp += d
        return self.temp

    def set_to(self, t):
        if t < 5 or t > 30:
            raise ValueError("temperature out of range")
        self.temp = t`,
            tests: [
              { name: "Default and raise_by", code: "t = Thermostat()\nassert t.temp == 20, 'default should be 20'\nassert t.raise_by(2) == 22, 'raise_by should return 22'" },
              { name: "set_to range", code: "t = Thermostat(18)\nt.set_to(30)\nassert t.temp == 30, 'set_to(30) is allowed'\ntry:\n    t.set_to(31)\n    assert False, 'set_to(31) should raise'\nexcept ValueError:\n    pass" },
            ] },
        ]},
      ] },
    { id: "q1-mockB", title: "Mock Quiz 1 · B", minutes: 20,
      parts: [
        { name: "Part A · Short answer", items: [
          { q: "<p>What does this print?</p>", marks: 3,
            code: C`d = {}
for w in "a b a c b a".split():
    d[w] = d.get(w, 0) + 1
print(d)
t = "Mississippi"
print(t.lower().count("s"), t.find("ss"), t[::4])`,
            points: [
              { t: "{'a': 3, 'b': 2, 'c': 1}", kw: ["'a': 3, 'b': 2, 'c': 1"], min: 1 },
              { t: "4 2", kw: ["4 2"], min: 1 },
              { t: "Msp", kw: ["msp"], min: 1 },
            ],
            model: "<pre>{'a': 3, 'b': 2, 'c': 1}\n4 2 Msp</pre><p><code>t[::4]</code> takes indexes 0, 4, 8: M, s, p.</p>" },
          { q: "<p>Find and fix the three bugs. The function should return the index of the first <code>target</code> in <code>nums</code>, or −1.</p>", marks: 3,
            code: C`def find(nums, target)
    for i in range(1, len(nums)):
        if nums[i] = target:
            return i
    return -1`,
            points: [
              { t: "Missing colon after the def line", kw: ["colon|:"], min: 1 },
              { t: "range must start at 0 (index 0 is skipped)", kw: ["range\\(0|start at 0|index 0|range\\(len"], min: 1 },
              { t: "= must be == in the if", kw: ["=="], min: 1 },
            ],
            model: "<pre>def find(nums, target):\n    for i in range(0, len(nums)):\n        if nums[i] == target:\n            return i\n    return -1</pre>" },
          { q: "<p>Explain why <code>if self.front is None:</code> is preferred over <code>if self.front == None:</code>, and what <code>self.front.data</code> does when the list is empty.</p>", marks: 2,
            points: [
              { t: "is checks identity; there's one None object (course style)", kw: ["identity|same object|one none|single"], min: 1 },
              { t: "self.front.data on an empty list raises AttributeError", kw: ["attributeerror|nonetype"], min: 1 },
            ],
            model: "<p><code>None</code> is a single object, so asking \"is this that object?\" with <code>is</code> is the exact test, and it's the course style. On an empty list <code>self.front</code> is <code>None</code>, so <code>self.front.data</code> raises <code>AttributeError: 'NoneType' object has no attribute 'data'</code>.</p>" },
        ]},
        { name: "Part B · Coding", items: [
          { q: "<p>Write <code>merge_alternate(a, b)</code> that returns a new list taking items from <code>a</code> and <code>b</code> in turn: <code>a[0], b[0], a[1], b[1], …</code>. When one list runs out, add the rest of the other. Don't change <code>a</code> or <code>b</code>.</p><p><code>merge_alternate([1, 2, 3], [\"x\"])</code> → <code>[1, \"x\", 2, 3]</code></p>", marks: 5,
            starter: C`def merge_alternate(a, b):
    pass`,
            rubric: [{ t: "Builds a new result list", m: 1 }, { t: "Loop index stays in range of both lists", m: 2 }, { t: "Adds the leftovers of the longer list", m: 1 }, { t: "Doesn't modify a or b", m: 1 }],
            modelCode: C`def merge_alternate(a, b):
    result = []
    i = 0
    while i < len(a) or i < len(b):
        if i < len(a):
            result.append(a[i])
        if i < len(b):
            result.append(b[i])
        i += 1
    return result`,
            tests: [
              { name: "Example", code: "got = merge_alternate([1, 2, 3], ['x'])\nassert got == [1, 'x', 2, 3], f'got {got}'" },
              { name: "Empty and equal lengths", code: "assert merge_alternate([], []) == [], 'both empty'\ngot = merge_alternate([1, 2], [3, 4])\nassert got == [1, 3, 2, 4], f'got {got}'" },
            ] },
          { q: "<p>A course-style <code>LinkedList</code> has nested <code>Node(data, next=None, prev=None)</code>, <code>self.front</code> and <code>self.back</code>. Write the method <code>total(self)</code> that returns the sum of the data in every node (0 for an empty list).</p>", marks: 4,
            starter: C`class LinkedList:
    class Node:
        def __init__(self, data, next=None, prev=None):
            self.data = data
            self.next = next
            self.prev = prev

    def __init__(self):
        self.front = None
        self.back = None

    def total(self):
        pass`,
            rubric: [{ t: "Starts curr at self.front, sum at 0", m: 1 }, { t: "while curr is not None", m: 1 }, { t: "Adds curr.data and moves curr = curr.next", m: 1 }, { t: "Returns the sum (0 for empty)", m: 1 }],
            modelCode: C`class LinkedList:
    class Node:
        def __init__(self, data, next=None, prev=None):
            self.data = data
            self.next = next
            self.prev = prev

    def __init__(self):
        self.front = None
        self.back = None

    def total(self):
        s = 0
        curr = self.front
        while curr is not None:
            s += curr.data
            curr = curr.next
        return s`,
            tests: [
              { name: "Empty", code: "assert LinkedList().total() == 0, 'empty → 0'" },
              { name: "Three nodes", code: "ll = LinkedList()\na = LinkedList.Node(4)\nb = LinkedList.Node(5, None, a)\nc = LinkedList.Node(6, None, b)\na.next = b\nb.next = c\nll.front = a\nll.back = c\nassert ll.total() == 15, f'expected 15, got {ll.total()}'" },
            ] },
        ]},
      ] },
  ],
});
})();
