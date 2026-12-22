---
description: "Linear Search and Binary Search: guess the number, turn over cards, both algorithms step by step with the program, count and measure comparisons, is sorting worth it, practice tasks."
---

## What is it about?

You look up a word in a dictionary, a name in a list or a key on a key ring. It is always **searching**: is something there, and if so, where?

A good picture for this is **guessing a number**. Someone thinks of a number from 1 to 100. You guess and hear: "too small", "too large" or "correct". If you guess 1, 2, 3 and so on, you need 100 guesses in the worst case. If you always guess the **middle**, at most 7 are enough. Each guess removes about half of the numbers. This strategy is called **halving**.

A computer searches in an **array** (also called a field or list). Every position has an index. In the teaching language on this page it **starts at 0**: `f[0]` is the first element. Some textbooks count from 1. We look for the value `x`. The result is its position, or **−1** if it is missing.

## Linear Search

**Linear Search** checks one element after another, from front to back. The list may be in any order.

```
def linear_search(f, x):
    for i in range(len(f)):
        if f[i] == x:
            return i
    return -1
```

## Binary Search

**Binary Search** checks the element in the **middle**. If it is too small, you continue on the right. If it is too large, you continue on the left. `left` and `right` limit the range where `x` can still be. The middle is `m = (left + right) // 2`, so it is rounded down.

```
def binary_search(f, x):
    left = 0
    right = len(f) - 1
    while left <= right:
        m = (left + right) // 2
        if f[m] == x:
            return m
        elif f[m] < x:
            left = m + 1
        else:
            right = m - 1
    return -1
```

### An example by hand

The list is f = [3, 5, 8, 12, 17, 21, 30] with positions 0 to 6.

| x | No. | left | right | m | f[m] | Result |
|---|---|---|---|---|---|---|
| 21 | 1 | 0 | 6 | 3 | 12 | left = 4 |
| 21 | 2 | 4 | 6 | 5 | 21 | x = f[m] |
| 4 | 1 | 0 | 6 | 3 | 12 | right = 2 |
| 4 | 2 | 0 | 2 | 1 | 5 | right = 0 |
| 4 | 3 | 0 | 0 | 0 | 3 | left = 1 |

`left` moves if `f[m]` is too small, `right` if it is too large. For x = 21, Binary Search needs 2 comparisons and Linear Search 6 (result 5). The 4 is missing: after the third comparison left = 1 is larger than right = 0. The range is empty, so the result is −1. Binary Search needs 3 comparisons, Linear Search all 7.

### Why must the list be sorted?

Binary Search throws away a whole half without looking at it. That is only allowed if all values on the left are smaller and all on the right are larger. In an unsorted list, `x` can be in the discarded half. Then the program returns −1 although `x` is there, and it reports no error.

## What is counted?

We count **one comparison per element checked**: `x` is compared with `f[i]` or `f[m]`, and the result is "equal", "smaller" or "larger". The Binary Search program uses two tests for this (`==` and `<`). Together they count as **one** comparison. We count comparisons, **not time**.

## How does the work grow?

| n | Linear Search at most | Binary Search at most |
|---|---|---|
| 7 | 7 | 3 |
| 15 | 15 | 4 |
| 100 | 100 | 7 |
| 1000 | 1000 | 10 |
| 1,000,000 | 1,000,000 | 20 |

**How often can you halve?** After each comparison at most half remains (rounded down). With 100 elements this gives 50, 25, 12, 6, 3, 1, 0. That makes 7 comparisons. As a formula:

$$ \text{maximum} = \lfloor \log_2 n \rfloor + 1 $$

Here $\log_2 n$ is the power to which 2 has to be raised to get n. The brackets $\lfloor\ \rfloor$ mean rounding down.

When n becomes **twice as large**, Linear Search needs at most twice as many comparisons, Binary Search only **one more**. In big-O notation: Linear Search is in $O(n)$, Binary Search in $O(\log n)$. O gives an **upper bound for the growth**, not an exact number of steps.

**On average:** if `x` occurs and every position is searched equally often, Linear Search needs $(n+1)/2$ comparisons on average. For n = 7 that is 4. Binary Search needs 17/7 on average for n = 7, about 2.43. Still, Binary Search does not always win: if `x` is at position 0, Linear Search needs only 1 comparison.

## Is sorting worth it?

Sorting costs work first, then every search is cheap. For n = 1000, Merge Sort needs at most 8977 comparisons. After that each search costs at most 10. Without sorting it is 500.5 on average.

For 18 searches the total is 9157 instead of 9009, for 19 searches 9167 instead of 9509.5. **From 19 searches** sorting is worth it. With Selection Sort (499,500 comparisons) only from 1019 searches.

## Limits of the model

- All values in the list are different. With equal values, Binary Search returns any matching position.
- Putting new data into a sorted list also costs steps. These are not counted.
- In "Is sorting worth it?" the simulation uses the average without sorting (if `x` occurs) and the maximum per search with sorting.

## How to use the simulation

- **Guess the number:** you guess the number, or the computer guesses yours. The coloured range shows what is still possible.
- **Turn over cards:** face-down cards with numbers or animal names, sorted or shuffled. Turn over as few as possible.
- **Step by step:** "Next" and "Back" show the program line, `left`, `m`, `right` and the number of comparisons. Tap an element to search for it.
- **Measure comparisons:** a chart against n, or for every position of a short list.
- **Is sorting worth it?:** total comparisons depending on the number of searches.
- **Practice:** 12 kinds of tasks on two levels.

## Try it out

- [Guess the number from 1 to 100](?mode=raten&rw=du&rn=100&sd=6): can you do it in at most 7 guesses?
- [The computer guesses up to 1000](?mode=raten&rw=comp&rn=1000): answer honestly. It never needs more than 10 guesses.
- [Animal names from A to Z](?mode=karten&cn=15&so=1&da=tiere&hl=1&zf=0&sd=3): open "in the middle", as in a dictionary.
- [Shuffled number cards](?mode=karten&cn=15&so=0&da=zahlen&sd=1): does the middle help here?
- [Is the number there at all?](?mode=karten&cn=15&so=1&da=zahlen&hl=0&zf=1&sd=2): when are you sure that it is missing?
- [x is right at the front](?mode=schritt&alg=binary&so=1&n=15&tp=0&ms=0&sd=1): compare with [Linear Search](?mode=schritt&alg=linear&so=1&n=15&tp=0&ms=0&sd=1).
- [Comparisons up to n = 100](?mode=messen&cv=n&mx=100&nk=64): double n.
- [One million elements](?mode=messen&cv=n&mx=1000000&nk=500000&yz=1): the y axis is zoomed to Binary Search.
- [Comparisons per position](?mode=messen&cv=platz&n=15): at which positions does Linear Search win?
- [Is sorting worth it?](?mode=lohnt&nl=1000&sv=merge&k=30): change k and the sorting algorithm.

## Tasks

Always estimate first. Positions start at 0.

**Basic level**

**1. Count Linear Search.** Linear Search looks in the [list of 12 numbers](?mode=schritt&alg=linear&so=0&n=12&tp=7&ms=0&sd=2&_hide=1) for the value at position 7. How many comparisons are needed?

<details>
<summary>Solution</summary>

**8** comparisons: positions 0 to 7.

</details>

**2. Where does Binary Search start?** A [sorted list has 15 elements](?mode=schritt&alg=binary&so=1&n=15&tp=10&ms=0&sd=1&_hide=1). Which position does the program check first? Which number is there?

<details>
<summary>Solution</summary>

m = (0 + 14) // 2 = **7**. It holds **20**.

</details>

**3. One guess.** You guess a [number from 1 to 100](?mode=raten&rw=du&rn=100&sd=6&_hide=1). You say 40 and hear "too small". Which numbers are still possible?

<details>
<summary>Solution</summary>

**41 to 100**, so 60 numbers. The 40 is ruled out too.

</details>

**4. Which list fits?** In which list does Binary Search reliably find every element: A = [2, 5, 9, 14], B = [3, 8, 6, 12] or C = [17, 12, 9, 4]? [Look: unsorted](?mode=schritt&alg=binary&so=0&n=15&tp=4&ms=0&sd=1&_hide=1)

<details>
<summary>Solution</summary>

Only in **A**: it is sorted in ascending order. B is unsorted. C is sorted in descending order, but the program expects ascending.

</details>

**5. Maximum.** How many guesses does the computer need at most for [numbers from 1 to 1000](?mode=raten&rw=comp&rn=1000&_hide=1) if it always takes the middle?

<details>
<summary>Solution</summary>

At most **10**: 500, 250, 125, 62, 31, 15, 7, 3, 1, 0 numbers remain.

</details>

**Advanced level**

**6. The search path.** Binary Search looks in the [list 3, 5, 7, 9, 12, 14, 17, 20, 23, 26, 29, 32, 35, 37, 39](?mode=schritt&alg=binary&so=1&n=15&tp=10&ms=0&sd=1&_hide=1) for 29. Which numbers does the program check?

<details>
<summary>Solution</summary>

**20, 32, 26, 29**, so 4 comparisons. Linear Search would need 11.

</details>

**7. left and right.** In the same list we [look for 15](?mode=schritt&alg=binary&so=1&n=15&tp=5&ms=1&sd=1&_hide=1), which is missing. Give `left` and `right` after two comparisons. How does the search end?

<details>
<summary>Solution</summary>

First m = 7 (20 is too large): right = 6. Then m = 3 (9 is too small): left = 4. So **left = 4, right = 6**. Then 14 and 17 follow, and left = 6, right = 5. Result −1 after 4 comparisons.

</details>

**8. Wrong result.** Binary Search looks in the [unsorted list 35, 14, 39, 12, 9, 26, 37, 20, 3, 32, 17, 7, 5, 29, 23](?mode=schritt&alg=binary&so=0&n=15&tp=4&ms=0&sd=1&_hide=1) for 9. What happens?

<details>
<summary>Solution</summary>

It checks 20, 12, 14 and 35. All are larger than 9, so the program always searches left. Result **−1**, although 9 is at position 4. Linear Search would find it after 5 comparisons.

</details>

**9. Doubling.** With 1000 elements there are at most 10 comparisons. How many are there with 2000 and with 1,000,000? [Check](?mode=messen&cv=n&mx=1000000&nk=1000&_hide=1)

<details>
<summary>Solution</summary>

For 2000 it is **11** (one more doubling). For 1,000,000 it is **20**: 1000 times as much data costs only 10 more comparisons.

</details>

**10. Average.** A sorted list has 7 elements. Every position is searched equally often. How many comparisons do Linear Search and Binary Search need on average? [Chart](?mode=messen&cv=platz&n=7&_hide=1)

<details>
<summary>Solution</summary>

Linear Search: (1 + 2 + … + 7) / 7 = **4**. Binary Search: 1 position needs 1 comparison, 2 positions need 2, 4 positions need 3. The average is (1·1 + 2·2 + 4·3) / 7 = **17/7 ≈ 2.43**.

</details>

**11. Is it worth it?** 1000 elements, Merge Sort at most 8977 comparisons. Show that sorting is not yet worth it for 18 searches but is for 19. [Check](?mode=lohnt&nl=1000&sv=merge&k=19&_hide=1)

<details>
<summary>Solution</summary>

k = 18: sorted 8977 + 18 · 10 = 9157, unsorted 18 · 500.5 = 9009. k = 19: sorted 9167, unsorted 9509.5. So it is worth it **from 19**.

</details>

**12. Find the mistake.** In [Binary Search](?mode=schritt&alg=binary&so=1&n=15&tp=10&ms=0&sd=1&_hide=1) someone writes `left = m` instead of `left = m + 1`. Why can the program run forever? Give an example.

<details>
<summary>Solution</summary>

Example: f = [3, 5], x = 5. We have left = 0, right = 1, m = 0 and 3 < 5. With `left = m`, left stays 0. Nothing changes, so the loop never ends. Correct is `left = m + 1`, because `f[m]` has already been checked.

</details>

## Ideas for the classroom

- **Unplugged, numbered envelopes:** seven envelopes with numbers lie face down in a row. A group may open one at a time and counts. Once the numbers are sorted, once shuffled. Compare the counts.
- **Unplugged, dictionary:** find a word page by page, then by opening the book in the middle. How many openings does it take?
- **Guessing in pairs:** one person thinks of a number from 1 to 100, the other guesses. First freely, then always with the middle.
- **Discussion:** when is Linear Search the better choice? (Unsorted data, few searches, short lists, value near the front.)

### For teachers: typical misconceptions

| Misconception | What the simulation shows |
|---|---|
| "Binary Search always works." | In the unsorted list `x` is there, yet the program returns −1. |
| "Twice as much data means twice as many comparisons." | With Binary Search only one is added. |
| "Binary Search is always faster." | `x` at position 0: Linear Search needs 1 comparison, Binary Search 4 (n = 15). |
| "In number guessing only luck helps." | Halving never needs more than 7 guesses up to 100. |
| "Sorting first is always (or never) worth it." | The view "Is sorting worth it?" shows the crossing point. |

**Use:** guessing and cards work as an introduction without prior knowledge. "Step by step" suits reading programs. "Measure comparisons" and "Is sorting worth it?" lead on to the running time of algorithms. Tasks 1 to 5 are basic level, 6 to 12 advanced. The links carry the settings and can be handed out directly.
