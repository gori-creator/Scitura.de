## What is it about?

A **circle** with centre $M(a \mid b)$ and radius $r$ consists of all points $P(x \mid y)$ whose distance from $M$ is exactly $r$. Everything else follows from this one sentence: the equation of the circle, the position of points and lines, tangents and the position of two circles.

The simulation has seven views: **Circle equation**, **General form**, **Line and circle**, **Tangents**, **Two circles**, **Applications** and **Practice**. Both axes always use the same scale so that circles look like circles.

## The equation from Pythagoras' theorem

From $M$ to the point $P$ you first go horizontally by $\Delta x = x - a$ and then vertically by $\Delta y = y - b$. The two legs form a right triangle with the segment $\overline{MP}$. By Pythagoras

$$d^2 = (x - a)^2 + (y - b)^2.$$

If $P$ lies on the circle, then $d = r$. This gives the **centre-radius form**

$$(x - a)^2 + (y - b)^2 = r^2.$$

Two traps:

- **Signs:** in $(x - 2)^2 + (y + 3)^2 = 16$ the centre is $M(2 \mid -3)$, not $(-2 \mid 3)$.
- **Right side:** it is $r^2$, not $r$. The circle above has radius $4$.

### Position of a point

Substitute the point into the left side and compare with $r^2$: smaller means **inside**, equal means **on** the circle, larger means **outside**. For $M(1 \mid -1)$, $r = 4$ and $P(5 \mid 2)$ we get $4^2 + 3^2 = 25 > 16$: the point lies outside, at distance $5$ from $M$.

### A circle is not the graph of a function

Many $x$ values belong to two points of the circle. Solving for $y$ gives **two semicircles**

$$y = b + \sqrt{r^2 - (x - a)^2} \qquad \text{and} \qquad y = b - \sqrt{r^2 - (x - a)^2}.$$

Each half on its own is a function.

## The general form

Expanding the brackets gives $x^2 + y^2 + Dx + Ey + F = 0$ with $D = -2a$, $E = -2b$, $F = a^2 + b^2 - r^2$. The way back is **completing the square**:

$$x^2 + Dx + \left(\tfrac{D}{2}\right)^2 = \left(x + \tfrac{D}{2}\right)^2.$$

Example: $x^2 + y^2 - 4x + 6y - 3 = 0$ becomes $(x - 2)^2 + (y + 3)^2 = 3 + 4 + 9 = 16$, a circle about $M(2 \mid -3)$ with $r = 4$. The right side $q = \frac{D^2}{4} + \frac{E^2}{4} - F$ decides:

| right side | solution set |
| --- | --- |
| $q > 0$ | circle with $r = \sqrt{q}$ |
| $q = 0$ | only the point $M$ |
| $q < 0$ | empty set |

## Line and circle

A line can cut the circle in two points (**secant**), touch it in one point (**tangent**) or miss it (**passant line**). Either substitute $y = mx + n$ and look at the discriminant $B^2 - 4AC$ of the resulting quadratic (positive, zero, negative), or compare the distance $d = \dfrac{|ma - b + n|}{\sqrt{1 + m^2}}$ of the centre with $r$. For a vertical line $x = k$ the distance is simply $|k - a|$.

## Tangents

### At a point of the circle

At a point of contact $T(t_1 \mid t_2)$ the tangent is **perpendicular to the radius**:

$$(x - a)(t_1 - a) + (y - b)(t_2 - b) = r^2.$$

This form always works, even for vertical tangents which have no slope. If neither radius nor tangent is vertical, $m_{\text{radius}} \cdot m_{\text{tangent}} = -1$ also holds.

### From a point outside

From a point $P$ **outside** there are two tangents. The angle $\angle MBP$ at a point of contact $B$ is a right angle, so both points lie on the **Thales circle** over $\overline{MP}$. The line through them is the **polar** of $P(p \mid q)$: $(p - a)(x - a) + (q - b)(y - b) = r^2$. The tangent length is $t = \sqrt{|MP|^2 - r^2}$.

## Two circles

Compare the distance $d$ of the centres with $r_1 + r_2$ and $|r_1 - r_2|$:

| comparison | position |
| --- | --- |
| $d > r_1 + r_2$ | separate |
| $d = r_1 + r_2$ | touch from outside |
| $\lvert r_1 - r_2 \rvert < d < r_1 + r_2$ | two intersection points |
| $d = \lvert r_1 - r_2 \rvert$ (with $d > 0$) | touch from inside |
| $d < \lvert r_1 - r_2 \rvert$ | one circle inside the other |

Subtracting the two equations removes $x^2$ and $y^2$. The remaining line is the **radical line**; if the circles intersect, it passes through both points; you then only have to intersect it with one of the circles.

## Applications

- **Mobile mast:** in the model a mast reaches equally far in all directions; a house has reception if $(x - a)^2 + (y - b)^2 \le R^2$. Terrain and buildings disturb this in reality.
- **Locating:** three stations measure distances. Differences of the circle equations are linear; their solution is the location. With measuring errors the three circles no longer meet in one point. Real satellite positioning works with spheres in space and also solves for the receiver's clock error.
- **Bridge arch:** an arc with span $s$ and rise $h$ has radius $r = \dfrac{(s/2)^2 + h^2}{2h}$. For $s = 12$ m and $h = 4$ m, $r = 6.5$ m.

## Try it

- [Circle about the origin](?mode=kreis&a=0&b=0&r=5&px=3&py=4): does $P(3 \mid 4)$ lie on it?
- [The sign trap](?mode=kreis&a=3&b=-2&r=3&px=6&py=-2&fz=vorz)
- [Two semicircles](?mode=kreis&a=0&b=0&r=5&px=3&py=0&hk=1)
- [Complete the square](?mode=form&gd=-4&ge=6&gf=-3&fs=0): play the four steps.
- [Empty set](?mode=form&gd=2&ge=4&gf=10&fs=3): change $F$ until you get a point, then a circle.
- [Move the line](?mode=gerade&a=0&b=0&r=5&gm=1&gn=1)
- [Tangents from outside](?mode=tangente&tm=aussen&a=0&b=0&r=3&px=7&py=2)
- [Two circles](?mode=zwei&a=0&b=0&r=4&c=5&e=1&s=3): drag $M_2$ through all cases.
- [Locating with an error](?mode=anwendung&ac=ortung&px=2&py=1&fe=1&os=3)

## Tasks

**1.** Write the equation of the circle about $M(-2 \mid 3)$ with $r = 5$. Does $P(1 \mid 7)$ lie on it?

<details><summary>Show solution</summary>

$(x + 2)^2 + (y - 3)^2 = 25$; $3^2 + 4^2 = 25$, so $P$ lies on the circle.

</details>

**2.** Find centre and radius of $x^2 + y^2 + 2x - 4y - 4 = 0$. [Load task](?mode=form&gd=2&ge=-4&gf=-4&fs=3&_hide=1)

<details><summary>Show solution</summary>

$(x + 1)^2 + (y - 2)^2 = 9$, so $M(-1 \mid 2)$ and $r = 3$.

</details>

**3.** What does $x^2 + y^2 - 6x + 2y + 10 = 0$ describe?

<details><summary>Show solution</summary>

$(x - 3)^2 + (y + 1)^2 = 0$: only the point $(3 \mid -1)$.

</details>

**4.** Intersect $y = x + 1$ with $x^2 + y^2 = 25$. [Load task](?mode=gerade&a=0&b=0&r=5&gm=1&gn=1&_hide=1)

<details><summary>Show solution</summary>

$x^2 + x - 12 = 0$, so $x = 3$ or $x = -4$: points $(3 \mid 4)$ and $(-4 \mid -3)$.

</details>

**5.** Find the tangent to $x^2 + y^2 = 25$ at $T(3 \mid 4)$. [Load task](?mode=tangente&tm=punkt&a=0&b=0&r=5&ti=2&_hide=1)

<details><summary>Show solution</summary>

$3x + 4y = 25$, that is $y = -0.75x + 6.25$.

</details>

**6.** How long is the tangent segment from $P(7 \mid 2)$ to $x^2 + y^2 = 9$? [Load task](?mode=tangente&tm=aussen&a=0&b=0&r=3&px=7&py=2&_hide=1)

<details><summary>Show solution</summary>

$t^2 = 53 - 9 = 44$, $t = 2\sqrt{11} \approx 6.63$; the polar is $7x + 2y = 9$.

</details>

**7.** Find the radical line of $x^2 + y^2 = 16$ and $(x - 5)^2 + (y - 1)^2 = 9$. [Load task](?mode=zwei&a=0&b=0&r=4&c=5&e=1&s=3&_hide=1)

<details><summary>Show solution</summary>

Subtracting gives $10x + 2y = 33$, equivalently $5x + y = 16.5$.

</details>

**8.** An arch has span $16$ m and rise $4$ m. What is its radius? [Load task](?mode=anwendung&ac=bruecke&bs=16&bh=4&_hide=1)

<details><summary>Show solution</summary>

$r = \dfrac{8^2 + 4^2}{2 \cdot 4} = 10$ m.

</details>

## Ideas for the classroom

- **String and peg:** draw circles on the school yard and record the distance to the peg as the only property.
- **Predict first:** guess whether a point is inside, on or outside, then check with $r^2$.
- **Find the mistake:** give one group the equation with a sign error or with $r$ instead of $r^2$.
- **Two methods:** let two groups use the discriminant and the distance and compare.
- **Positioning game:** measure distances from three stations in the classroom and compute a location.

Related topics: [Pythagorean theorem](../../geometry/pythagorean-theorem/), [Thales' theorem](../../geometry/thales-theorem/), [Conic sections](../conic-sections-loci/), [Secant and tangent](../../calculus/secant-to-tangent/), [Circle: circumference and area](../number-pi/) and, one dimension up, [Spheres, lines and planes](../../vectors-and-linear-algebra/spheres-lines-planes/).

## Model and limits

All coordinates use half or quarter steps so that "on the circle" and "touches" are decided without rounding errors. Points of contact, intersection points and lengths are shown rounded to two places when they are irrational. The applications work in a plane without terrain and, apart from the chosen measuring error, without uncertainty.
