---
description: Interactive Monte Carlo simulation – random points in a square give an ever better estimate of π.
---

## What is it about?

You can find the number $\pi$ with **chance**. Random points fall on a square of side length 1 that holds a **quarter circle** of radius 1. The areas compare like this:

$$
\frac{A_\text{quarter circle}}{A_\text{square}} = \frac{\frac{1}{4} \pi \cdot 1^2}{1^2} = \frac{\pi}{4}
$$

If every spot is equally likely, about the fraction $\frac{\pi}{4} \approx 78.5\,\%$ lands in the quarter circle. If $k$ of $n$ points lie inside, then

$$
\frac{k}{n} \approx \frac{\pi}{4} \quad\Rightarrow\quad \pi \approx 4 \cdot \frac{k}{n}.
$$

A point $(x, y)$ lies inside the quarter circle if $x^2 + y^2 \le 1$ (Pythagorean theorem).

The estimate is itself random: two runs almost always give different values. With more points it fluctuates less, but only slowly. **For about 10 times less fluctuation you need 100 times as many points** (for older students: the typical deviation is proportional to $\frac{1}{\sqrt{n}}$).

Methods that compute something with many random trials are called **Monte Carlo methods**. The name comes from the casino in Monte Carlo and arose in the 1940s.

For the number $\pi$ itself (circumference, area of a circle, Archimedes) see [Circumference, area of a circle and the number π](../../area-and-volume/number-pi/); for hit rates over many trials see the [law of large numbers](../law-of-large-numbers/). Areas with rectangles instead of chance are covered by [rectangle sums](../../calculus/riemann-sums/).

### Buffon’s needle

In the 18th century Buffon asked a surprising question: you drop a needle of length $l$ onto a floor with lines $d$ apart ($l \le d$). How likely is it that it crosses a line? The answer contains $\pi$:

$$
P(\text{needle crosses}) = \frac{2l}{\pi d} \qquad\Rightarrow\qquad \pi \approx \frac{2l}{d} \cdot \frac{n}{k}
$$

Here $n$ is the number of drops and $k$ the number of needles that cross a line. The derivation needs integral calculus.

## The views

- **Points in a circle:** points fall as drops. Hits are round, the others square. Below you see the calculation with the current numbers, beside it the course of the estimate. Shape: quarter circle or full circle.
- **Dropping needles:** matches on floorboards or needles on lined paper. Those crossing a line are highlighted in blue. The length is adjustable.
- **Area under a parabola:** share below $y = x^2$; the exact area is $\frac13$.
- **Measuring a pond:** a meadow of 100 m × 80 m with a pond. The share of points in the water gives the pond’s area. Three shapes; the true area appears only on request.
- **How accurate?:** 200 estimates with $n$ points each, for $n = 10$, 100, 1000 and 10,000 on the same axis.
- **Grid or chance?:** the same number of points as a grid, at random and as “biased” chance that favours one corner.
- **Ball in a cube:** the ball fills $\frac{\pi}{6}$ of the cube, so $\pi \approx 6 \cdot \frac{k}{n}$. You can rotate the view.
- **Practice:** tasks at two levels, each with a sketch and a worked solution.

## Controls

The buttons add 1, 10, 100 or 1000 points; **Play** runs the experiment. “Start over” begins a new run with other random numbers. In the other views you choose number and shape; **New random points** draws new ones. The run number is part of the link, so everybody sees the same points.

## Limits of the model

- The computer produces pseudo-random numbers. They are good enough here.
- The funnel shows where about 95 % of the estimates lie. It is an approximation and rough for small $n$.
- At most the first 120,000 points or 1200 needles are drawn; counting continues.
- In “How accurate?” the number of hits is drawn directly from the matching distribution (binomial), not point by point.
- The ponds are drawn models. The true area is computed from exactly that shape.

## Try it

1. Add single points. How much does the estimate change at first?
2. Add 1000 points. Compare your values in class: almost everyone gets something else.
3. Switch to the full circle. Why is the factor still 4? [Full circle](?shape=full)
4. Set 1000 points per second and press **Play**. Does the curve sometimes leave the funnel? [Fast](?speed=1000)
5. Drop matches and needles. [Floorboards](?mode=needle) · [Lined paper](?mode=needle&bg=paper&len=0.5)
6. Measure a pond, then reveal the true area. [Pond](?mode=pond)
7. Compare the four rows. [How accurate?](?mode=spread)
8. Increase the number of grid points. Which value stays wrong? [Grid or chance?](?mode=grid)
9. Rotate the cube. [Ball](?mode=ball)

## Exercises

### Exercise 1: Where does the 4 come from?

[Open the view](?_hide=1) Explain why you multiply the share of points in the quarter circle by 4.

<details>
<summary>Show solution</summary>

The share estimates the area ratio $\frac{\pi}{4}$ (quarter circle to square). Times 4 gives an estimate of $\pi$.

</details>

### Exercise 2: Measuring a pond

[Open the pond](?mode=pond&pd=2&pn=500&_hide=1) The meadow is 100 m long and 80 m wide. Of 500 points, 105 are in the water. About how large is the pond?

<details>
<summary>Show solution</summary>

$$A \approx \frac{105}{500} \cdot 8000\,\text{m}^2 = 1680\,\text{m}^2$$

The true area of this pond is about $1749\,\text{m}^2$. The estimate is close but not exact.

</details>

### Exercise 3: How accurate does it get?

[How accurate?](?mode=spread&sn=100&_hide=1) The estimates with $n = 100$ are spread about $\pm 0.32$ around $\pi$. How wide is the spread for $n = 10{,}000$?

<details>
<summary>Show solution</summary>

With 100 times as many points it becomes about 10 times narrower, roughly $\pm 0.032$. You gain about one decimal place.

</details>

### Exercise 4: Grid or chance?

[Open the comparison](?mode=grid&_hide=1) Of 400 points each, 316 (grid), 323 (chance) and 362 (biased chance) lie in the quarter circle. Compute the three estimates. Why is the third so wrong?

<details>
<summary>Show solution</summary>

$\pi \approx 4 \cdot \frac{316}{400} = 3.16$, $4 \cdot \frac{323}{400} = 3.23$ and $4 \cdot \frac{362}{400} = 3.62$. Biased chance puts points especially often into the lower left corner, that is inside the circle. The points are not evenly distributed, so more points do not help.

</details>

### Exercise 5: Ball in a cube

[Open the ball](?mode=ball&_hide=1) Of 600 points, 306 are inside the ball. Estimate $\pi$.

<details>
<summary>Show solution</summary>

$\pi \approx 6 \cdot \frac{306}{600} = 3.06$, because the ball of radius 1 has volume $\frac{4}{3}\pi$, the cube $8$, and the ratio is $\frac{\pi}{6}$.

</details>

### Exercise 6: Dropping needles

[Drop needles](?mode=needle&_hide=1) A class drops $100$ toothpicks onto lined paper. They are as long as the line spacing and $64$ cross a line. What estimate of $\pi$ do you get? How many hits would you expect for exactly $\pi$?

<details>
<summary>Show solution</summary>

With $l = d$: $\pi \approx \frac{2n}{k} = \frac{200}{64} = 3.125$. You would expect $100 \cdot \frac{2}{\pi} \approx 63.7$ hits, so about $64$.

</details>

### Exercise 7: Area under the parabola

[Open the parabola](?mode=area&_hide=1) Of $1000$ random points, $341$ lie below the parabola $y = x^2$. Estimate the area. What is its exact value?

<details>
<summary>Show solution</summary>

$A \approx 0.341$. Exactly, $A = \frac{1}{3} \approx 0.333$. (Integral calculus gives this later.)

</details>

### Exercise 8: Class experiment

[Add points](?_hide=1) Everyone adds 1000 points. How do you combine all results into a better estimate?

<details>
<summary>Show solution</summary>

Add all hits and all points: $\pi \approx 4 \cdot \frac{k_1 + k_2 + \ldots}{n_1 + n_2 + \ldots}$. With 25 people that is 25,000 points and the fluctuation is about 5 times smaller. Single people can still be closer to $\pi$ than the whole class.

</details>

## Ideas for the classroom

- **Use:** grades 7 to 10. Links random experiments, area and the Pythagorean theorem.
- **Pond:** let students guess first (“How large is the pond?”), then develop the method.
- **Collecting estimates:** each group adds 1000 points and the values go on the board. They visibly scatter around $\pi$. Then show “How accurate?”.
- **Typical misconceptions:**
  - “With enough points you get exactly $\pi$.” The value only gets closer and keeps fluctuating.
  - “Twice as many points, twice as accurate.” Halving the error needs about 4 times as many.
  - “More points are closer every single time.” This only holds on average.
  - “Random points must look even.” Chance has gaps and clumps.
  - “The circle fills three quarters, so $\pi = 3$.” It fills about 78.5 %.
- **Buffon hands-on:** drop toothpicks onto lined paper and count, then continue in the simulation with many drops.
