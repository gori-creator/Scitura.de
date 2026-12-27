## What is it about?

If you throw a die $n$ times and get a six $k$ times, then

- $k$ is the **absolute frequency** and
- $h_n = \dfrac{k}{n}$ is the **relative frequency** of the six.

Example: $17$ sixes in $100$ throws give $h_{100} = \dfrac{17}{100} = 0.17 = 17\,\%$.

With few throws $h_n$ varies a lot. The more often you throw, the more the relative frequency **settles** – close to the **probability** $p$ (coin: $p = 0.5$, die: $p = \frac{1}{6} \approx 0.167$). This is called the **empirical law of large numbers**.

There is no guarantee, though: usually $h_n$ gets closer to $p$ with more throws, but not always. Even after many throws $h_n$ can move a little further away again – large deviations just become less and less likely.

Conversely, this is used to **estimate** unknown probabilities: for a drawing pin you cannot calculate $p$ for "point up" – but after very many throws $h_n$ is a good estimate of $p$.

**Important:** Chance does not "even out". A die has no memory – after five throws without a six, a six is not more likely on the next throw. The relative frequency approaches $p$ because early outliers are spread over more and more throws.

### The funnel

The green funnel shows the range $p \pm 1.96 \cdot \sqrt{\dfrac{p(1-p)}{n}}$. After $n$ throws the relative frequency of about 95 % of all runs lies inside it. It gets narrower as $n$ grows – half as wide for four times as many throws.

### Experience and theorem (for older students)

The **empirical** law is an observation: frequencies settle down. The **mathematical** theorem (Bernoulli) says more precisely: the probability that $h_n$ differs from $p$ by more than a fixed amount tends to $0$ as $n \to \infty$. It does not say that every further throw brings it closer.

## Controls

- **Topic** chooses the view. In runs you throw with the buttons or press **Play**.
- **Series no.** always gives the same random sequence, so a shared link shows the same.
- The table shows the latest throws; hits are circled in yellow.

## The views

- **One run** and **20 runs:** relative frequency against the number of throws.
- **Count or relative gap?** The gap of the count from $\frac n2$ typically grows like $\sqrt n$, the gap of the relative frequency from $0.5$ shrinks like $\frac{1}{\sqrt n}$.
- **Does the coin have a memory?** Counts what follows 2 to 5 heads. Guess first, then count.
- **Real or made up?** Two sequences of 50 tosses. Real chance has surprisingly long runs.
- **Fair or loaded?** A die is fair or loaded towards the six. Decide after 30, 300 and 3000 throws.
- **Sum of two dice:** sums with $\frac1{36}$ to $\frac6{36}$.
- **Practice:** “Counts and estimates”, “Basics” and “Advanced”.

## Limits of the model

- The simulation uses pseudo-randomness and ideal objects. For the drawing pin $p$ is a chosen model value.
- The “made-up” sequence is a model: it changes with 65 % and never has more than three equal results. Not every person writes like that, and a single pair can mislead.
- The loaded die only favours the six (and shows the one less often). Judging by eye is no proof; older students learn the hypothesis test for this. With six bars, even a fair die sometimes has one outside the grey variation.
- For the hospital we simplify: each baby is a boy with 50 % (in reality about 51 %).

## Try it

1. Throw the die one at a time and watch how much the curve jumps at first. Why is that?
2. Throw 1000 times or press **Play**. Where does the curve settle?
3. Compare with the coin: does the curve become "calm" faster? [Coin](?exp=coin)
4. Estimate the drawing pin's probability without showing it first. [Drawing pin](?exp=tack&showP=0)
5. Switch off the logarithmic axis. What can you see better, what worse? [Linear axis](?logScale=0)
6. **20 runs:** as in a class, 20 people throw at the same time. At first the curves are far apart; as n grows they move together. How many stay inside the funnel? [Coin](?mode=many&exp=coin) · [Die](?mode=many&exp=die)
7. **Count or relative gap?** Which curve calms down? [Compare the gaps](?mode=gap)
8. **Memory:** guess, then count. [After 3 heads](?mode=memory)
9. **Real or made up?** [Which sequence is real?](?mode=fake)
10. **Fair or loaded?** [Check the die](?mode=fair)
11. **Sum of two dice:** [Two dice](?mode=sum)
12. **Practice:** how often do you expect an outcome? Roughly how large is the probability for the drawing pin? [Practice](?mode=quiz&q=1) · [Basics](?mode=quiz&nv=1&q=1) · [Advanced](?mode=quiz&nv=2&q=1)

## Exercises

### Exercise 1: Expectation

About how many sixes do you expect when you throw a die $600$ times? Is it suspicious if there are only $92$ sixes?

<details>
<summary>Show solution</summary>

You expect about $600 \cdot \frac{1}{6} = 100$ sixes. $92$ sixes are **not** suspicious: that is a relative frequency of about $0.153$. At $n = 600$ the funnel ranges from about $0.137$ to $0.196$ – so $0.153$ lies within the usual range of variation.

</details>

### Exercise 2: Estimating the drawing pin

Throw the drawing pin 1000 times without showing the probability. Give an estimate for $p$ ("point up") and then compare it with the set value (tap "Reveal" and switch on "Show probability p" for this). [Load exercise](?exp=tack&showP=0&pTack=0.6&_hide=1)

<details>
<summary>Show solution</summary>

The estimate is the relative frequency after 1000 throws. The set value is $p = 0.6$; after 1000 throws $h$ usually lies between about $0.57$ and $0.63$.

</details>

### Exercise 3: Does the die have a memory?

Lena says: "I haven't thrown a six five times in a row, so one must come soon!" Comment on this.

<details>
<summary>Show solution</summary>

Lena is wrong (this is the so-called **gambler's fallacy**). The throws are independent – the probability of a six is $\frac{1}{6}$ on every throw, no matter what happened before. The relative frequency approaches $p$ not because things even out, but because earlier deviations hardly matter when $n$ is large.

</details>

### Exercise 4: Absolute and relative deviation

With many throws, watch the deviation of the count $|k - n \cdot p|$ and the deviation of the relative frequency $|h_n - p|$. Both are shown under **Results**. What do you notice?

<details>
<summary>Show solution</summary>

The deviation $|h_n - p|$ typically keeps getting smaller. The deviation of the count $|k - n \cdot p|$, however, typically even grows (roughly like $\sqrt{n}$). So the law of large numbers does not say that the counts "even out".

</details>

### Exercise 5: Expectation and reality

A die is rolled $600$ times. How often do you expect a six? Does the six come up exactly that often? In what range does the number lie in about 95 % of all runs?

<details>
<summary>Show solution</summary>

Expected: $n \cdot p = 600 \cdot \frac{1}{6} = 100$. Usually it is not exactly $100$. The funnel for the relative frequency has half-width $1.96 \cdot \sqrt{\frac{\frac{1}{6} \cdot \frac{5}{6}}{600}} \approx 0.030$. For the number this means about $100 \pm 600 \cdot 0.030 = 100 \pm 18$, so roughly between $82$ and $118$. [20 runs](?mode=many&exp=die)

</details>

### Task 6: Memory

Count what follows 3 heads in the coin series. [Load the task](?mode=memory&mt=g&_hide=1)

<details>
<summary>Show solution</summary>

Heads and tails come about equally often, about 50 % each. The tosses are independent.

</details>

### Task 7: Two sequences

Which of the two sequences was really tossed? Explain. [Load the task](?mode=fake&g=1&_hide=1)

<details>
<summary>Show solution</summary>

Sequence A. It has a run of six equal results, sequence B at most three and changes very often. Long runs are normal for real chance.

</details>

### Task 8: Fair or loaded?

Check the die with 30 and with 3000 throws. [Load the task](?mode=fair&g=1&_hide=1)

<details>
<summary>Show solution</summary>

The die is loaded (six with 24 %). After 30 throws this can hardly be seen; after 3000 the six is clearly above the usual variation.

</details>

## Related simulations

[Monte Carlo method](../monte-carlo-pi/) · [Monty Hall problem](../monty-hall-problem/) · [Galton board](../galton-board/) · [Tree diagrams](../tree-diagram-path-rules/)

## Ideas for the classroom

- **Use:** About grades 6 to 8 (Laplace experiments: relative frequency and the empirical law of large numbers). The drawing pin is the classic example of a probability that can only be determined by experiment.
- **Images:** Die, coin, drawing pin and table are shown as photos; if an image is missing, the simulation draws a replacement graphic.
- **Whole class:** the part “20 runs” shows what happens when every person in the class throws their own run. Good for the question why single results scatter a lot but the average does not.
- **Practice:** in “Counts and estimates” odd tasks ask for the expected number $n \cdot p$, even ones for an estimate from a run. “Basics” and “Advanced” add eight task types each.
- **Common stumbling blocks:**
  - Gambler's fallacy ("now the six is due").
  - "600 throws give exactly 100 sixes."
  - The probability is equated with the relative frequency of a short series of trials.
  - “The differences even out.”
  - “The law holds just the same for short series.”
  - “The more throws, the more certain it is exactly $\frac16$.”
- **Funnel:** The limits are based on the normal approximation and are only rough for small $n$ – in lower secondary school the interpretation "almost all runs lie inside" is enough.
