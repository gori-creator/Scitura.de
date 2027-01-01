## What is it about?

The **secant** is the line through two points of the graph: $P(x_0 \mid f(x_0))$ and $Q(x_0 + h \mid f(x_0 + h))$. Its slope is the **difference quotient**

$$
m_s = \frac{f(x_0 + h) - f(x_0)}{h}.
$$

It describes the **average rate of change** of $f$ between $x_0$ and $x_0 + h$. In the slope triangle, $h$ is the horizontal side and $\Delta y = f(x_0 + h) - f(x_0)$ the vertical side.

If $Q$ moves closer and closer to $P$ ($h \to 0$), the secant turns into a limiting position: the **tangent** at $P$. Its slope is the **derivative** of $f$ at $x_0$ (instantaneous rate of change):

$$
f'(x_0) = \lim_{h \to 0} \frac{f(x_0 + h) - f(x_0)}{h}.
$$

Important: you must **not plug in** $h = 0$. That would give $\frac{0}{0}$, and you cannot divide by $0$. Instead you look at what $m_s$ approaches as $h$ gets smaller – from the right ($h > 0$) and from the left ($h < 0$).

### Example: $f(x) = x^2$ (h-method, first principles)

$$
m_s = \frac{(x_0 + h)^2 - x_0^2}{h} = \frac{2x_0 h + h^2}{h} = 2x_0 + h \;\xrightarrow{\;h \to 0\;}\; 2x_0
$$

Cancelling $h$ is allowed as long as $h \neq 0$. So $f'(x_0) = 2x_0$, e.g. $f'(1) = 2$. The tangent at $P(1 \mid 1)$ has the equation $y = 2(x - 1) + 1 = 2x - 1$.

As an **area** you can see this without formulas: $x^2$ is the area of a square. If the side grows by $h$, two strips $x_0 \cdot h$ and a small corner $h^2$ are added. All three parts are $h$ wide. Laid end to end they form one strip of length $2x_0 + h$ – that is the difference quotient. As $h$ tends to $0$ the corner vanishes and $2x_0$ remains. [The square grows](?mode=area&st=2)

### Equation of the tangent and the normal

The tangent at $P(x_0 \mid f(x_0))$ has slope $m = f'(x_0)$:

$$
t(x) = f'(x_0) \cdot (x - x_0) + f(x_0).
$$

The **normal** is perpendicular to the tangent at $P$. Its slope is $m_n = -\frac{1}{m}$, because perpendicular lines satisfy $m \cdot m_n = -1$. If the tangent is horizontal ($m = 0$), the normal is the vertical line $x = x_0$. The **angle of slope** satisfies $\tan \alpha = m$.

### When there is no limit: the kink of $|x|$

For $f(x) = |x|$ and $x_0 = 0$ we get $m_s = \frac{|h|}{h}$. For every $h > 0$ this is $1$, for every $h < 0$ it is $-1$. From the right and from the left you get different values. The limit does not exist, and $f$ is **not differentiable** at $0$. The graph has a **kink** there, and there is no tangent.

Not every function with two terms has a kink. If you continue the parabola $x^2$ from $x = 1$ with the line $2x - 1$, they join smoothly: from the left and from the right you get $2$. For $f(x) = \sqrt[3]{x}$, however, the difference quotient at $0$ grows without bound. The tangent is vertical there, and a vertical line has no slope. At a **jump** there is no derivative either.

### Average and instantaneous speed

A toy car rolls down a ramp and speeds up evenly: after $t$ seconds it has travelled $s(t) = 0.1t^2 + 0.2t$ (in m). The **secant slope** $\frac{s(t_0 + h) - s(t_0)}{h}$ is the **average speed** between $t_0$ and $t_0 + h$; the **tangent slope** $s'(t_0) = 0.2t_0 + 0.2$ is the **instantaneous speed** – what a speedometer would show.

### Gradient of a road

A gradient of $12\%$ means: for every $100\,\text{m}$ across, the road goes up $12\,\text{m}$, so $m = 0.12$ and $\alpha = \tan^{-1}(0.12) \approx 6.8°$. Between two points this is an **average** (secant). How steep it really is at one spot is given by the **tangent**. The trail in the simulation is made up but drawn to scale; only the bike is too large.

### Locally, every smooth graph looks like a straight line

If you magnify the graph around the point $P$ more and more, it gets straighter and finally coincides with the tangent. For $f(x) = x^2$ and $x_0 = 1$ the gap between graph and tangent is exactly $(x - 1)^2$: with a window ten times smaller, the gap becomes a hundred times smaller. At a kink like that of $|x|$ this never happens.

## Try it

1. Drag $Q$ towards $P$ or press **h → 0**. Watch the difference quotient and the table.
2. Choose a negative $h$: then $Q$ lies to the left of $P$. Is the limit the same? [Negative h](?h=-1.5)
3. Set $h = 0$. What does the simulation show, and why?
4. Show the tangent and move $P$. Where is the tangent horizontal? [Cubic function](?fn=cubic&x0=-1&h=2&tangent=1)
5. Switch on **Trace the derivative f′** and slowly drag $P$ from left to right. Which function appears for $\sin x$? [Sine](?fn=sin&x0=0.5&h=1&trace=1)
6. Choose $f(x) = |x|$ with $x_0 = 0$. Compare the table for positive and for negative $h$. [Kink of |x|](?fn=abs&x0=0&h=1)
7. **Magnifier:** press “Zoom in” several times. From what magnification can you no longer tell graph and tangent apart? Also try the kink. [Magnifier on the parabola](?mode=zoom&fn=x2&x0=1&zl=1) · [Magnifier at the kink](?mode=zoom&fn=abs&x0=0&zl=3)
8. **Speed:** drag $Q$ towards $P$. What do the two needles on the speedometer show? [Toy car](?mode=speed&x0=2&h=2&tangent=1)
9. **Game:** turn the orange line until it just touches the graph at $P$, then have it checked. [Place the tangent](?mode=fit&q=1&mu=0)

10. **First principles as an area:** go through the four steps. Which part vanishes as $h$ tends to $0$? [Step 3](?mode=area&st=3&ah=0.5)
11. **From the left and the right:** which of the six graphs have a derivative at the marked point? [Two terms with a kink](?mode=sides&sf=bend&sh=0.8) · [Two terms, smooth](?mode=sides&sf=smooth&sh=1) · [Vertical tangent](?mode=sides&sf=root3&sh=0.5)
12. **Tangent and normal:** drag $P$ to the vertex of the parabola. What happens to the normal? [Tangent to x²](?mode=line)
13. **Gradient on a hill:** let the bike ride. Where is it steepest, where almost level? [Uphill](?mode=hill) · [Steepest descent](?mode=hill&bx=150&bd=50)
14. **Practice:** solve ten tasks at [basic level](?mode=train&an=1) or [advanced level](?mode=train&nv=2&an=1).

## Exercises

### Exercise 1: Difference quotients

For $f(x) = x^2$ and $x_0 = 1$, compute the difference quotient for $h = 1$, $h = 0.5$ and $h = 0.1$. Work it out by hand first, then compare with the table. Which value do the results approach?

<details>
<summary>Show solution</summary>

- $h = 1$: $\frac{4 - 1}{1} = 3$
- $h = 0.5$: $\frac{2.25 - 1}{0.5} = 2.5$
- $h = 0.1$: $\frac{1.21 - 1}{0.1} = 2.1$

In general $m_s = 2 + h$; the values approach $f'(1) = 2$. [Show in the simulation](?x0=1&h=0.5)

</details>

### Exercise 2: h-method with negative h

Use the h-method to find the derivative of $f(x) = x^2$ at $x_0 = -2$. Also compute $m_s$ for $h = 1$ and for $h = -1$. What does the sign of $f'(-2)$ mean?

<details>
<summary>Show solution</summary>

$m_s = 2x_0 + h = -4 + h$. For $h = 1$, $m_s = -3$; for $h = -1$, $m_s = -5$. From both sides $m_s$ approaches $-4$, so $f'(-2) = -4$. The tangent goes down: the graph is decreasing at this point. [Show in the simulation](?x0=-2&h=1&tangent=1)

</details>

### Exercise 3: Horizontal tangents

The graph of $f(x) = 0.25x^3 - x$ has two points with a horizontal tangent. Find them in the simulation and compute them with $f'(x) = 0.75x^2 - 1$.

<details>
<summary>Show solution</summary>

$0.75x^2 - 1 = 0 \Rightarrow x^2 = \frac{4}{3} \Rightarrow x = \pm\frac{2}{\sqrt{3}} \approx \pm 1.15$. There is a maximum ($x \approx -1.15$) and a minimum ($x \approx 1.15$). At $x_0 = 1.15$ the simulation shows $f'(1.15) \approx -0.008$, because $1.15$ is only rounded. [Show in the simulation](?fn=cubic&x0=1.15&h=0.8&tangent=1)

</details>

### Exercise 4: Derivative of the sine function

For $f(x) = \sin x$, switch on the derivative graph and drag the point $P$ across the graph. Which well-known function appears?

<details>
<summary>Show solution</summary>

The cosine function: $(\sin x)' = \cos x$. For example, the slope at $x = 0$ is $1$, and at the maxima and minima it is $0$. [Show in the simulation](?fn=sin&x0=0&h=1&trace=1&tangent=1)

</details>

### Exercise 5: Tangent to the exponential function

For $f(x) = e^x$ and $x_0 = 0$, use a calculator to compute the difference quotient for $h = 1$ and $h = 0.1$. Estimate $f'(0)$ and give the equation of the tangent at $P(0 \mid 1)$.

<details>
<summary>Show solution</summary>

- $h = 1$: $\frac{e - 1}{1} \approx 1.718$
- $h = 0.1$: $\frac{e^{0.1} - 1}{0.1} \approx 1.052$

The values approach $f'(0) = 1$. The tangent is $y = x + 1$. [Show in the simulation](?fn=exp&x0=0&h=0.1&tangent=1)

</details>

### Exercise 6: Toy car

The car travels the distance $s(t) = 0.1t^2 + 0.2t$ (in m, $t$ in s). Calculate the average speed between $t = 2\,\text{s}$ and $t = 4\,\text{s}$ and the instantaneous speed at $t = 3\,\text{s}$. What do you notice? [Load exercise](?mode=speed&x0=2&h=2&tangent=0&_hide=1)

<details>
<summary>Show solution</summary>

$s(4) = 1.6 + 0.8 = 2.4\,\text{m}$, $s(2) = 0.4 + 0.4 = 0.8\,\text{m}$, so $\bar v = \frac{2.4 - 0.8}{2}\,\frac{\text{m}}{\text{s}} = 0.8\,\frac{\text{m}}{\text{s}}$. With $s'(t) = 0.2t + 0.2$, $s'(3) = 0.8\,\frac{\text{m}}{\text{s}}$ – exactly the same. For quadratic functions the secant slope over $[a;\,b]$ always equals the tangent slope at the midpoint. [Show in the simulation](?mode=speed&x0=3&h=0.001&tangent=1)

</details>

### Exercise 7: The kink of $|x|$

For $f(x) = |x|$ at $x_0 = 0$, compute the difference quotient for $h = 0.1$ and for $h = -0.1$. Does the graph have a tangent at $0$?

<details>
<summary>Show solution</summary>

$h = 0.1$: $\frac{0.1 - 0}{0.1} = 1$. $\;h = -0.1$: $\frac{0.1 - 0}{-0.1} = -1$. On the right you always get $1$, on the left always $-1$. There is no common limit, so there is no derivative and no tangent at $0$. At every other point $|x|$ is differentiable ($f'(x) = -1$ for $x < 0$, $f'(x) = 1$ for $x > 0$). [Show in the simulation](?fn=abs&x0=0&h=-0.1&tangent=1)

</details>

### Exercise 8: Equations of tangent and normal

For $f(x) = x^2$ find the equations of the tangent and the normal at $x_0 = 1$. What is the angle of slope of the tangent? [Load the exercise](?mode=line&lf=x2&lx=1&_hide=1)

<details>
<summary>Show solution</summary>

$f(1) = 1$ and $f'(1) = 2$. Tangent: $y = 2(x - 1) + 1 = 2x - 1$. Normal: $m_n = -\frac{1}{2}$, so $y = -0.5(x - 1) + 1 = -0.5x + 1.5$. Angle: $\alpha = \tan^{-1}(2) \approx 63.4°$. [Show in the simulation](?mode=line&lf=x2&lx=1)

</details>

### Exercise 9: Kink or smooth?

Let $f(x) = x^2$ for $x \le 1$ and $f(x) = 2 - x$ for $x > 1$. Examine the difference quotient at $1$ from the left and from the right. Is $f$ differentiable there? [Load the exercise](?mode=sides&sf=bend&sh=1&_hide=1)

<details>
<summary>Show solution</summary>

Left ($h < 0$): $\frac{(1 + h)^2 - 1}{h} = 2 + h \to 2$. Right ($h > 0$): $\frac{2 - (1 + h) - 1}{h} = \frac{-h}{h} = -1$. The limits differ, the graph has a kink: $f$ is not differentiable at $1$. [Show in the simulation](?mode=sides&sf=bend&sh=1)

</details>

### Exercise 10: Another function with the h-method

Differentiate $f(x) = 3x^2 + x$ at a point $x_0$ with the h-method and compute $f'(2)$.

<details>
<summary>Show solution</summary>

$\frac{3(x_0 + h)^2 + (x_0 + h) - 3x_0^2 - x_0}{h} = \frac{6x_0 h + 3h^2 + h}{h} = 6x_0 + 3h + 1 \to 6x_0 + 1$. So $f'(2) = 13$.

</details>

## Ideas for the classroom

- **Use:** Upper secondary, introduction to calculus (slopes of secants and tangents, average and instantaneous rate of change, derivative function, tangent equation). The **h → 0** animation shrinks $h$ logarithmically, so the approach stays evenly visible.
- **Table:** The table shows the difference quotients for $h = 1;\ 0.1;\ 0.01;\ 0.001$ with the sign of the chosen $h$. It is a good way to prepare the idea of a limit numerically. Let the class guess or compute the values by hand first.
- **h = 0:** If you set $h = 0$, the difference quotient is undefined ($\frac{0}{0}$); the simulation then shows only the tangent. This is a good moment to discuss the difference between "plugging in $h = 0$" and "the limit as $h \to 0$".
- **Two-sided limit:** Compare $h > 0$ and $h < 0$ first for $x^2$ (same limit) and then for $|x|$ (different values). This makes it tangible why differentiability needs more than "the graph has no jump".
- **Magnifier:** the “Magnifier” view makes local linearity visible: differentiable means looking like a straight line close up. The kink of $|x|$ is the counterexample.
- **Game “Place the tangent”:** the tasks are numbered. The deviation of the slope angle is assessed, so steep and flat points are equally fair. A good warm-up before the derivative is calculated.
- **First principles as an area:** the view has four steps and works well before the calculation on the board. Dividing by $h$ becomes visible as the length of the strip.
- **Exercises:** “Practice” has nine kinds of tasks at basic level and ten at advanced level. The number is part of the link, so everyone gets the same task.
- **Common pitfalls:**
  - Gradient in percent and angle get mixed up: $100\%$ is $45°$, not $90°$.
  - "The tangent touches the graph at only one point" – for the cubic function the tangent often cuts the graph at another point.
  - Secant and tangent get mixed up. In the simulation the secant is a solid line and the tangent is dashed; the legend shows both line styles.
  - When cancelling $h$, students forget that this only works for $h \neq 0$.
