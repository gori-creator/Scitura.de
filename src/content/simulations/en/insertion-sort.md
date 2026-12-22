---
description: "Understanding Insertion Sort: sorting in cards, shifting instead of swapping, little work for almost sorted data, stability, programming faults, tasks."
---

## Card by card

In a card game you get one card after another. In your hand you keep them **sorted**. You slide every new card into the right place. The others stay in their order.

**Insertion Sort** works just like that. The name says it: every value is inserted.

A program cannot see your whole hand at a glance. It compares the new card with only **one** value at a time. It starts at the far right of the hand and moves to the left.

[Sort in the cards yourself: 5 cards](?mode=selbst&hn=5&hs=1)

## The rule

1. The first value on its own is already a sorted hand.
2. Take out the next value. This leaves a gap at its position.
3. Look at the value to the left of the gap. If it is **larger**, it moves right into the gap.
4. Repeat step 3 until the value on the left is not larger, or until you are at the very front.
5. Put the value you took out into the gap.
6. Do this with all the other values.

Sorting in one value, with all its shifts, is called a **pass**.

## The program

The numbers are stored in a list (also called an **array**). The index counts **from 0**: `f[0]` is the first value.

```
def insertion_sort(f):
    for i in range(1, len(f)):
        x = f[i]
        j = i - 1
        while j >= 0 and f[j] > x:
            f[j + 1] = f[j]
            j = j - 1
        f[j + 1] = x
```

Line by line:

- `for i in range(1, len(f)):` – `i` is the position of the new card. It starts at 1.
- `x = f[i]` – The new card is taken out.
- `j = i - 1` – `j` points to the value just to its left.
- `while j >= 0 and f[j] > x:` – While there is still a position on the left **and** a larger value is there:
- `f[j + 1] = f[j]` – This value moves one position to the right.
- `j = j - 1` – Look further to the left.
- `f[j + 1] = x` – The card goes into the gap.

[Step by step from the start](?mode=schritt&inp=eigene&ew=4+2+5+1+3&st=0) · [The first comparison](?mode=schritt&inp=eigene&ew=4+2+5+1+3&st=3) · [The 2 ends up at the front](?mode=schritt&inp=eigene&ew=4+2+5+1+3&st=7)

### What is x for?

Shifting overwrites `f[j + 1]`. The first time, this is exactly position `i`. Without `x` the new card would then be gone for good. `x` holds it until the gap has been found.

[The 5 is copied to the right](?mode=schritt&inp=eigene&ew=4+2+5+1+3&st=15)

In the picture you briefly see two equal values side by side. That is not a fault. One of them is the gap, and it will be overwritten soon.

### Shifting instead of swapping

You could also **swap** the new card to the left step by step. Every swap writes two values and in many programming languages needs a temporary variable as well. Shifting writes only **one** value per step. The new card is put down only at the very end, and only once.

### The check j >= 0

If a card belongs at the very front, `j` eventually becomes −1. There is nothing left to compare there. The check `j >= 0` ends the loop.

Without it something surprising happens. As in Python, `f[-1]` is the **last** value of the list, `f[-2]` the last but one. So at first there is no error message. The program simply compares with values from the other end. It only stops with an error beyond −n, so for 3 values at `f[-4]`.

## An example by hand

The list is 4, 2, 5, 1, 3.

**The pass with `x = 1`** (`i = 3`, the list is 2, 4, 5, 1, 3):

| j | Comparison | Result | List afterwards |
|---|---|---|---|
| 2 | 5 > 1 is true | 5 moves right | 2, 4, 5, 5, 3 |
| 1 | 4 > 1 is true | 4 moves right | 2, 4, 4, 5, 3 |
| 0 | 2 > 1 is true | 2 moves right | 2, 2, 4, 5, 3 |
| −1 | no comparison | `x` goes to position 0 | 1, 2, 4, 5, 3 |

**All passes:**

| State | List | Comparisons | Shifts |
|---|---|---|---|
| input | 4, 2, 5, 1, 3 | – | – |
| after `i = 1` | 2, 4, 5, 1, 3 | 1 | 1 |
| after `i = 2` | 2, 4, 5, 1, 3 | 1 | 0 |
| after `i = 3` | 1, 2, 4, 5, 3 | 3 | 3 |
| after `i = 4` | 1, 2, 3, 4, 5 | 3 | 2 |

That is 8 comparisons and 6 shifts in total.

[The pass with x = 1](?mode=schritt&inp=eigene&ew=4+2+5+1+3&st=12) · [The finished result](?mode=schritt&inp=eigene&ew=4+2+5+1+3&st=999)

## The left part is sorted, but not final

After every pass the values on the left are sorted **among themselves**. They are not necessarily in their final places yet. In the example, after `i = 2` the front reads 2, 4, 5. Then the 1 arrives and pushes all three along.

So you must never stop early. Even the very last card may still belong at the very front.

[2, 3, 4, 5, 1: the last card changes everything](?mode=schritt&inp=eigene&ew=2+3+4+5+1&st=0)

## How much work is it?

We count **comparisons of two values** and **shifts**, not seconds. The check `j >= 0` does not count.

### Inversions are shifts

An **inversion** is a pair that is the wrong way round: the left value is larger. Every shift removes exactly one inversion. So:

**Number of shifts = number of inversions.**

There are almost as many comparisons. In each pass there is usually one more, the one that stops the loop. It is missing only when `x` ends up at the very front.

### Almost sorted data

If only a few values are in the wrong place, there are few inversions. Then Insertion Sort is very fast. For 12 values the simulation shows, for example:

| Disorder | 0 % | 10 % | 50 % | 100 % |
|---|---|---|---|---|
| Shifts | 0 | 7 | 33 | 66 |
| Comparisons | 11 | 18 | 40 | 66 |

[10 % disorder](?mode=fast&fd=10&fn=12&fs=1) · [50 % disorder](?mode=fast&fd=50&fn=12&fs=1)

"It looks fairly tidy" is not enough. The list 6, 7, 8, 9, 10, 1, 2, 3, 4, 5 consists of two sorted halves. Still, it has 25 inversions.

### Best and worst case

**Best case:** the list is already sorted. Every new value needs just **one** comparison. That makes n − 1 comparisons and 0 shifts.

**Worst case:** the list is sorted in reverse. Every value has to go to the very front:

$$ 1 + 2 + \dots + (n-1) = \frac{n(n-1)}{2} $$

| n | 5 | 10 | 20 | 100 | 1000 |
|---|---|---|---|---|---|
| sorted | 4 | 9 | 19 | 99 | 999 |
| reversed | 10 | 45 | 190 | 4950 | 499,500 |

In the best case the work grows **linearly**, O(n) for short. In the worst case it grows **quadratically**, O(n²): twice as many values mean about four times as much work. For random lists it grows quadratically too.

[12 values, already sorted](?mode=aufwand&ak=sorted&an=12) · [12 values, reversed](?mode=aufwand&ak=reversed&an=12) · [10 values, random](?mode=aufwand&ak=random&an=10&as=1)

## Stability

An algorithm is **stable** if equal values keep their order. Insertion Sort is **stable**.

The reason is the sign `>`. When `x` meets an equal value, `f[j] > x` is false. The loop stops and `x` lands **behind** it. No value overtakes its twin.

Example: 3a, 5, 3b, 1 becomes 1, 3a, 3b, 5. The letters only keep track of the order; the numbers are compared.

[Sort in two equal cards](?mode=selbst&hn=6&hs=3) · [3, 5, 3, 1 step by step](?mode=schritt&inp=eigene&ew=3+5+3+1&vs=cards&st=0)

## Bubble Sort, Selection Sort, Insertion Sort

| 10 values | [Bubble Sort](../bubble-sort/) | [Selection Sort](../selection-sort/) | Insertion Sort |
|---|---|---|---|
| sorted: comparisons | 45 | 45 | 9 |
| random (list 1): comparisons | 45 | 45 | 28 |
| random (list 1): moves | 21 swaps | 9 swaps | 21 shifts |
| reversed: comparisons | 45 | 45 | 45 |

Bubble Sort here means the version without early exit.

- **Bubble Sort** swaps neighbours. It swaps as often as there are inversions.
- **Selection Sort** rarely swaps, but always makes the same number of comparisons.
- **Insertion Sort** shifts as often as there are inversions and saves many comparisons on tidy data.

You find the big comparison with more algorithms in [Comparing sorting algorithms](../sorting/).

## Typical programming faults

Six faults are common. First think about what happens, then check.

1. **`j >= 0` is missing.** [Fault 1](?mode=fehler&fb=grenze)
2. **`j > 0` instead of `j >= 0`.** [Fault 2](?mode=fehler&fb=null)
3. **`f[i]` stored instead of `x`.** [Fault 3](?mode=fehler&fb=merker)
4. **`j = j - 1` is missing.** [Fault 4](?mode=fehler&fb=endlos)
5. **Comparison with `>=`** instead of `>`. [Fault 5](?mode=fehler&fb=gleich)
6. **Comparison with `<`** instead of `>`. [Fault 6](?mode=fehler&fb=zeichen)

<details>
<summary>What happens in each case?</summary>

1. If a value belongs at the very front, `j` runs into negative numbers. The list gets mixed up, and usually an error message follows.
2. The value at position 0 is never compared. It stays at the front, even if it is the largest.
3. `f[i]` has already been overwritten by shifting. One value is lost and another appears twice.
4. `j` never changes. As soon as something has to be shifted, the program never stops.
5. The numbers are sorted, but equal values move along too. The algorithm is no longer stable.
6. The small values move to the right. The list is sorted in descending order.

</details>

Many faults only show for certain inputs. For an already sorted list the result of five of these programs looks right. Only fault 6 shows at once. So test your program with several lists.

## What is Insertion Sort used for?

- For **short lists**. The program is small and has little overhead.
- For **almost sorted data**, such as a ranking with only a few changes.
- When values arrive **one after another**. The list stays sorted all the time.
- As a **helper** inside faster algorithms. Many built-in sorting functions switch to Insertion Sort, or a variant of it, for short sections.

It is not suited to **large, unordered amounts of data**. There are faster algorithms for that, for example [Merge Sort](../merge-sort/) and [Quicksort](../quicksort/).

## How to use the simulation

Choose one of six topics under **View** at the top:

- **Sort in the cards yourself:** tap the right gap for every new card. Then you see what the program would have done. [Try it](?mode=selbst&hn=6&hs=1)
- **Step by step:** bars or cards, program line, variables and counters. You can enter your own numbers. [Try it](?mode=schritt&inp=reversed&n=5&st=0)
- **Almost sorted data:** set the disorder and see how far every value moves. [Try it](?mode=fast&fd=20&fn=12&fs=1)
- **Cost:** every box is a comparison. The curves show the numbers over n. [Try it](?mode=aufwand&ak=random&an=10&as=1)
- **Find the fault:** read the program, predict the result and tap it. [Try it](?mode=fehler&fb=merker)
- **Practice:** 10 kinds of tasks on two levels, one of them for repairing. [Try it](?mode=ueben&qn=1)

## Typical misconceptions

| Idea | What is right | Disproved in |
|---|---|---|
| "The left part is already final." | It is only sorted among itself. A later value can shift all of it. | [Last card to the front](?mode=schritt&inp=eigene&ew=2+3+4+5+1&st=0) |
| "The new card swaps with the gap." | It is held in `x`. The others move one by one, and it is put down once. | [Step by step](?mode=schritt&inp=eigene&ew=4+2+5+1+3&st=12) |
| "Sorting always costs the same." | With little disorder Insertion Sort needs far less. | [Almost sorted](?mode=fast&fd=0&fn=12&fs=1) |
| "`j >= 0` is unnecessary." | Without the check `j` runs into negative numbers. | [See the fault](?mode=fehler&fb=grenze) |
| "`>` or `>=` makes no difference." | With `>=` a value overtakes its twin. | [Comparison with >=](?mode=fehler&fb=gleich) |

## Tasks

Think first. Then open the link and check. If the results are hidden, tap "Reveal" under "Results".

**Basic level**

**1. Three passes.** What does the list 6, 3, 8, 2, 5 look like after `i = 3`? [Check](?mode=schritt&inp=eigene&ew=6+3+8+2+5&st=0&_hide=1)

<details>
<summary>Solution</summary>

After `i = 1`: 3, 6, 8, 2, 5. After `i = 2`: unchanged. After `i = 3`: **2, 3, 6, 8, 5**. It is not yet the turn of the 5.

</details>

**2. One card.** The first five values of 2, 4, 5, 7, 8, 3 are sorted. How many shifts and comparisons does the 3 need? [Check](?mode=schritt&inp=eigene&ew=2+4+5+7+8+3&st=0&_hide=1)

<details>
<summary>Solution</summary>

**4 shifts** (8, 7, 5, 4) and **5 comparisons**. The fifth comparison, with the 2, stops the loop.

</details>

**3. Already sorted.** A sorted list has 9 values. How many comparisons and how many shifts are there? [Check](?mode=aufwand&ak=sorted&an=9&_hide=1)

<details>
<summary>Solution</summary>

**8 comparisons** (n − 1) and **0 shifts**.

</details>

**4. Sorted in reverse.** How many comparisons and shifts are there for 8 values sorted in reverse? [Check](?mode=aufwand&ak=reversed&an=8&_hide=1)

<details>
<summary>Solution</summary>

1 + 2 + 3 + 4 + 5 + 6 + 7 = 8 · 7 / 2 = **28** comparisons and also **28** shifts.

</details>

**5. Sort them in yourself.** Sort the six cards. Watch the two equal numbers. [Go to the task](?mode=selbst&hn=6&hs=3&_hide=1)

<details>
<summary>Solution</summary>

The cards are 12a, 12b, 6, 25, 21, 18. The 12b goes **behind** the 12a. The program needs **9 comparisons** and **5 shifts**.

</details>

**6. Counting inversions.** How many inversions does 7, 3, 9, 1, 5 have? How often does Insertion Sort shift? [Check](?mode=schritt&inp=eigene&ew=7+3+9+1+5&st=0&_hide=1)

<details>
<summary>Solution</summary>

The pairs are (7, 3), (7, 1), (7, 5), (3, 1), (9, 1) and (9, 5). That is **6 inversions**, so **6 shifts**.

</details>

**Advanced level**

**7. Two sorted halves.** How many shifts and comparisons does 6, 7, 8, 9, 10, 1, 2, 3, 4, 5 need? [Check](?mode=schritt&inp=eigene&ew=6+7+8+9+10+1+2+3+4+5&st=0&_hide=1)

<details>
<summary>Solution</summary>

Each value from 1 to 5 moves past five larger ones: **25 shifts**. There are **33 comparisons**: 4 for the values 7 to 10, 5 for the 1 (it ends up at the front) and 6 each for 2, 3, 4 and 5.

</details>

**8. Estimating from inversions.** A list of 12 values has 20 inversions. In which range is the number of comparisons? [Check](?mode=fast&fd=30&fn=12&fs=1&_hide=1)

<details>
<summary>Solution</summary>

Every shift needs one comparison. At most one more is added per pass. So the number is between **20 and 31**. In the simulation it is 29.

</details>

**9. The new card.** A value is added at the end of a sorted list of 1000 values. How many comparisons does it take at least and at most to sort it in? [Check with a small list](?mode=schritt&inp=eigene&ew=10+20+30+40+25&st=0&_hide=1)

<details>
<summary>Solution</summary>

At least **1** (it is not smaller than the last value), at most **1000** (it is among the smallest and is compared with all of them). Sorting everything again would be far more expensive.

</details>

**10. Finding a test list.** The program has `j > 0` instead of `j >= 0`. For which lists do you notice the fault? [To the program](?mode=fehler&fb=null&_hide=1)

<details>
<summary>Solution</summary>

Whenever the **first value is not the smallest**, because it stays where it is. For example, 2, 1 is enough. With 1, 3, 2 nothing shows.

</details>

**11. Lucky.** The check `j >= 0` is missing. Trace 2, 1, 1 by hand. Remember: `f[-1]` is the last value. [To the program](?mode=fehler&fb=grenze&_hide=1)

<details>
<summary>Solution</summary>

For `i = 1` the 2 moves right. Then `j = -1`, and `f[-1]` is 1. 1 > 1 is false, so the loop stops. `i = 2` ends correctly too. The result **1, 1, 2 is right**, but only by chance. For 3, 1, 2 the same program stops with an error.

</details>

**12. Repair.** The function should sort in ascending order but has faults. Find and repair them. [Go to the task](?mode=ueben&qn=30&_hide=1)

<details>
<summary>Solution</summary>

The condition is `j >= 0 and f[j] > x`, not `j > 1`. The value is put into `f[j + 1]`, not into `f[i]`. The comparison `>` was correct.

</details>

## Unplugged: a hand full of cards

Shuffle some number cards and lay six of them in a row. One person picks up the next card: it is `x`. A second person points a finger at position `j`. If the card there is larger than `x`, it moves right and the finger moves left. Otherwise `x` is put down. A third person counts comparisons and shifts.

Then try an almost sorted row and a reversed one. Compare the numbers.

## Limits of the model

- The simulation only sorts whole numbers. "Step by step" takes at most 12 numbers of your own, "Cost" at most 16 values.
- It counts comparisons and shifts, not times. Real times depend on the device and on the data.
- Taking out and putting down `x` is not counted.
- The teaching language is similar to Python but is only a small part of it.
- There are variants that find the gap by halving. They save comparisons but no shifts. They are not shown here.

## For teachers

**Use:** intended for years 8 to 13. The card game and the program suit an introduction. Inversions, cost and fault finding suit a deeper treatment.

**Link to educational standards (draft, still to be checked):** the simulation supports executing and tracing algorithms, justifying the number of steps, comparing algorithms by cost and testing programs.

**Lesson plan:** card game, then "Sort in the cards yourself" (task 5). Next the program and its variables (1, 2). Then cost and inversions (3, 4, 6, 7, 8, 9). Finally faults (10, 11, 12).

**Differentiation:** groups with little prior knowledge work with cards and the view "Sort in the cards yourself". Fast groups justify why the number of shifts equals the number of inversions.

**Key sentence:** Insertion Sort inserts every new value into the sorted part. The less disorder, the less work.
