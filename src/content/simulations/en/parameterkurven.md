## What is it about?

A function graph $y = f(x)$ has at most one point for every $x$ value. A circle, a loop or the path of a point on a rolling wheel cannot be described like that in one piece. There are two tools for this: the **parametric representation** and **polar coordinates**.

The simulation has seven views: **Point and time**, **Projectile and elimination**, **Rolling curves**, **Polar coordinates**, **Curves r(φ)**, **Tangent** and **Practice**. In all coordinate systems both axes have the same scale, so that circles look like circles.

## The parameter

A parametric representation gives **both** coordinates for every value of a parameter $t$:

$$P(t) = \big(x(t) \mid y(t)\big)$$

As $t$ runs, the point moves and draws the curve. Often $t$ is the time, but it does not have to be: $t$ can also be an angle or simply a running variable.

### Path and parametric representation are not the same

The **path** is the set of points. The **parametric representation** also says in which order, in which direction and how fast they are traced. The same circle of radius $3$ is produced by

$$x = 3\cos t,\quad y = 3\sin t \qquad\text{and by}\qquad x = 3\cos(2\pi - t),\quad y = 3\sin(2\pi - t).$$

In the first case the point runs counterclockwise, in the second clockwise. In the view **Point and time** the marks on the path show equal time steps: close marks mean the point is slow, distant marks mean it is fast.

### Circle, ellipse, Lissajous figure

- **Circle** around the origin: $x = r\cos t$, $y = r\sin t$.
- **Ellipse:** $x = a\cos t$, $y = b\sin t$.
- **Lissajous figure:** $x = a\sin(m t + \delta)$, $y = b\sin(n t)$ superimposes two oscillations.

On an ellipse $t$ is **not** the angle under which the point is seen from the origin. For $a = 4$, $b = 2$ and $t = 144^\circ$ the point is at about $(-3.24 \mid 1.18)$. Its polar angle is about $160^\circ$, not $144^\circ$. Only on a circle do the two angles agree.

## Eliminating the parameter

Removing $t$ from both equations gives one equation between $x$ and $y$. Information is lost: the direction, the speed and sometimes part of a restriction. So the **domain** always belongs to the answer.

| Parametric representation | Equation | Restriction |
| --- | --- | --- |
| $x = 4\cos t$, $y = 2\sin t$ | $\tfrac{x^2}{16} + \tfrac{y^2}{4} = 1$ | none, the whole ellipse |
| $x = t^2$, $y = t^2 + 1$ | $y = x + 1$ | $x \ge 0$, only a ray |
| $x = 1 + 3\cos t$, $y = -1 + 3\sin t$, $0 \le t \le \pi$ | $(x-1)^2 + (y+1)^2 = 9$ | $y \ge -1$, only the upper semicircle |

For circle and ellipse the identity $\cos^2 t + \sin^2 t = 1$ helps.

### The projectile parabola

A ball is thrown with speed $v_0$ at angle $\alpha$ from height $h$. Without air resistance and with $g = 9.81\,\tfrac{\text{m}}{\text{s}^2}$

$$x(t) = v_0 \cos\alpha \cdot t, \qquad y(t) = h + v_0 \sin\alpha \cdot t - \tfrac{g}{2}\, t^2.$$

Solving the first equation for $t$ and inserting it into the second gives a parabola:

$$y = h + \tan\alpha \cdot x - \frac{g}{2 v_0^2 \cos^2\alpha}\, x^2$$

Only from the ground ($h = 0$) is the range greatest at $45^\circ$, namely $\tfrac{v_0^2}{g}$. From a height a somewhat flatter angle is better: for $v_0 = 10\,\tfrac{\text{m}}{\text{s}}$ and $h = 3\,\text{m}$ it is about $38.4^\circ$.

## Rolling curves

If a circle rolls without slipping, a point fixed to it draws a **roulette**.

- **Cycloid** (wheel on a road, radius $r$): $x = r(t - \sin t)$, $y = r(1 - \cos t)$. One arch is $8r$ long. At the cusp on the ground the point is at rest for an instant.
- If the point is further out than the rim, the curve forms small loops.
- **Hypocycloid** (wheel inside a circle): if the large radius is four times the small one, the **astroid** with four cusps appears.
- **Epicycloid** (wheel outside a circle): if both circles have the same size, the heart curve (cardioid) appears.

## Polar coordinates

Instead of $(x \mid y)$ a point is described by its **distance** $r$ from the origin and the **angle** $\varphi$ to the positive $x$ axis, counterclockwise:

$$x = r\cos\varphi, \quad y = r\sin\varphi, \qquad r = \sqrt{x^2 + y^2}.$$

For the angle $\arctan\tfrac{y}{x}$ alone is not enough, because the calculator only returns values between $-90^\circ$ and $90^\circ$. The quadrant matters:

- 1st quadrant: $\varphi = \arctan\tfrac{y}{x}$
- 2nd and 3rd quadrant: $\varphi = \arctan\tfrac{y}{x} + 180^\circ$
- 4th quadrant: $\varphi = \arctan\tfrac{y}{x} + 360^\circ$

On the axes the angle is read off directly. At the origin $r = 0$ and the angle is not determined. A negative $r$ means going in the opposite direction: $r = -3$ at $60^\circ$ is the same point as $r = 3$ at $240^\circ$.

In formulas for arc length and area the angle is in **radians**. A ring sector with $r_1 \le r \le r_2$ and opening angle $\Delta\varphi$ has the area $A = \tfrac{\Delta\varphi}{2}\,(r_2^2 - r_1^2)$.

## Curves of the form r(φ)

| Curve | Equation | Feature |
| --- | --- | --- |
| Circle around the origin | $r = a$ | distance always the same |
| Circle through the origin | $r = a\cos\varphi$ | diameter $a$ |
| Archimedean spiral | $r = c\,\varphi$ | each turn adds the same amount |
| Logarithmic spiral | $r = c\cdot 2^{\varphi/(2\pi)}$ | $r$ doubles with each turn |
| Rose curve | $r = a\cos(k\varphi)$ | $k$ petals if $k$ is odd, otherwise $2k$ |
| Cardioid | $r = \tfrac{a}{2}(1 + \cos\varphi)$ | length $4a$ |
| Lemniscate | $r^2 = a^2\cos 2\varphi$ | no point where $\cos 2\varphi < 0$ |

For odd $k$ the negative values of $r$ only retrace petals that already exist. That is why there are only $k$ petals.

In nature and technology such shapes occur only **approximately**: the shell of a nautilus resembles a logarithmic spiral, a coiled hose rather an Archimedean one.

## Tangent and velocity

The derivatives $x'(t)$ and $y'(t)$ form the **velocity vector**. It points along the tangent, and its length is the speed $|v| = \sqrt{x'^2 + y'^2}$. The slope of the tangent is

$$\frac{dy}{dx} = \frac{y'(t)}{x'(t)} \qquad (x'(t) \ne 0).$$

- If $x' = 0$ and $y' \ne 0$, the tangent is vertical.
- If both are zero, the quotient is not defined. At the cusp of the cycloid only the limit shows a vertical tangent.

The distance travelled is the integral of the speed: $s = \int_{t_0}^{t_1} |v(t)|\,dt$.

## Try it

- [Parabola as a path](?mode=punkt&pa=parabel&ru=normal&sp=65&vg=0&hk=0): follow $x(t)$ and $y(t)$ separately.
- [Backwards round a circle](?mode=punkt&pa=kreis&ru=rueck&ma=3&sp=35&vg=1&hk=0): what changes about the path and what does not?
- [Ellipse and angle](?mode=punkt&pa=ellipse&ru=normal&ma=4&mb=2&sp=13&vg=0&hk=1): compare parameter and polar angle.
- [Lissajous 3 : 2](?mode=punkt&pa=lissajous&ru=normal&fm=3&fn=2&fp=90&sp=100&vg=0&hk=0): change frequencies and phase.
- [Throw from a height](?mode=elim&el=wurf&st=3&v0=10&al=45&h=3&sp=100&cw=1): which angle carries furthest?
- [Cycloid](?mode=roll&rk=zyk&rr=1&rd=1&sp=30): when is the point slow?
- [Rose curve with k = 3](?mode=kurven&pk=rose&ka=3&kk=3&sp=100&wd=0): how many petals appear for $k = 2$?
- [Secant becomes tangent](?mode=tangente&tk=parabel&sp=75&sk=1&dt=1): make $\Delta t$ smaller.

## Tasks

**1. Eliminate the parameter.** Which equation in $x$ and $y$ belongs to $x = 3\cos t$, $y = 2\sin t$?

<details><summary>Show solution</summary>

$\cos t = \tfrac{x}{3}$ and $\sin t = \tfrac{y}{2}$; since $\cos^2 t + \sin^2 t = 1$ we get $\tfrac{x^2}{9} + \tfrac{y^2}{4} = 1$.

</details>

**2. Only a part.** What is traced by $x = t^2$, $y = t^2 + 1$ for $-2 \le t \le 2$?

<details><summary>Show solution</summary>

We have $y = x + 1$, but only for $0 \le x \le 4$. The segment is traced twice, there and back.

</details>

**3. Throw from the ground.** A ball is thrown from the ground with $v_0 = 15\,\tfrac{\text{m}}{\text{s}}$ at $45^\circ$. How far does it fly without air resistance? [Load task](?mode=elim&el=wurf&st=1&v0=15&al=45&h=0&sp=50&cw=0&_hide=1)

<details><summary>Show solution</summary>

$y(t) = 0$ gives $t = \tfrac{2 v_0 \sin 45^\circ}{g} \approx 2.16\,\text{s}$. The range is $\tfrac{v_0^2}{g} \approx 22.9\,\text{m}$.

</details>

**4. To Cartesian coordinates.** State the point with $r = 2$ and $\varphi = 120^\circ$.

<details><summary>Show solution</summary>

$x = 2\cos 120^\circ = -1$ and $y = 2\sin 120^\circ = \sqrt{3} \approx 1.73$.

</details>

**5. Angle with quadrant.** What are the polar coordinates of $P(-3 \mid -2)$? [Load task](?mode=polar&pm=k2p&px=-3&py=-2&nv=0&_hide=1)

<details><summary>Show solution</summary>

$r = \sqrt{13} \approx 3.61$. $\arctan\tfrac{-2}{-3} \approx 33.7^\circ$, the point is in the 3rd quadrant, so $\varphi \approx 213.7^\circ$.

</details>

**6. Rose curve.** How many petals does $r = 4\cos(2\varphi)$ have?

<details><summary>Show solution</summary>

Four, because for even $k$ there are $2k$ petals.

</details>

**7. Slope.** For $x = t^2$, $y = t^3 + t$ find the tangent slope at $t = 1$.

<details><summary>Show solution</summary>

$\tfrac{dy}{dx} = \tfrac{3t^2 + 1}{2t}$, so at $t = 1$ it is $\tfrac{4}{2} = 2$.

</details>

The view **Practice** has twelve task types on two levels; each task number always gives the same task and can be shared as a link.

## Ideas for the classroom

- **Same path, different traversal:** the class describes a circle in three ways and predicts where the point is after a quarter of the time.
- **When is the throw over?** First fix the domain, then eliminate and check which information is missing.
- **The calculator is wrong:** take four points, one per quadrant, compute with $\arctan$ and compare the results with the drawing.
- **Measuring rolling:** stick a mark on a round tin, roll it along a table edge and record the path point by point.
- **Counting petals:** guess for $k = 2$ to $5$ before opening the view, then explain why nothing new is added for odd $k$.

Related topics: [Projectile motion](../../../physics/mechanics/projectile-motion/), [Circular motion](../../../physics/mechanics/circular-motion-centripetal-force/), [Unit circle](../../functions/unit-circle/), [Sine function](../../functions/sine-function/), [Complex numbers](../../numbers-and-operations/complex-numbers/), [Conic sections](../conic-sections-loci/), [Equation of a circle](../equation-of-a-circle-position-tangents/).

## Model and limits

- The throw is computed without air resistance, with $g = 9.81\,\tfrac{\text{m}}{\text{s}^2}$ and a point-like ball. Real balls fly less far.
- The rolling curves assume rolling without slipping.
- Arc lengths are computed numerically and shown rounded.
- The parameter in the formulas is meant in radians; angles in degrees are marked.
- Shapes from nature and technology only roughly match the curves.
