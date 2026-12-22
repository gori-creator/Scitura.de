---
description: "Understanding Bubble Sort: swapping neighbours, passes, early exit, comparisons and inversions, stability, typical programming faults, tasks."
---

## Bubbles in a glass

Look into a glass of sparkling water. The large bubbles rise quickly to the top. Small bubbles are slower.

**Bubble Sort** does something similar with numbers. Imagine five people standing in a row. Each holds a number. You walk from left to right and look at just **two neighbours** at a time. If the larger number is on the left, the two swap places. This way the largest number travels to the right. It rises like a bubble. That is where the name comes from.

[Swap yourself: decide for every pair](?mode=selbst&hn=5&hs=1)

## The rule

1. Compare the first two values. If the left one is **larger** than the right one, swap them.
2. Move on by one position and compare two neighbours again.
3. At the end of the list one **pass** is finished. The largest value is at the end.
4. Start again on the left. You no longer need to look at the value at the end.
5. Repeat this until only one value is left.

A computer does not see the list “at a glance”. It only ever compares two values. Many small steps make a sorted list.

## The program

The numbers are stored in a list (also called an **array**). The index counts **from 0**: `f[0]` is the first value. Some textbooks and structure charts count from 1.

```
def bubble_sort(f):
    n = len(f)
    for i in range(n - 1):
        for j in range(n - 1 - i):
            if f[j] > f[j + 1]:
                f[j], f[j + 1] = f[j + 1], f[j]
```

- The **outer loop** (`i`) counts the passes. There are n − 1.
- The **inner loop** (`j`) goes over the neighbouring pairs. It gets one step shorter every time.
- The last line **swaps** both values at once.

[Run the program step by step from the start](?mode=schritt&inp=eigene&ew=4+2+5+1+3&ab=0&st=0) · [The first swap](?mode=schritt&inp=eigene&ew=4+2+5+1+3&ab=0&st=3)

## An example by hand

The list is 4, 2, 5, 1, 3.

**Pass 1** in detail:

| Pair | Comparison | Action | List afterwards |
|---|---|---|---|
| 4 and 2 | 4 > 2 | swap | 2, 4, 5, 1, 3 |
| 4 and 5 | 4 > 5 is false | leave them | 2, 4, 5, 1, 3 |
| 5 and 1 | 5 > 1 | swap | 2, 4, 1, 5, 3 |
| 5 and 3 | 5 > 3 | swap | 2, 4, 1, 3, 5 |

The 5 is now at the end. It stays there.

**All passes:**

| State | List | Comparisons | Swaps |
|---|---|---|---|
| input | 4, 2, 5, 1, 3 | – | – |
| after pass 1 | 2, 4, 1, 3, 5 | 4 | 3 |
| after pass 2 | 2, 1, 3, 4, 5 | 3 | 2 |
| after pass 3 | 1, 2, 3, 4, 5 | 2 | 1 |
| after pass 4 | 1, 2, 3, 4, 5 | 1 | 0 |

Altogether these are 10 comparisons and 6 swaps.

[See all passes for this list](?mode=lauf&inp=eigene&ew=4+2+5+1+3&ab=0)

## Passes: quickly to the back, slowly to the front

After the **first** pass the largest value is certainly in the right place. After the second one the second largest is too. After i passes the **i largest values** are in their final places at the end. That is why the range gets shorter and shorter.

Large and small values move at different speeds:

- A **large** value wins comparison after comparison. It can travel many positions to the back in one pass.
- A **small** value moves forward by **at most one position** per pass. After that the comparison moves on past it to the right.

Some people call the large values “hares” and the small ones “turtles”.

[The path of the largest value](?mode=lauf&inp=eigene&ew=9+4+7+2+8+5+3+1&ab=0&fo=0) · [The path of the smallest value](?mode=lauf&inp=eigene&ew=2+3+4+5+6+7+8+1&ab=0&fo=7)

In the second list the 1 is at the very end. It has to move 7 positions forward, so it needs 7 passes.

**How many passes are needed?** Without early exit there are always n − 1. Often fewer are really needed. What matters is the value that has to move furthest to the front.

## Early exit

If **nothing is swapped** in a whole pass, the list is sorted. Then the program can stop. A **flag** called `swapped` remembers whether something was swapped:

```
def bubble_sort(f):
    n = len(f)
    for i in range(n - 1):
        swapped = False
        for j in range(n - 1 - i):
            if f[j] > f[j + 1]:
                f[j], f[j + 1] = f[j + 1], f[j]
                swapped = True
        if not swapped:
            break
```

- Before every pass the flag is set to `False`.
- After every swap it is set to `True`.
- If it stays `False`, `break` leaves the outer loop.

The last pass only **checks**. It swaps nothing but still has to run. The number of passes with early exit is: the largest number of positions any value has to move forward, **plus 1**, but at most n − 1.

[Already sorted, with early exit](?mode=schritt&inp=sorted&n=6&ab=1&st=0) · [Almost sorted: what does early exit save?](?mode=aufwand&ak=nearly&an=10&as=1&ab=1) · [Reversed: early exit does not help](?mode=aufwand&ak=reversed&an=10&ab=1)

For the almost sorted list with 10 values there are 17 comparisons instead of 45. For the reversed list it stays 45.

## How much work is it?

We count **comparisons** and **swaps**, not seconds.

### Comparisons

Without early exit the first pass makes n − 1 comparisons, the second n − 2, the last 1:

$$ (n-1) + (n-2) + \dots + 1 = \frac{n(n-1)}{2} $$

| n | 5 | 10 | 20 | 100 | 1000 |
|---|---|---|---|---|---|
| comparisons | 10 | 45 | 190 | 4950 | 499,500 |

If you double n, the number grows to roughly **four times** as much. This is called **quadratic growth**. It is also written O(n²). That is an upper bound for the growth, not an exact number of steps.

### Swaps and inversions

An **inversion** is a pair that is the wrong way round: the left value is larger. The two need not be neighbours. In 4, 2, 5, 1, 3 there are the pairs 4–2, 4–1, 4–3, 2–1, 5–1 and 5–3. That makes 6 inversions.

Every swap of neighbours removes **exactly one** inversion. So:

**Number of swaps = number of inversions.**

### Best and worst case

| Input | Comparisons without early exit | Comparisons with early exit | Swaps |
|---|---|---|---|
| already sorted (best case) | n(n−1)/2 | n − 1 | 0 |
| sorted in reverse (worst case) | n(n−1)/2 | n(n−1)/2 | n(n−1)/2 |

[Sorted list without early exit](?mode=aufwand&ak=sorted&an=10&ab=0) · [The same with early exit](?mode=aufwand&ak=sorted&an=10&ab=1)

For 10 sorted values there are 45 comparisons without and 9 with early exit.

## Stable and economical

An algorithm is **stable** if equal values keep their order. Bubble Sort is stable because it swaps only on `>`. Equal neighbours stay where they are. This matters if, for example, you take a list sorted by name and sort it again by grade: with equal grades the order of the names is kept.

Bubble Sort needs **no second space for the list**. It sorts within the list itself. Only a few variables such as `i`, `j` and `swapped` are added.

[Equal values: the letters show the order](?mode=schritt&inp=duplicates&n=7&sd=7&ab=0&vs=cards&st=999)

## Typical programming faults

Six faults occur often. First think about what happens, then check.

1. **Swapping with two assignments:** `f[j] = f[j + 1]` and then `f[j + 1] = f[j]`. [Fault 1](?mode=fehler&fb=tausch)
2. **Loop up to `n - i`:** one position too far. [Fault 2](?mode=fehler&fb=grenze)
3. **Loop up to `n - 2 - i`:** one position too short. [Fault 3](?mode=fehler&fb=kurz)
4. **Comparison with `<`** instead of `>`. [Fault 4](?mode=fehler&fb=zeichen)
5. **Comparison with `>=`** instead of `>`. [Fault 5](?mode=fehler&fb=gleich)
6. **The flag in the wrong place:** `swapped = False` is before the outer loop. [Fault 6](?mode=fehler&fb=merker)

<details>
<summary>What happens in each case?</summary>

1. The first line overwrites `f[j]`. The old value is gone and one value appears twice. The correct line is `f[j], f[j + 1] = f[j + 1], f[j]`, or use a helper variable.
2. The access `f[j + 1]` goes beyond the end. There is an error message.
3. The last value is never compared. It stays where it is.
4. The list is sorted in descending order.
5. Equal values swap places. The algorithm is no longer stable.
6. After the first swap the flag stays `True`. Early exit no longer works and too many comparisons are made.

</details>

The tricky part: many faults only show for certain inputs. So test your program with several lists, including ones with equal values.

## What is Bubble Sort used for?

Bubble Sort is mainly a **learning algorithm**. It is short, easy to understand and good for practising loops.

It is too slow for large amounts of data. For 1000 values it needs about half a million comparisons. Built-in sort functions of programming languages use much faster methods. For a very small or almost sorted list this hardly matters. But even there **Insertion Sort** is usually the better choice.

Other algorithms are called [Selection Sort](../selection-sort/), [Insertion Sort](../insertion-sort/), [Merge Sort](../merge-sort/) and [Quicksort](../quicksort/). You can compare Bubble Sort, Selection Sort and Insertion Sort in the simulation [Comparing sorting algorithms](../sorting/).

## How to use the simulation

Choose one of six topics under **View** at the top:

- **Swap yourself:** for every pair decide “Swap” or “Leave them”. Wrong moves are counted. [Try it](?mode=selbst&hn=5&hs=1)
- **Step by step:** bars or cards, program line, variables and counters. You can enter your own numbers. [Try it](?mode=schritt&inp=reversed&n=5&ab=0&st=0)
- **Passes:** the list after every pass. Tap a value at the top and follow its path. [Try it](?mode=lauf&inp=random&n=7&sd=1&ab=1)
- **Cost and early exit:** each box of the staircase is one comparison. The curves show the numbers over n. [Try it](?mode=aufwand&ak=random&an=10&as=1&ab=1)
- **Find the fault:** read the program, predict the result and tap it. [Try it](?mode=fehler&fb=tausch)
- **Practice:** 10 kinds of task on two levels, one of them to repair a program. [Try it](?mode=ueben&qn=1)

## Typical misconceptions

| Idea | What is right | Disproved in |
|---|---|---|
| “One pass is enough.” | After the first one only the largest value is certainly right. | [Passes](?mode=lauf&inp=eigene&ew=9+4+7+2+8+5+3+1&ab=0) |
| “Small values get to the front as fast as large ones get to the back.” | A small value moves forward by at most one position per pass. | [The small 1](?mode=lauf&inp=eigene&ew=2+3+4+5+6+7+8+1&ab=0&fo=7) |
| “With sorted data Bubble Sort is always finished at once.” | Without early exit it is still n(n−1)/2 comparisons. With early exit it still needs one pass to check. | [Sorted, no early exit](?mode=aufwand&ak=sorted&an=10&ab=0) |
| “Two simple assignments are enough to swap.” | A value gets lost. | [Fault in swapping](?mode=fehler&fb=tausch) |
| “`>` or `>=` makes no difference.” | With `>=` equal values swap places. | [The comparison with >=](?mode=fehler&fb=gleich) |

## Tasks

Think first. Then open the link and check. For hidden results, tap “Reveal” under “Results”.

**Basic level**

**1. One pass.** What does the list 6, 3, 8, 2, 5 look like after the first pass? How many swaps were made? [Check](?mode=lauf&inp=eigene&ew=6+3+8+2+5&ab=0&_hide=1)

<details>
<summary>Solution</summary>

3, 6, 2, 5, 8. There were **3 swaps** (6 with 3, 8 with 2, 8 with 5).

</details>

**2. Count comparisons.** How many comparisons does Bubble Sort without early exit make for 8 values? [Check](?mode=aufwand&ak=random&an=8&as=1&ab=0&_hide=1)

<details>
<summary>Solution</summary>

7 + 6 + 5 + 4 + 3 + 2 + 1 = 8 · 7 / 2 = **28**.

</details>

**3. Already sorted.** A sorted list has 9 values. How many comparisons are there without and with early exit? [Check](?mode=aufwand&ak=sorted&an=9&ab=1&_hide=1)

<details>
<summary>Solution</summary>

Without early exit **36** (9 · 8 / 2). With early exit **8**: one pass swaps nothing, then it stops.

</details>

**4. Swap yourself.** Sort the cards in this view by hand. Count beforehand: how many swaps will you need? [Go to the task](?mode=selbst&hn=5&hs=4&_hide=1)

<details>
<summary>Solution</summary>

The list is 4, 9, 14, 18, 5. The 5 has to get past three larger values: **3 swaps**. There are 10 comparisons, because the 5 only moves one position forward per pass.

</details>

**5. Equal values.** The list is 3a, 1, 3b, 2. The letters remember where each value came from. What does it look like sorted? [Equal values in the simulation](?mode=schritt&inp=duplicates&n=7&sd=7&ab=0&vs=cards&st=0)

<details>
<summary>Solution</summary>

1, 2, 3a, 3b. The 3a stays before the 3b: Bubble Sort is stable.

</details>

**6. Predict first.** How many passes does Bubble Sort with early exit need for 2, 3, 1, 4, 5, 6, 7, 8? And how many comparisons? [Check](?mode=lauf&inp=eigene&ew=2+3+1+4+5+6+7+8&ab=1&_hide=1)

<details>
<summary>Solution</summary>

**3 passes.** The 1 has to move two positions forward, plus one pass to check. Comparisons: 7 + 6 + 5 = **18**, instead of 28 without early exit.

</details>

**Advanced level**

**7. Inversions.** Find the inversions of 5, 2, 8, 6, 1, 9, 3. Use them to predict the number of swaps. [Check](?mode=schritt&inp=eigene&ew=5+2+8+6+1+9+3&ab=0&st=999&_hide=1)

<details>
<summary>Solution</summary>

5 has three smaller values to its right (2, 1, 3), 2 has one (1), 8 has three (6, 1, 3), 6 has two (1, 3), 1 has none, 9 has one (3). Altogether 3 + 1 + 3 + 2 + 0 + 1 = **10 inversions**, so **10 swaps**.

</details>

**8. Passes without trying.** How many passes with early exit does 7, 2, 9, 4, 1, 5 need? Explain without sorting. [Check](?mode=lauf&inp=eigene&ew=7+2+9+4+1+5&ab=1&_hide=1)

<details>
<summary>Solution</summary>

The 1 has four larger values to its left, so it has to move four positions forward. No value has to move further. So 4 + 1 = **5 passes**.

</details>

**9. Doubling.** How many comparisons does Bubble Sort without early exit make for 8, for 16 and for 32 values? [Check for 16](?mode=aufwand&ak=reversed&an=16&ab=0&_hide=1)

<details>
<summary>Solution</summary>

**28**, **120** and **496**. If you double n, the number grows to about four times as much.

</details>

**10. Loop too short.** What does the program with `range(n - 2 - i)` produce for 4, 3, 2, 1? [Check](?mode=fehler&fb=kurz&_hide=1)

<details>
<summary>Solution</summary>

**2, 3, 4, 1.** The last position is never compared. The 1 stays at the end.

</details>

**11. Early exit without effect.** Give a list with 8 values that is **not** sorted in reverse and for which early exit saves nothing. [Enter your list and check](?mode=lauf&inp=eigene&ew=8+7+6+5+4+3+2+1&ab=1&_hide=1)

<details>
<summary>Solution</summary>

For example 3, 4, 5, 6, 7, 8, 2, 1 or 2, 3, 4, 5, 6, 7, 8, 1. If the smallest value is at the very end, it has to move 7 positions forward. So everything is sorted only in the last pass: 28 comparisons.

</details>

**12. Repair.** The function should sort in ascending order but has a fault. Find it and repair it. [Go to the task](?mode=ueben&qn=20&_hide=1)

<details>
<summary>Solution</summary>

Swap if `f[j] > f[j + 1]`, not if `<`. The inner loop runs up to `n - 1 - i`, and both values are swapped at once.

</details>

## Unplugged: the human row

Six people stand in a row. Each holds a number card. One person is the “pointer”. They walk from left to right and ask two neighbours for their numbers. The wrong way round? Then the two swap places. A second person counts comparisons and swaps. After each pass, whoever has newly arrived at the right end is finished and sits down. A pass without a swap ends the game.

Then try a row where the smallest number is at the very end. This shows the “turtle”.

## Limits of the model

- The simulation sorts only whole numbers, at most 12 of them (up to 16 in the view “Cost”). Real data is much larger.
- Comparisons and swaps are counted, not times. Real times depend on the device.
- A comparison counts as one step, however large the numbers are.
- The teaching language resembles Python but is only a small part of it.
- There are further variants, for example remembering the place of the last swap. They are not shown here.

## For teachers

**Use:** Intended for grades 8 to 13. Swapping yourself, the passes and the program are good for getting started. Inversions, cost, stability and fault finding are good for going deeper.

**Link to educational standards (draft, still to be checked):** The simulation supports carrying out and tracing algorithms, comparing them by cost, testing programs and arguing with formulas.

**Lesson plan:** Human row, then “Swap yourself” (task 4). After that the program and the passes (1, 6, 8). Then cost (2, 3, 9, 11). Finally finding and repairing faults (10, 12).

**Differentiation:** Groups with little prior knowledge work with cards and the view “Swap yourself”. Fast groups justify “swaps = inversions” and the number of passes.

**Key sentence:** Bubble Sort compares neighbours and swaps them if the left one is larger. After every pass one more value at the end is in the right place.
