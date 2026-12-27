---
description: "Programming step by step in a small Python-like language: variables, branches, loops, lists, strings, functions and recursion. Write a program, follow the run with a trace table, variables and call stack, check with test cases, read error messages, an unplugged version and practice tasks."
---

## What is it about?

A program does **exactly what it says**, line by line. To understand a program you therefore have to calculate along: which value does which variable have, which condition is checked, which line comes next? In this workshop you write short programs in a **Python-like teaching language**, see every step on its own and check functions with **test cases**.

The simulation has four views:

- **Write a program:** editor with text (or blocks), output, error message with line number and counters for lines and steps. Example programs can be loaded.
- **Step by step:** the program with the current line highlighted, the **trace table**, the variables (old value → new value), the **call stack**, the output and a sentence for every step. With Next, Back, Start, End or Play in five speeds.
- **Testing:** an exercise with task, function header and test cases (call → expected). Each case shows ✓ or ✗ and the value received; a failing case can be viewed step by step.
- **Practice:** prediction tasks on two levels; the numbers change with the task number and the solution path is shown.

You can change a program in “Write a program” and “Testing”; the **call after the program** (e.g. `max_value([3, 7, 2])`) is evaluated afterwards and its value appears as “→ 7”.

## The language

The language is a **small, Python-like subset** with its own interpreter, **not complete Python**. There is no `input()` (inputs come as parameters and test cases), no dictionaries, no classes and no modules.

| Building block | Notation | Example and result |
|---|---|---|
| Assignment | `name = expression` | `x = 3` |
| Arithmetic | `+`, `-`, `*`, `/`, `//`, `%`, `**` | `7 / 2` gives `3.5`, `7 // 2` gives `3`, `7 % 2` gives `1`, `2 ** 10` gives `1024` |
| Comparisons | `==`, `!=`, `<`, `<=`, `>`, `>=` | `3 < 5` gives `True` |
| Logic | `and`, `or`, `not`, `True`, `False`, `in` | `"e" in "Hello"` gives `True` |
| Branch | `if …:`, `elif …:`, `else:` | only the first matching branch runs |
| Loop with condition | `while …:` | checks before every pass |
| Counting loop | `for i in range(n):`, `range(a, b)`, `range(a, b, step)` | `range(1, 5)` gives 1, 2, 3, 4 |
| Loop over contents | `for x in list:`, `for ch in text:` | every element in turn |
| Exit | `break`, `continue` | `break` leaves the loop |
| List | `[4, 9, 2]`, `f[0]`, `f[len(f) - 1]` | index starts at **0** |
| List methods | `f.append(x)`, `f.pop()`, `f.insert(i, x)`, `f.index(x)`, `f.count(x)` | `append` adds at the end, `pop` removes the last element |
| String | `"Hello"`, `s[0]`, `s + "!"`, `s.upper()`, `s.lower()` | index starts at 0, `+` joins texts |
| Built-in functions | `len`, `range`, `abs`, `min`, `max`, `sum`, `int`, `float`, `str`, `bool`, `round`, `list` | `len("Hello")` gives `5` |
| Function | `def name(a, b):` and `return value` | see below |
| Output | `print(a, b)` | values separated by a space |

Lines in a block are **indented by 4 spaces**; `if`, `elif`, `else`, `while`, `for` and `def` are followed by a colon. Outputs appear **as in Python**: decimals with a point (`3.5`), truth values as `True` and `False`, “no value” as `None`, texts in lists with quotes (`['a', 'b']`).

```
print(7 // 2, 7 % 2, -7 // 2, -7 % 2, 7 / 2, 2 ** 10, 4 / 2)
```

Output: `3 1 -4 1 3.5 1024 2.0`. Two things stand out: `//` **rounds down** (towards the smaller number), so `-7 // 2` is −4 and not −3, and `/` always gives a decimal number, even `4 / 2` gives `2.0`. `round(2.5)` gives 2 and `round(3.5)` gives 4: Python rounds exactly .5 to the even number.

## Variables and assignment

A **variable** is a name for a value. The equals sign here means **assignment**, not an equation: first the right side is calculated, then the result is stored on the left.

```
x = 3
x = x + 1
print(x)
```

Output: `4`. As an equation `x = x + 1` would be nonsense; as an assignment it means “take the old value of `x`, add 1 and store it in `x` again”. The variable list in the run shows it as **old value → new value**: x was 3, now becomes 4.

A variable **remembers the value, not the calculation**:

```
a = 3
b = a + 1
a = 10
print(a, b)
```

Output: `10 4`. The line `b = a + 1` was executed once, when `a` was still 3. After that `b` no longer depends on `a`. To **swap** two values you need a temporary store (`temp = a`, `a = b`, `b = temp`): if you just wrote `a = b` and then `b = a`, both would be equal afterwards.

## Branches

`if` checks a condition **once**. `elif` and `else` add further cases. The conditions are checked **from top to bottom** and **only the first matching branch** runs.

```
points = 37
if points >= 45:
    grade = 1
elif points >= 38:
    grade = 2
elif points >= 30:
    grade = 3
else:
    grade = 4
print("Note", grade)
```

Output: `Note 3`. For 37 points `37 >= 45` and `37 >= 38` are false, `37 >= 30` is true: the third branch runs, `else` is not checked any more. For exactly 38 points the result is `Note 2`, for 29 points `Note 4`. **Boundary values** such as 38 are where mistakes hide (`>=` or `>`?).

The order matters: if `points >= 30` came first, even 50 points would get grade 3, because the first true branch wins.

## Loops

**Counting loop with `range`.** `for i in range(1, 5)` lets `i` take the values 1, 2, 3, 4. The **lower limit is included, the upper one is not**. `range(5)` is `range(0, 5)` and gives 0, 1, 2, 3, 4: exactly five passes. In general `range(a, b)` has exactly `b − a` values (for b > a).

```
for i in range(1, 5):
    print(i)
```

Output: `1`, `2`, `3`, `4` (one per line). A third value sets the step: `range(2, 10, 3)` gives 2, 5, 8.

**Loop with a condition.** `while` checks the condition **before every pass** and repeats as long as it is true. Something in the body has to change that eventually makes the condition false.

```
i = 3
while i > 0:
    print(i)
    i = i - 1
print("Start")
```

Output: `3`, `2`, `1`, `Start`. The condition is checked **once more** than the body runs: checked 4 times (three times true, once false), 3 passes. If you forget `i = i - 1`, `i > 0` stays true for ever: an **infinite loop**. The simulation then stops after 10000 steps (more in the section on debugging).

**Loop over contents.** `for x in list:` and `for ch in text:` go through every element or character in turn, without an index.

**Exit with `break`.** It ends the innermost loop immediately:

```
n = 51
while True:
    if n % 7 == 0:
        break
    n = n + 1
print(n)
```

Output: `56`, the first number after 50 divisible by 7. `continue` skips the rest of the pass and starts the next one.

**Nested loops:** with `for n in range(2, 31)` and an inner loop `for d in range(2, n)`, the inner loop starts again from the beginning for every `n`. The example “Primes up to 30” uses this and ends the inner loop with `break` as soon as a divisor is found.

How branches and loops look as a drawing is shown in [Structure diagram, flowchart and pseudocode](../structure-diagram/).

## Lists and strings

A **list** holds several values in a fixed order, `[4, 9, 2]`. The **index starts at 0**: `f[0]` is the first element, `f[len(f) - 1]` the last. A list with 3 elements has the indices 0, 1, 2; `f[3]` does not exist. (Some structure diagrams and textbooks count from 1; the simulation always counts from 0.)

```
f = [4, 9, 2]
f.append(7)
print(f, len(f))
print(f[0], f[len(f) - 1])
last = f.pop()
print(last, f)
```

Output: `[4, 9, 2, 7] 4`, then `4 7`, then `7 [4, 9, 2]`. `append` adds at the end, `pop()` removes the last element and returns it, `len` counts the elements.

A **string** (text) behaves like a sequence of characters: again index from 0, `len` and traversal with `for`.

```
s = "Hallo"
print(len(s), s[0], s[4])
print(s + "!", s.upper(), s.lower())
```

Output: `5 H o`, then `Hallo! HALLO hallo`. `+` joins texts; joining a text with a number (`"a" + 1`) is an error, `str(1)` turns the number into a text. Upper and lower case are different characters: `"A" == "a"` is `False`.

A typical pattern is **traverse a list and remember one value**: the maximum.

```
numbers = [4, 9, 2, 7, 5]
best = numbers[0]
for x in numbers:
    if x > best:
        best = x
print("Maximum:", best)
```

Output: `Maximum: 9`. If you start with `best = 0` instead, it only works when the list contains a positive number.

## Functions, return value and call stack

`def` defines a **function**, a named piece of program with **parameters**. Nothing happens at the `def`; only the **call** runs the lines. `return` ends the function and gives a value **back to the place of the call**.

**`print` is not `return`.** `print` only shows a value. To use the result further you need `return`:

```
def double_p(n):
    print(n * 2)

x = double_p(4)
print(x)
```

Output: `8`, then `None`. The function only displayed the 8; it returned nothing (`None`). With `return n * 2` instead of `print(n * 2)`, `x` would be 8. The test cases in the “Testing” view always check the **return value**: a starter program with `print` shows “received: None” although the right number is in the output.

**Local variables.** Names assigned in the function (including the parameters) belong to that call only and disappear on return. A variable of the same name outside stays untouched:

```
def f(n):
    s = n * 2
    return s

s = 100
print(f(4), s)
```

Output: `8 100`. The `s` in `f` and the `s` in the main program are two different variables; the variable list in the run keeps them apart (`s (f)` and `s`). If you read an `s` outside that was only created in the function, you get the error message that the name is unknown.

**Call stack.** When a function calls another one, a new **level** is put on top of the old one. Only when the upper function ends with `return` does the one below continue. The stack in the run shows all open calls with their arguments.

**Recursion** means: a function calls itself with a smaller task until a **base case** is reached.

```
def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(factorial(4))
```

Output: `24`. The stack grows to five levels: main program, `factorial(4)`, `factorial(3)`, `factorial(2)`, `factorial(1)`. Then it is unwound and the return values travel downwards: `factorial(1)` returns 1, `factorial(2)` calculates 2 · 1 = 2, `factorial(3)` calculates 3 · 2 = 6, `factorial(4)` calculates 4 · 6 = 24. So recursion does not go round in circles: every call has a smaller `n`. Without the base case the simulation stops at **call depth 50**.

The **Euclidean algorithm** for the greatest common divisor is an example of a function with a loop:

```
def gcd(a, b):
    while b != 0:
        r = a % b
        a = b
        b = r
    return a

print(gcd(48, 18))
```

Output: `6`. The pairs (a, b) are in turn (48, 18), (18, 12), (12, 6), (6, 0); at b = 0 the loop ends and `a` = 6 is returned.

## The trace table

A **trace table** records what a program does step by step. On paper you keep it like this:

1. Copy the program with **line numbers**.
2. Draw a table: one column for the **line**, one for **each variable**, one for the **condition** (with result `True`/`False`) and one for the **output**.
3. Go through the lines exactly in the order in which the computer executes them (for loops you jump back).
4. For every **assignment** enter the **new value** of the variable, for every condition its result, for `print` the printed text. Empty cells mean “unchanged”.

The program “Sum with while” (lines numbered):

```
1  n = 5
2  i = 1
3  s = 0
4  while i <= n:
5      s = s + i
6      i = i + 1
7  print(s)
```

The trace table (as the simulation keeps it: one row per assignment, condition or output; each row shows only what changes):

| No. | Line | n | i | s | Condition | Output |
|---|---|---|---|---|---|---|
| 1 | 1 | 5 | | | | |
| 2 | 2 | | 1 | | | |
| 3 | 3 | | | 0 | | |
| 4 | 4 | | | | `i <= n`: True | |
| 5 | 5 | | | 1 | | |
| 6 | 6 | | 2 | | | |
| 7 | 4 | | | | `i <= n`: True | |
| 8 | 5 | | | 3 | | |
| 9 | 6 | | 3 | | | |
| 10 | 4 | | | | `i <= n`: True | |
| 11 | 5 | | | 6 | | |
| 12 | 6 | | 4 | | | |
| 13 | 4 | | | | `i <= n`: True | |
| 14 | 5 | | | 10 | | |
| 15 | 6 | | 5 | | | |
| 16 | 4 | | | | `i <= n`: True | |
| 17 | 5 | | | 15 | | |
| 18 | 6 | | 6 | | | |
| 19 | 4 | | | | `i <= n`: False | |
| 20 | 7 | | | | | 15 |

Read it like this: five times the condition is true (rows 4, 7, 10, 13, 16 of the table), `s` grows 0 → 1 → 3 → 6 → 10 → 15 and `i` counts up to 6. At the sixth check `6 <= 5` is false, the loop ends and the output is **15** (= 1 + 2 + 3 + 4 + 5). You also see that the condition is checked **6 times** while the body runs **5 times**.

A shorter table has one row per **pass**:

| Pass | i (before the pass) | s (before) | s (after) |
|---|---|---|---|
| 1 | 1 | 0 | 1 |
| 2 | 2 | 1 | 3 |
| 3 | 3 | 3 | 6 |
| 4 | 4 | 6 | 10 |
| 5 | 5 | 10 | 15 |

You can compare the detailed table with the “Step by step” view at any time: it shows the same rows and marks the current step in the program.

## Testing and debugging

**Test cases.** A test case consists of a **call** and the **expected return value**, e.g. `sum_to(4)` → `10`. Every case runs in a fresh interpreter: first the program, then the call. The text form of the return value is compared (`3.0` is not the same as `3`). Each case is **passed** (✓), **wrong** (✗, with “expected” and “received”) or causes an **error** (with message and line).

**Edge cases.** A program that is right for one example is not necessarily correct. Always test **0**, **negative numbers**, the **empty list**, the **empty text**, **a single element** and the **boundary values** of a condition. The starter program of `max_value` with `best = 0` passes `max_value([3, 7, 2])` and `max_value([4])` but fails `max_value([-5, -2, -9])`: expected −2, received 0. The starter program of `sum_to` with `range(1, n)` only passes the case `sum_to(0)`; for `sum_to(4)` it returns 6 instead of 10.

Test cases **reveal errors but do not prove correctness**: even if all cases pass, there may be an input for which the program fails. The more different cases (especially edge cases), the better.

**Reading error messages.** The message names the **line** and says in whole sentences what is wrong. Go to that line, but remember: the real cause can be earlier.

| Program | Message (in short) | Cause |
|---|---|---|
| `print(x)` without an earlier assignment | “In line 1 the name “x” is unknown.” | typo or missing assignment |
| `if 3 > 2` without `:` | “In line 1 the colon at the end of the line with `if` is missing.” | writing mistake, the program does not run at all |
| `print(1 / 0)` | “Line 1 divides by zero.” | division by 0 |
| `print("a" + 1)` | “… a text cannot be combined with a whole number using “+”.” | mixing types; `str(1)` helps |
| `marks[3]` with 3 elements | “In line 4 index 3 does not exist: the list has 3 elements, valid are 0 to 2.” | forgot that the index starts at 0 |
| function without a base case | “… more than 50 functions are running at once (call depth). Is a stopping case missing?” | recursion without a base case |

**Step limit.** So that an infinite loop does not block the page, the simulation stops after **10000 steps**. The message reads: “Stopped after 10000 steps (step limit). Maybe a loop never ends: does its condition change?” This is a **safety limit, not a proof** of an infinite loop: a very long but finite program would be stopped too. The example “Infinite loop” (`while i < 5` without `i = i + 1`) shows the case.

**Finding errors systematically.** (1) Read the message and go to the line it names. (2) Do not guess: keep the trace table for the **smallest** failing case. (3) Compare expected and actual value line by line; the first difference shows the place. (4) Change **one** thing and test all cases again.

## Typical misconceptions

| Misconception | Counterexample in the simulation |
|---|---|
| “`x = x + 1` is a false equation.” | The variable list shows old value → new value: “x was 3, now becomes 4”. |
| “`b = a + 1` remembers the calculation: if `a` changes, `b` changes.” | Example “Variables and assignment”: after `a = 10`, `b` stays 4; only a line with an assignment changes a variable. |
| “`range(1, 5)` goes up to 5.” / “Lists start at index 1.” | The trace table shows `i` = 1, 2, 3, 4. `list[len(list)]` reports that the index does not exist (index from 0). |
| “`print` in a function returns the result.” | Exercise “Double”: the starter program prints; the test shows “received: None”. |
| “A program that is right for one example is correct.” | `max_value` with `best = 0` passes `[3, 7, 2]` and fails `[-5, -2, -9]`. |
| “The variable in the function is the same as outside.” | The variable list separates main program and function; on return the local variables disappear. |
| “`7 // 2` is 3.5” and “`-7 // 2` is −3”. | `7 // 2` gives 3, `7 / 2` gives `3.5`; `-7 // 2` gives −4 because it rounds down. |
| “Recursion goes round in circles.” | `factorial(4)`: the stack grows to five levels and is unwound with the return values 1, 2, 6, 24. |
| “A loop checks its condition only at the start.” | `while` checks before **every** pass: in “Sum with while” the check `i <= n` appears six times in the trace table. |

## Try it out

1. [Sum 1 + … + 5 with while](?mode=schreiben&ex=summe&_hide=1): Run the example and read the output (15). Change `n` to 10 and say beforehand what you expect (55).
2. [Trace table: sum step by step](?mode=ablauf&ex=summe&_hide=1): Go through all steps with “Next” and compare with the table above. When is `s` changed, when `i`?
3. [Assignment is not an equation (swap)](?mode=ablauf&ex=variablen&_hide=1): Watch `b` stay 4 after `a = 10`, and how the swap with `temp` works.
4. [range(1, 6): 6 is not included](?mode=ablauf&ex=quadrate&_hide=1): Count the passes and read the values of `i`.
5. [if, elif, else: only one branch runs](?mode=ablauf&ex=noten&_hide=1): Which conditions are checked? Then switch to “Write a program” and change `points` to 38 and to 29.
6. [String: counting vowels](?mode=ablauf&ex=vokale&_hide=1): Watch `count` and which character `ch` is right now; the output also names the first and last character.
7. [Functions: call stack with 3 levels](?mode=ablauf&ex=funktion&_hide=1): Watch how `area` is put on the stack and removed again, and the variables of every level.
8. [Recursion: factorial(4) with 5 levels](?mode=ablauf&ex=rekursion&_hide=1): Watch how the stack grows and is unwound with the return values 1, 2, 6, 24.
9. [Euclidean algorithm: gcd(48, 18) = 6](?mode=ablauf&ex=ggt&_hide=1): Follow the pairs (a, b); they should match the text above.
10. [Primes up to 30 (nested loops)](?mode=schreiben&ex=primzahlen&_hide=1): Ten primes. Where does `break` take effect?
11. [Reading errors: index out of range](?mode=schreiben&ex=fehler&_hide=1): Read the message. How must `range` read for the program to work?
12. [Infinite loop: stopped after 10000 steps](?mode=schreiben&ex=endlos&_hide=1): Read the message about the step limit and add the missing line.
13. [Call after the program: max_value](?mode=ablauf&ex=aufruf&cl=max_value%28%5B3%2C%207%2C%202%5D%29&_hide=1): The program only defines the function, the call gives “→ 7”. Change the call to `max_value([-5, -2, -9])`.
14. [Testing: best = 0 fails for negative numbers](?mode=testen&ue=max_value&_hide=1): Which case fails? Open it step by step and fix the error.
15. [Testing: print is not return](?mode=testen&ue=double&_hide=1): What is under “received”, and why?
16. [Practice: 12 kinds of tasks](?mode=ueben&qn=1&_hide=1): six kinds on the basic level, six on the advanced level.

## Tasks

**Basic level**

**1. Assignments.** What does the program print? [Check](?mode=ablauf&prg=a%20%3D%204%7Cb%20%3D%20a%20*%202%7Ca%20%3D%20a%20%2B%20b%7Cprint%28a%2C%20b%29&_hide=1)

```
a = 4
b = a * 2
a = a + b
print(a, b)
```

<details>
<summary>Solution</summary>

`b = 4 * 2 = 8`, then `a = 4 + 8 = 12`. Output: **12 8**. The variable list shows: `a` 4 → 12, `b` 8.

</details>

**2. How often does the loop run?** How often does the body run, and what are `s` and `i` at the end? [Check](?mode=ablauf&prg=s%20%3D%200%7Ccount%20%3D%200%7Cfor%20i%20in%20range%283%2C%207%29%3A%7C%3Es%20%3D%20s%20%2B%20i%7C%3Ecount%20%3D%20count%20%2B%201%7Cprint%28count%2C%20s%2C%20i%29&_hide=1)

```
s = 0
count = 0
for i in range(3, 7):
    s = s + i
    count = count + 1
print(count, s, i)
```

<details>
<summary>Solution</summary>

`range(3, 7)` gives 3, 4, 5, 6: **4 passes** (7 − 3). `s` grows 0 → 3 → 7 → 12 → 18, `i` is 6 at the end. Output: **4 18 6**. Anyone who adds 3 to 7 (25) has counted the upper limit.

</details>

**3. Integer division and remainder.** What does the program print? [Check](?mode=ablauf&prg=print%2823%20%2F%2F%204%2C%2023%20%25%204%2C%20-9%20%2F%2F%202%29&_hide=1)

```
print(23 // 4, 23 % 4, -9 // 2)
```

<details>
<summary>Solution</summary>

23 = 5 · 4 + 3, so `23 // 4` is 5 and `23 % 4` is 3. `-9 / 2` would be −4.5; `//` rounds **down**, to −5. Output: **5 3 -5**.

</details>

**4. How often is it halved?** What does the program print, and how often is the condition checked? [Check](?mode=ablauf&prg=n%20%3D%20100%7Ccount%20%3D%200%7Cwhile%20n%20%3E%2010%3A%7C%3En%20%3D%20n%20%2F%2F%202%7C%3Ecount%20%3D%20count%20%2B%201%7Cprint%28count%2C%20n%29&_hide=1)

```
n = 100
count = 0
while n > 10:
    n = n // 2
    count = count + 1
print(count, n)
```

<details>
<summary>Solution</summary>

`n` runs 100 → 50 → 25 → 12 → 6. At 12, `12 > 10` is still true, at 6 false: **4 passes**, the condition is checked **5 times**. Output: **4 6**.

</details>

**5. Which branch?** What does the program print, and which conditions are checked? [Check](?mode=ablauf&prg=t%20%3D%2015%7Cif%20t%20%3E%2025%3A%7C%3Eprint%28%22heiss%22%29%7Celif%20t%20%3E%3D%2015%3A%7C%3Eprint%28%22mild%22%29%7Celse%3A%7C%3Eprint%28%22kalt%22%29&_hide=1)

```
t = 15
if t > 25:
    print("heiss")
elif t >= 15:
    print("mild")
else:
    print("kalt")
```

<details>
<summary>Solution</summary>

`15 > 25` is false, `15 >= 15` is true: output **mild**. Two conditions are checked, `else` is not reached. For `t = 14` the output would be “kalt”, for 26 “heiss”: the boundary value 15 belongs to “mild” because of `>=`.

</details>

**Advanced level**

**6. Character at an index.** What is printed? [Check](?mode=ablauf&prg=word%20%3D%20%22Programm%22%7Cprint%28word%5B3%5D%2C%20word%5Blen%28word%29%20-%201%5D%2C%20len%28word%29%29&_hide=1)

```
word = "Programm"
print(word[3], word[len(word) - 1], len(word))
```

<details>
<summary>Solution</summary>

P(0) r(1) o(2) g(3) r(4) a(5) m(6) m(7): `word[3]` is **g**, `len(word)` is 8, `word[7]` is the last character **m**. Output: **g m 8**. With `word[8]` you would get the message that index 8 does not exist.

</details>

**7. Changing a list.** What is printed? [Check](?mode=ablauf&prg=f%20%3D%20%5B5%2C%201%2C%204%5D%7Cf.append%282%29%7Cx%20%3D%20f.pop%28%29%7Cf.append%289%29%7Cprint%28x%2C%20f%2C%20len%28f%29%29&_hide=1)

```
f = [5, 1, 4]
f.append(2)
x = f.pop()
f.append(9)
print(x, f, len(f))
```

<details>
<summary>Solution</summary>

After `append(2)`: `[5, 1, 4, 2]`. `pop()` removes the **last** element, the 2, and returns it: `x = 2`, `f = [5, 1, 4]`. After `append(9)`: `[5, 1, 4, 9]`. Output: **2 [5, 1, 4, 9] 4**.

</details>

**8. Return value.** What does the program print? [Check](?mode=ablauf&prg=def%20f%28n%29%3A%7C%3Eif%20n%20%25%202%20%3D%3D%200%3A%7C%3E%3Ereturn%20n%20%2F%2F%202%7C%3Ereturn%203%20*%20n%20%2B%201%7C%7Cprint%28f%286%29%2C%20f%287%29%2C%20f%28f%285%29%29%29&_hide=1)

```
def f(n):
    if n % 2 == 0:
        return n // 2
    return 3 * n + 1

print(f(6), f(7), f(f(5)))
```

<details>
<summary>Solution</summary>

`f(6)`: 6 is even, so 6 // 2 = **3**. `f(7)`: odd, 3 · 7 + 1 = **22**. `f(f(5))`: `f(5)` = 16, then `f(16)` = **8**. Output: **3 22 8**. The second `return` is only reached if the first one does not apply.

</details>

**9. Error line.** What is printed, which message appears and how do you fix the error? [Check](?mode=schreiben&prg=marks%20%3D%20%5B3%2C%201%2C%202%5D%7Ci%20%3D%200%7Cwhile%20i%20%3C%3D%20len%28marks%29%3A%7C%3Eprint%28marks%5Bi%5D%29%7C%3Ei%20%3D%20i%20%2B%201&_hide=1)

```
marks = [3, 1, 2]
i = 0
while i <= len(marks):
    print(marks[i])
    i = i + 1
```

<details>
<summary>Solution</summary>

`3`, `1`, `2` are printed. Then `i` is 3 and `3 <= 3` is still true: in line 4 the simulation reports that index 3 does not exist (the list has 3 elements, valid are 0 to 2). Fix: `i < len(marks)` instead of `<=`. Index from 0: `len(marks)` itself is not a valid index.

</details>

**10. Value after k passes.** What value does `s` have after the third pass, and what is printed? [Check](?mode=ablauf&prg=s%20%3D%201%7Cfor%20i%20in%20range%284%29%3A%7C%3Es%20%3D%20s%20*%202%20%2B%201%7Cprint%28s%29&_hide=1)

```
s = 1
for i in range(4):
    s = s * 2 + 1
print(s)
```

<details>
<summary>Solution</summary>

`s` starts at 1: after the 1st pass 3, after the 2nd 7, after the **3rd 15**, after the 4th 31. Output: **31**. In the trace table the column `s` holds the sequence 1, 3, 7, 15, 31.

</details>

**11. Number of calls.** How often is `fib` called for `fib(4)`, and what is printed? [Check](?mode=ablauf&prg=def%20fib%28n%29%3A%7C%3Eif%20n%20%3C%202%3A%7C%3E%3Ereturn%20n%7C%3Ereturn%20fib%28n%20-%201%29%20%2B%20fib%28n%20-%202%29%7C%7Cprint%28fib%284%29%29&_hide=1)

```
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(4))
```

<details>
<summary>Solution</summary>

`fib(4)` calls `fib(3)` and `fib(2)`, `fib(3)` calls `fib(2)` and `fib(1)`, and every `fib(2)` calls `fib(1)` and `fib(0)`. Together: `fib(4)`, `fib(3)`, `fib(2)`, `fib(1)`, `fib(0)`, `fib(1)`, `fib(2)`, `fib(1)`, `fib(0)` = **9 calls**. Output: **3** (fib(3) + fib(2) = 2 + 1). The same subtasks are calculated several times.

</details>

**12. Which test cases does the starter program pass?** `sum_to(n)` should return 1 + 2 + … + n. The starter program uses `range(1, n)`. Test cases: `sum_to(4)` → 10, `sum_to(1)` → 1, `sum_to(0)` → 0, `sum_to(10)` → 55. What does it receive, which cases pass, and what is the fix? [Testing](?mode=testen&ue=sum_to&_hide=1)

<details>
<summary>Solution</summary>

Received: 6, 0, 0, 45. Only `sum_to(0)` passes. For `n = 4` the 4 is missing (1 + 2 + 3 = 6): `range(1, n)` stops at n − 1. Fix: `range(1, n + 1)`. That one case passes does not mean the program is correct.

</details>

**13. Euclidean algorithm by hand.** Work out `gcd(84, 36)` (function above) with a table for `a`, `b`, `r` and check in the simulation. [Check](?mode=ablauf&prg=def%20gcd%28a%2C%20b%29%3A%7C%3Ewhile%20b%20!%3D%200%3A%7C%3E%3Er%20%3D%20a%20%25%20b%7C%3E%3Ea%20%3D%20b%7C%3E%3Eb%20%3D%20r%7C%3Ereturn%20a%7C%7Cprint%28gcd%2884%2C%2036%29%29&_hide=1)

<details>
<summary>Solution</summary>

(a, b) = (84, 36): `r = 84 % 36 = 12`. Then (36, 12): `r = 0`. Then (12, 0): the loop ends, `return 12`. Output: **12**. Check: 84 = 7 · 12 and 36 = 3 · 12, and 7 and 3 have no common divisor.

</details>

## Unplugged: without a computer

**Trace table on paper.**

1. Give every group a short program on paper (lines numbered), e.g. the sum with `while` or `count = 0` with a `for` loop over `range(1, 5)`.
2. The group draws the table (line, variables, condition, output) and fills it in **with pencil and head only**: one person “guides” a finger through the program, one writes.
3. Then the groups swap: the second group looks for mistakes in the first group's table. Finally compare with the “Step by step” view.
4. A variant: a program has **a built-in error** (`range(1, n)` instead of `range(1, n + 1)`). Where does the table differ from the expected sum?

**People play the call stack.**

1. Every person is a **level** (one call). One person plays the main program, their slip says: `print(factorial(4))`.
2. The main program calls `factorial(4)`: it gets a **new person** who takes a slip with `n = 4` and the function and stands **in front of** the main program. This person calls `factorial(3)`, the next person again stands in front, and so on up to `factorial(1)`.
3. The last person knows the base case and calls out “**1**”. They sit down, the person behind calculates (“2 times 1”) and calls out “**2**”, then “6”, then “24”.
4. Questions: How many people stand there at the same time (5)? Who has which `n`? What happens if nobody knows the base case (the stack gets too high)?

What matters is that every person knows **only their own variables**: this makes “local variable” tangible.

## For teachers

**Use:** The simulation fits the introduction to programming (variables, branches, loops, trace table) and the deepening with lists, strings, functions, return values, recursion and test cases. It does not replace a development environment: the language is a **small Python-like subset**, not complete Python. There is no input (`input()`); parameters and test cases take its place.

**Link to educational standards:** In general terms the simulation supports representing procedures in a programming language, reading and tracing other people's programs (trace table), breaking tasks into functions, testing and debugging, and recognising loop and branch structures.

**Sequence:**

| Stage | Content | Examples and tasks |
|---|---|---|
| Start | assignment, swap, trace table | “Variables”, “Sum with while”, task 1 |
| Control | `if`/`elif`/`else`, `for`, `while`, `range` | “Grades”, “Square numbers”, tasks 2 to 5 |
| Data | lists, strings, index from 0 | “Maximum”, “Counting vowels”, tasks 6, 7 |
| Functions | `def`, `return`, call stack, recursion | “Function”, “factorial”, “Euclidean algorithm”, tasks 8, 11, 13 |
| Quality | test cases, edge cases, error messages | “Testing”, “Reading errors”, tasks 9, 10, 12 |

**Differentiation:** The basic level (tasks 1 to 5) works with predictions for short programs; those who get on faster do tasks 6 to 13 and write their own solutions for the exercises in the “Testing” view. For support there are the hint, the starter program and the sample solution at the press of a button, the single steps in the run and the unplugged version beforehand.

**Always predict first:** First estimate the output on paper or keep the trace table, then run. This sharpens the picture of a program as a **precise instruction** and quickly exposes misconceptions (`range`, `//`, `print` and `return`).

**Shared links:** The program, the example, the exercise and the call are stored in the link. When opened, the program is only read and then started in the simulation with a step limit; so finished or faulty programs can be handed out (“find the error”) and students' results can be collected. The program in the link may have at most 4000 characters.

**Limits of the model:** A program runs at most 10000 steps, with call depth 50, lists up to 1000 elements, texts up to 1000 characters and up to 500 output lines. Test cases reveal errors but do not prove correctness; the step limit is a safety limit and not a proof of an infinite loop.
