---
description: "Understanding recursion: base case, call stack, Euclidean Algorithm, call tree with Fibonacci, Tower of Hanoi, recursive drawings, tasks."
---

## A doll inside a doll

You open a nesting doll. Inside there is a smaller doll. It looks almost the same. You open this one too. Again a smaller one appears. At some point the doll is so small that it cannot be opened. Then it is over.

This is how **recursion** works: a task is reduced to the same task, only smaller. At the end there is a case so small that the answer is known at once.

Two mirrors facing each other also show a picture inside a picture. But there you see no fixed end. A program needs one.

[Look at the factorial on the call stack](?mode=stapel&pr=fakt&pn=4&st=8)

## What is recursion?

A function is called **recursive** if it calls itself. A good example is the **factorial**. 4! means 4 · 3 · 2 · 1 = 24. You can see: 4! = 4 · 3!.

```
def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(factorial(4))
```

The function has two parts:

- The **base case** (the stopping condition): `if n <= 1: return 1`. Here the answer is clear at once. No new call follows.
- The **recursive step**: `return n * factorial(n - 1)`. The function calls itself, but with a **smaller** number.

Both must be there. Every call has to get closer to the base case.

[Run the program step by step from the start](?mode=stapel&pr=fakt&pn=4&st=0) · [Sum 1 + … + n](?mode=stapel&pr=summe&pn=5&st=0)

## The call stack

When a function calls itself, the first call is not finished yet. It has to wait. The computer keeps every open call in a box. The boxes lie on top of each other like plates. This is the **call stack**. The newest call is on top. Only the top one is working.

Every box has its **own variables**. The n of `factorial(4)` stays 4, even while `factorial(3)` calculates with n = 3.

- On the **way down** boxes are added until the base case applies.
- On the **way back** the top box finishes. It returns its value and disappears. The box below continues with it.

**factorial(4) as a table** (from top to bottom: way down; the way back runs from bottom to top):

| Call | n | waits for | returns |
|---|---|---|---|
| factorial(4) | 4 | 4 · factorial(3) | 4 · 6 = 24 |
| factorial(3) | 3 | 3 · factorial(2) | 3 · 2 = 6 |
| factorial(2) | 2 | 2 · factorial(1) | 2 · 1 = 2 |
| factorial(1) | 1 | nothing (base case) | 1 |

There are 4 calls. At most 4 are open at the same time. The result is 24.

[The stack is full](?mode=stapel&pr=fakt&pn=4&st=7) · [The base case is reached](?mode=stapel&pr=fakt&pn=4&st=8) · [The first return value](?mode=stapel&pr=fakt&pn=4&st=9) · [At the end](?mode=stapel&pr=fakt&pn=4&st=9999)

### Output before and after

```
def wave(n):
    if n == 0:
        return
    print("down", n)
    wave(n - 1)
    print("up", n)

wave(2)
```

The output is: `down 2`, `down 1`, `up 1`, `up 2`. The line **before** the call runs on the way down. The line **after** the call only runs on the way back. That is why the numbers appear there in reverse order.

[The wave with n = 2](?mode=stapel&pr=welle&pn=2&st=0) · [The finished output](?mode=stapel&pr=welle&pn=2&st=9999)

## When something goes wrong

Two mistakes are typical:

1. **No base case.** `factorial(1)` calls `factorial(0)`, then `factorial(-1)` and so on. [Look](?mode=stapel&pr=fakt&ab=ohne&st=9999)
2. **The call does not get smaller.** If it says `factorial(n)` instead of `factorial(n - 1)`, you never reach the base case. [Look](?mode=stapel&pr=fakt&ab=gleich&st=9999)

In both cases the stack keeps growing. The simulation stops when **50 calls** are open. Real Python normally stops at about **1000** and reports an error.

## Three more examples

### Euclidean Algorithm

It finds the **greatest common divisor** (gcd) of two numbers. It is named after Euclid. The signs `a % b` give the **remainder** of a division.

```
def gcd(a, b):
    if b == 0:
        return a
    return gcd(b, a % b)

print(gcd(48, 18))
```

gcd(48, 18) → gcd(18, 12) → gcd(12, 6) → gcd(6, 0) = **6**. That is 4 calls.

[Look at the Euclidean Algorithm](?mode=stapel&pr=ggt&pa=48&pb=18&st=0)

### Digit sum

The **digit sum** is the sum of the digits. `n % 10` is the last digit. `n // 10` is the number without this digit.

```
def digit_sum(n):
    if n < 10:
        return n
    return n % 10 + digit_sum(n // 10)
```

digit_sum(4729) = 9 + 2 + 7 + 4 = **22**. [Look](?mode=stapel&pr=quer&pz=4729&st=0)

### Reversing a word

```
def reverse(s, i):
    if i == len(s):
        return ""
    return reverse(s, i + 1) + s[i]
```

First the rest from position i + 1 is reversed. Then the letter at position i is put behind it. Counting starts at 0. REGAL becomes **LAGER**. [Look](?mode=stapel&pr=wort&pt=REGAL&st=0)

## The call tree

Some functions call themselves **twice**. Then you do not get a tower but a **tree** of calls. Example: the **Fibonacci numbers** 0, 1, 1, 2, 3, 5, 8, 13. Each is the sum of the two before it.

```
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)
```

In the tree of fib(5), `fib(3)` occurs twice and `fib(2)` three times. The same work is repeated.

**Memoization** (remembering results) means: a computed result is stored in a list. Next time you just look it up.

| Call | no memory | with memory |
|---|---|---|
| fib(5) | 15 calls | 9 calls |
| fib(7) | 41 calls | 13 calls |

[fib(5) without memory](?mode=baum&bp=fib&bn=5) · [fib(5) with memory](?mode=baum&bp=fib&bn=5&mm=1) · [fib(7) without memory](?mode=baum&bp=fib&bn=7) · [fib(7) with memory](?mode=baum&bp=fib&bn=7&mm=1)

For larger numbers the difference becomes huge:

| n | 10 | 20 | 30 |
|---|---|---|---|
| no memory | 177 | 21,891 | 2,692,537 |
| with memory | 19 | 39 | 59 |

There are formulas for this. Without memory there are 2 · fib(n + 1) − 1 calls. With memory there are 2n − 1 (for n ≥ 2).

### Paths in a grid

In a grid you want to go 3 squares to the right and 3 up. How many shortest paths are there? The last step came from the left or from below. So you add the paths to these two neighbours. On the edge there is only one path. For 3 × 3 there are **20 paths**.

[Paths in a 3 × 3 grid](?mode=baum&bp=wege&ba=3&bb=3) · [The same with memory](?mode=baum&bp=wege&ba=3&bb=3&mm=1)

## Tower of Hanoi

There are three pegs A, B and C. On A lie discs, the largest at the bottom. All of them should go to C. You move only the top disc each time. A larger one must never lie on a smaller one.

The idea splits the task into **three parts**:

1. Bring the smaller tower (n − 1 discs) from A to B.
2. Move the largest disc from A to C.
3. Bring the smaller tower from B to C.

```
def hanoi(n, a, b, c):
    if n == 1:
        move(1, a, b)
        return
    hanoi(n - 1, a, c, b)
    move(n, a, b)
    hanoi(n - 1, c, b, a)

hanoi(3, "A", "C", "B")
```

Here `b` is always the target and `c` the helper peg. Disc 1 is the smallest.

**Number of moves:** T(n) is the number of moves for n discs. We have T(1) = 1 and T(n) = 2 · T(n − 1) + 1. This gives **T(n) = 2ⁿ − 1**.

| Discs | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| Moves | 1 | 3 | 7 | 15 | 31 | 63 | 127 |

[Part 1 is done](?mode=hanoi&hn=3&hs=3) · [The largest disc moves](?mode=hanoi&hn=3&hs=4) · [From the start](?mode=hanoi&hn=3&hs=0) · [Play yourself with 4 discs](?mode=hanoi&hm=selbst&hn=4)

A story that is told: in a temple 64 discs are to be moved. After that the world ends. With one move per second the 2⁶⁴ − 1 moves take about **585 billion years**.

## Recursive drawings

Pictures can be drawn recursively too. A **turtle** is an imagined drawing pen. It moves forward and turns. The **depth** t says how often the pattern is applied.

| Figure | Rule | Number at depth t |
|---|---|---|
| Tree | a branch with two smaller trees | 2ᵗ − 1 branches |
| Koch curve | every line becomes four lines | 4ᵗ lines |
| Sierpinski triangle | a triangle becomes three of half the size | 3ᵗ triangles |

In the Koch curve every new line is a third as long. Four of them give 4/3 of the old length. After t steps the curve is (4/3)ᵗ times as long. Three Koch curves on the sides of a triangle form the **snowflake**. The figures are named after Koch and Sierpiński.

[Tree](?mode=grafik&gf=baum&gt=7) · [Koch curve, depth 1](?mode=grafik&gf=koch&gt=1) · [Koch curve, depth 3](?mode=grafik&gf=koch&gt=3) · [Snowflake](?mode=grafik&gf=flocke&gt=3&gc=teil) · [Sierpinski triangle](?mode=grafik&gf=dreieck&gt=4&gc=teil)

**Self-similar** means: a part looks like the whole. In nature you find this in ferns, trees or Romanesco, but only roughly and only for a few steps. A **fractal** in mathematics has infinitely many steps. A picture always shows only finitely many.

## Recursion and loop

Many things also work with a **loop**. The factorial for example:

```
def factorial(n):
    result = 1
    for i in range(1, n + 1):
        result = result * i
    return result
```

| | Recursion | Loop |
|---|---|---|
| Memory for n! | grows: n boxes | stays small: one call |
| Work for n! | n calls | n passes |
| Memory for fib | at most n calls open | two numbers and a counter |
| Work for fib | already 15 calls for fib(5) | 5 passes for fib(5) |
| Readability | often close to the definition | often close to the process |

**Which fits when?** A loop fits well when you compute forward step by step. Recursion fits well when a task splits into smaller tasks of the same kind, as in the Tower of Hanoi or with trees.

Every recursion can also be written with a loop. Then you manage the stack yourself, for example in a list:

```
stack = []
n = 4
while n > 1:
    stack.append(n)
    n = n - 1
result = 1
i = len(stack) - 1
while i >= 0:
    result = result * stack[i]
    i = i - 1
print(result)
```

[Compare factorial](?mode=vergleich&ip=fakt&in=5) · [Compare sum](?mode=vergleich&ip=summe&in=5) · [Compare Fibonacci](?mode=vergleich&ip=fib&in=5)

## How to use the simulation

Choose a topic at the top under **View**: **Call stack** (programs step by step), **Call tree** (repeated calls and memory), **Tower of Hanoi** (watch or play yourself), **Drawing** (figures by depth), **Recursion and loop** (side by side) and **Practice** (12 kinds of task at two levels). [To the first practice task](?mode=ueben&qn=1)

## Typical misconceptions

| Idea | What is right | Disproved in |
|---|---|---|
| “A call makes the program jump to the start like in a loop.” | Every call is a new box with its own n. The old ones wait. | [Full stack](?mode=stapel&pr=fakt&pn=4&st=7) |
| “After the recursive call nothing happens any more.” | The lines after it run on the way back. | [Wave](?mode=stapel&pr=welle&pn=2&st=9999) |
| “The base case is only a precaution.” | Without it the stack fills up until it is stopped. | [No base case](?mode=stapel&pr=fakt&ab=ohne&st=9999) |
| “Short code is fast code.” | fib(7) needs 41 calls, with memory 13. | [Call tree](?mode=baum&bp=fib&bn=7) |
| “Recursion is always worse than a loop.” Or: always better. | It depends on the task. | [Comparison](?mode=vergleich&ip=fakt&in=5) and [Tower of Hanoi](?mode=hanoi&hn=3&hs=4) |

## Tasks

Think first. Then open the link and check. If results are hidden, tap “Reveal” under “Results”.

**Basic level**

**1. Name the parts.** Where are the base case and the recursive step in `sum_to`? [To the program](?mode=stapel&pr=summe&pn=5&st=0&_hide=1)

<details>
<summary>Solution</summary>

Base case: `if n == 0: return 0`. Recursive step: `return n + sum_to(n - 1)`.
</details>

**2. Predict first.** What does `power(4)` return? What is the largest number of open calls? [To check](?mode=stapel&pr=potenz&pn=4&st=0&_hide=1)

<details>
<summary>Solution</summary>

Result **16**. At most **5** calls are open: power(4) down to power(0).
</details>

**3. Predict first.** What does `wave(4)` print, and in which order? [To check](?mode=stapel&pr=welle&pn=4&st=0&_hide=1)

<details>
<summary>Solution</summary>

down 4, down 3, down 2, down 1, up 1, up 2, up 3, up 4.
</details>

**4. Digit sum.** Write down all calls of `digit_sum(5083)` and work out the result. [To check](?mode=stapel&pr=quer&pz=5083&st=0&_hide=1)

<details>
<summary>Solution</summary>

digit_sum(5083), digit_sum(508), digit_sum(50), digit_sum(5). Result: 3 + 8 + 0 + 5 = **16**.
</details>

**5. Count the moves.** What is the smallest number of moves for 4 discs? Use the value for 3 discs. [To check](?mode=hanoi&hn=4&hs=0&_hide=1)

<details>
<summary>Solution</summary>

7 + 1 + 7 = **15**.
</details>

**6. Count the lines.** How many lines does the Koch curve have at depth 4? [To check](?mode=grafik&gf=koch&gt=4&_hide=1)

<details>
<summary>Solution</summary>

4 · 4 · 4 · 4 = **256**.
</details>

**7. Repair a function.** The function should return 1 + 2 + … + n. It has faults. [To the task](?mode=ueben&qn=12&_hide=1)

<details>
<summary>Solution</summary>

The base case must say `return 0`. The call must be `f(n - 1)`: `return n + f(n - 1)`.
</details>

**Advanced level**

**8. Euclidean Algorithm.** Carry out `gcd(100, 36)` by hand. How many calls are there? [To check](?mode=stapel&pr=ggt&pa=100&pb=36&st=0&_hide=1)

<details>
<summary>Solution</summary>

gcd(100, 36) → gcd(36, 28) → gcd(28, 8) → gcd(8, 4) → gcd(4, 0). Result **4**, **5** calls.
</details>

**9. Predict first.** How many calls does `fib(6)` need without memory? How many with memory? [To check](?mode=baum&bp=fib&bn=6&_hide=1)

<details>
<summary>Solution</summary>

Without memory **25** (1 + 15 + 9). With memory **11** (2 · 6 − 1).
</details>

**10. Grid.** How many shortest paths are there for 2 squares right and 2 up? Draw the call tree. [To check](?mode=baum&bp=wege&ba=2&bb=2&_hide=1)

<details>
<summary>Solution</summary>

**6 paths**. The tree has **11** calls.
</details>

**11. Justify the formula.** Give a reason for T(n) = 2 · T(n − 1) + 1. Calculate T(7) and T(10). [To 7 discs](?mode=hanoi&hn=7&hs=0&_hide=1)

<details>
<summary>Solution</summary>

The small tower is moved twice, the largest disc once. T(7) = 2⁷ − 1 = **127**. T(10) = 2¹⁰ − 1 = **1023**.
</details>

**12. Write.** Write `digits(n)`. The function should count how many digits n has. Use `n // 10`. Compare with the digit sum. [To the digit sum](?mode=stapel&pr=quer&pz=4085&st=0&_hide=1)

<details>
<summary>Solution</summary>

```
def digits(n):
    if n < 10:
        return 1
    return 1 + digits(n // 10)
```

digits(4085) = **4**.
</details>

**13. Length.** At depth 0 the Koch curve is exactly 81 long. How long is it at depth 3? [To check](?mode=grafik&gf=koch&gt=3&_hide=1)

<details>
<summary>Solution</summary>

81 · (4/3)³ = 81 · 64 / 27 = **192**.
</details>

**14. Compare memory.** `sum_to(8)`: what is the largest number of open calls? How many passes does the loop need? [To check](?mode=vergleich&ip=summe&in=8&is=0&_hide=1)

<details>
<summary>Solution</summary>

Recursion: **9** open calls (n = 8 down to 0). Loop: **8** passes in one single call.
</details>

## Unplugged: the human stack

One person asks: “What is 4!?” They can only answer if they know 3!. So they ask the next person and wait. It goes on like this down to 1!. The last person answers at once. Then the answers travel back. Everyone multiplies by their own number. Whoever waits stays standing. This way you see the stack grow and shrink. The Tower of Hanoi can be played with books or cardboard discs of different sizes.

## Limits of the model

- Real computers have a lot of room on the stack, but not unlimited. The limit of 50 calls only keeps the view clear.
- Some languages turn simple recursion into a loop when translating. Python does not.
- The teaching language resembles Python but is only a small part of it.
- Calls, moves and lines are counted, not times. Real times depend on the device.
- In mathematics fractals have infinitely many steps, a picture only finitely many.

## For teachers

**Use:** meant for grades 10 to 13. Base case, call stack and Tower of Hanoi are good for getting started. Call tree, memoization, effort and rewriting with a loop are good for going deeper.

**Link to educational standards (draft, still to be checked):** the simulation supports analysing and designing algorithms, tracing program runs, comparing solutions by effort and memory, and giving reasons with formulas.

**Lesson flow:** nesting doll and factorial (tasks 1, 2), then output before and after (3, 4). Then Tower of Hanoi (5, 11) and call tree (9, 10). Finally comparison with the loop (14), writing and repairing (7, 12).

**Differentiation:** groups with little prior knowledge play the human stack and solve Hanoi with 3 discs. Fast groups rewrite a recursion as a loop with their own stack and justify 2 · fib(n + 1) − 1.

**Key sentence:** a recursive function needs a base case and a call with a smaller task. Open calls wait on the call stack.
