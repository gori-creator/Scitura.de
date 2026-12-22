---
description: "Structure diagram, flowchart and pseudocode: read the same algorithm three ways, run it step by step, build it from blocks and practise."
---

## The ticket at the counter

At the counter the rule is: under the age of 14 a ticket costs 2 euros, otherwise 3 euros. You can say this rule as a sentence, write it as lines of a program or draw it as a picture. The sequence stays the same.

An **algorithm** is a clear sequence of steps that solves a task. Here you learn three ways to write it down.

[Compare three representations](?mode=formen&fa=fahrkarte&fp=2) · [Run it step by step](?mode=ablauf&fa=euclid&ea=12&eb=8) · [Build it yourself](?mode=bauen&bn=1) · [Practise](?mode=ueben&qn=1)

## Three representations

- **Pseudocode** writes the algorithm as lines, much like a program. It does not have to run on a computer. The lines here are close to Python.
- A **structure diagram** (Nassi–Shneiderman diagram, DIN 66261) consists of boxes inside each other. It has no arrows.
- A **flowchart** (symbols according to DIN 66001) connects symbols with arrows.

[Euclidean algorithm in all three forms](?mode=formen&fa=euclid&fp=2) · [Heating](?mode=formen&fa=heizung&fp=4) · [Countdown](?mode=formen&fa=countdown&fp=2)

### The symbols

| Element | Pseudocode | Structure diagram | Flowchart |
|---|---|---|---|
| Start and end | no line of its own | top and bottom edge | rounded box |
| Input | `# input: n` | plain block | parallelogram |
| Output | `print(s)` | plain block | parallelogram |
| Statement | `s = s + i` | plain block | rectangle |
| Branch | `if …:` and `else:` | triangle with two columns | diamond with “yes” and “no” |
| Loop | `while …:` or `for …:` | bar on the left around the body | diamond with an arrow back |

This is how the simulation draws:

- At a branch, **“yes” is on the left** and **“no” on the right**.
- `elif` is another branch inside the **no branch**.
- The counting loop appears in the flowchart as a diamond **“i in range(…)?”**. As long as there is another value, the body runs. Other books draw start value, test and increase as separate symbols.
- Many structure diagrams write input and output as an ordinary block. So does this one.

## Sequence, selection, loop

Three basic elements are enough to put together any algorithm.

### Sequence

A **sequence** is a series of statements. They run one after the other, from top to bottom. The order matters.

```
# input: a, b
u = 2 * (a + b)
f = a * b
print(u)
print(f)
```

For a = 12 and b = 8 the output is 40 and 96. [Look at the rectangle](?mode=ablauf&fa=rechteck&ea=12&eb=8)

### Selection

A **selection** (branch) chooses a way according to a condition. Exactly one branch runs.

- **Two-sided:** `if` with `else`. The ticket is such a case.
- **One-sided:** `if` without `else`. The no branch is empty. When counting multiples, you only count if the number is divisible.
- **Nested:** one branch contains another selection.

The heating has three levels and needs two selections:

```
# input: temp
if temp < 10:
    h = 5
elif temp < 18:
    h = 3
else:
    h = 1
print(h)
```

The second condition is only tested if the first one was false. At 12 degrees the result is level 3.

[Heating at 12 degrees](?mode=ablauf&fa=heizung&ea=12&eb=8) · [As a flowchart](?mode=ablauf&fa=heizung&ea=12&eb=8&fd=pap) · [One-sided: multiples](?mode=formen&fa=vielfache&fp=4)

### Loop

A **loop** repeats its **body**. The simulation shows two kinds.

- The **pre-test loop** (`while`) tests **before** every run. If the condition is false right at the start, the body never runs.
- The **counting loop** (`for`) does the counting itself. `range(1, n + 1)` gives the numbers from 1 to n. The upper bound is not included.

[Countdown from 4](?mode=ablauf&fa=countdown&ea=4&eb=8) · [Countdown from 0: only “Start”](?mode=ablauf&fa=countdown&ea=0&eb=8) · [Counting loop: sum](?mode=ablauf&fa=summe&ea=5&eb=8)

### Two more forms (in the text only)

The teaching language of the simulation does not have them. You should still recognise them.

**Post-test loop:** first the body runs, then the condition is tested. So it runs **at least once**. In a structure diagram the condition stands below the body. In a flowchart the diamond comes after the body. Look whether it says “while” or “until”: “until” describes when the loop ends.

This is how you imitate it with `while`. You write the body once before the loop:

```
number = 7
number = number - 3
while number > 0:
    number = number - 3
print(number)
```

**Multiple selection:** one value chooses between many cases, for example the marks 1 to 6. A structure diagram shows several columns side by side. In the teaching language you use a chain of `if`, `elif` and `else`.

## The trace table

A **trace table** records the value of every variable after each step. Checking an algorithm this way with pen and paper is called a **desk check**.

The **Euclidean algorithm** finds the greatest common divisor (gcd) of a and b:

```
# input: a, b
while b != 0:
    r = a % b
    a = b
    b = r
print(a)
```

`a % b` is the remainder when dividing a by b. For a = 12 and b = 8 the table in the view “Running” looks like this. A dot and bold print mark the new value.

| Step | a | b | r | Test | Output |
|---|---|---|---|---|---|
| 1 | **• 12** | **• 8** | | | |
| 2 | 12 | 8 | | yes | |
| 3 | 12 | 8 | **• 4** | | |
| 4 | **• 8** | 8 | 4 | | |
| 5 | 8 | **• 4** | 4 | | |
| 6 | 8 | 4 | 4 | yes | |
| 7 | 8 | 4 | **• 0** | | |
| 8 | **• 4** | 4 | 0 | | |
| 9 | 4 | **• 0** | 0 | | |
| 10 | 4 | 0 | 0 | no | |
| 11 | 4 | 0 | 0 | | 4 |

The body runs **twice**, the condition is tested **three times**. For `while` and `for` here: **tests = loop runs + 1**, because the last test gives “no”.

[From the start](?mode=ablauf&fa=euclid&ea=12&eb=8) · [After the first run](?mode=ablauf&fa=euclid&ea=12&eb=8&as=5) · [Last test](?mode=ablauf&fa=euclid&ea=12&eb=8&as=10) · [Finished](?mode=ablauf&fa=euclid&ea=12&eb=8&as=12)

## More algorithms

**Collatz sequence:** if n is even, halve it. If n is odd, calculate 3 · n + 1. Repeat this while n is greater than 1 and count the calculation steps. Starting at 6 you get 6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1, that is 8 calculation steps.

It is unproven whether **every** starting number really ends at 1. It works for all inputs up to 30. The starting number 27 needs 111 calculation steps.

[Collatz from 6](?mode=ablauf&fa=collatz&ea=6&eb=8&fd=pap) · [Collatz from 27](?mode=ablauf&fa=collatz&ea=27&eb=8)

**Sum:** the variable `s` starts at 0. In every run the next number is added. For n = 12 the output is 78.

[Sum up to 12](?mode=ablauf&fa=summe&ea=12&eb=8)

**Counting multiples:** the loop goes through all numbers from 1 to n. If `i % k == 0`, then i is divisible by k and `z` increases by 1. For n = 7 and k = 3 the output is 2 (namely 3 and 6). With k = 0 the simulation stops, because you cannot divide by 0.

[Multiples of 3 up to 7](?mode=ablauf&fa=vielfache&ea=7&eb=3) · [Dividing by 0](?mode=ablauf&fa=vielfache&ea=7&eb=0)

## Building it yourself

In the view “Building” you get a job and a list of blocks.

1. Tap a block. It goes to the **orange marker** in the structure diagram.
2. Tap in the structure diagram to move the marker: on a block, then it goes behind it, or on an empty field. “Move marker” works as well.
3. “Remove block” takes back the block before the marker. “Start again” empties everything.
4. Press **“Test”**. The structure diagram runs with several inputs. You see “expected” and “yours” side by side.

Some jobs have one block too many. Every arrangement that passes all test cases counts as correct.

[Job 1: perimeter](?mode=bauen&bn=1) · [Job 2: ticket](?mode=bauen&bn=2) · [Job 4: sum](?mode=bauen&bn=4) · [Job 8: Euclidean algorithm](?mode=bauen&bn=8)

### What test cases can do and what they cannot

A passed test **does not prove** that an algorithm is correct. It only shows that nothing went wrong with these inputs. But a single failed test shows an error for sure.

So test the **boundary values**. For the ticket the simulation tests with the ages 13, 14 and 30. Why not 10 instead of 13? The wrong condition `age < 11` would pass the tests with 10, 14 and 30, although it calculates wrongly at 11, 12 and 13. The test with 13 reveals that. For the sum the simulation also tests n = 0: the loop does not run at all, so the output must be 0.

[See a mistake: subtotals](?mode=bauen&bn=4&bb=dc%28ab%29&bm=4&bt=1) · [See a mistake: swapping](?mode=bauen&bn=3&bb=adceb&bm=5&bt=1)

## Which representation for what?

| | Advantages | Disadvantages | a good fit if … |
|---|---|---|---|
| Pseudocode | short, quick to write, close to the program | nesting only visible from the indentation | you want to program soon |
| Structure diagram | nesting visible at once, no wild jumps | gets narrow with deep nesting, tedious to change when drawing | you want to plan and explain cleanly |
| Flowchart | you can follow the way with your finger, good for beginners | needs a lot of space, arrows soon get confusing | you explain a sequence or show everyday processes |

A flowchart can also draw arbitrary jumps. A structure diagram cannot. That keeps the sequence clear.

## How to use the simulation

- **Three representations:** choose an algorithm. Tap a part, and the same place lights up everywhere. On narrow screens you choose between structure diagram and flowchart. [Try it](?mode=formen&fa=summe&fp=4)
- **Running:** “Next step”, “Back”, “To the end” or “Play”. Set the inputs from 0 to 30 and choose the diagram. [Try it](?mode=ablauf&fa=countdown&ea=4&eb=8&fd=pap)
- **Building:** eight jobs. “Next job” moves on. [Try it](?mode=bauen&bn=7)
- **Practice:** twelve kinds of task on two levels. Tap or enter an answer, then “Check”. [Try it](?mode=ueben&qn=1)

Related: [Programming step by step](../programming-step-by-step/) and [Recursion](../recursion/), where a function calls itself.

## Typical misconceptions

| Idea | What is correct | Disproved in |
|---|---|---|
| “A structure diagram is a different program from the code.” | It is the same sequence, just drawn differently. | [Three representations](?mode=formen&fa=euclid&fp=2) |
| “At a branch both branches run one after the other.” | Exactly one branch runs. | [Ticket at the age of 12](?mode=ablauf&fa=fahrkarte&ea=12&eb=8&as=3) |
| “The loop stops as soon as the condition becomes false.” | The body runs to the end, only then is the condition tested again. In Collatz n becomes 1, but z is still increased. | [Collatz: n becomes 1](?mode=ablauf&fa=collatz&ea=6&eb=8&as=33) |
| “The condition is tested as often as the loop runs.” | Tests = loop runs + 1. | [Last test](?mode=ablauf&fa=euclid&ea=12&eb=8&as=10) |
| “What is written below the loop belongs to it.” | Only what the bar on the left covers is repeated. | [Subtotals](?mode=bauen&bn=4&bb=dc%28ab%29&bm=4&bt=1) |
| “The order of statements does not matter.” | When swapping, a value gets lost otherwise. | [Swapped wrongly](?mode=bauen&bn=3&bb=adceb&bm=5&bt=1) |

## Tasks

Think first. Then open the link and check. If results are covered, tap “Reveal” under “Results”.

**Basic level**

**1. Predict first.** Someone is exactly 14 years old. What does the ticket cost? Which branch runs? [To the ticket](?mode=ablauf&fa=fahrkarte&ea=14&eb=8&_hide=1)

<details><summary>Solution</summary>

`14 < 14` is false. The no branch runs, the ticket costs **3 euros**.

</details>

**2. Count symbols.** How many diamonds does the flowchart of the heating have? How many parallelograms? [To the heating](?mode=formen&fa=heizung&_hide=1)

<details><summary>Solution</summary>

**2 diamonds** for the two conditions and **2 parallelograms** for input and output.

</details>

**3. Countdown.** Input n = 5. What is printed? How often does the body run, how often is the condition tested? [To the countdown](?mode=ablauf&fa=countdown&ea=5&eb=8&_hide=1)

<details><summary>Solution</summary>

Output: **5, 4, 3, 2, 1, Start**. The body runs **5 times**, the condition is tested **6 times**.

</details>

**4. Trace table.** For the sum with n = 5 fill in a table with the columns i and s. [To the sum](?mode=ablauf&fa=summe&ea=5&eb=8&_hide=1)

<details><summary>Solution</summary>

| i | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| s | 1 | 3 | 6 | 10 | 15 |

Before the loop s = 0. The output is **15**.

</details>

**5. Multiples.** Inputs n = 10 and k = 3. What is printed, and at which values of i is z increased? [To the simulation](?mode=ablauf&fa=vielfache&ea=10&eb=3&_hide=1)

<details><summary>Solution</summary>

At i = 3, 6 and 9 the remainder is 0. The output is **3**.

</details>

**6. Build the perimeter.** Build job 1 and test it. Explain why `s = a + b` has to come before `u = 2 * s`. [To the job](?mode=bauen&bn=1&_hide=1)

<details><summary>Solution</summary>

Correct is `s = a + b`, then `u = 2 * s`, then `print(u)`. Before that `s` has no value yet, and the program stops.

</details>

**7. Build the swap.** Build job 3. What do you need the variable h for? [To the job](?mode=bauen&bn=3&_hide=1)

<details><summary>Solution</summary>

`h = a`, `a = b`, `b = h`, then `print(a)` and `print(b)`. `h` holds the old value of a. Without it the value is lost at `a = b`.

</details>

**Advanced level**

**8. Collatz.** How many calculation steps does the starting number 7 need? [To the Collatz sequence](?mode=ablauf&fa=collatz&ea=7&eb=8&_hide=1)

<details><summary>Solution</summary>

7 → 22 → 11 → 34 → 17 → 52 → 26 → 13 → 40 → 20 → 10 → 5 → 16 → 8 → 4 → 2 → 1. That is **16** calculation steps.

</details>

**9. Swapped inputs.** Run the Euclidean algorithm with a = 18 and b = 30. What happens in the first run? How often is the condition tested, and what is printed? [To the algorithm](?mode=ablauf&fa=euclid&ea=18&eb=30&_hide=1)

<details><summary>Solution</summary>

In the first run `r = 18 % 30 = 18`. Afterwards a = 30 and b = 18: the numbers have been swapped. The body runs **4 times**, the condition is tested **5 times**, the output is **6**.

</details>

**10. Doubling.** Build job 5. Explain what happens for n = 1. [To the job](?mode=bauen&bn=5&_hide=1)

<details><summary>Solution</summary>

For example: `m = 1`, `day = 0`, while `m < n`: `m = 2 * m` and `day = day + 1`, then `print(day)`. For n = 1 `1 < 1` is false. The body never runs, the output is **0**.

</details>

**11. Largest number.** Build job 6. Someone starts with `m = 0` instead of `m = a`. Give two inputs for which this goes wrong. [To the job](?mode=bauen&bn=6&_hide=1)

<details><summary>Solution</summary>

The value of a is then never considered. For **7, 3, 5** the result is 5 instead of 7. For **−5, −2, −9** the result is 0, correct is −2. Correct: `m = a`, then `if b > m:` with `m = b`, then `if c > m:` with `m = c`, then `print(m)`.

</details>

**12. Transfer: code into structure diagram.** Without the simulation, describe what the structure diagram of this code looks like.

```
# input: n
z = 0
while n > 0:
    z = z + 1
    n = n // 10
print(z)
```

<details><summary>Solution</summary>

From top to bottom: block “input: n”, block `z = 0`, a loop with the head `while n > 0`, inside it (to the right of the bar) the blocks `z = z + 1` and `n = n // 10`, below it the block `print(z)`. The algorithm counts the digits. For n = 4071 the output is **4**. For n = 0 it is 0, although the number 0 has one digit.

</details>

**13. Transfer: find the mistake.** The program should add the square numbers from 1 to n. For n = 3 you expect 14. What is the result, and what is wrong?

```
n = 3
s = 0
for i in range(1, n):
    s = s + i * i
print(s)
```

<details><summary>Solution</summary>

The result is **5** (1 + 4). `range(1, n)` ends before n. Correct is `range(1, n + 1)`, then you get 1 + 4 + 9 = **14**.

</details>

**14. Transfer: everyday life.** Draw a structure diagram for this sequence: you want to use a pedestrian crossing with lights. Press the button. Wait while the light is red. Then look left and right. If a car is coming, wait until it has gone. Start walking.

<details><summary>Solution</summary>

Possible solution: block “press button”, loop “while light is red” with “wait”, block “look left and right”, loop “while a car is coming” with “wait”, block “start walking”. A one-sided branch around the second loop is also possible but not needed: without a car the loop does not run at all.

</details>

**15. Transfer: write it yourself.** Write in the teaching language: for `temp = -3` print the word “frost”, for values from 0 to 24 “mild”, from 25 on “hot”. Test with −3, 0, 24 and 25.

<details><summary>Solution</summary>

```
temp = -3
if temp < 0:
    print("frost")
elif temp < 25:
    print("mild")
else:
    print("hot")
```

The output is **frost**. With 0 and 24 you get “mild”, with 25 “hot”. The boundaries 0 and 25 are the most important test cases.

</details>

## Unplugged: a sequence in the classroom

**Living flowchart:** make diamonds, rectangles and arrows on the floor with tape. One person is the “computer” and walks the ways. A second person keeps the trace table on the board.

**Card puzzle:** write every block on a card. Put them together into a structure diagram. Then swap with the neighbouring group and look for mistakes.

## Limits of the model

The teaching language is a small subset of Python. It has no post-test loop and no multiple selection. The inputs are whole numbers from 0 to 30. Large programs soon get confusing in both diagrams. Then you split them into functions and draw each one separately. Test cases show errors, they do not prove correctness.

## For teachers

**Use:** intended for school years 6 to 13. In the lower years sequence, selection and one loop are enough. In higher years trace tables, test cases and the comparison of the representations are added.

**Lesson plan:** start with the view “Three representations” and the ticket. Then learners predict (task 1) and check in “Running”. After that they keep a trace table (tasks 3, 4, 9). Finally they build and test (6, 7, 10, 11) and transfer to paper (12 to 15).

**Differentiation:** learners with little prior knowledge work with the flowchart and follow the ways with a finger. Fast groups find test cases that reveal a mistake, or rephrase task 15 themselves.

**Notes:** let learners predict before every step. For loops ask both questions: how often does the body run, how often is the condition tested? Showing the counting loop as one diamond is a simplification. Point this out if your book draws start value, test and increase separately.

**Key sentence:** the algorithm stays the same, only the drawing changes.
