## What is it about?

A **dynamical system** describes how a state changes over time, with a rule that fixes what happens next. Even very simple rules can produce surprising behaviour: regular oscillations, apparent randomness or shapes that contain reduced copies of themselves.

### Predator and prey

There are $x$ prey animals (for example snowshoe hares) and $y$ predators (for example lynx). The **Lotka-Volterra model** gives the rates of change:

$$x' = a\,x - b\,x\,y, \qquad y' = d\,x\,y - c\,y$$

- Without predators the prey grows exponentially (rate $a$).
- Without prey the predators die out (rate $c$).
- Encounters ($x \cdot y$) reduce the prey and increase the predators.

In the simulation $b = 0.1$ and $d = 0.075$ are fixed. The result are **shifted oscillations**: the predators reach their maximum after the prey had its maximum. In the **phase diagram** (prey to the right, predators upwards) a closed orbit around the **equilibrium** $\big(\tfrac{c}{d} \mid \tfrac{a}{b}\big)$ appears.

Two properties are special:

- The equilibrium is **neutrally stable**: nearby orbits circle it without approaching or leaving it. Along every orbit $V = d\,x - c\ln x + b\,y - a\ln y$ stays the same.
- The **mean** over a full period is exactly the equilibrium (Volterra): from $\tfrac{y'}{y} = d\,x - c$ it follows after one cycle that the mean of $x$ equals $\tfrac{c}{d}$.

If the prey grows only **up to a limit** ($a\,x\,(1 - \tfrac{x}{K})$), the picture changes: the oscillation is damped and the orbit runs to the equilibrium $\big(\tfrac{c}{d} \mid \tfrac{a}{b}(1 - \tfrac{c}{d\,K})\big)$, provided $K > \tfrac{c}{d}$. Otherwise the predators die out.

The model is greatly simplified. Real populations also depend on disease, weather, hunting and other species. Lynx and snowshoe hare are a well-known example of fluctuations, but the simulation shows no measured data.

### The logistic sequence

A population is measured as a fraction $x$ between 0 and 1, grows with the factor $r$ and is slowed down by scarce food:

$$x_{n+1} = r \cdot x_n \cdot (1 - x_n)$$

In the **cobweb diagram** you move alternately vertically to the parabola and horizontally to the line $y = x$. The **fixed values** are $0$ and $1 - \tfrac1r$. A fixed value attracts the sequence if $|f'| < 1$ there. At $1 - \tfrac1r$ we have $|f'| = |2 - r|$.

| $r$ | Long-term behaviour |
| --- | --- |
| up to 1 | the sequence tends to 0 |
| 1 to 3 | approach to $1 - \tfrac1r$ |
| 3 to $1 + \sqrt6 \approx 3.449$ | period 2 |
| then up to $r_\infty \approx 3.5699$ | period 4, 8, 16, … |
| from $r_\infty$ to 4 | **chaos**, interrupted by windows of order |

For $r > 4$ the sequence leaves the interval $[0;1]$.

The **distances** between successive doubling points become smaller and smaller; their ratio approaches the **Feigenbaum constant** $\delta \approx 4.6692$. Above $r_\infty$ there is not chaos everywhere: from $1 + \sqrt8 \approx 3.828$ there is, for example, a window with period 3.

### Chaos and sensitivity

Chaos is **not randomness**: the same starting value and rule give exactly the same sequence. Still, chaotic sequences cannot be predicted for long, because tiny differences in the starting value grow on average roughly exponentially. The **Lyapunov exponent** measures this growth; for $r = 4$ it is $\ln 2$. You can experience something similar with the [double pendulum](../../../physics/oscillations-and-waves/double-pendulum-chaos/).

### Fractals

A **fractal** arises when a rule is applied again and again to smaller parts. It contains **reduced copies of the whole** (self-similarity). This does not mean that every possible detail looks like the whole.

- **Koch snowflake:** each segment is divided into three and a spike is added above the middle third. Each stage the border becomes $\tfrac43$ times as long. The area approaches $\tfrac85$ times the starting triangle.
- **Sierpinski triangle:** the middle sub-triangle is removed from every triangle. The area is multiplied by $\tfrac34$ each stage.
- **Cantor set:** the middle third is removed from every segment. The total length is $(\tfrac23)^n$.

If a fractal consists of $N$ copies at scale $1 : s$, its **similarity dimension** is $D = \tfrac{\ln N}{\ln s}$: Koch curve $\approx 1.2619$, Sierpinski triangle $\approx 1.5850$, Cantor set $\approx 0.6309$.

### Coastline length

If you measure a ragged line with a shorter and shorter ruler, you find more bays and measure more. For real coastlines this holds **only roughly and only over a range of scales**. A smooth arc, in contrast, approaches its length.

### Outlook: Mandelbrot set

Every complex number $c$ has the sequence $z_{n+1} = z_n^2 + c$ with $z_0 = 0$. The Mandelbrot set contains all $c$ for which this sequence stays bounded. For real $c$ it corresponds to the logistic sequence with $c = \tfrac{r(2 - r)}{4}$. More about [complex numbers](../../numbers-and-operations/complex-numbers/).

Related topics: [growth models](../../functions/growth-models/), [exponential growth](../../functions/exponential-growth/), [sequences and series](../../functions/sequences-and-series-limit/) and [direction fields](../direction-field-differential-equations/).

## Try it out

- [Hares and foxes](?mode=raeuber&a=1&c=1.5&x0=30&y0=5&tm=4): play the time. When are there most predators?
- [Means](?mode=raeuber&a=1&c=1.5&x0=40&y0=10&tm=8&mw=1): compare the dashed means with the equilibrium.
- [Closed orbits](?mode=feld&x0=35&y0=10&gr=0&nk=1): tap different places. What do all orbits have in common?
- [Damped oscillation](?mode=feld&x0=40&y0=4&gr=1&gk=60): reduce $K$ below 20. What happens to the predators?
- [Cobweb at r = 3.2](?mode=logistisch&r=3.2&xs=0.2&ln=30): increase $r$ in small steps up to 4.
- [Feigenbaum diagram](?mode=feigenbaum&fw=ganz&ru=3.2): tap the diagram, then choose the windows.
- [Copy in the window](?mode=feigenbaum&fw=kopie&ru=3.845): compare this picture with the whole diagram.
- [Tiny difference](?mode=empfindlich&er=3.9&ex=0.2&ed=6&en=50): from which step on do the sequences separate?
- [Chaos game](?mode=fraktal&fk=spiel&np=30000): which shape arises from nothing but random steps?
- [Ragged coast](?mode=kueste&ck=kueste&lk=4): how does the length change with the ruler?
- [Mandelbrot](?mode=mandel&mz=ganz&cr=-1&ci=0&mn=12): follow the sequence for different points.

## Tasks

**1. Equilibrium.** For $a = 1$, $b = 0.1$, $c = 1.5$ and $d = 0.075$, find the equilibrium with both species. [Load task](?mode=raeuber&a=1&c=1.5&x0=30&y0=5&_hide=1)

<details><summary>Show solution</summary>

Both rates of change are $0$: $x = \tfrac{c}{d} = 20$ and $y = \tfrac{a}{b} = 10$.

</details>

**2. Limited prey.** What is the predator population at the equilibrium if in addition $K = 60$? [Load task](?mode=feld&a=1&c=1.5&x0=40&y0=4&gr=1&gk=60&_hide=1)

<details><summary>Show solution</summary>

$y = \tfrac{a}{b}\big(1 - \tfrac{x}{K}\big)$ with $x = 20$: $10 \cdot (1 - \tfrac13) = \tfrac{20}{3} \approx 6.67$.

</details>

**3. Fixed value.** Which value does the logistic sequence tend to for $r = 2.5$? Is it attracting? [Load task](?mode=logistisch&r=2.5&xs=0.2&ln=30&_hide=1)

<details><summary>Show solution</summary>

$x = 1 - \tfrac1r = 0.6$. Since $|2 - r| = 0.5 < 1$ it is attracting.

</details>

**4. Reading the period.** Which period does the sequence have for $r = 3.2$? Read off the two values. [Load task](?mode=logistisch&r=3.2&xs=0.2&ln=30&_hide=1)

<details><summary>Show solution</summary>

Period 2 with the values $0.513$ and $0.799$.

</details>

**5. Snowflake.** The starting triangle has side length 1. How long is the border after 5 stages? [Load task](?mode=fraktal&fk=koch&fn=5&_hide=1)

<details><summary>Show solution</summary>

$3 \cdot \big(\tfrac43\big)^5 = \tfrac{1024}{81} \approx 12.64$.

</details>

**6. Sierpinski.** How many triangles are there after 6 stages, and what share of the area is left? [Load task](?mode=fraktal&fk=sierpinski&fn=6&_hide=1)

<details><summary>Show solution</summary>

$3^6 = 729$ triangles and $\big(\tfrac34\big)^6 \approx 0.178$, about 18 % of the area.

</details>

**7. Sensitivity.** For $r = 3.9$ the starting values differ by $0.000001$. From which step on is the distance greater than $0.1$? [Load task](?mode=empfindlich&er=3.9&ex=0.2&ed=6&en=30&_hide=1)

<details><summary>Show solution</summary>

From step 22. With a difference of $0.0001$ it takes only 16 steps.

</details>

**8. Mandelbrot.** Compute the first four terms of the sequence for $c = -1$. Is $c$ in the set? [Load task](?mode=mandel&cr=-1&ci=0&mn=4&_hide=1)

<details><summary>Show solution</summary>

$z_1 = -1$, $z_2 = 0$, $z_3 = -1$, $z_4 = 0$. The sequence oscillates, so it stays bounded: $c$ belongs to the set.

</details>

## Ideas for teaching

- Play predator and prey as a group game with counters: whoever counts finds a time-shifted fluctuation but no smooth curve. Then compare model and reality.
- Compute the logistic sequence by calculator for $r = 2.5$ and $r = 3.2$ first, then guess what happens at $r = 3.5$.
- Two groups compute the same chaotic sequence, one rounds to three digits. From when on do they differ?
- Draw the Koch curve on squared or triangular paper and keep a table of its length.
- Measure a coastline on a map with compasses at different openings and discuss the limits of the fractal model.
