---
description: Galton board – balls fall through rows of pegs. A single path, Pascal's triangle, ranges, experiment vs theory, everyday examples and practice.
---

## What is it about?

On a **Galton board**, balls fall through $n$ rows of pegs. At each peg a ball bounces **right** with probability $p$ and **left** with probability $1 - p$. At the bottom it lands in one of the bins $0, 1, \ldots, n$. The bin number $k$ is exactly the **number of right bounces**.

Each peg is a **Bernoulli trial**, and the whole path is a **Bernoulli chain** of length $n$. The number $X$ of right bounces is **binomially distributed**:

$$
P(X = k) = \binom{n}{k} \times p^k \times (1 - p)^{n - k}
$$

- $\binom{n}{k}$ (“$n$ choose $k$”) counts the **paths** to bin $k$. These numbers form **Pascal's triangle**: the number of paths to a peg is the sum of the paths to the two pegs above it.
- $p^k \times (1 - p)^{n - k}$ is the probability of **one** such path.

**Expected value and standard deviation:**

$$
\mu = n \times p \qquad \sigma = \sqrt{n \times p \times (1 - p)}
$$

With many rows, the shape of the distribution approaches a **bell curve**. As a rule of thumb, the approximation is good when $\sigma > 3$ (Laplace condition).

## The views

Choose what to see under “Topic”.

- **Dropping balls:** one, 10, 100 or 1000 balls, optionally with the expected count per bin, the bell curve and the number of paths at the pegs.
- **One path:** one ball peg by peg (“Step back”, “Next peg”, “Play”). The probability of the path is multiplied step by step. You can look at all paths into the same bin one after another or all at once.
- **Build Pascal's triangle:** row by row. Tap a number to see its paths and the calculation.
- **Range:** the probability of “at most”, “at least” or “from … to”, plus the intervals $\mu \pm \sigma$ and $\mu \pm 2\sigma$ with their exact values. Tap a column to set the limit.
- **Experiment vs theory:** 50 to 5000 balls. Measured shares next to theory, with the largest deviation below.
- **Everyday life:** coin tosses, guessed test questions and free throws. Each trial is a peg, a hit means “right”.
- **Practice:** three series of tasks (paths and bins, basics, advanced) with worked solutions.

## Limits of the model

- The balls do not influence each other, and at every peg they bounce independently of their path so far.
- A real board only roughly reaches $p = 0.5$, and balls sometimes jump over pegs.
- For free throws the model assumes every shot is equally likely to go in. In reality practice, nerves and tiredness change the hit rate.
- The rules of thumb 68 % and 95 % are for the bell curve. On the board only whole bins count, so the exact value can differ noticeably.

## Try it

1. Drop single balls and follow their paths. How is the bin related to the sequence of L and R? [One path](?mode=way&st=0)
2. Show Pascal's triangle. Why do more balls land in the middle? [Pascal's triangle](?n=6&pascal=1&binomial=1)
3. Show all paths into bin 3. Which edges are used most often? [All paths](?mode=way&n=6&lr=RLRLRL&wa=1)
4. Set $p = 0.7$. Where does the distribution move? [Skewed](?p=0.7&binomial=1)
5. Compare 50 and 5000 balls. Does the deviation always get smaller? [Experiment vs theory](?mode=test&tn=5000)
6. **Practice:** work it out, enter your result and have it checked. [Basics](?mode=quiz&nv=1&q=1)

## Exercises

### Exercise 1: Probability of a bin

A Galton board has $n = 4$ rows and $p = 0.5$. What is the probability that a ball lands in bin 2? [Look at the board](?mode=range&n=4&rt=between&a=2&b=2&_hide=1)

<details>
<summary>Show solution</summary>

$$P(X = 2) = \binom{4}{2} \times 0.5^2 \times 0.5^2 = \frac{6}{16} = 37.5\,\%$$

There are 6 paths with exactly two right bounces (e.g. RRLL, RLRL, …).

</details>

### Exercise 2: Counting paths

How many paths lead to bin 3 with $n = 6$ rows? Calculate and check in Pascal's triangle. [Look at the triangle](?mode=tri&zn=6&zz=6&zk=3&_hide=1)

<details>
<summary>Show solution</summary>

$$\binom{6}{3} = \frac{6 \times 5 \times 4}{3 \times 2 \times 1} = 20$$

In row 6 of the triangle the 20 is the sum of the two numbers above: $10 + 10 = 20$.

</details>

### Exercise 3: One particular path

With $p = 0.7$ a ball bounces R, L, R. How likely is exactly this path? [Look at the path](?mode=way&n=3&p=0.7&lr=RLR&_hide=1)

<details>
<summary>Show solution</summary>

$$0.7 \times 0.3 \times 0.7 = 0.147 = 14.7\,\%$$

There are 3 paths into bin 2, so $P(X = 2) = 3 \times 0.147 = 44.1\,\%$.

</details>

### Exercise 4: At most three

$n = 8$, $p = 0.5$. How likely does a ball land in bin 3 at most? [Look at the columns](?mode=range&n=8&rt=le&a=3&_hide=1)

<details>
<summary>Show solution</summary>

$$P(X \le 3) = \frac{1 + 8 + 28 + 56}{256} = \frac{93}{256} \approx 36.3\,\%$$

</details>

### Exercise 5: Expected value and spread

Compute $\mu$ and $\sigma$ for $n = 10$ and $p = 0.7$. Then check with 1000 balls. [Experiment](?mode=test&n=10&p=0.7&tn=1000&_hide=1)

<details>
<summary>Show solution</summary>

$\mu = 10 \times 0.7 = 7$ and $\sigma = \sqrt{10 \times 0.7 \times 0.3} = \sqrt{2.1} \approx 1.45$. The mean of the 1000 balls is usually very close to 7.

</details>

### Exercise 6: Guessing a test

A test has 8 questions with 4 answers each, one is right. You guess all of them. How likely are exactly 4 right? [Example](?mode=life&sc=test&lk=4&_hide=1)

<details>
<summary>Show solution</summary>

$$P(X = 4) = \binom{8}{4} \times 0.25^4 \times 0.75^4 = 70 \times 0.25^4 \times 0.75^4 \approx 8.7\,\%$$

</details>

### Exercise 7: Mirror image

How are the distributions for $p = 0.3$ and $p = 0.7$ related? [Compare](?mode=range&n=8&p=0.3&rt=le&a=2&_hide=1)

<details>
<summary>Show solution</summary>

Swapping left and right turns bin $k$ into bin $n - k$: $P_{0.3}(X = k) = P_{0.7}(X = n - k)$.

</details>

## Further reading

- [Tree diagrams and path rules](../tree-diagram-path-rules/): the path rules with an urn.
- [Binomial distribution](../binomial-distribution/): histogram, step function and Bernoulli chains in detail.
- [Normal distribution](../normal-distribution/): the bell curve and its areas.

## Ideas for the classroom

- **Use:** upper secondary (Bernoulli chains, binomial distribution). Paths, Pascal's triangle and everyday examples also work earlier with multi-stage random experiments.
- **Guess first:** before the first ball everyone sketches the expected shape of the bins and then compares.
- **Compare groups:** several groups drop 100 balls each. Every group gets a slightly different distribution. Combined, the frequencies come closer to theory.
- **Display:** as long as they fit, the balls are stacked one by one. The horizontal marks (“B(n; p)” in the legend) show the expected count $N \times P(X = k)$ for $N$ balls.
- **Practice:** tasks are numbered; the same number means the same task. In the series “Paths and bins” odd numbers ask for the number of paths, even numbers for the probability in percent.
- **Common misconceptions:**
  - “The ball is steered to the middle.” There are just more paths leading there.
  - “After three lefts it has to go right now.” The pegs have no memory.
  - “Every bin is equally likely because every path is equally likely.” The bins have different numbers of paths.
  - The bell curve is an approximation. For small $n$ or $p$ close to 0 or 1 it fits poorly.
