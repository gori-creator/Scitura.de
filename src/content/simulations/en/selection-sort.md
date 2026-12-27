---
description: "Understanding Selection Sort: find the minimum and swap it to the front, many comparisons, few swaps, stability, typical programming faults, tasks."
---

## The smallest apple first

There are some apples in front of you. You are to put them in a row by size. A simple plan: find the **smallest** apple and put it on the left. Then find the smallest of the rest and put it next to it. Carry on until all are in the row.

**Selection Sort** works just like that. The name says it: in every step one value is selected.

For you the search is easy, because you see all apples at once. A program cannot do that. Imagine cards lying face down. You may only ever compare **two values** and you have to look at every card.

[Find the minimum yourself: 5 covered cards](?mode=selbst&hn=5&hs=1&hc=1)

## The rule

1. Remember the first position. For now the smallest value is there.
2. Go through the other positions one after another. If a value is **smaller** than the remembered one, remember its position.
3. At the end of the list the search is finished. **Swap** the smallest value with the value at the front. If it is already at the front, do not swap.
4. The first position is now final. Continue the search from the second position.
5. Repeat this until only one value is left. It is then the largest one.

One search with the swap at the end is called a **pass**.

## The program

The numbers are stored in a list (also called an **array**). The index counts **from 0**: `f[0]` is the first value.

```
def selection_sort(f):
    n = len(f)
    for i in range(n - 1):
        m = i
        for j in range(i + 1, n):
            if f[j] < f[m]:
                m = j
        if m != i:
            f[i], f[m] = f[m], f[i]
```

Three variables each have one job:

- `i` is the position that gets its value in this pass.
- `j` travels from `i + 1` to the last position and looks at every value.
- `m` remembers **where** the smallest value so far is.

Important: `m` is a **position**, not a value. You read the value with `f[m]`. The position is needed at the end for the swap.

[Step by step from the start](?mode=schritt&inp=eigene&ew=4+2+5+1+3&st=0) · [The first new minimum](?mode=schritt&inp=eigene&ew=4+2+5+1+3&st=3) · [The first swap](?mode=schritt&inp=eigene&ew=4+2+5+1+3&st=9)

## An example by hand

The list is 4, 2, 5, 1, 3.

**Pass 1** in detail (`i = 0`, start with `m = 0`):

| j | Comparison | Result | m |
|---|---|---|---|
| 1 | 2 < 4 is true | new minimum | 1 |
| 2 | 5 < 2 is false | minimum stays | 1 |
| 3 | 1 < 2 is true | new minimum | 3 |
| 4 | 3 < 1 is false | minimum stays | 3 |

Now there is **one** swap: the 4 at position 0 with the 1 at position 3. The list is then 1, 2, 5, 4, 3.

**All passes:**

| State | List | Comparisons | Swap |
|---|---|---|---|
| input | 4, 2, 5, 1, 3 | – | – |
| after pass 1 | 1, 2, 5, 4, 3 | 4 | 4 with 1 |
| after pass 2 | 1, 2, 5, 4, 3 | 3 | none |
| after pass 3 | 1, 2, 3, 4, 5 | 2 | 5 with 3 |
| after pass 4 | 1, 2, 3, 4, 5 | 1 | none |

Altogether these are 10 comparisons and 2 swaps.

[Pass 2: no swap needed](?mode=schritt&inp=eigene&ew=4+2+5+1+3&st=14) · [The finished result](?mode=schritt&inp=eigene&ew=4+2+5+1+3&st=999)

## How much work is it?

We count **comparisons** and **swaps**, not seconds.

### Always the same number of comparisons

The first pass makes n − 1 comparisons, the second n − 2, the last 1:

$$ (n-1) + (n-2) + \dots + 1 = \frac{n(n-1)}{2} $$

| n | 5 | 10 | 20 | 100 | 1000 |
|---|---|---|---|---|---|
| comparisons | 10 | 45 | 190 | 4950 | 499,500 |

This number depends **only on n**. Sorted, reversed or mixed: it makes no difference. The search only knows at the end which value is the smallest. That is why it has to look at every position.

If you double n, the number grows to roughly **four times** as much. This is called **quadratic growth**, written O(n²).

[10 values, already sorted](?mode=wenig&ak=sorted&an=10) · [10 values, reversed](?mode=wenig&ak=reversed&an=10)

### At most n − 1 swaps

There are n − 1 passes. Each swaps **at most once**. So there are at most n − 1 swaps, however mixed up the list is.

For a sorted list there are 0. The reversed list is **not** the worst case here: one swap often puts two values in their places at once. The most swaps are needed, for example, for 2, 3, 4, 5, 1.

[2, 3, 4, 5, 1: a swap in every pass](?mode=schritt&inp=eigene&ew=2+3+4+5+1&st=0)

### No early exit

With Bubble Sort you may stop when a pass swaps nothing. Here that would be **wrong**. “No swap” only means: the minimum was already at the front. It tells you nothing about the rest.

Example 1, 3, 2: in the first pass the 1 is already in place, so nothing is swapped. But the list is not sorted yet. Only the second pass swaps 3 and 2.

[1, 3, 2: the first pass does not swap](?mode=schritt&inp=eigene&ew=1+3+2&st=0)

## Comparison with Bubble Sort

An **inversion** is a pair that is the wrong way round: the left value is larger. [Bubble Sort](../bubble-sort/) swaps only neighbours. Every swap removes exactly one inversion. So Bubble Sort swaps as often as there are inversions.

Selection Sort swaps over long distances. One swap can remove many inversions at once. That is why it never swaps more often than Bubble Sort, and often far less.

| 10 values | Comparisons | Swaps of Selection Sort | Swaps of Bubble Sort |
|---|---|---|---|
| already sorted | 45 | 0 | 0 |
| random (list 1) | 45 | 9 | 21 |
| reversed | 45 | 5 | 45 |

[Random list with 10 values](?mode=wenig&ak=random&an=10&as=1) · [Reversed, 12 values](?mode=wenig&ak=reversed&an=12)

### When do few swaps pay off?

Sometimes **comparing is cheap but moving is expensive**. Examples: you put heavy boxes in order. You can read the labels quickly, but moving a box is hard work. Or a memory only stands a limited number of writing operations. Then it is good to move little.

If moving costs almost nothing, this advantage hardly helps. The many comparisons remain.

## Stability

An algorithm is **stable** if equal values keep their order. Selection Sort is **not stable**.

Three values are enough to show it: 2a, 2b, 1. The letters only remember the order; the numbers are compared. The 1 swaps with 2a. Then the list is 1, 2b, 2a. The 2a has jumped over its twin.

A second example: 5a, 8, 5b, 2, 9. Already in the first pass the 2 swaps with 5a. In the end the list is 2, 5b, 5a, 8, 9.

[2, 2, 1: predict first](?mode=stabil&sb=klein&sh=0) · [5, 8, 5, 2, 9: the jump over the twin](?mode=stabil&sb=fuenf&sh=0)

Sometimes it works out, for example for 1, 3, 2, 3. A lucky case does not make the algorithm stable.

[1, 3, 2, 3: here the order stays](?mode=stabil&sb=glueck&sh=0)

### Variant: insert instead of swap

You can also **insert** the minimum. All values in between then move one position to the right. This way no value overtakes its twin: this variant is stable.

The price: each shifted value removes only one inversion. So there are **as many shifts as inversions**. For 5a, 8, 5b, 2, 9 there are 4 shifts instead of 3 swaps. For long lists the difference becomes large, and the advantage of few moves is gone.

[The same list with inserting](?mode=stabil&sb=fuenf&sh=1)

### No extra memory

Selection Sort sorts within the list itself. It needs no second list. Only the variables `n`, `i`, `j` and `m` are added, and for a moment one place during the swap.

## Typical programming faults

Six faults occur often. First think about what happens, then check.

1. **Start with `m = 0`** instead of `m = i`. [Fault 1](?mode=fehler&fb=null)
2. **Inner loop from `i`** instead of `i + 1`. [Fault 2](?mode=fehler&fb=start)
3. **Inner loop only up to `n - 2`** (`range(i + 1, n - 1)`). [Fault 3](?mode=fehler&fb=kurz)
4. **Comparison with `>`** instead of `<`. [Fault 4](?mode=fehler&fb=zeichen)
5. **Comparison with `<=`** instead of `<`. [Fault 5](?mode=fehler&fb=gleich)
6. **The swap is inside the inner loop.** [Fault 6](?mode=fehler&fb=ebene)

<details>
<summary>What happens in each case?</summary>

1. The value at position 0 is already finished but keeps winning the search. It is swapped away again. In the end the list can be wrong.
2. The list is sorted correctly. But every pass compares one value with itself. That is unnecessary work.
3. The last value is never looked at. If the minimum is there, it is missed.
4. The maximum is searched for. The list is sorted in descending order.
5. Of equal values the last one wins. Equal values swap for no reason.
6. The values change during the search. `m` then points to the wrong value. The list is often not sorted correctly.

</details>

Some faults only show for certain inputs. You cannot see fault 2 in the result at all, only when counting. So test your program with several lists.

## What is Selection Sort used for?

Selection Sort is mainly a **learning algorithm**. It shows well how to search for a minimum and how two loops work together. It is usable for **short lists** when moving is expensive.

It is not suitable:

- for **large amounts of data**: even 1000 values need 499,500 comparisons.
- for **almost sorted lists**: it does not save a single comparison there. [Insertion Sort](../insertion-sort/) is then much better.
- if the **order of equal values** has to be kept.

Built-in sort functions of programming languages use faster methods. Ideas for them come from [Merge Sort](../merge-sort/) and [Quicksort](../quicksort/), for example. You can compare several algorithms in the simulation [Comparing sorting algorithms](../sorting/).

## How to use the simulation

Choose one of six topics under **View** at the top:

- **Find the minimum yourself:** the cards lie face down. Decide “New minimum” or “Minimum stays”, and at the end “Swap” or not. Wrong moves are counted. [Try it](?mode=selbst&hn=5&hs=2&hc=1)
- **Step by step:** bars or cards, program line, variables and counters. You can enter your own numbers. [Try it](?mode=schritt&inp=reversed&n=5&st=0)
- **Comparisons and swaps:** each box is one comparison, the swap stands at the end of each row. The curves show the numbers over n. [Try it](?mode=wenig&ak=random&an=10&as=1)
- **Stability:** predict first, then follow the path of equal values. You can switch to inserting. [Try it](?mode=stabil&sb=fuenf&sh=0)
- **Find the fault:** read the program, predict the result and tap it. [Try it](?mode=fehler&fb=null)
- **Practice:** 10 kinds of task on two levels, one of them to repair a program. [Try it](?mode=ueben&qn=1)

## Typical misconceptions

| Idea | What is right | Disproved in |
|---|---|---|
| “You can see the minimum at once.” | A program only ever compares two values. It has to look at every position. | [Covered cards](?mode=selbst&hn=6&hs=1&hc=1) |
| “With sorted data it is faster.” | The number of comparisons is the same for every input. | [Sorted list](?mode=wenig&ak=sorted&an=12) |
| “There is a swap at every new minimum.” | First only `m` changes. There is at most one swap per pass. | [Step by step](?mode=schritt&inp=eigene&ew=9+7+4+2+8&st=0) |
| “Equal values always keep their order.” | A long swap can throw a value over its twin. | [Stability](?mode=stabil&sb=klein&sh=0) |
| “`<` or `<=` makes no difference.” | With `<=` equal values swap for no reason. | [The comparison with <=](?mode=fehler&fb=gleich) |

## Tasks

Think first. Then open the link and check. For hidden results, tap “Reveal” under “Results”.

**Basic level**

**1. One pass.** What does the list 6, 3, 8, 2, 5 look like after the first pass? [Check](?mode=schritt&inp=eigene&ew=6+3+8+2+5&st=0&_hide=1)

<details>
<summary>Solution</summary>

**2, 3, 8, 6, 5.** The minimum 2 swaps with the 6. All others stay.

</details>

**2. Count comparisons.** How many comparisons does Selection Sort make for 8 values? [Check](?mode=wenig&ak=random&an=8&as=1&_hide=1)

<details>
<summary>Solution</summary>

7 + 6 + 5 + 4 + 3 + 2 + 1 = 8 · 7 / 2 = **28**.

</details>

**3. Already sorted.** A sorted list has 9 values. How many comparisons and how many swaps are there? [Check](?mode=wenig&ak=sorted&an=9&_hide=1)

<details>
<summary>Solution</summary>

**36 comparisons** (9 · 8 / 2) and **0 swaps**. The program still searches to the end every time.

</details>

**4. Search yourself.** Six covered cards: how many comparisons will you need? Predict the number, then search. [Go to the task](?mode=selbst&hn=6&hs=3&hc=1&_hide=1)

<details>
<summary>Solution</summary>

5 + 4 + 3 + 2 + 1 = **15 comparisons**, whatever values are on the cards. Here the list is 21, 8, 6, 15, 1, 12, and there are 4 swaps.

</details>

**5. Reversed list.** 10 values are sorted in reverse. How often does Selection Sort swap? How often does Bubble Sort? [Check](?mode=wenig&ak=reversed&an=10&_hide=1)

<details>
<summary>Solution</summary>

Selection Sort swaps **5 times**: each swap puts two values in their places. Bubble Sort swaps **45 times**, once for every inversion.

</details>

**6. Predict first.** The list is 3a, 5, 3b, 1. Is the 3a still before the 3b at the end? [Check](?mode=stabil&sb=eigene&sw=3+5+3+1&sh=0&_hide=1)

<details>
<summary>Solution</summary>

**No.** In the first pass the 1 swaps with 3a. In the end the list is 1, 3b, 3a, 5.

</details>

**Advanced level**

**7. Two passes.** What does 7, 5, 9, 1, 3 look like after two passes? How many swaps does the whole list need? [Check](?mode=schritt&inp=eigene&ew=7+5+9+1+3&st=0&_hide=1)

<details>
<summary>Solution</summary>

After the first: 1, 5, 9, 7, 3. After the second: **1, 3, 9, 7, 5**. Then the 5 still swaps with the 9. Altogether **3 swaps**.

</details>

**8. The variable m.** The list is 8, 6, 4, 2, 7, 1. How often is `m = j` carried out in the first pass? [Check](?mode=schritt&inp=eigene&ew=8+6+4+2+7+1&st=0&_hide=1)

<details>
<summary>Solution</summary>

**4 times:** for 6, 4, 2 and 1. The 7 is not smaller than 2. There is still only one swap in this pass.

</details>

**9. Two algorithms.** How often do Selection Sort and Bubble Sort swap for 5, 2, 3, 4, 1? Explain the difference. [Check](?mode=schritt&inp=eigene&ew=5+2+3+4+1&st=0&_hide=1) · [Bubble Sort](../bubble-sort/?mode=lauf&inp=eigene&ew=5+2+3+4+1&ab=0&_hide=1)

<details>
<summary>Solution</summary>

Selection Sort swaps **once** (5 with 1). The list has 7 inversions, so Bubble Sort swaps **7 times**. The long swap removes all 7 inversions at once.

</details>

**10. Expensive moves.** One swap costs as much as 10 comparisons. Work out the cost for 16 values sorted in reverse: Selection Sort and Bubble Sort without early exit. [Check](?mode=wenig&ak=reversed&an=16&_hide=1)

<details>
<summary>Solution</summary>

Both make 120 comparisons. Selection Sort: 120 + 8 · 10 = **200**. Bubble Sort: 120 + 120 · 10 = **1320**.

</details>

**11. Highest number.** Find a list with 6 values for which Selection Sort swaps 5 times. [Enter your list under “Own numbers”](?mode=schritt&inp=eigene&ew=6+5+4+3+2+1&st=0&_hide=1)

<details>
<summary>Solution</summary>

For example **2, 3, 4, 5, 6, 1**. In each of the 5 passes the minimum is not at the front. The reversed list given in the link needs only 3 swaps.

</details>

**12. Repair.** The function should sort in ascending order but has faults. Find and repair them. [Go to the task](?mode=ueben&qn=10&_hide=1)

<details>
<summary>Solution</summary>

The search starts with `m = i`, and the inner loop runs up to `n`, so `range(i + 1, n)`. The comparison `<` was correct.

</details>

## Unplugged: covered cards

Lay six number cards face down in a row. One person is the program. A second one keeps a **token** on the position `m`, a third one counts. The program may only ever turn up the card under the token and one other card. If the new one is smaller, the token moves. At the end of the pass there is at most one swap, and the first open position stays face up.

Then play with two red and two black cards with the same number. This shows whether their order changes.

## Limits of the model

- The simulation sorts only whole numbers. In “Step by step” there are at most 12 own numbers, in “Comparisons and swaps” at most 16 values.
- Comparisons and swaps are counted, not times. Real times depend on the device and on the data.
- A comparison and a swap each count as one step, however large the data are.
- The teaching language resembles Python but is only a small part of it.
- There are further variants, for example searching for minimum and maximum at the same time. They are not shown here.

## For teachers

**Use:** Intended for grades 8 to 13. Covered cards and the program are good for getting started. Cost, stability and fault finding are good for going deeper.

**Link to educational standards (draft, still to be checked):** The simulation supports carrying out and tracing algorithms, justifying the number of steps, comparing algorithms by cost and testing programs.

**Lesson plan:** Card game, then “Find the minimum yourself” (task 4). After that the program and the variables (1, 7, 8). Then comparisons and swaps (2, 3, 5, 9, 10, 11). Finally stability and faults (6, 12).

**Differentiation:** Groups with little prior knowledge work with cards and the view “Find the minimum yourself”. Fast groups justify why Selection Sort never swaps more often than Bubble Sort.

**Key sentence:** Selection Sort finds the minimum in the unsorted part and swaps it to the front. Many comparisons, few swaps.
