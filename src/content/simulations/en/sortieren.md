---
description: "Comparing Bubble Sort, Selection Sort, Insertion Sort, Merge Sort and Quicksort: a race on the same data, the cost over n, best and worst case, stability, memory and fitting algorithms for everyday cases, with practice tasks."
---

## What is it about?

A deck of cards, a list of marks, the contacts in your phone: things get **sorted** all the time. A computer cannot "see at a glance" which number is the smallest. It may only ever **compare two values** and then do something: swap, shift or nothing. A **sorting algorithm** is a rule that turns these small steps into a sorted array.

The numbers sit in an **array** (also called a field or list). Every position has an index; in the Python-like teaching language used on this page the index **starts at 0**: `f[0]` is the first element. Some textbooks and structograms count from 1 – that is just a different notation.

### The five methods in brief

| Method | Idea | Moves by |
|---|---|---|
| **Bubble Sort** | Compare neighbours from left to right and swap them if they are in the wrong order. The largest element "bubbles up" to the right. | swapping |
| **Selection Sort** | Find the smallest element in the rest and swap it to the front. | swapping (rarely) |
| **Insertion Sort** | Push each element into the already sorted left part at the right place, like arranging cards in your hand. | shifting |
| **Merge Sort** | Halve the list again and again, then merge two sorted parts at a time into a new list. | placing into a new list |
| **Quicksort** | Choose one value as the **pivot**, smaller values to the front, the rest to the back, then sort both sides in the same way. | swapping |

All five sort correctly, but they do very different **amounts of work**. Two things are counted:

- **Comparisons:** how often two values are compared (`f[j] > f[j + 1]`). Loop conditions such as `j >= 0` are not counted.
- **Moves:** swaps (two positions exchange their values) or shifts (a value moves one position along). In Merge Sort every placement into the new list counts.

The simulation counts steps, **not time**: measured times depend on the device, counted steps do not.

### Bubble Sort: with and without early exit

There are two common versions of Bubble Sort, and the simulation always says which one is running:

- **Without early exit:** there are always n − 1 passes. The range shrinks by one position per pass because the largest elements are already in place at the end.
- **With early exit:** if a pass swaps nothing, everything is sorted and the method stops (flag `swapped`).

```
def bubble_sort(f):
  n = len(f)
  for i in range(n - 1):
    for j in range(n - 1 - i):
      if f[j] > f[j + 1]:
        f[j], f[j + 1] = f[j + 1], f[j]
```

Every algorithm has its own simulation with the program, its own views and typical programming faults: [Bubble Sort](../bubble-sort/), [Selection Sort](../selection-sort/), [Insertion Sort](../insertion-sort/), [Merge Sort](../merge-sort/) and [Quicksort](../quicksort/). This one is about the comparison.

### How many comparisons?

The first pass makes n − 1 comparisons, the second n − 2, and so on, the last one 1. That gives

$$ (n-1) + (n-2) + \dots + 1 = \frac{n(n-1)}{2}. $$

For n = 5 that is 4 + 3 + 2 + 1 = 10 comparisons. For Bubble Sort without early exit and for Selection Sort this number is **always** the same, however the numbers are arranged. When n doubles, it grows to about **four times**: this is called **quadratic growth**.

The number of swaps depends on the **inversions**: an inversion is a pair in the wrong order (larger on the left). Every swap of two neighbours removes exactly one inversion, and so does every shift in Insertion Sort.

### Best, random, worst

Number of comparisons:

- **Best (already sorted):** Bubble Sort without early exit n(n−1)/2; Bubble Sort with early exit n − 1; Selection Sort n(n−1)/2; Insertion Sort n − 1.
- **Random:** Bubble Sort without early exit n(n−1)/2; with early exit a bit fewer; Selection Sort n(n−1)/2; Insertion Sort about a quarter of n².
- **Worst (reversed):** n(n−1)/2 for all four versions.

### Faster than quadratic: splitting helps

Merge Sort halves the list until only single values are left. For n = 8 this works 3 times (8 → 4 → 2 → 1), for n = 1000 about 10 times. Each of these levels needs fewer than n comparisons. Altogether the cost grows like **n · log n**, much more slowly than n². Quicksort achieves this too if the pivot splits the list well.

Counted comparisons for 1000 values (Quicksort takes the last value as pivot):

| Algorithm | already sorted | random | reversed |
|---|---|---|---|
| Bubble Sort with early exit | 999 | 499,035 | 499,500 |
| Selection Sort | 499,500 | 499,500 | 499,500 |
| Insertion Sort | 999 | 251,503 | 499,500 |
| Merge Sort | 5044 | 8707 | 4932 |
| Quicksort | 499,500 | 10,596 | 499,500 |

No algorithm always wins: on sorted data Insertion Sort is ahead, on random data Merge Sort. For Quicksort a different choice of pivot helps, for example a random element.

Big-O notation (for example $O(n^2)$) is an **upper bound for the growth**, not an exact number of steps: "quadratic" does not mean "exactly n² steps".

### Stability and memory

A method is **stable** if equal values keep their original order. This matters when you sort by one property and then by a second one. With the strict comparisons used here (`>` and `<`), Bubble Sort, Insertion Sort and Merge Sort are stable. Selection Sort and Quicksort are not, because they swap over long distances.

Bubble Sort, Selection Sort and Insertion Sort sort inside the list itself and need only a few variables. Merge Sort needs a **second list**. Quicksort does without one, but it has to remember the calls that are still open.

### Limits of the simulation

- Only **numbers** are sorted, at most 32. Counting alone also works for 1000. Real programs sort millions of entries; Bubble Sort, Selection Sort and Insertion Sort are too slow for that.
- The value "random" in the cost chart is the mean over 20 fixed random arrays, not a mathematical expectation.
- One comparison counts as one step, however large the numbers are.
- The code is written in a Python-like teaching language; it is not executed – the simulation runs the method itself.

## Try it out

- [Five elements in reverse, Bubble Sort](?mode=schritt&alg=bubble&inp=reversed&n=5): 10 comparisons and 10 swaps. Follow the highlighted code line.
- [Insertion Sort, twelve elements](?mode=schritt&alg=insertion&inp=random&n=12&sd=3): watch the dashed box "sorted so far".
- [Bubble Sort without early exit, already sorted](?mode=schritt&alg=bubble&inp=sorted&n=8): nothing is swapped, but all 28 comparisons are made.
- [Bubble Sort with early exit, already sorted](?mode=schritt&alg=bubblestop&inp=sorted&n=8): after 7 comparisons it is over.
- [Selection Sort, already sorted](?mode=schritt&alg=selection&inp=sorted&n=8): presorted data does not help here.
- [Equal values with origin letters](?mode=schritt&alg=selection&inp=duplicates&n=7&sd=7&tg=1): the letters show that the order of equal values gets mixed up. Try the same with [insertion](?mode=schritt&alg=insertion&inp=duplicates&n=7&sd=7&tg=1).
- [Sort it yourself, six elements](?mode=selbst&inp=random&ns=6&sd=4): tap two elements, then "Swap". How far do you get with few moves?
- [Race, 16 random elements](?mode=rennen&inp=random&n=16&sd=1&stop=0&sp=3): who finishes first, who swaps least?
- [Race, already sorted, Bubble Sort with early exit](?mode=rennen&inp=sorted&n=16&stop=1&sp=3): now two methods share first place.
- [Cost: all five, random](?mode=kurven&ca=random&n=16): for small n the curves are close together, for 1000 values far apart.
- [Cost: all five, already sorted](?mode=kurven&ca=sorted&n=16&av=quick): which curve has moved up? Then change the pivot.
- [Properties compared](?mode=eigen): tap a cell and read the reason. [As a puzzle](?mode=eigen&eg=1) you fill in the table yourself.
- [Which algorithm fits?](?mode=fall): eight everyday cases, from a card game to a robot arm.
- [Cost: Selection Sort](?mode=aufwand&alg=selection&mt=comparisons&n=16): all three curves coincide.
- [Cost: Insertion Sort, guess first](?mode=aufwand&alg=insertion&mt=comparisons&n=16&ca=reversed&vp=1): type a number, then "Check and reveal".
- [Practice](?mode=ueben&qn=1): eighteen kinds of tasks at basic and advanced level. From [task 13](?mode=ueben&qn=13) on you compare all five algorithms.

## Tasks

**Basic level**

**1. Five cards.** Five cards lie in the order 5, 4, 3, 2, 1. How many comparisons and how many swaps does Bubble Sort without early exit need? Guess first, then [look it up](?mode=schritt&alg=bubble&inp=reversed&n=5).

<details>
<summary>Solution</summary>

Comparisons: 4 + 3 + 2 + 1 = 10. Every pair is in the wrong order, so there are 10 inversions and therefore 10 swaps.

</details>

**2. After the first pass.** The array 5, 1, 3, 2, 4 is sorted with Bubble Sort. What does it look like after the first pass? [To check](?mode=schritt&alg=bubble&inp=random&n=5&sd=1)

<details>
<summary>Solution</summary>

The pair 5, 1 is swapped, then 5, 3, then 5, 2, then 5, 4: the 5 travels all the way to the right. Result: 1, 3, 2, 4, 5. That took 4 comparisons and 4 swaps.

</details>

**3. Sorted and still work.** An already sorted array of 8 elements is sorted with Bubble Sort without and with early exit. How many comparisons are there each time? [Without](?mode=schritt&alg=bubble&inp=sorted&n=8), [with early exit](?mode=schritt&alg=bubblestop&inp=sorted&n=8)

<details>
<summary>Solution</summary>

Without early exit: 7 + 6 + … + 1 = 28 comparisons, although there is nothing to do. With early exit: the first pass (7 comparisons) swaps nothing, then the method stops: 7 comparisons.

</details>

**4. Always the same.** How many comparisons does Selection Sort need for 5 elements that are already sorted? And for 5 elements in reverse order?

<details>
<summary>Solution</summary>

10 in both cases. In every pass the method searches the whole rest for the minimum (4 + 3 + 2 + 1 comparisons) and cannot take a shortcut. The order of the input only changes the number of swaps.

</details>

**5. Sort it yourself.** Sort the [array 3, 2, 5, 6, 4, 1](?mode=selbst&inp=random&ns=6&sd=4) by hand. What is the smallest possible number of swaps if you may swap any two positions?

<details>
<summary>Solution</summary>

4 swaps. The 2 is already in the right place. The other five elements form a "cycle" in which each element sits where another belongs: the 3 belongs at position 2, the 5 at position 4, the 4 at position 3, the 6 at position 5 and the 1 at position 0. A cycle of k elements can be resolved with k − 1 swaps, here 4. In general: minimum = n minus the number of cycles (here 6 − 2). The simulation shows it after you have sorted.

</details>

**6. Equal values.** Selection Sort gets 2a, 2b, 1 (two equal twos, a and b remember where they came from). What comes out? Is the method stable?

<details>
<summary>Solution</summary>

The minimum 1 is at position 2 and is swapped with 2a at position 0: 1, 2b, 2a. The order of the twos has been reversed: not stable.

</details>

**Advanced level**

**7. Inversions.** For the [array 5, 7, 8, 6, 4, 1, 3, 2](?mode=schritt&alg=insertion&inp=random&n=8&sd=1) find the number of inversions and use it to predict the number of swaps in Bubble Sort and of shifts in Insertion Sort.

<details>
<summary>Solution</summary>

Inversions (larger on the left): 5 → 4 pairs (4, 1, 3, 2), 7 → 5 (6, 4, 1, 3, 2), 8 → 5 (6, 4, 1, 3, 2), 6 → 4 (4, 1, 3, 2), 4 → 3 (1, 3, 2), 1 → 0, 3 → 1 (2). Sum: 4 + 5 + 5 + 4 + 3 + 0 + 1 = 22. Bubble Sort makes 22 swaps, Insertion Sort 22 shifts; Selection Sort only 6 swaps.

</details>

**8. Doubling.** In the worst case Insertion Sort needs 28 comparisons for 8 elements. How many for 16 and for 32? Guess first, then [check](?mode=aufwand&alg=insertion&mt=comparisons&n=16&ca=reversed&vp=1&_hide=1).

<details>
<summary>Solution</summary>

n(n−1)/2: 120 for 16 elements, 496 for 32 elements. When n doubles, the number grows to about four times (28 → 120 → 496), not to double.

</details>

**9. Few swaps, many comparisons.** Selection Sort swaps at most n − 1 times. Does that make it faster than Bubble Sort and Insertion Sort? Argue with the [race of the three](?mode=rennen&inp=random&n=16&sd=1&rm=0&rq=0&stop=0&sp=3).

<details>
<summary>Solution</summary>

No. On the random array Selection Sort needs 120 comparisons and 14 swaps (134 ticks), Insertion Sort 73 comparisons and 62 shifts (135 ticks), Bubble Sort 120 comparisons and 62 swaps (182 ticks). Selection and insertion finish almost together although selection makes far fewer moves: its many comparisons eat up the lead. On already sorted data Insertion Sort would even be clearly ahead with n − 1 comparisons.

</details>

**10. Almost sorted.** An array of 16 elements is almost sorted (only two neighbouring pairs swapped). How many comparisons do Bubble Sort without and with early exit, Selection Sort and Insertion Sort need? [Look](?mode=rennen&inp=nearly&n=16&sd=1&rm=0&rq=0&stop=1&sp=3)

<details>
<summary>Solution</summary>

Bubble Sort without early exit: 120, Selection Sort: 120, Bubble Sort with early exit: 29, Insertion Sort: 17. All make only 2 swaps or shifts, but only the methods that notice presorted parts save comparisons.

</details>

**11. Predicting random.** Insertion Sort sorts 16 random elements. Is the mean number of comparisons closer to 15, to 68 or to 120? [Cost chart](?mode=aufwand&alg=insertion&mt=comparisons&n=16&ca=random&vp=1&_hide=1)

<details>
<summary>Solution</summary>

About 69 (mean over 20 random arrays), roughly half of the worst case 120. On average half of all pairs are in the wrong order, so Bubble Sort and Insertion Sort need on average about half as many swaps or shifts as in the worst case.

</details>

**12. When does the early exit not help?** Give an input of 8 elements for which Bubble Sort with early exit needs as many comparisons as without, and explain why.

<details>
<summary>Solution</summary>

Any array whose smallest element is at the very end, for example 2, 3, 4, 5, 6, 7, 8, 1: in every pass the 1 moves only one position to the left, so every one of the 7 passes contains a swap and the exit only comes after the last pass. The reversed array does this as well (28 comparisons).

</details>

**13. Quicksort always ahead?** Selection Sort, Insertion Sort, Merge Sort and Quicksort race on 32 values that are already sorted, Quicksort with the last element as pivot. In which order do they finish? Think first, then [start the race](?mode=rennen&inp=sorted&n=32&rb=0&sp=3).

<details>
<summary>Solution</summary>

Insertion Sort needs 31 ticks, Merge Sort 240 (80 comparisons and 160 placements). Selection Sort and Quicksort both need 496 ticks. Here the last value is always the largest. So with Quicksort the list gets only one value shorter per call, just as with Selection Sort. With the [middle element as pivot](?mode=rennen&inp=sorted&n=32&rb=0&pv=mitte&sp=3), however, Quicksort splits the list well.

</details>

**14. Counting Merge Sort by hand.** How many comparisons does Merge Sort need at most for 16 values? Merging into k values takes at most k − 1 comparisons. How much less is that than with Selection Sort?

<details>
<summary>Solution</summary>

From bottom to top: 8 · 1 + 4 · 3 + 2 · 7 + 1 · 15 = 49 comparisons. Selection Sort needs 16 · 15 / 2 = 120, which is 71 more. With 1000 values the gap is much larger: at most 8977 against 499,500.

</details>

**15. Giving reasons for an algorithm.** Twelve heavy crates stand in a row, with the weight written on them. Comparing takes hardly any time, every move is hard work. Which algorithm do you choose? Give reasons, then [check your choice](?mode=fall&fn=5&_hide=1).

<details>
<summary>Solution</summary>

Selection Sort. Every swap brings a crate to its final place, so there are at most n − 1 = 11 swaps. In this case there are 9. Bubble Sort and Insertion Sort need 35 moves, Merge Sort 44, Quicksort 13. It does not matter here that Selection Sort makes many comparisons.

</details>

## Ideas for the classroom

- **Unplugged, cards:** shuffle ten number cards and lay them face down in a row. A person may only ever turn over **two** cards (that is the comparison) and then swap two cards. Everyone counts the turn-overs. Then work through the same row with bubble, selection and Insertion Sort and compare the counts of the groups.
- **Unplugged, balance scale:** sort seven opaque cans with different fillings using only a balance scale. This shows that a computer only learns "lighter or heavier", never the value itself. Every weighing is one comparison.
- **Movement game:** the class lines up as the array. Bubble Sort: compare neighbours and swap. Insertion Sort: one person after the other steps into the already sorted group.
- **Predictions:** guess first, then run it – for example the number of comparisons for 32 elements in the worst case. The result (496) surprises many.
- **Jigsaw:** with one of the five single simulations each group becomes the expert group for one algorithm. In mixed groups everyone then fills in the [table of properties](?mode=eigen&eg=1) together and works on the [everyday cases](?mode=fall).
- **Homework:** count how many comparisons you need to sort a deck of cards by hand.
- **Going further:** [Merge Sort](../merge-sort/) and [Quicksort](../quicksort/) (divide and conquer), running time and big-O notation, Linear Search and Binary Search (which needs sorted data).

### For teachers: typical misconceptions

| Misconception | What the simulation shows |
|---|---|
| "Bubble Sort is equally fast or slow on sorted input as always." | With early exit n − 1 comparisons are enough, without it there are still n(n−1)/2; visible in the race and in the cost chart. |
| "Fewer swaps means faster." | Selection Sort swaps little and still always compares n(n−1)/2 times. |
| "Selection Sort benefits from presorted data." | In the cost chart the three curves lie on top of each other. |
| "Twice as many elements means twice as much work." | The note "from n to 2n" in the cost chart shows about four times. |
| "Equal values are interchangeable." | The origin letters show that Selection Sort changes their order. |
| "Quicksort is always the fastest algorithm." | On sorted data with the last element as pivot it needs as many comparisons as Selection Sort. |
| "There is one best algorithm for everything." | In "Which algorithm fits?" each of the five algorithms is the best choice at least once. |
| "For small lists a fast algorithm pays off just as much." | For few values the five curves are close together and only then move apart. |
