---
description: "Regions without end: when does an improper integral have a finite value? With powers, poles, Gabriel’s horn, applications and practice."
---

## What is it about?

A definite integral $\int_a^b f(x)\,dx$ measures a signed area between two fixed limits. But what if the region is **infinitely long** or **infinitely high**? Then it is an **improper integral**. You compute with a moving limit and ask whether a **limit value** exists.

$$\int_1^{\infty} f(x)\,dx = \lim_{b \to \infty} \int_1^{b} f(x)\,dx$$

If this limit is a number, the integral **converges**. If the value grows without bound or keeps swinging, it **diverges**. The limit $\infty$ is not a number: you must not simply insert it into the antiderivative.

### Two examples that look alike

For $f(x) = \tfrac{1}{x^2}$ we get

$$\int_1^{b} \frac{1}{x^2}\,dx = \Big[-\frac{1}{x}\Big]_1^b = 1 - \frac{1}{b} \;\xrightarrow{\;b \to \infty\;}\; 1 .$$

The region stretches infinitely far and still has the area $1$. For $f(x) = \tfrac{1}{x}$, however, $\int_1^b \tfrac1x\,dx = \ln b$, which grows without bound although this curve also tends to $0$.

**So it is not enough that $f$ tends to $0$.** And numbers for large $b$ do not prove a limit: $\ln b$ is only about $13.8$ at $b = 10^6$ and still grows without end.

### Powers

$$\int_1^{\infty} x^{-p}\,dx = \begin{cases} \dfrac{1}{p-1} & \text{for } p > 1 \\[2mm] \text{divergent} & \text{for } p \le 1 \end{cases}$$

Why is $p = 1$ the borderline? Split the interval into decades $[10^k; 10^{k+1}]$. Each decade adds $10^{1-p}$ times as much as the one before. For $p > 1$ this factor is below $1$, so the contributions form a geometric sequence. For $p = 1$ every decade adds the same, $\ln 10 \approx 2.3026$. For $p = 1.1$ the integral converges to $10$, but up to $b = 10^6$ only about $7.49$ is reached.

### A pole at the edge

If $f$ grows without bound at one limit, replace that limit by $\varepsilon$:

$$\int_0^{1} \frac{1}{\sqrt{x}}\,dx = \lim_{\varepsilon \to 0} \Big[2\sqrt{x}\Big]_\varepsilon^1 = \lim_{\varepsilon \to 0} (2 - 2\sqrt{\varepsilon}) = 2$$

For $\int_0^1 x^{-p}\,dx$ it is the other way round than at infinity: it converges for $p < 1$ and then equals $\tfrac{1}{1-p}$.

### A pole inside and two open sides

If there is a pole **inside**, split there; every part must converge on its own. If you simply insert the antiderivative in $\int_{-1}^{1} \tfrac{1}{x^2}\,dx$, you get $-2$, although the integrand is positive everywhere. In fact the integral diverges.

Likewise $\int_{-\infty}^{\infty} f(x)\,dx$ is defined only if the left and right halves converge **independently**:

$$\int_{-\infty}^{\infty} f(x)\,dx = \lim_{a \to \infty} \int_{-a}^{0} f(x)\,dx + \lim_{b \to \infty} \int_{0}^{b} f(x)\,dx$$

For $f(x) = x$ the choice $b = a$ always gives $0$, but $b = 2a$ gives $\tfrac32 a^2$. For $f(x) = \tfrac{x}{1+x^2}$ the choice $b = a$ also gives $0$, while $b = 2a$ gives $\ln 2$ in the limit. There is no unique value.

### Gabriel’s horn

Rotating $y = \tfrac1x$ for $x \ge 1$ about the $x$-axis gives a finite volume:

$$V = \pi \int_1^{\infty} \frac{1}{x^2}\,dx = \pi .$$

The lateral surface up to $b$ is $M(b) = 2\pi \int_1^b \tfrac1x \sqrt{1 + \tfrac{1}{x^4}}\,dx > 2\pi \ln b$, so it is unbounded. With the length unit $1\,\text{dm}$ the horn holds $\pi$ litres but its surface is infinite. The puzzle resolves: mathematical paint may become arbitrarily thin. Real paint consists of molecules, and a real horn ends where its radius reaches atomic size.

### Comparison test

Sometimes there is no antiderivative. But if $0 \le f(x) \le g(x)$ for all $x \ge a$ and $\int_a^\infty g$ converges, then $\int_a^\infty f$ converges too. Conversely, if $f \ge g \ge 0$ and $\int g$ diverges, so does $\int f$. For instance the Gaussian bell curve converges because $e^{-x^2} \le e^{-x}$ for $x \ge 1$.

### Applications

- **Waiting time:** For pulses without memory (say in a counter) the waiting time has the density $f(t) = \tfrac1\tau e^{-t/\tau}$. The area $\int_0^\infty f$ is $1$, the mean $\int_0^\infty t\,f(t)\,dt$ is $\tau$.
- **Escape energy:** The work per kilogram needed to get from the surface infinitely far away is $\int_R^\infty \tfrac{GM}{r^2}\,dr = \tfrac{GM}{R}$. For the Earth this is about $62.6\,\text{MJ}$, hence a launch speed of roughly $11.2\,\text{km/s}$ (without air and rotation).
- **Drug:** If the concentration falls like $c(t) = c_0 e^{-kt}$ (simplified model), the whole area under the curve is $\tfrac{c_0}{k}$. All numbers are examples, not dosing advice.

Related topics have their own simulations: the integral as signed area, integral function and fundamental theorem, solids of revolution, limits and asymptotes, and the normal distribution.

## Try it

- [1/x²](?mode=grenze&gf=invq&gk=6): Increase $b$ to $10^6$. How close does the value get to $1$?
- [1/x](?mode=grenze&gf=inv&gk=7): How much is added each time $b$ is multiplied by ten?
- [p = 1.1](?mode=potenz&pp=1.1&pm=6): The sum does not look like $10$ for a long time. How can you still tell that it converges?
- [1/√x at the pole](?mode=pol&pc=rand&pq=0.5&pe=4): Push $\varepsilon$ towards $0$, then change $p$ to $1$ and $2$.
- [Pole inside](?mode=pol&pc=innen&pf=quad&pe=2): Why can $-2$ not be right?
- [b = 2a](?mode=beide&bf=bruch&ba=8&bs=doppelt): Compare with $b = a$.
- [Gabriel’s horn](?mode=horn&hb=3): Which quantity stays bounded, which does not?
- [Leaving the Earth](?mode=anwendung&ac=flucht&ag=erde&ar=5): At which distance are nine tenths of the work done?

## Tasks

**1. Convergence at infinity.** Calculate $\int_1^{\infty} x^{-3}\,dx$. [Load exercise](?mode=potenz&pp=3&pm=4&_hide=1)

<details><summary>Show solution</summary>

$\int_1^b x^{-3}\,dx = \big[-\tfrac{1}{2x^2}\big]_1^b = \tfrac12 - \tfrac{1}{2b^2} \to \tfrac12$.

</details>

**2. Divergence.** Show that $\int_1^{\infty} \tfrac{1}{\sqrt{x}}\,dx$ diverges. [Load exercise](?mode=grenze&gf=wurzel&gk=6&_hide=1)

<details><summary>Show solution</summary>

$\int_1^b x^{-1/2}\,dx = 2\sqrt{b} - 2$, which grows without bound as $b \to \infty$.

</details>

**3. Pole at the edge.** Calculate $\int_0^1 x^{-0.75}\,dx$. [Load exercise](?mode=pol&pc=rand&pq=0.75&pe=4&_hide=1)

<details><summary>Show solution</summary>

$\big[4\,x^{0.25}\big]_\varepsilon^1 = 4 - 4\,\varepsilon^{0.25} \to 4$.

</details>

**4. Pole inside.** Examine $\int_{-1}^{1} \tfrac{1}{x^2}\,dx$. [Load exercise](?mode=pol&pc=innen&pf=quad&pe=2&_hide=1)

<details><summary>Show solution</summary>

Split at $0$: $\int_{\varepsilon}^{1} x^{-2}\,dx = \tfrac1\varepsilon - 1$ grows without bound as $\varepsilon \to 0$. The integral does not exist; the result $-2$ from the antiderivative is wrong.

</details>

**5. Both sides.** Compare $\int_{-a}^{a}$ and $\int_{-a}^{2a}$ of $\tfrac{x}{1+x^2}$ as $a \to \infty$. [Load exercise](?mode=beide&bf=bruch&ba=8&bs=doppelt&_hide=1)

<details><summary>Show solution</summary>

Antiderivative $\tfrac12 \ln(1+x^2)$. Symmetric limits give $0$. With $2a$ it is $\tfrac12 \ln\tfrac{1+4a^2}{1+a^2} \to \tfrac12 \ln 4 = \ln 2$. The integral over the whole axis does not exist.

</details>

**6. Gabriel’s horn.** How large is the volume of the whole horn, and why is the lateral surface infinite? [Load exercise](?mode=horn&hb=6&_hide=1)

<details><summary>Show solution</summary>

$V = \pi \cdot 1 = \pi$ (cubic units). The surface exceeds $2\pi \int_1^b \tfrac1x\,dx = 2\pi \ln b$, which grows without end.

</details>

**7. Escape speed from the Moon.** Given $GM = 4.905 \cdot 10^{12}\,\text{m}^3/\text{s}^2$ and $R = 1737.4\,\text{km}$. Which speed is needed? [Load exercise](?mode=anwendung&ac=flucht&ag=mond&ar=5&_hide=1)

<details><summary>Show solution</summary>

$\tfrac{GM}{R} \approx 2.82 \cdot 10^6\,\text{J/kg}$, so $v = \sqrt{2\,GM/R} \approx 2.38\,\text{km/s}$.

</details>

**8. Area under a concentration curve.** $c_0 = 12.5\,\text{mg/L}$, half-life $8\,\text{h}$. How large is $\int_0^\infty c(t)\,dt$? [Load exercise](?mode=anwendung&ac=dosis&ah=8&at=4&_hide=1)

<details><summary>Show solution</summary>

$k = \tfrac{\ln 2}{8\,\text{h}}$, area $= \tfrac{c_0}{k} = \tfrac{12.5 \cdot 8}{\ln 2} \approx 144.3\,\text{mg·h/L}$.

</details>

**9. Comparison.** Show that $\int_1^{\infty} \tfrac{1}{x^2 + x}\,dx$ converges and find its value.

<details><summary>Show solution</summary>

For $x \ge 1$ we have $0 < \tfrac{1}{x^2+x} < \tfrac{1}{x^2}$, so it converges. With $\tfrac{1}{x(x+1)} = \tfrac1x - \tfrac{1}{x+1}$ we get $\int_1^b = \ln\tfrac{b}{b+1} - \ln\tfrac12 \to \ln 2$.

</details>

## Ideas for the classroom

- **Opening:** Before any calculation, let students guess whether the areas under $\tfrac1x$ and $\tfrac1{x^2}$ are finite, then compare in the view “Open limit”.
- **From decades to a rule:** Read the factors $10^{1-p}$ in “Powers” and use them to justify the convergence rule.
- **Talk about Gabriel’s horn:** Can the surface be painted? It links limits with limits of models.
- **Limits of the models:** Table values are rounded and only show a behaviour; the limit comes from the antiderivative or an estimate. The applications ignore air, rotation and body physiology.
- **Common stumbling blocks:** “f tends to 0, so finite”; “values hardly change, so convergent”; missing inner poles; coupling both limits; inserting $\infty$ like a number.
