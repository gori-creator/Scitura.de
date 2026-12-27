---
description: "Understanding Merge Sort: divide and conquer, merging two sorted piles, the tree of calls, cost n · log₂ n, stability, programming faults, tasks."
---

## Two sorted piles

In front of you are two piles of cards. Each is already **sorted**, with the smallest card on top. Your job is to turn them into **one** sorted pile.

You do not have to search all the cards. The smallest card is on top of the left pile or on top of the right one. You compare only these two and put the smaller one aside. Then you start again.

This way of combining is called **merging**. It gives **Merge Sort** its name.

[Merge yourself: two piles with 6 cards](?mode=selbst&hw=stapel&hn=6&hs=1)

## The rule of merging

1. Look at the front card of both sorted parts.
2. Take the **smaller** one and add it to the end of the new list.
3. If both are equal, take the **left** one.
4. Repeat until one part is empty.
5. Add the rest of the other part. You need no more comparisons for that.

Every comparison places exactly one card. So for two parts with n values in total there are **at most n − 1 comparisons**.

The rule only works if **both parts are sorted**. Otherwise a smaller card might be hiding further back.

## Divide and conquer

Where do the sorted parts come from? Merge Sort turns one task into smaller tasks of the same kind:

1. **Divide:** the list is split in the middle.
2. **Solve:** each half is sorted with Merge Sort. This is [recursion](../../algorithms-programming/recursion/): the function calls itself.
3. **Combine:** the two sorted halves are merged.

The splitting goes on until a part has only **one** value. A single value is always sorted. This idea is called **divide and conquer**.

Splitting changes no order. **Values are only put in order when they are merged.**

## The program

The numbers are stored in a list (also called an **array**). The index counts **from 0**. `lo` is the first and `hi` the last position of the part. The first call is `merge_sort(f, 0, len(f) - 1)`.

```
def merge_sort(f, lo, hi):
    if lo >= hi:
        return
    mid = (lo + hi) // 2
    merge_sort(f, lo, mid)
    merge_sort(f, mid + 1, hi)
    merge(f, lo, mid, hi)
```

Line by line:

- `if lo >= hi:` and `return` – The part has at most one value. It is done. This is the **base case**.
- `mid = (lo + hi) // 2` – The middle. `//` divides and rounds down.
- `merge_sort(f, lo, mid)` – first sort the left half.
- `merge_sort(f, mid + 1, hi)` – then the right half.
- `merge(f, lo, mid, hi)` – finally merge both.

With an odd number of values the left half is one larger.

```
def merge(f, lo, mid, hi):
    c = []
    i = lo
    k = mid + 1
    while i <= mid and k <= hi:
        if f[i] <= f[k]:
            c.append(f[i])
            i = i + 1
        else:
            c.append(f[k])
            k = k + 1
    while i <= mid:
        c.append(f[i])
        i = i + 1
    while k <= hi:
        c.append(f[k])
        k = k + 1
    for t in range(len(c)):
        f[lo + t] = c[t]
```

Line by line:

- `c = []` – the new list, still empty.
- `i = lo` and `k = mid + 1` – pointers to the front card on the left and on the right.
- `while i <= mid and k <= hi:` – while **both** parts still have values.
- `if f[i] <= f[k]:` – the only comparison of two values.
- `c.append(f[i])` and `i = i + 1` – take the left value and move the left pointer on.
- `else:` – otherwise it is the turn of the right value, and `k` moves on.
- The next two loops add the **rest**. At most one of them has anything to do.
- `for t in range(len(c)):` and `f[lo + t] = c[t]` – `c` is copied back to the right place in `f`.

[Step by step from the start](?mode=schritt&inp=eigene&ew=6+3+8+1+5+2+7+4&st=0) · [The first comparison](?mode=schritt&inp=eigene&ew=6+3+8+1+5+2+7+4&st=6)

### Why a new list c?

Suppose `merge` wrote straight into `f`. The left half is 3, 6, the right one 1, 8. First the 1 would go to position 0. But the 3 is still there, and it is still needed. It would be lost.

That is why `merge` collects everything in `c` and copies it back only at the end.

## An example by hand

The list is 6, 3, 8, 1, 5, 2, 7, 4.

**All merges** in the order of the program:

| No. | left part | right part | result | comparisons |
|---|---|---|---|---|
| 1 | 6 | 3 | 3, 6 | 1 |
| 2 | 8 | 1 | 1, 8 | 1 |
| 3 | 3, 6 | 1, 8 | 1, 3, 6, 8 | 3 |
| 4 | 5 | 2 | 2, 5 | 1 |
| 5 | 7 | 4 | 4, 7 | 1 |
| 6 | 2, 5 | 4, 7 | 2, 4, 5, 7 | 3 |
| 7 | 1, 3, 6, 8 | 2, 4, 5, 7 | 1, 2, 3, 4, 5, 6, 7, 8 | 7 |

That is **17 comparisons** in total. There cannot be more for 8 values.

**The last merge** comparison by comparison:

| Comparison | front left | front right | taken | new list c |
|---|---|---|---|---|
| 1 | 1 | 2 | 1 (left) | 1 |
| 2 | 3 | 2 | 2 (right) | 1, 2 |
| 3 | 3 | 4 | 3 (left) | 1, 2, 3 |
| 4 | 6 | 4 | 4 (right) | 1, 2, 3, 4 |
| 5 | 6 | 5 | 5 (right) | 1, 2, 3, 4, 5 |
| 6 | 6 | 7 | 6 (left) | 1, 2, 3, 4, 5, 6 |
| 7 | 8 | 7 | 7 (right) | 1, 2, 3, 4, 5, 6, 7 |

Now the right part is empty. The 8 is added **without a comparison**.

[The left half is sorted](?mode=schritt&inp=eigene&ew=6+3+8+1+5+2+7+4&st=19) · [The last merge begins](?mode=schritt&inp=eigene&ew=6+3+8+1+5+2+7+4&st=38) · [The finished result](?mode=schritt&inp=eigene&ew=6+3+8+1+5+2+7+4&st=999)

## The tree of calls

Every call of `merge_sort` is a box in a **tree**. The whole list is at the top, the halves below it and the single values at the bottom. The calls are numbered in the order in which they **start**.

For 8 values this gives:

| Level | Calls (number: positions) |
|---|---|
| 1 | 1: 0–7 |
| 2 | 2: 0–3 · 9: 4–7 |
| 3 | 3: 0–1 · 6: 2–3 · 10: 4–5 · 13: 6–7 |
| 4 | 4, 5, 7, 8, 11, 12, 14, 15: one value each |

The numbers show that the **whole left half** is finished first, then the right one. The parts are not handled at the same time.

While a call is running, the calls above it are **waiting**. When call 5 is running, calls 1, 2 and 3 are waiting.

[Call 5 and the waiting calls](?mode=baum&tn=8&ts=1&tv=vor&tk=5) · [Values after returning](?mode=baum&tn=8&ts=1&tv=nach&tk=2) · [11 values](?mode=baum&tn=11&ts=2&tv=vor&tk=1)

For n values there are **2n − 1 calls**: n calls with only one value and **n − 1 calls that merge**. For 8 values that is 15 calls and 7 merges.

## How much work is it?

We count **comparisons of two values**, not seconds. Checks such as `i <= mid` do not count.

### Levels times width

On each level of the tree every value is merged at most once. So one level costs **fewer than n comparisons**.

How many levels are there? As often as you can halve n until only one value is left. For 8 values that is 3 times, for 16 values 4 times, for 1024 values 10 times. This number is called the **logarithm to base 2**, log₂ n for short.

In total there are at most about

$$ n \cdot \log_2 n $$

comparisons. We say that Merge Sort has a cost of **O(n · log n)**.

For 8 values the tree has 4 levels. But merging only happens on 3 of them. The single values are at the bottom.

### At least and at most

Merging parts with a and b values takes at most a + b − 1 comparisons. The smallest number is reached when one part is empty early: min(a, b).

| n | 8 | 16 | 100 | 1000 |
|---|---|---|---|---|
| Merge Sort, at least | 12 | 32 | 316 | 4932 |
| Merge Sort, at most | 17 | 49 | 573 | 8977 |
| Merge Sort, already sorted | 12 | 32 | 356 | 5044 |
| Selection Sort | 28 | 120 | 4950 | 499,500 |

For 1000 values [Selection Sort](../selection-sort/) needs more than 50 times as many comparisons.

**Already sorted lists** are not free. Merge Sort still splits and merges everything. It only needs about half as many comparisons as the maximum. [Insertion Sort](../insertion-sort/) would manage with n − 1 comparisons here.

[16 random values](?mode=aufwand&ak=random&an=16&as=1) · [16 values, already sorted](?mode=aufwand&ak=sorted&an=16) · [32 values, reversed](?mode=aufwand&ak=reversed&an=32)

## Stability

An algorithm is **stable** if equal values keep their order. Merge Sort is **stable**.

The reason is the sign `<=`. If the front values are equal, `f[i] <= f[k]` is true. Then the **left** one comes first. It was further left before as well.

Example: 3a, 5, 3b, 1 becomes 1, 3a, 3b, 5. The letters only keep track of the order; the numbers are compared.

[Piles with equal cards](?mode=selbst&hw=stapel&hn=6&hs=3) · [3, 5, 3, 1 step by step](?mode=schritt&inp=eigene&ew=3+5+3+1&st=0)

## Extra memory

Besides the list `f`, Merge Sort needs the list `c`. In the last merge it holds **all n values** a second time. The computer also remembers the waiting calls, which are only about log₂ n.

Bubble Sort, Selection Sort and Insertion Sort, on the other hand, need only a few single variables. So Merge Sort trades memory for time.

You find the comparison of all five algorithms in [Comparing sorting algorithms](../sorting/). There you can also follow [Bubble Sort](../bubble-sort/).

## Typical programming faults

Six faults are common. First think about what happens, then check.

1. **The call of `merge` is missing.** [Fault 1](?mode=fehler&fb=mischen)
2. **The second call of `merge_sort` is missing.** [Fault 2](?mode=fehler&fb=haelfte)
3. **`mid` instead of `mid + 1`** in the second call. [Fault 3](?mode=fehler&fb=endlos)
4. **The loop for the left rest is missing.** [Fault 4](?mode=fehler&fb=rest)
5. **`f[t]` instead of `f[lo + t]`.** [Fault 5](?mode=fehler&fb=ablage)
6. **Comparison with `<`** instead of `<=`. [Fault 6](?mode=fehler&fb=gleich)

<details>
<summary>What happens in each case?</summary>

1. The list stays as it was. Splitting alone orders nothing.
2. The right halves stay unsorted. They are merged anyway, but the result is often wrong.
3. For two values `mid = lo`. The right part is then the same one again. The calls never stop.
4. Values left over on the left never get into `c`. Instead, other values appear twice in the list.
5. All parts are stored at the very front. Values that are still needed there get overwritten.
6. The numbers are sorted, but for a tie the right value comes first. The algorithm is no longer stable.

</details>

Many faults only show for certain inputs. For the already sorted list 1, 2, 3, 4 the result looks right with faults 1, 2, 4 and 6. So test your program with several lists.

## What is Merge Sort used for?

- For **large amounts of data**. The cost stays in the order of n · log₂ n for every input.
- When the order of equal entries should be **kept**, for example when sorting a list by two features.
- For data that **does not fit into main memory**. Sorted pieces are read one after another and merged.
- In **libraries**. Some built-in sorting functions are based on Merge Sort and switch to [Insertion Sort](../insertion-sort/) for short parts.

Another fast algorithm is [Quicksort](../quicksort/). It splits in a different way and needs no second list.

## How to use the simulation

Choose one of six topics under **View** at the top:

- **Merge yourself:** tap the pile whose card comes next. Two piles or the whole list. [Try it](?mode=selbst&hw=ganz&hn=7&hs=1)
- **Step by step:** tree of parts, current part, program line and counters. You can enter your own numbers. [Try it](?mode=schritt&inp=reversed&n=6&st=0)
- **Tree of calls:** tap a call and see its bounds, the middle and the waiting calls. [Try it](?mode=baum&tn=8&ts=1&tv=vor&tk=1)
- **Cost:** every row is a level. The curves show Merge Sort against Selection Sort. [Try it](?mode=aufwand&ak=random&an=16&as=1)
- **Find the fault:** read the program, predict the result and tap it. [Try it](?mode=fehler&fb=rest)
- **Practice:** 10 kinds of tasks on two levels, one of them for repairing. [Try it](?mode=ueben&qn=1)

## Typical misconceptions

| Idea | What is right | Disproved in |
|---|---|---|
| “Halving already sorts.” | Splitting changes no order. Values are put in order when merging. | [Values at the call](?mode=baum&tn=8&ts=1&tv=vor&tk=3) |
| “All parts are handled at the same time.” | The left half is finished completely first, then the right one. | [Numbers of the calls](?mode=baum&tn=8&ts=1&tv=vor&tk=9) |
| “When merging you have to search all cards.” | Only the two front cards count. | [Merge yourself](?mode=selbst&hw=stapel&hn=6&hs=1) |
| “Sorted lists cost Merge Sort almost nothing.” | About half as many comparisons remain. | [Already sorted](?mode=aufwand&ak=sorted&an=16) |
| “`<` or `<=` makes no difference.” | With `<` a value overtakes its twin. | [Comparison with <](?mode=fehler&fb=gleich) |

## Tasks

Think first. Then open the link and check. If the results are hidden, tap “Reveal” under “Results”.

**Basic level**

**1. Two piles.** Merge 10, 14, 19 and 4, 22, 24. How many comparisons do you need? [Go to the task](?mode=selbst&hw=stapel&hn=6&hs=1&_hide=1)

<details>
<summary>Solution</summary>

**4 comparisons:** 4, 10, 14 and 19 are taken one after another. Then the left pile is empty. 22 and 24 follow without a comparison.

</details>

**2. The middle.** The first call for 11 values is `merge_sort(f, 0, 10)`. What is `mid`, and how many values does each half have? [Check](?mode=baum&tn=11&ts=1&tv=vor&tk=1&_hide=1)

<details>
<summary>Solution</summary>

`mid = (0 + 10) // 2 = 5`. The left half is positions 0 to 5, so **6 values**. The right half is positions 6 to 10, so **5 values**.

</details>

**3. Before the last merge.** What does the list 9, 2, 7, 4, 8, 1 look like once both halves are sorted? [Check](?mode=schritt&inp=eigene&ew=9+2+7+4+8+1&st=0&_hide=1)

<details>
<summary>Solution</summary>

The left half 9, 2, 7 becomes 2, 7, 9 and the right half 4, 8, 1 becomes 1, 4, 8. The list is **2, 7, 9, 1, 4, 8**.

</details>

**4. Counting calls.** How many calls of `merge_sort` are there for 11 values, and how often is there a merge? [Check](?mode=baum&tn=11&ts=1&tv=vor&tk=1&_hide=1)

<details>
<summary>Solution</summary>

2 · 11 − 1 = **21 calls** and 11 − 1 = **10 merges**.

</details>

**5. Smallest and largest.** A part with 5 values and a part with 4 values are merged. How many comparisons are there at least and at most? [Check with the last merge](?mode=schritt&inp=eigene&ew=5+6+7+8+9+1+2+3+4&st=0&_hide=1)

<details>
<summary>Solution</summary>

At least **4** (the smaller part is empty first), at most **8** (9 − 1). In the linked list the last merge takes exactly 4.

</details>

**6. Levels.** On how many levels is there merging for 1024 values? [Try it with 16 values](?mode=aufwand&ak=random&an=16&as=1&_hide=1)

<details>
<summary>Solution</summary>

1024 = 2¹⁰. You can halve 10 times, so there is merging on **10 levels**.

</details>

**Advanced level**

**7. All by hand.** How many comparisons does Merge Sort need for 4, 7, 2, 6, 1? [Check](?mode=schritt&inp=eigene&ew=4+7+2+6+1&st=0&_hide=1)

<details>
<summary>Solution</summary>

Left part 4, 7, 2: 2 comparisons. Right part 6, 1: 1 comparison. Last merge of 2, 4, 7 with 1, 6: 4 comparisons. Together **7**.

</details>

**8. Numbers.** For 8 values, what number does the call `merge_sort(f, 4, 5)` have, and which calls are waiting for it? Then tap its box to check. [Check](?mode=baum&tn=8&ts=1&tv=vor&tk=1&_hide=1)

<details>
<summary>Solution</summary>

It has number **10**. Calls **1** (0–7) and **9** (4–7) are waiting. The left half with calls 2 to 8 is already finished.

</details>

**9. Already sorted.** How many comparisons does Merge Sort need for 16 already sorted values, and how many would it be at most? [Check](?mode=aufwand&ak=sorted&an=16&_hide=1)

<details>
<summary>Solution</summary>

On each level every merge takes as many comparisons as half its length: 4 · 8 = **32**. At most it would be 15 + 14 + 12 + 8 = **49**.

</details>

**10. Twice as many.** For 1000 values there are at most 8977 comparisons. Roughly how many are there for 2000? [Check with the curves](?mode=aufwand&ak=random&an=32&as=1&_hide=1)

<details>
<summary>Solution</summary>

A little more than twice as many: each level is twice as wide, and one level is added. It is at most **19,953**. With Selection Sort it would be about four times as many.

</details>

**11. Equal values.** The program says `f[i] < f[k]`. What becomes of 2a, 1, 2b? [To the program](?mode=fehler&fb=gleich&_hide=1)

<details>
<summary>Solution</summary>

It becomes **1, 2b, 2a**. The numbers are sorted, but the two twos have swapped places. With `<=`, 2a would stay in front.

</details>

**12. Repair.** The function should sort in ascending order but has faults. Find and repair them. [Go to the task](?mode=ueben&qn=10&_hide=1)

<details>
<summary>Solution</summary>

The second call has to start at `mid + 1`, not at `hi`. The values are written back to `f[lo + t]`, not to `f[t]`. The comparison `<=` was correct.

</details>

## Unplugged: merging as a group

Eight people each draw a number card and stand in a row. Split the row in the middle, then again, until everyone stands alone. Now two neighbouring groups merge each time: only the two at the front show their cards, and the smaller one moves into the new row. One person counts the comparisons.

Play it again with a row that is already sorted. Compare the numbers.

## Limits of the model

- The simulation only sorts whole numbers. You can enter at most 12 numbers of your own; “Cost” takes at most 32 values and the tree at most 16.
- It counts comparisons, not times. Copying into `c` and back costs time in reality too.
- Real libraries often switch to Insertion Sort for short parts and use sections that are already sorted. This is not shown here.
- There is also a variant without recursion that merges longer and longer pieces from the bottom up. It is not shown here.
- The teaching language is similar to Python but is only a small part of it.

## For teachers

**Use:** intended for grades 11 to 13. The card game and merging suit an introduction. The tree of calls, cost and fault finding suit a deeper treatment.

**Link to educational standards (draft, still to be checked):** the simulation supports applying divide and conquer, tracing recursive calls, justifying the cost, comparing algorithms and testing programs.

**Lesson plan:** card game, then “Merge yourself” (task 1). Next the program and the middle (2, 3). Then the tree (4, 8) and the cost (5, 6, 9, 10). Finally stability and faults (11, 12).

**Differentiation:** groups with little prior knowledge work with cards and the view “Merge yourself”. Fast groups justify why every level needs fewer than n comparisons.

**Key sentence:** Merge Sort halves, sorts the halves and merges them. About log₂ n levels with at most n comparisons each.
