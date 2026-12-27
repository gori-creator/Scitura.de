---
description: "Understanding running time and big-O notation: counting steps, doubling test, comparing growth, best and worst case, upper bound, P and NP, tasks."
---

## How often does it ring?

n people clink glasses. Each person clinks with every other person exactly once. How often does it ring?

The first person clinks with n − 1 others. The second has already clinked with the first, so there are n − 2 left. It goes on like this:

$$ (n-1) + (n-2) + \dots + 1 = \frac{n \cdot (n-1)}{2} $$

For 4 people it is 6 times, for 10 people 45 times, for 100 people 4950 times. Ten times as many people give about **a hundred times** as much clinking.

This is exactly what we ask about programs: **how does the work grow when the input gets larger?** The size of the input is usually called n. It can be n numbers in a list or n people.

[Everyone with everyone: 8 people](?mode=zaehlen&zp=paare&zn=8)

## Count steps instead of timing

A stopwatch always measures the device too: a new computer is faster than an old one. That is why we count **steps**.

You choose one line of the program and count **how often it is executed**. In the simulation this line is marked with `# counts`. Other lines do not count. The same program with the same input always makes the same steps.

The programs in the simulation are written in a language similar to Python. Here is an example with two nested loops. The line `s = s + i * j` is counted:

```
n = 8
s = 0
for i in range(n):
    for j in range(n):
        s = s + i * j  # counts
print(s)
```

For each `i` the inner loop over `j` runs all the way through. That is n times n, so **n²** executions. For n = 8 it is 64.

[Loop inside a loop](?mode=zaehlen&zp=doppelt&zn=8)

## Eight small programs

The table below shows the eight programs. `log₂ n` is the **logarithm to base 2**: how often you can halve n until 1 is left. The signs ⌊ ⌋ mean round down.

| Program | counted line(s) | Formula | n = 8 | n = 16 |
|---|---|---|---|---|
| formula | `s = n * (n + 1) // 2` | 1 | 1 | 1 |
| one loop | `s = s + i` | n | 8 | 16 |
| two loops in a row | `s = s + i` and `s = s + i * i` | 2 · n | 16 | 32 |
| loop inside a loop | `s = s + i * j` | n² | 64 | 256 |
| everyone with everyone (pairs) | `s = s + 1` | n · (n − 1) / 2 | 28 | 120 |
| halving | `k = k // 2` | ⌊log₂ n⌋ | 3 | 4 |
| halving n times | `k = k // 2` | n · ⌊log₂ n⌋ | 24 | 64 |
| all selections | `return 1` | 2ⁿ | 256 | 65,536 |

`//` is integer division: `13 // 2` is 6.

The last program counts all **selections** from n items. Each item is in or out. With every further item the number doubles:

```
def wege(k):
    if k == 0:
        return 1  # counts
    return wege(k - 1) + wege(k - 1)
print(wege(n))
```

(`wege` means “ways”.) This is [recursion](../../algorithms-programming/recursion/): the function calls itself. Here the simulation only allows n up to 8. You get the value for 16 from the formula.

[Halving](?mode=zaehlen&zp=halb&zn=16) · [All selections](?mode=zaehlen&zp=auswahl&zk=6)

## The doubling test

Do you want to know how a running time grows? **Double n** and see what happens to the number of steps.

| If n doubles, then … | Growth | Example from n = 8 to n = 16 |
|---|---|---|
| the number of steps stays the same | constant (1) | 1 → 1 |
| exactly 1 step is added | logarithmic (log n) | 3 → 4 |
| it doubles | linear (n) | 8 → 16 |
| it becomes a bit more than twice as large | nearly linear (n · log n) | 24 → 64 |
| it becomes about four times as large | quadratic (n²) | 28 → 120 |
| it is squared | exponential (2ⁿ) | 256 → 65,536 |

“About” and “a bit more” fit best for large n. For n = 8, 120 is still well over four times 28, and 64 is almost three times 24.

First predict what happens, then check in the simulation.

[Two loops in a row](?mode=zaehlen&zp=zwei&zn=8) · [Halving n times](?mode=zaehlen&zp=nhalb&zn=8)

## Measuring time

On your own device you can time the same calculation for growing n. Each size is twice as large as the one before. For the pairs they are 500, 1000, 2000 and 4000 values. That is 124,750, 499,500, 1,999,000 and 7,998,000 steps.

So the steps roughly quadruple. The times do this **roughly** too, but never exactly. And if you measure twice, you get different times.

Why?

- The computer handles other jobs at the same time.
- In the first run the program is still being compiled.
- Data is sometimes in a fast cache, sometimes not.
- The clock in the browser is only coarse.

That is why we measure several times. And that is why algorithms are compared by their **steps**, not by a single time.

[Measure time: pairs](?mode=messen&mp=paare) · [Measure time: one loop](?mode=messen&mp=schleife)

## Comparing growth classes

| n | log₂ n | n | n · log₂ n | n² | 2ⁿ |
|---|---|---|---|---|---|
| 8 | 3 | 8 | 24 | 64 | 256 |
| 16 | 4 | 16 | 64 | 256 | 65,536 |
| 64 | 6 | 64 | 384 | 4096 | about 18 quintillion |

A factor in front of the formula changes the numbers but not the kind of growth. Take 100 · n against n²:

| n | 100 · n | n² | Which needs fewer? |
|---|---|---|---|
| 10 | 1000 | 100 | n² |
| 50 | 5000 | 2500 | n² |
| 100 | 10,000 | 10,000 | equal |
| 200 | 20,000 | 40,000 | 100 · n |
| 1000 | 100,000 | 1,000,000 | 100 · n |

So up to n = 100, n² is no worse than 100 · n. After that the linear algorithm wins, and the gap keeps growing. **Constant factors move the crossing point. In the long run the growth decides.**

[100 · n against n²](?mode=wachstum&wa=n&wf=100&wb=n2&wg=1&ws=200&wn=50&wl=0) · [n² against 2ⁿ](?mode=wachstum&wa=n2&wf=1&wb=2n&wg=1&ws=10&wn=8&wl=0)

## What fits into one second?

Assume a computer manages **1 billion simple steps per second** (10⁹). This is an assumption, not a measurement. You can change it in the simulation.

| Number of steps | largest n in 1 s | with a computer 1000 times as fast |
|---|---|---|
| n | 1,000,000,000 | 1,000,000,000,000 |
| n · log₂ n | 39,620,077 | 28,781,593,877 |
| n² | 31,622 | 1,000,000 |
| 2ⁿ | 29 | 39 |

With n², a computer 1000 times as fast allows an n about 32 times as large. With 2ⁿ, only **10** values are added. This is because 2¹⁰ = 1024, about 1000.

This is how long it takes for a fixed n:

| n | n² steps | 2ⁿ steps |
|---|---|---|
| 20 | 400 ns | about 1 ms |
| 30 | 900 ns | about 1.1 s |
| 50 | 2.5 µs | about 13 days |
| 100 | 10 µs | about 2900 times the age of the universe |

A better algorithm often helps more than a faster computer.

[Largest n in 1 second](?mode=sekunde&sv=groesse&sp=9&st=s&sf=1) · [Computer 1000 times as fast](?mode=sekunde&sv=groesse&sp=9&st=s&sf=1000) · [How long for n = 100?](?mode=sekunde&sv=dauer&sp=9&sn=100&sf=1)

## Best, average and worst case

For some algorithms the number of steps depends not only on n but also on **what the input looks like**. Then we distinguish three cases. All three belong to the **same size n**.

- **Best case:** the input that needs the fewest steps.
- **Average case:** the mean over all inputs (here: all equally likely).
- **Worst case:** the input that needs the most steps.

Comparisons are counted:

| Algorithm | n | best | on average | worst |
|---|---|---|---|---|
| Linear Search | 8 | 1 | 4.5 | 8 |
| Binary Search (sorted list) | 8 | 1 | 2.6 | 4 |
| Insertion Sort | 5 | 4 | 7.7 | 10 |
| Quicksort (last value as pivot) | 5 | 6 | 7.4 | 10 |

For Linear Search and Binary Search every position is searched for equally often, and the value is in the list. For the sorting algorithms all orders of different values are counted.

A larger n is **not** a worse case. You find more in [searching](../linear-binary-search/), [Insertion Sort](../insertion-sort/), [Merge Sort](../merge-sort/) and [Quicksort](../quicksort/). You can compare several sorting algorithms in [sorting algorithms compared](../sorting/).

[Linear Search](?mode=faelle&fa=linear&fn=8&fk=0) · [Insertion Sort](?mode=faelle&fa=insertion&fs=5&fk=0) · [Quicksort](?mode=faelle&fa=quick&fs=5&fk=0)

## Big-O notation

The exact number of steps is often long, for example 3 · n² + 5 · n + 10. For large n the **fastest-growing term** matters most, here the one with n². **Big-O notation** writes this briefly.

**Definition:** f is O(g) if there is a number C > 0 and a point n₀ such that:

$$ f(n) \le C \cdot g(n) \quad \text{for all } n \ge n_0 $$

In words: from n₀ on, f is at most C times g. It is an **upper bound** for the growth.

**Example:** f(n) = 3 · n² + 5 · n + 10 is O(n²). Choose C = 4 and n₀ = 7.

$$ 3n^2 + 5n + 10 \le 4n^2 \iff n^2 - 5n - 10 \ge 0 $$

Check:

| n | f(n) | 4 · n² | holds? |
|---|---|---|---|
| 1 | 18 | 4 | no |
| 6 | 148 | 144 | no |
| 7 | 192 | 196 | yes |
| 10 | 360 | 400 | yes |
| 14 | 668 | 784 | yes |

From n = 7 on the inequality always holds, because n² − 5n − 10 only grows from there. C and n₀ are not unique. With C = 5, n₀ = 4 is already enough.

[The bound 4 · n² from n₀ = 7](?mode=schranke&oa=3&ob=5&oc=10&og=n2&of=4&om=7)

**Is n² also O(n)?** No. From n² ≤ C · n follows n ≤ C. For all n > C the inequality is false, however large C is chosen.

[n² is not O(n)](?mode=schranke&oa=1&ob=0&oc=0&og=n&of=20&om=1)

## What big-O does not mean

- O(n²) does **not** mean that there are exactly n² steps.
- O(n²) does **not** mean “worst case”. Each of the three cases has its own number of steps and its own bound. For Insertion Sort the best case is O(n), the worst O(n²).
- Big-O is an upper bound. So 5 · n is also O(n²). But we usually give the **smallest fitting** bound: O(n).
- Big-O says nothing about small n. An O(n²) algorithm can be faster than an O(n) algorithm for small inputs.
- Big-O gives no time in seconds.

## Find and check

Imagine boxes with weights and a scale with a target weight. Question: **is there a selection of boxes that weighs exactly the target?** This is the **subset sum problem**.

- **Checking** is easy: someone shows you a selection. You add at most n numbers.
- **Finding** is harder here: trying everything means 2ⁿ selections.

| Number of boxes | check | try all (10⁹ per second) |
|---|---|---|
| 8 | 8 numbers | 256 ns |
| 20 | 20 numbers | about 1 ms |
| 40 | 40 numbers | about 18 min |
| 60 | 60 numbers | about 37 years |

In the table each selection counts as one step.

This leads to two classes of questions with the answer yes or no. **Polynomial time** means: the number of steps is at most C · nᵏ with a fixed k, for example n² or n³. Here n is the length of the input.

- **P:** questions that can be **solved** in polynomial time.
- **NP:** questions for which a given solution for “yes” can be **checked** in polynomial time.

Whatever can be solved quickly can also be checked quickly. So P lies in NP. To this day nobody knows whether **P = NP**. NP does **not** mean “not polynomial”. The letters stand for “nondeterministic polynomial”.

No algorithm is known for the subset sum problem that always finishes in polynomial time. But it is **not proven** that 2ⁿ steps are needed. There are also cleverer ways than trying everything, for example for small weights.

[Choose boxes](?mode=pnp&pn=6&ps=1&pl=1&pz=0) · [Is there a solution?](?mode=pnp&pn=6&ps=2&pl=0&pz=0)

## How to use the simulation

Choose one of eight topics under **View** at the top:

- **Count steps:** program, marked line, dot picture. Predict the doubling test. [Try it](?mode=zaehlen&zp=doppelt&zn=8)
- **Measure time:** tap “Measure” several times and compare. [Try it](?mode=messen&mp=paare)
- **Compare growth:** two of six curves against each other, with factors. [Try it](?mode=wachstum&wa=n&wf=1&wb=n2&wg=1&ws=20&wn=10&wl=0)
- **In one second:** largest n or duration, also with a faster computer. [Try it](?mode=sekunde&sv=groesse&sp=9&st=s&sf=1)
- **Three cases:** distribution of the comparisons over all inputs. [Try it](?mode=faelle&fa=linear&fn=8&fk=0)
- **Big-O notation:** get f(n) below C · g(n) from n₀ on. [Try it](?mode=schranke&oa=3&ob=5&oc=10&og=n2&of=4&om=3)
- **Find and check:** choose boxes or go through all selections. [Try it](?mode=pnp&pn=6&ps=1&pl=1&pz=0)
- **Practice:** 12 kinds of tasks on two levels. [Try it](?mode=ueben&qn=1)

## Typical misconceptions

| Idea | What is right | Disproved in |
|---|---|---|
| “Two loops means O(n²).” | One after the other the steps are added: 2 · n. Only nested loops multiply. | [Two loops](?mode=zaehlen&zp=zwei&zn=8) |
| “O(n²) means exactly n² steps.” | Big-O is an upper bound up to a constant factor. | [Bound](?mode=schranke&oa=3&ob=5&oc=10&og=n2&of=4&om=7) |
| “The smaller order is always faster.” | For small n the factors can turn everything round. | [100 · n against n²](?mode=wachstum&wa=n&wf=100&wb=n2&wg=1&ws=200&wn=50&wl=0) |
| “A faster computer solves every problem.” | With 2ⁿ, 1000 times faster gains only 10 values. | [1000 times](?mode=sekunde&sv=groesse&sp=9&st=s&sf=1000) |
| “O(…) is the worst case.” | Each case has its own bound. | [Three cases](?mode=faelle&fa=insertion&fs=5&fk=0) |
| “NP means not polynomial.” | NP means: a solution can be checked quickly. Whether it can be found quickly is open. | [Find and check](?mode=pnp&pn=6&ps=1&pl=1&pz=0) |

## Tasks

Think first. Then open the link and check. If results are covered, tap “Reveal” under “Results”.

**Basic level**

**1. Predict first.** Two nested loops: what happens to the number of steps when n grows from 8 to 16? Tap your prediction. [To the program](?mode=zaehlen&zp=doppelt&zn=8&_hide=1)

<details>
<summary>Solution</summary>

64 steps become 256. That is **four times as many**, because the number of steps is n².

</details>

**2. Clinking.** 10 people clink glasses. How often does it ring? [To the program](?mode=zaehlen&zp=paare&zn=10&_hide=1)

<details>
<summary>Solution</summary>

10 · 9 / 2 = **45 times**.

</details>

**3. Halving.** How often is `k = k // 2` executed for n = 13? [To the program](?mode=zaehlen&zp=halb&zn=13&_hide=1)

<details>
<summary>Solution</summary>

13 → 6 → 3 → 1: **3 times**. That is ⌊log₂ 13⌋.

</details>

**4. Searching.** Linear Search in 16 values: how many comparisons are there in the best and in the worst case? How many on average? [To the view](?mode=faelle&fa=linear&fn=16&_hide=1)

<details>
<summary>Solution</summary>

Best case **1**, worst case **16**, on average (1 + 16) / 2 = **8.5**.

</details>

**5. A tie.** Algorithm A needs 100 · n steps, algorithm B needs n². For which n > 0 do both need the same number? Which needs fewer for n = 50? [To the chart](?mode=wachstum&wa=n&wf=100&wb=n2&wg=1&ws=200&wn=50&wl=0&_hide=1)

<details>
<summary>Solution</summary>

100 · n = n² holds for **n = 100**. For n = 50, B needs fewer: 2500 against 5000.

</details>

**Advanced level**

**6. Predict first.** A computer manages 2ⁿ steps in one second up to n = 29. The new computer is 1000 times as fast. Up to which n does it get? [To the view](?mode=sekunde&sv=groesse&sp=9&st=s&sf=1000&_hide=1)

<details>
<summary>Solution</summary>

Up to **n = 39**. Since 2¹⁰ = 1024 ≈ 1000, only 10 values are added.

</details>

**7. How long?** A program needs 2ⁿ steps. How long does it take for n = 50 at 10⁹ steps per second? [To the view](?mode=sekunde&sv=dauer&sp=9&sn=50&sf=1&_hide=1)

<details>
<summary>Solution</summary>

2⁵⁰ ≈ 1.13 · 10¹⁵ steps. Divided by 10⁹ that is about 1.13 · 10⁶ seconds, so roughly **13 days**.

</details>

**8. Smallest n₀.** From which smallest whole number n₀ ≥ 1 does 3 · n + 20 ≤ 5 · n hold for all n ≥ n₀? [Go to the task](?mode=ueben&qn=11&_hide=1)

<details>
<summary>Solution</summary>

Rearranged: 20 ≤ 2 · n, so n ≥ 10. So **n₀ = 10**. Therefore 3 · n + 20 is in O(n).

</details>

**9. Cases of Insertion Sort.** Insertion Sort sorts 5 different values. Which order needs few comparisons, which many? What are the minimum and the maximum? [To the view](?mode=faelle&fa=insertion&fs=5&_hide=1)

<details>
<summary>Solution</summary>

At least **4** comparisons, for example for the already sorted list 1, 2, 3, 4, 5. At most **10**, for example for 5, 4, 3, 2, 1. That is 5 · 4 / 2.

</details>

**10. Reading NP correctly.** Is the sentence “NP means that a problem cannot be solved in polynomial time” true? Explain. Then check a selection of your own with the boxes. [To the boxes](?mode=pnp&pn=6&ps=3&pl=1&_hide=1)

<details>
<summary>Solution</summary>

The sentence is **false**. NP means: a given solution can be checked in polynomial time. Every problem in P is also in NP. Whether there are problems in NP that are not in P is open.

</details>

## Unplugged: clinking and halving

**Clinking:** five people clink glasses, one person counts aloud. Then ten people. Everyone guesses first: will it ring twice as often, or more often?

**Halving:** fold a sheet in half again and again and count how often you can halve until one square is left. Do this with 16 and with 32 squares.

**Boxes:** write weights on cards. One group looks for a selection with the target weight. Another checks the solution. Compare who needed longer.

## Limits of the model

- A step does not always take the same time on real computers. Caches, compilers and other programs play a part.
- Only the marked line is counted. Other work stays invisible.
- The speed of the computer is an assumption. Measured times only hold for your device.
- Memory use is not examined.
- P and NP are introduced with one example, not formally with Turing machines.
- The teaching language is similar to Python but only a small part of it.

## For teachers

**Use:** intended for grades 10 to 13. Clinking, counting steps and the doubling test suit an introduction. Big-O notation, the cases and “Find and check” suit a deeper treatment.

**Link to educational standards (draft, still to be checked):** the simulation supports justifying best and worst case and comparing algorithms.

**Lesson plan:** clinking, then “Count steps” with prediction (tasks 1 to 3). Next growth and time (5 to 7). Then the cases and big-O notation (4, 8, 9). Finally P and NP (10).

**Differentiation:** groups with little prior knowledge work with the loops and the doubling test. Fast groups justify C and n₀ for terms of their own.

**Key sentence:** count steps, not seconds. Big-O notation gives an upper bound for the growth, not the exact number.
