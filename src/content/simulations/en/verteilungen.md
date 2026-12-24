---
description: "Poisson, hypergeometric, geometric and exponential distributions: count, draw, wait and decide which one fits. With the limit of the binomial distribution and exercises."
---

## What is it about?

The [binomial distribution](../binomial-distribution/) fits when an experiment is repeated a **fixed number** $n$ of times, independently and with the same success probability $p$. Many questions look different: you count events in a time span, you draw without replacement, you wait for the first hit or you measure a time. Each has its own distribution. (For the bell-curve approximation see the [normal distribution](../normal-distribution/).)

| Distribution | Question | Values | Mean | Variance |
|---|---|---|---|---|
| Binomial | How many hits in $n$ trials? | $0, \dots, n$ | $np$ | $np(1-p)$ |
| Poisson | How many events in a time span? | $0, 1, 2, \dots$ | $\lambda$ | $\lambda$ |
| Hypergeometric | How many hits without replacement? | $0, \dots, n$ | $n\frac{M}{N}$ | $n\frac{M}{N}\left(1-\frac{M}{N}\right)\frac{N-n}{N-1}$ |
| Geometric | On which trial is the first hit? | $1, 2, 3, \dots$ | $\frac1p$ | $\frac{1-p}{p^2}$ |
| Exponential | How long until the next event? | $t \ge 0$ (continuous) | $\frac1\lambda$ | $\frac1{\lambda^2}$ |

## Poisson distribution: counting events

Calls in a minute, typos on a page, decays in a second: there is no fixed number of trials, but an average number $\lambda$ per section. Then

$$P(X = k) = \frac{\lambda^k}{k!}\, e^{-\lambda}, \qquad k = 0, 1, 2, \dots$$

**Assumptions:** events occur independently of each other, the average rate is constant, and two events never coincide exactly. This is violated, for instance, when cars arrive in groups behind traffic lights or when calls are more frequent at noon than at night.

$\lambda$ is an **average**, not a rule: with $\lambda = 3$ some minutes have 0 calls and others 7. $\lambda$ also belongs to a particular time span: with 3 events per minute, $\lambda = 1.5$ for 30 seconds.

## The limit of the binomial distribution

Keep $\lambda = n \cdot p$ fixed and let $n$ grow; then $B(n;p)$ approaches the Poisson distribution:

$$\binom{n}{k} p^k (1-p)^{n-k} = \frac{\lambda^k}{k!} \cdot \frac{n (n-1) \cdots (n-k+1)}{n^k} \cdot \left(1 - \frac{\lambda}{n}\right)^{n} \cdot \left(1 - \frac{\lambda}{n}\right)^{-k} .$$

As $n \to \infty$ the second factor tends to 1 (each of the $k$ fractions $\frac{n-i}{n}$ tends to 1), the third to $e^{-\lambda}$ and the fourth to 1. What remains is $\frac{\lambda^k}{k!} e^{-\lambda}$.

How good is this for finite $n$? For $\lambda = 3$ the largest difference is about 4.3 percentage points at $n = 10$, about 0.7 at $n = 50$ and below 0.1 at $n = 500$. A common **rule of thumb** (not a proven limit) is $n \ge 50$ and $p \le 0.05$. Proven, on the other hand, is Le Cam's bound: all deviations together are at most $2 n p^2$.

## Hypergeometric distribution: without replacement

An urn contains $N$ balls, $M$ of them hits. You draw $n$ balls **without replacement**. Then

$$P(X = k) = \frac{\binom{M}{k} \binom{N-M}{n-k}}{\binom{N}{n}} .$$

**Assumption:** every selection of $n$ balls is equally likely. The draws are **not** independent, because the contents change after every draw. If the urn is large compared with the sample (rule of thumb $n \le 0.05 \cdot N$), the binomial distribution with $p = \frac{M}{N}$ is a good approximation. For a lottery or a small lot it is not.

## Geometric distribution: waiting for the first hit

A trial with success probability $p$ is repeated until the first hit. Here $X$ is the **number of the trial** with the first hit (from 1):

$$P(X = k) = (1-p)^{k-1}\, p, \qquad P(X \le k) = 1 - (1-p)^k .$$

Some books count the **misses** $Y = X - 1$ instead (from 0): $P(Y = k) = (1-p)^k p$. So first make clear what is counted.

**Memorylessness:** after $m$ misses, the probability of $k$ further misses is the same as at the start:

$$P(X > m + k \mid X > m) = P(X > k) = (1-p)^k .$$

This refutes the fallacy "the six is due now". The die remembers nothing.

## Exponential distribution: waiting times

If events occur independently at a constant rate $\lambda$, the time $T$ until the next event is exponentially distributed with density $f(t) = \lambda e^{-\lambda t}$ for $t \ge 0$:

$$P(T \le t) = 1 - e^{-\lambda t}, \qquad E(T) = \frac1\lambda .$$

- $T$ is **continuous**. A probability is an **area** under the density. For a single instant $P(T = t) = 0$.
- The density is **not** a probability. Its unit is "per hour" and it may exceed 1: with $\lambda = 2$ per hour, $f(0) = 2$.
- For a narrow strip, approximately $P(t \le T \le t + d) \approx f(t) \cdot d$.
- $T$ is memoryless too: $P(T > s + t \mid T > s) = P(T > t)$.
- The **half-life** is the median $\frac{\ln 2}{\lambda}$, not the mean $\frac1\lambda$. After the mean waiting time, $1 - e^{-1} \approx 63.2\,\%$ of cases have already happened.

**Limits:** parts that wear out age; their failure rate is not constant. A bus with a timetable does not arrive at random.

## Try it

- [Helpline, 100 minutes](?mode=beob&sit=anruf&lam=3&st=7&bk=5&sd=1): How often were there at most 5 calls? Compare with $P(X \le 5)$, then press play starting from a few minutes.
- [Raisins in a cake](?mode=beob&sit=rosinen&lam=4&st=6&bk=0&sd=2): How likely is a slice without raisins?
- [Approximation at n = 10](?mode=grenz&gl=3&gn=0&gk=3): Increase the level of $n$ and watch the differences.
- [Lottery 6 of 49](?mode=urne&un=49&um=6&uz=6&uk=3&uv=1&ud=30&sd=4): How large is the difference to drawing with replacement?
- [Large urn](?mode=urne&un=100&um=30&uz=5&uk=2&uv=1&ud=30&sd=2): Here the two distributions are close.
- [Trial by trial](?mode=treffer&tp=0.17&tk=3&tm=10&tz=versuch&tr=0&sd=6): Press play. Does anything change after many misses?
- [Waiting time](?mode=warte&wa=flaeche&rt=0.5&wt=2): From which time $t$ is $P(T \le t)$ above 90 %?
- [Exactly 2 hours?](?mode=warte&wa=punkt&rt=0.5&wt=2&wd=0.5): Make the strip narrower.
- [100 devices](?mode=warte&wa=halb&rt=0.5&wt=1.5&sd=3): Compare the half-life with the mean lifetime.
- [Which fits?](?mode=wahl&wf=3&wg=0&wr=0): Decide before showing the path.

## Tasks

**1. Call centre.** On average 3 calls arrive per minute. What is the probability of no call in a minute, and of at least one? [Load task](?mode=beob&sit=anruf&lam=3&st=7&bk=0&sd=1&_hide=1)

<details><summary>Show solution</summary>

$P(X = 0) = e^{-3} \approx 0.0498$, about 5.0 %. Complement: $P(X \ge 1) = 1 - e^{-3} \approx 95.0\,\%$.

</details>

**2. Light bulbs.** Each of 400 bulbs is faulty with $p = 0.005$, independently. Approximate the probability that none is faulty and compare with the exact value.

<details><summary>Show solution</summary>

$\lambda = 400 \cdot 0.005 = 2$. Poisson: $e^{-2} \approx 13.53\,\%$. Exact (binomial): $0.995^{400} \approx 13.47\,\%$. The approximation is off by about 0.07 percentage points.

</details>

**3. Bicycles.** On average 3 bicycles per minute pass a point. How likely are exactly 2 within 30 seconds?

<details><summary>Show solution</summary>

For 30 seconds $\lambda = 1.5$. $P(X = 2) = \frac{1.5^2}{2!} e^{-1.5} \approx 25.1\,\%$.

</details>

**4. Quality control.** A delivery of 20 parts contains 4 faulty ones. 5 are tested without replacement. How likely is none faulty? What would the calculation with replacement give? [Load task](?mode=urne&un=20&um=4&uz=5&uk=0&uv=1&ud=0&sd=1&_hide=1)

<details><summary>Show solution</summary>

$P(X = 0) = \dfrac{\binom{4}{0}\binom{16}{5}}{\binom{20}{5}} = \dfrac{4368}{15504} \approx 28.2\,\%$. With replacement: $0.8^5 \approx 32.8\,\%$. The sample is a quarter of the lot, so the approximation is poor here.

</details>

**5. Lottery.** Find the probability of exactly 3 correct numbers in "6 of 49".

<details><summary>Show solution</summary>

$\dfrac{\binom{6}{3}\binom{43}{3}}{\binom{49}{6}} = \dfrac{20 \cdot 12341}{13983816} \approx 1.8\,\%$.

</details>

**6. Guessing.** A question has four options and is guessed each time ($p = 0.25$). How likely is the first hit exactly on trial 3? How many trials are needed for at least a 90 % chance of a hit? [Load task](?mode=treffer&tp=0.25&tk=3&tm=0&tz=versuch&tr=0&sd=9&_hide=1)

<details><summary>Show solution</summary>

$P(X = 3) = 0.75^2 \cdot 0.25 \approx 14.1\,\%$. From $1 - 0.75^n \ge 0.9$ we get $n \ge \frac{\ln 0.1}{\ln 0.75} \approx 8.0039$, so $n = 9$. With $n = 8$ it is only 89.99 %.

</details>

**7. Waiting time.** A part without ageing fails at rate $\lambda = 0.5$ per hour. How likely does it fail within 2 hours? After what time have 90 % of such parts failed? [Load task](?mode=warte&wa=flaeche&rt=0.5&wt=2&_hide=1)

<details><summary>Show solution</summary>

$P(T \le 2) = 1 - e^{-1} \approx 63.2\,\%$. From $1 - e^{-0.5 t} = 0.9$ follows $t = 2 \ln 10 \approx 4.6$ hours.

</details>

**8. Already waited.** At the same rate a part has already run for 3 hours. How likely does it last more than 2 further hours?

<details><summary>Show solution</summary>

By memorylessness: $P(T > 5 \mid T > 3) = P(T > 2) = e^{-1} \approx 36.8\,\%$.

</details>

## Ideas for the classroom

- **Collect data:** count something random in equal sections (mistakes in pages of text, raisins in pieces of biscuit) and compare with the Poisson distribution, questioning the assumptions.
- **Estimate first:** the class guesses the probability of a six after ten misses, then plays the "First hit" view.
- **A disputed density:** show the "Waiting time" view with $\lambda = 2$ and ask whether a probability can be 2.
- **Criticise the model:** in "Which fits?" invent for each situation a variation where the model no longer fits.
- **Going further:** justify the limit from binomial to Poisson step by step (advanced level).

The random experiments shown are simulated and always identical for the same run number. Computed values and simulated frequencies are labelled separately. Table values are rounded so that they add up to the sums shown; a single value may therefore differ by 0.01 in the last digit.
