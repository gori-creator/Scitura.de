## What is it about?

A **sequence** is a list of numbers in a fixed order: $a_1, a_2, a_3, \dots$ The number $a_n$ is called the term with index $n$. In this simulation counting always starts at $n = 1$.

Adding the terms gives something new. The **partial sum** $s_n = a_1 + a_2 + \dots + a_n$ collects the first $n$ terms. The sequence of partial sums $s_1, s_2, s_3, \dots$ is called a **series**. So a sequence and a series are two different things: the sequence asks about the single terms, the series about their sum.

### Describing sequences

- **Explicit:** $a_n$ is computed straight from $n$, for example $a_n = 3n + 1$. This gives $a_{100}$ at once.
- **Recursive:** a starting value and a rule for one step, for example $a_1 = 4$ and $a_n = a_{n-1} + 3$.

The first terms do **not fix a unique rule**. Join $n$ points on a circle in pairs by chords, with no three chords through one point: you get $1, 2, 4, 8, 16, 31, \dots$ regions, not $32$. Only the rule of the figure determines the sequence.

### Arithmetic and geometric

- **Arithmetic sequence:** the same difference $d$ is added from term to term: $a_n = a_1 + (n-1)\,d$.
- **Geometric sequence:** each term is $q$ times the previous one: $a_n = a_1 \cdot q^{\,n-1}$.

For $q > 1$ and $a_1 > 0$ the geometric sequence overtakes every arithmetic one, even if it starts behind.

### Limit

A sequence has the **limit** $g$ if for **every** number $\varepsilon > 0$ there is an index $N$ from which on **all** terms satisfy $|a_n - g| < \varepsilon$.

- “Getting arbitrarily close” alone is not enough. The sequence $(-1)^n \cdot \frac{n}{n+1}$ comes arbitrarily close to $1$ and to $-1$ again and again, yet has no limit.
- The limit may be reached: the constant sequence $2, 2, 2, \dots$ has the limit $2$.
- The smaller $\varepsilon$, the larger $N$ generally has to be.

**Limit laws:** if $a_n \to a$ and $b_n \to b$, then $a_n \pm b_n \to a \pm b$ and $a_n \cdot b_n \to a \cdot b$, and for $b \neq 0$ also $\frac{a_n}{b_n} \to \frac{a}{b}$. So $\frac{n}{n+1} = \frac{1}{1 + 1/n} \to 1$.

### Sums of finitely many terms

- **Arithmetic (Gauss’s trick):** write the sum forwards and backwards; every pair gives $a_1 + a_n$. So $s_n = \frac{n\,(a_1 + a_n)}{2}$.
- **Odd numbers:** $1 + 3 + 5 + \dots + (2n-1) = n^2$.
- **Geometric (subtraction trick):** $s_n - q\,s_n = a_1 - a_1 q^n$, so $s_n = a_1 \cdot \frac{1 - q^n}{1 - q}$ for $q \neq 1$. For $q = 1$ we have $s_n = n \cdot a_1$.

### Infinite series

A series has a value if its partial sums have a limit.

- **Geometric:** for $|q| < 1$ we have $q^n \to 0$ and $a_1 + a_1 q + a_1 q^2 + \dots = \frac{a_1}{1-q}$. For $|q| \geq 1$ and $a_1 \neq 0$ the terms do not tend to $0$, so there is no value.
- **Harmonic:** $1 + \tfrac12 + \tfrac13 + \dots$ grows beyond every bound although its terms tend to $0$. The blocks $\tfrac13 + \tfrac14$, $\tfrac15 + \dots + \tfrac18$ and so on are each at least $\tfrac12$. Hence $1 + \tfrac12 + \dots + \tfrac1{2^m} \geq 1 + \tfrac m2$.
- **Inverse squares:** $1 + \tfrac14 + \tfrac19 + \dots = \frac{\pi^2}{6} \approx 1.6449$. This result is due to Euler; the simulation shows it but does not prove it.

### Applications

- **Savings plan:** an instalment $R$ every year at $p\,\%$ interest, with $q = 1 + \frac p{100}$: paid at the end of the year, $K_n = R \cdot \frac{q^n - 1}{q - 1}$. Taxes and fees are ignored; the account table rounds to the cent every year.
- **Loan:** the debt is recursive: $R_n = R_{n-1} \cdot q - A$. If the instalment $A$ only covers the interest, the debt never shrinks.
- **Bouncing ball:** dropped from height $h$ and reaching $q$ times the previous height each time, its total path is $h \cdot \frac{1+q}{1-q}$. The time stays finite too. The model ignores air and the duration of the impacts.
- **Recurring decimals:** $0.999\ldots = 0.9 + 0.09 + \dots$ is a geometric series with $q = \tfrac1{10}$ and value $1$. The gap $1 - s_n = 10^{-n}$ gets smaller than every positive number. There is no “largest number below 1”.
- **Koch snowflake:** stage $0$ is a triangle. The perimeter grows like $(4/3)^n$ without bound, the area stays below $\frac85$ of the triangle area.

Related: the simulations on exponential growth, growth models, limits, Taylor polynomials, Fourier series, improper integrals, Newton’s method and the exponential function.

## Try it

- [Matchsticks](?mode=entdecken&mu=hoelzer&n=5): how many matches are added per square?
- [Circle regions](?mode=entdecken&mu=kreis&n=6): count the regions for 1 to 6 points.
- [Doubling against adding](?mode=vergleich&a=1&d=5&vq=2&m=10): from which index is the geometric sequence ahead?
- [ε strip for 1/n](?mode=grenz&sq=inv&eps=0.1): make ε smaller and watch N.
- [Two accumulation points](?mode=grenz&sq=zwei&eps=0.2&gm=eigen&gv=1): why is 1 not the limit?
- [Sequence for e](?mode=grenz&sq=euler&eps=0.1): from which N are the terms closer than 0.1 to e?
- [Gauss’s trick](?mode=summen&sk=arith&sa=1&sd=1&s=10): where is the formula in the picture?
- [Subtraction trick](?mode=summen&sk=geom&sa=1&q=3&s=5): which cards cancel?
- [Geometric series](?mode=unendlich&rk=geom&a=1&q=0.5&k=10): change q. When does the series have a value?
- [Harmonic series](?mode=unendlich&rk=harm&hm=8): how large is each block at least?
- [Ball](?mode=anwendung&ac=ball&bh=2&bq=0.6&bn=5): how far does it bounce altogether?
- [0.999…](?mode=anwendung&ac=dezimal&dz=9&dn=4): what is left between sₙ and 1?

## Tasks

**1. ε strip.** From which $N$ is $\tfrac1n < 0.05$ for all $n \ge N$? [Load task](?mode=grenz&sq=inv&eps=0.05&_hide=1)

<details><summary>Show solution</summary>

$\tfrac1n < 0.05$ means $n > 20$, so $N = 21$. At $n = 20$ the distance is exactly $0.05$, which is not less than $\varepsilon$.

</details>

**2. Infinite series.** Compute $3 + 1 + \tfrac13 + \tfrac19 + \dots$ [Load task](?mode=unendlich&rk=geom&a=3&q=1/3&k=8&_hide=1)

<details><summary>Show solution</summary>

$a_1 = 3$ and $q = \tfrac13$, so $\frac{3}{1 - 1/3} = 4.5$.

</details>

**3. Gauss.** Compute $1 + 2 + 3 + \dots + 100$. The picture shows the sum up to 10. [Load task](?mode=summen&sk=arith&sa=1&sd=1&s=10&_hide=1)

<details><summary>Show solution</summary>

$s_{100} = \frac{100 \cdot (1 + 100)}{2} = 5050$.

</details>

**4. Matchsticks.** How many matches do 10 squares in a row need, and 100? [Load task](?mode=entdecken&mu=hoelzer&n=10&_hide=1)

<details><summary>Show solution</summary>

$a_n = 3n + 1$, so $a_{10} = 31$ and $a_{100} = 301$.

</details>

**5. Savings plan.** You pay in €1200 at the end of every year for 10 years at 3 %. How much do you have? [Load task](?mode=anwendung&ac=spar&sr=1200&zp=3&t=10&vb=0&_hide=1)

<details><summary>Show solution</summary>

$K_{10} = 1200 \cdot \frac{1.03^{10} - 1}{0.03} \approx 13{,}756.66\ \text{€}$ (no intermediate rounding, no taxes or fees). Rounding to the cent every year gives €13,756.65.

</details>

**6. Ball.** A ball is dropped from 2 m and bounces to 60 % of the previous height each time. What total distance does it travel? [Load task](?mode=anwendung&ac=ball&bh=2&bq=0.6&bn=5&_hide=1)

<details><summary>Show solution</summary>

$W = 2 \cdot \frac{1 + 0.6}{1 - 0.6} = 8\ \text{m}$, within about 5.03 s ($g = 9.81\ \text{m/s}^2$).

</details>

**7. The number e.** From which $N$ are all terms of $(1 + \tfrac1n)^n$ closer than $0.1$ to $e$? [Load task](?mode=grenz&sq=euler&eps=0.1&_hide=1)

<details><summary>Show solution</summary>

Trying out: $a_{12} \approx 2.613$ is farther than $0.1$ from $e \approx 2.718$, $a_{13} \approx 2.621$ is not. The sequence increases, so $N = 13$.

</details>

**8. Koch curve.** What is the perimeter of the snowflake at stage 4 if the triangle has side 1? [Load task](?mode=anwendung&ac=koch&kn=4&_hide=1)

<details><summary>Show solution</summary>

$U_4 = 3 \cdot \left(\tfrac43\right)^4 = \tfrac{256}{27} \approx 9.48$.

</details>

## Ideas for the classroom

- Let students lay patterns (matches, tables, coins) and compare the explicit and the recursive rule.
- For the circle regions, have them bet on the number for 6 points before counting.
- Play the ε strip as a game: one student names ε, the other has to find an N. Then show with two accumulation points that the game cannot always be won.
- The harmonic series in groups: each group shows that one block is at least $\tfrac12$.
- Debate $0.999\ldots = 1$ and settle it with the series.
- Rebuild savings plan and loan in a spreadsheet and talk about rounding.
