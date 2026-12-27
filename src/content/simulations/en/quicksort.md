---
description: "Understanding Quicksort: splitting around a pivot, divide and conquer, the tree of calls, choice of pivot, best and worst case, faults, tasks."
---

## Split everything around one card

In front of you is a row of number cards. You take **one** card out. Then you put all smaller cards to the left and all others to the right.

Now you know: the card you took out belongs exactly **between** the two piles. It will never be moved again. The piles themselves are still unordered, but each of them is shorter than the whole row.

The card you took out is called the **pivot** (the word means “turning point”). The method that keeps splitting like this is called **Quicksort**.

[Split yourself: 7 cards](?mode=selbst&hw=teil&hn=7&hs=1)

## The rule of splitting

The cards are in a list. Here the pivot is always the **last value** of the part.

1. Compare every other value of the part with the pivot, one after another.
2. If it is **smaller** (`<`), it goes to the front, into the area “smaller”.
3. If it is **not smaller**, it stays in the area “not smaller”. This also holds if it is **equal**.
4. Finally the pivot goes **between** the two areas.

For a part with m values, each of the other m − 1 values is compared with the pivot exactly once. That is **always m − 1 comparisons**, however the values are arranged.

After splitting **only the pivot** is in the right place. It is already in its final position.

[One card is as large as the pivot](?mode=selbst&hw=teil&hn=7&hs=3)

## Divide and conquer

Quicksort turns one large task into smaller tasks of the same kind:

1. **Divide:** the list is split around the pivot.
2. **Solve:** the left and the right part are sorted with Quicksort. This is [recursion](../../algorithms-programming/recursion/): the function calls itself.
3. **Combine:** here there is **nothing to do**.

Why is there nothing to do? Everything smaller is on the left of the pivot, everything else on the right. Once both parts are sorted on their own, the whole list is sorted. The parts are already in the right place inside the same list.

With [Merge Sort](../merge-sort/) it is the other way round: splitting is easy there, and combining does the work. With Quicksort the work is in the **splitting**.

## The program

The numbers are stored in a list (also called an **array**). The index counts **from 0**. `lo` is the first and `hi` the last position of a part. The first call is `quicksort(f, 0, len(f) - 1)`.

```
def quicksort(f, lo, hi):
    if lo >= hi:
        return
    p = partition(f, lo, hi)
    quicksort(f, lo, p - 1)
    quicksort(f, p + 1, hi)
```

Line by line:

- `if lo >= hi:` and `return` – The part has at most one value or is empty. It is done. This is the **base case**.
- `p = partition(f, lo, hi)` – split. `p` is the position where the pivot is now.
- `quicksort(f, lo, p - 1)` – sort everything **left** of the pivot.
- `quicksort(f, p + 1, hi)` – sort everything **right** of the pivot.

The pivot itself belongs to **neither** of the two calls. It is finished.

```
def partition(f, lo, hi):
    pivot = f[hi]
    k = lo
    for i in range(lo, hi):
        if f[i] < pivot:
            f[i], f[k] = f[k], f[i]
            k = k + 1
    f[k], f[hi] = f[hi], f[k]
    return k
```

Line by line:

- `pivot = f[hi]` – the value we compare with: the last one.
- `k = lo` – the **boundary**. Before position `k` are the values smaller than the pivot.
- `for i in range(lo, hi):` – the pointer `i` goes through all positions from `lo` to `hi - 1`. The pivot itself is not compared.
- `if f[i] < pivot:` – the only comparison of two values.
- `f[i], f[k] = f[k], f[i]` – swap the small value to the boundary.
- `k = k + 1` – the boundary moves one position to the right.
- `f[k], f[hi] = f[hi], f[k]` – the pivot goes between the areas.
- `return k` – the position of the pivot is returned.

Everything happens by **swapping inside the list itself**. This is called sorting in place.

[Step by step from the start](?mode=schritt&inp=eigene&ew=6+3+8+1+5+2+7+4&st=0) · [The first comparison](?mode=schritt&inp=eigene&ew=6+3+8+1+5+2+7+4&st=2)

## An example by hand

The list is 6, 3, 8, 1, 5, 2, 7, 4. The pivot is 4.

**The first split** comparison by comparison (positions 0 to 7):

| Comparison | i | f[i] | smaller than 4? | list afterwards | k afterwards |
|---|---|---|---|---|---|
| 1 | 0 | 6 | no | 6, 3, 8, 1, 5, 2, 7, 4 | 0 |
| 2 | 1 | 3 | yes | 3, 6, 8, 1, 5, 2, 7, 4 | 1 |
| 3 | 2 | 8 | no | 3, 6, 8, 1, 5, 2, 7, 4 | 1 |
| 4 | 3 | 1 | yes | 3, 1, 8, 6, 5, 2, 7, 4 | 2 |
| 5 | 4 | 5 | no | 3, 1, 8, 6, 5, 2, 7, 4 | 2 |
| 6 | 5 | 2 | yes | 3, 1, 2, 6, 5, 8, 7, 4 | 3 |
| 7 | 6 | 7 | no | 3, 1, 2, 6, 5, 8, 7, 4 | 3 |

Now the pivot goes to the boundary: swap `f[3]` and `f[7]`. The list is **3, 1, 2, 4, 5, 8, 7, 6**. The 4 is fixed at position 3.

**All splits** in the order of the program:

| Call | part at the call | pivot | part afterwards | position of the pivot | comparisons |
|---|---|---|---|---|---|
| 1 | 6, 3, 8, 1, 5, 2, 7, 4 | 4 | 3, 1, 2, 4, 5, 8, 7, 6 | 3 | 7 |
| 2 | 3, 1, 2 | 2 | 1, 2, 3 | 1 | 2 |
| 5 | 5, 8, 7, 6 | 6 | 5, 6, 7, 8 | 5 | 3 |
| 7 | 7, 8 | 8 | 7, 8 | 7 | 1 |

Calls 3, 4, 6 and 8 have only one value. They compare nothing. In total there are **13 comparisons**, and the list is 1, 2, 3, 4, 5, 6, 7, 8.

[The 4 is fixed](?mode=schritt&inp=eigene&ew=6+3+8+1+5+2+7+4&st=9) · [The 2 is fixed](?mode=schritt&inp=eigene&ew=6+3+8+1+5+2+7+4&st=13) · [The finished result](?mode=schritt&inp=eigene&ew=6+3+8+1+5+2+7+4&st=999)

## The tree of calls

Every call of `quicksort` with at least one value is a box in a **tree**. The whole list is at the top, the two parts below it. The calls are numbered in the order in which they **start**.

In the example above the tree looks like this:

| Level | Calls (number: positions) |
|---|---|
| 1 | 1: 0–7 |
| 2 | 2: 0–2 · 5: 4–7 |
| 3 | 3: 0 · 4: 2 · 6: 4 · 7: 6–7 |
| 4 | 8: 6 |

The program also calls `quicksort` for **empty** parts, for example to the right of the 8 in call 7. Such calls end at once. They are **not counted**.

Every counted call puts **exactly one value** into its final place: the pivot, or the only value of its part. So for n values there are always **n calls**.

While a call is running, the calls above it are **waiting**. When call 8 is running, calls 1, 5 and 7 are waiting. The **whole left part** is finished first, then the right one begins.

In the view “Tree of calls” the lists are given. The list 5, 7, 8, 6, 4, 1, 3, 2 gives a tree with 6 levels.

[Call 6 and the waiting calls](?mode=baum&ti=random&tn=8&ts=1&tv=vor&tk=6) · [After the first split](?mode=baum&ti=random&tn=8&ts=1&tv=teil&tk=1) · [Tree of a sorted list](?mode=baum&ti=sorted&tn=7&tv=teil&tk=1)

## How much work is it?

We count **comparisons of two values**, not seconds. Checks such as `lo >= hi` do not count.

On each level of the tree every value is compared with a pivot at most once. So one level costs fewer than n comparisons. What matters is therefore **how many levels** the tree has.

### Best case

It is best if the pivot lands **in the middle** every time. Then the parts are halved. The number of levels grows like log₂ n, the **logarithm to base 2**: as often as you can halve n. The number of comparisons grows like n · log₂ n. We write **O(n · log n)**.

For 7 values there are 6 comparisons at the top and 2 in each of the two parts of three, so **10**.

### Worst case

It is worst if the pivot is the **smallest or largest** value of the part every time. Then one part is empty. The other is only one shorter. A chain with n levels appears:

$$ (n-1) + (n-2) + \dots + 1 = \frac{n \cdot (n-1)}{2} $$

That is as many comparisons as [Selection Sort](../selection-sort/) needs. The cost is **O(n²)**: it grows like the square of n.

With the last value as the pivot this happens, of all things, for a list that is **already sorted**.

### Average case

If different values are in **random order**, Quicksort needs about 1.39 · n · log₂ n comparisons on average. The formula holds for large n. For small n the true average is clearly lower. The table gives it.

| n | 7 | 15 | 31 | 127 | 1000 |
|---|---|---|---|---|---|
| best case | 10 | 34 | 98 | 642 | 7987 |
| on average (random) | 13.5 | 46.2 | 133.7 | 880.9 | 10,985.9 |
| worst case | 21 | 105 | 465 | 8001 | 499,500 |
| levels in the best case | 3 | 4 | 5 | 7 | 10 |

The average is much closer to the best case than to the worst. That is why Quicksort is usually fast.

[Worst case: 31 values, sorted](?mode=pivot&pi=sorted&pn=31&pr=letztes) · [Random order](?mode=pivot&pi=random&pn=31&ps=1&pr=letztes) · [127 values](?mode=pivot&pi=random&pn=127&ps=1&pr=letztes)

## The choice of the pivot

The pivot does not have to be the last value. With the other rules the chosen value is first swapped to the end. Then the same program runs. The simulation knows five rules:

| Rule | the pivot is … | bad for example for |
|---|---|---|
| last element | `f[hi]` | sorted lists and lists sorted in reverse |
| first element | `f[lo]` | sorted lists and lists sorted in reverse |
| middle element | the value in the middle of the part | specially built lists such as 1, 4, 6, 7, 2, 5, 3 |
| random element | any value of the part | no particular kind of list, but bad luck is possible |
| median of three | the middle one of the first, middle and last value | specially built lists; choosing costs comparisons |

The **median** is the value that is in the middle in order of size. For the list 3, 15, 20, 6, 11, 8, 16 the three values are 3, 6 and 16. The median is 6.

Comparisons for **31 values**:

| Input | last | first | middle | random | median of three |
|---|---|---|---|---|---|
| random | 117 | 143 | 137 | 141 | 142 |
| already sorted | 465 | 465 | 98 | 189 | 128 |
| sorted in reverse | 465 | 465 | 106 | 163 | 158 |
| almost sorted | 419 | 395 | 102 | 193 | 130 |
| only two different values | 270 | 257 | 283 | 283 | 375 |

With **many equal values** none of the five rules helps. Equal values are not smaller than the pivot, so they all stay on one side. If all values are equal, every part loses only the pivot. The rule “median of three” then even needs more than n · (n − 1) / 2 comparisons, because choosing counts too.

[List with the middle element](?mode=pivot&pi=sorted&pn=31&pr=mitte) · [Bad for the middle](?mode=schritt&inp=eigene&ew=1+4+6+7+2+5+3&rl=mitte&st=999) · [Many equal values](?mode=pivot&pi=duplicates&pn=63&ps=1&pr=median)

## Stability

An algorithm is **stable** if equal values keep their order. Quicksort in this form is **not stable**.

Example: 3a, 3b, 1, 2. The letters only keep track of the order; the numbers are compared.

1. The pivot is 2. The 1 is swapped with 3a: 1, 3b, 3a, 2.
2. Then the pivot swaps with 3b: 1, 2, 3a, 3b.
3. On the right 3a, 3b is split, the pivot is 3b. 3a is not smaller. The pivot swaps to the boundary: **3b, 3a**.

At the end the list is 1, 2, 3b, 3a. Swapping over long distances has exchanged the twins.

[Equal values: not stable](?mode=schritt&inp=eigene&ew=3+3+1+2&st=0)

## Extra memory

Quicksort sorts **in place**. It needs no second list as Merge Sort does. Only a few single variables are added.

But it does not work entirely without memory. The computer remembers the **waiting calls**. In a balanced tree there are about log₂ n of them. In the worst case there are up to **n**. For very long lists the program may then stop because the memory for the calls is full.

## Typical programming faults

Six faults are common. First think about what happens, then check.

1. **The second call of `quicksort` is missing.** [Fault 1](?mode=fehler&fb=haelfte)
2. **`p` instead of `p - 1`** in the first call. [Fault 2](?mode=fehler&fb=endlos)
3. **The last swap with the pivot is missing.** [Fault 3](?mode=fehler&fb=pivot)
4. **`k = k + 1` is missing.** [Fault 4](?mode=fehler&fb=grenze)
5. **`pivot = f[lo]`** instead of `f[hi]`. [Fault 5](?mode=fehler&fb=anfang)
6. **Comparison with `>`** instead of `<`. [Fault 6](?mode=fehler&fb=zeichen)

<details>
<summary>What happens in each case?</summary>

1. For 4, 3, 1, 2 the result is 1, 2, 4, 3. The right parts are never handled.
2. If the pivot is the largest value, `p = hi`. The left part is the whole list again. The calls never stop.
3. The pivot stays at the back. But the program takes the value at position `k` as finished. For 3, 1, 2 the result is 1, 3, 2.
4. The boundary stays at `lo`. The pivot lands at the very front. For 2, 1, 3 the result is 3, 1, 2.
5. The comparison uses the first value, but the last one is put down. For 2, 1, 3 the result is 1, 3, 2.
6. Now the larger values go to the front. The list is sorted in descending order.

</details>

Many faults only show for certain inputs. For the already sorted list 1, 2, 3, 4 the result looks right with faults 1 and 3. So test your program with several lists.

## What is Quicksort used for?

- For sorting **large lists in main memory**. It is fast on average and needs no second list.
- In **libraries**. Built-in sorting functions often use refined versions of it.
- For **finding** a particular value, for example the fifth smallest. After splitting you only have to search on in **one** part.

If the order of equal entries should be kept, [Merge Sort](../merge-sort/) is the better choice. The simple methods [Bubble Sort](../bubble-sort/) and [Insertion Sort](../insertion-sort/) are only suited to short or almost sorted lists. You can compare several algorithms in [Comparing sorting algorithms](../sorting/).

## How to use the simulation

Choose one of six topics under **View** at the top:

- **Split yourself:** for every card, tap the matching area. Once or for the whole list. [Try it](?mode=selbst&hw=ganz&hn=6&hs=2)
- **Step by step:** tree of parts, boundary, program line and counters. You can enter your own numbers and use all five pivot rules. [Try it](?mode=schritt&inp=random&n=8&sd=2&st=0)
- **Tree of calls:** tap a call and see its part, pivot and waiting calls. [Try it](?mode=baum&ti=random&tn=8&ts=1&tv=vor&tk=1)
- **Choice of pivot:** the shape of the tree for 15 to 127 values and all rules compared. [Try it](?mode=pivot&pi=nearly&pn=63&ps=1&pr=letztes)
- **Find the fault:** read the program, predict the result and tap it. [Try it](?mode=fehler&fb=haelfte)
- **Practice:** 10 kinds of tasks on two levels, one of them for repairing. [Try it](?mode=ueben&qn=1)

## Typical misconceptions

| Idea | What is right | Disproved in |
|---|---|---|
| “After splitting the list is sorted.” | Only the pivot is fixed. Both sides are still unordered. | [Split yourself](?mode=selbst&hw=teil&hn=7&hs=1) |
| “The pivot is always the middle value.” | A rule decides which value becomes the pivot. Here it is the last one, and it can land at the edge. | [Sorted list as a tree](?mode=baum&ti=sorted&tn=7&tv=teil&tk=1) |
| “A sorted list is the easiest case.” | With the last value as the pivot it is the worst case. | [Already sorted](?mode=pivot&pi=sorted&pn=31&pr=letztes) |
| “Quicksort is always faster than all others.” | With many equal values every rule needs very many comparisons. | [Many equal values](?mode=pivot&pi=duplicates&pn=63&ps=1&pr=letztes) |
| “Equal values keep their order.” | Swapping can make twins change places. | [3, 3, 1, 2](?mode=schritt&inp=eigene&ew=3+3+1+2&st=999) |

## Tasks

Think first. Then open the link and check. If the results are hidden, tap “Reveal” under “Results”.

**Basic level**

**1. Split once.** Split 2, 8, 5, 1, 9, 3, 6 around the last value. What does the list look like afterwards? [Check](?mode=schritt&inp=eigene&ew=2+8+5+1+9+3+6&st=0&_hide=1)

<details>
<summary>Solution</summary>

2, 5, 1 and 3 are smaller than 6. After splitting the list is **2, 5, 1, 3, 6, 8, 9**. That took 6 comparisons.

</details>

**2. Where does the pivot land?** At which position is the pivot after the first split of 4, 1, 3, 9, 2? The first position is 0. [Check](?mode=schritt&inp=eigene&ew=4+1+3+9+2&st=0&_hide=1)

<details>
<summary>Solution</summary>

Only 1 is smaller than the pivot 2. So the pivot is at **position 1**.

</details>

**3. Comparisons.** A part has 20 values. How many comparisons does splitting take? [Try it with 7 cards](?mode=selbst&hw=teil&hn=7&hs=1&_hide=1)

<details>
<summary>Solution</summary>

Every value except the pivot is compared once: **19 comparisons**.

</details>

**4. Equal.** In a list one card has the same value as the pivot. Which area does it go to? [Go to the task](?mode=selbst&hw=teil&hn=7&hs=3&_hide=1)

<details>
<summary>Solution</summary>

Into the area **“not smaller”**. Only values with `f[i] < pivot` go to the front.

</details>

**5. Counting calls.** How many calls with at least one value are there for 5, 9, 1, 7, 3? [Check](?mode=schritt&inp=eigene&ew=5+9+1+7+3&st=0&_hide=1)

<details>
<summary>Solution</summary>

**5 calls**, because each one fixes exactly one value.

</details>

**6. Median of three.** The rule is “median of three”. Which value becomes the pivot for the list in the task? [Go to the task](?mode=ueben&qn=5&_hide=1)

<details>
<summary>Solution</summary>

The first value is 3, the middle one 6, the last one 16. The median is **6**.

</details>

**Advanced level**

**7. All by hand.** How many comparisons does Quicksort need in total for the list in the task? The pivot is always the last value. [Go to the task](?mode=ueben&qn=7&_hide=1)

<details>
<summary>Solution</summary>

The list is 4, 8, 13, 18, 10. First split: 4 comparisons, then 4, 8, 10, 18, 13. Left 4, 8: 1 comparison. Right 18, 13: 1 comparison. Together **6**.

</details>

**8. Already sorted.** How many comparisons and how many levels are there for 12 already sorted values with the last value as the pivot? [Check](?mode=schritt&inp=sorted&n=12&rl=letztes&st=0&_hide=1)

<details>
<summary>Solution</summary>

Every part loses only the pivot: 11 + 10 + … + 1 = 12 · 11 / 2 = **66 comparisons** on **12 levels**.

</details>

**9. Middle instead of end.** 31 sorted values, the pivot is the middle element. How many comparisons are there? [Check](?mode=pivot&pi=sorted&pn=31&pr=mitte&_hide=1)

<details>
<summary>Solution</summary>

The pivot halves exactly: 30 + 2 · 14 + 4 · 6 + 8 · 2 = **98 comparisons** on 5 levels. With the last element it would be 465.

</details>

**10. Stable?** What becomes of 3a, 3b, 1, 2? [Check](?mode=schritt&inp=eigene&ew=3+3+1+2&st=0&_hide=1)

<details>
<summary>Solution</summary>

It becomes **1, 2, 3b, 3a**. The numbers are sorted, but the twins have swapped places. The algorithm is not stable.

</details>

**11. Predicting a fault.** The line `k = k + 1` is missing. What becomes of 2, 1, 3? [To the program](?mode=fehler&fb=grenze&_hide=1)

<details>
<summary>Solution</summary>

The result is **3, 1, 2**. The boundary stays at `lo`, and the pivot 3 goes to position 0.

</details>

**12. Repair.** The function should sort in ascending order but has faults. Find and repair them. [Go to the task](?mode=ueben&qn=10&_hide=1)

<details>
<summary>Solution</summary>

The first call ends at `p - 1`, not at `p`. Values with `<` go to the front, not with `>`. The line `return k` was correct.

</details>

## Unplugged: splitting with people

Seven people each draw a number card and stand in a row. The last person is the pivot. All the others step forward one after another and compare their number. Whoever is smaller goes to the left, otherwise to the right. Then the pivot stands in between and stays there.

Now both groups carry on in the same way. One person counts the comparisons. Play it again with a row that is already sorted and compare the numbers.

## Limits of the model

- Shown is the splitting with one boundary `k` (after **Lomuto**). There are other ways. The one after **Hoare** lets two pointers run towards each other from both ends. Another one forms **three areas** (smaller, equal, larger) and therefore copes well with many equal values.
- Only comparisons are counted, no swaps and no times.
- The choice “random element” is repeatable in the simulation: the same list always gives the same run.
- The simulation only sorts whole numbers. You can enter at most 12 numbers of your own, the tree of calls shows at most 10 values, the choice of pivot up to 127.
- “Only two different values” is the input “many equal values” of the view “Choice of pivot”.
- Libraries often switch to Insertion Sort for short parts and treat equal values separately. They also protect themselves against the worst case. This is not shown here.
- The teaching language is similar to Python but is only a small part of it.

## For teachers

**Use:** intended for grades 11 to 13. The card game and splitting by hand suit an introduction. The tree of calls, the choice of pivot and fault finding suit a deeper treatment.

**Link to educational standards (draft, still to be checked):** the simulation supports applying divide and conquer, tracing recursive calls, justifying best and worst case, comparing algorithms and testing programs.

**Lesson plan:** card game, then “Split yourself” (tasks 1 to 4). Next the program and the tree (5, 7). Then the choice of pivot and the cost (6, 8, 9). Finally stability and faults (10 to 12).

**Differentiation:** groups with little prior knowledge work with cards and the view “Split yourself”. Fast groups build a list of their own that is bad for the rule “middle element”.

**Key sentence:** Quicksort splits around a pivot and sorts both parts the same way. Good pivots give about n · log₂ n comparisons, bad ones about n² / 2.
