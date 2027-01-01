## What is it about?

The graph of a **quadratic function** is a **parabola**. The simplest one is the **standard parabola** $y = x^2$ with its vertex at the origin.

In **vertex form** you can read off the vertex $S(d, e)$ directly:

$$
f(x) = a\,(x - d)^2 + e
$$

- $a$ determines the **opening** and the **shape**: for $a > 0$ the parabola opens upwards, for $a < 0$ downwards. For $|a| > 1$ it is **stretched** (narrower), for $|a| < 1$ **compressed** (wider).
- $d$ shifts the parabola **horizontally**. Watch the sign: $(x - 3)^2$ shifts it 3 to the **right**.
- $e$ shifts the parabola **vertically**.

Expanding the brackets gives the **standard form**:

$$
f(x) = a x^2 + b x + c \quad\text{with}\quad b = -2ad,\;\; c = ad^2 + e
$$

The other way round (completing the square): $d = -\frac{b}{2a}$ and $e = c - \frac{b^2}{4a}$.

### Zeros

The **discriminant** $D = b^2 - 4ac$ tells you whether and where the parabola crosses the x-axis:

| Discriminant | Number of zeros |
| --- | --- |
| $D > 0$ | two zeros |
| $D = 0$ | one (double) zero – the vertex lies on the x-axis |
| $D < 0$ | no zeros |

The quadratic formula gives the zeros themselves:

$$
x_{1,2} = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$

### Parabola and line

Where does the parabola $f(x) = ax^2 + bx + c$ meet the line $y = mx + n$? Setting them equal gives the quadratic equation $ax^2 + (b - m)x + (c - n) = 0$. Its discriminant decides: positive – two points of intersection (**secant**), zero – one point of contact (**tangent**), negative – no common point (the line **misses** the parabola). Example: $x^2 = x + 2$ leads to $x^2 - x - 2 = 0$ with $x_1 = -1$, $x_2 = 2$.

### Why to the right?

A square is smallest when the bracket is zero. For $(x - 3)^2$ this happens at $x = 3$. In the table of values the zero therefore moves three columns to the right, and the vertex moves with it. Then $a$ enlarges or shrinks every value, and $e$ is added at the end.

### Middle and distance

All methods work out the same two things: the **middle** between the zeros and the **distance** from there. The $pq$ formula shows both directly:

$$
x_{1,2} = -\frac{p}{2} \pm \sqrt{\left(\frac{p}{2}\right)^2 - q}
$$

The middle is $-\frac{p}{2}$, the distance is the square root. If the number under the root is negative, there is no zero.

### Parabolas in everyday life

- **Bridge arch:** the arch stays the same, but the equation depends on the origin. With the origin on the ground in the middle, the vertex form is convenient: $y = -a x^2 + h$. With the origin at the left foot, the factored form fits: $y = -a\,x\,(x - w)$.
- **Braking distance:** it grows with the square of the speed. Twice the speed means four times the braking distance. The distance during the reaction time only grows in proportion. The simulation uses 1 s reaction time and steady braking (dry $8$, wet $5$, snow $2\ \mathrm{m/s^2}$). These are round example values; real braking distances depend on tyres, road and car.

## Explore

1. Change only $a$ – also to negative values. Compare with the dashed standard parabola. [a = 2](?a=2) [a = −0.5](?a=-0.5)
2. Set $d = 3$. Why is there a **minus** in the equation? [Load example](?d=3)
3. Drag the vertex $S$ up and down. When are there two zeros, one zero or none?
4. Switch on the **stretch triangle**: from the vertex you go 1 to the right and $a$ up. Drag the hollow point to the right of the vertex up or down – this changes $a$. [Load example](?a=1.5&d=-1&e=-2&step=1)
5. Switch to **standard form** at the top. The parabola stays the same – only the representation changes.
6. **Parabola and line:** drag the two points of the line. Set up a tangent: when is there exactly one common point? [Secant](?mode=line&a=1&d=0&e=0&m=1&n=2) · [Tangent](?mode=line&a=1&d=0&e=0&m=2&n=-1)
7. **Throwing a ball:** tap “Throw” and then change the highest point $(d, e)$ and $a$. How far does the ball fly? [Throw](?mode=throw&a=-0.1&d=6&e=5)
8. **Game:** read off the vertex and the stretch factor of the orange parabola and copy it. [Match the parabola](?mode=match&q=1&a=1&d=0&e=0)
9. **Shifting:** go through the four steps and look for the zero in each row of the table. Which way does it move? [Why to the right?](?mode=shift&a=1&d=3&e=0&vs=2) · [All three changes](?mode=shift&a=0.5&d=-2&e=-3&vs=4)
10. **Calculating zeros:** solve the same equation with all three methods. Where do the middle and the distance appear? [pq formula](?mode=zeros&zs=4) · [Completing the square](?mode=zeros&gl=2&ve=complete&zs=3) · [No solution](?mode=zeros&gl=4&zs=4)
11. **Bridge arch:** change the origin. What changes about the arch, what about the equation? [Middle](?mode=arch) · [Left foot](?mode=arch&or=foot&bw=100&bh=25&bx=70)
12. **Braking distance:** estimate first, then tap “Brake”. The upper car drives at half the speed. [100 km/h](?mode=brake) · [Snow](?mode=brake&bv=50&gr=snow)
13. **Practice:** exercises at two levels, with worked solutions. [Basic level](?mode=train&an=1) · [Advanced level](?mode=train&nv=2&an=1)

## Exercises

### Exercise 1: Read off the vertex form

[Load exercise](?a=0.5&d=-2&e=-4.5&_hide=1) Read off the vertex and find $a$ with the stretch triangle. Write down the equation and calculate the zeros.

<details>
<summary>Show solution</summary>

Vertex $S(-2, -4.5)$. Going 1 to the right from the vertex, the graph goes up by 0.5, so $a = 0.5$:

$$f(x) = 0.5\,(x + 2)^2 - 4.5$$

Zeros: $0.5\,(x+2)^2 = 4.5 \Rightarrow (x+2)^2 = 9 \Rightarrow x + 2 = \pm 3$, so $x_1 = -5$ and $x_2 = 1$.

</details>

### Exercise 2: Converting

Write $f(x) = 2\,(x - 1)^2 - 8$ in standard form and find the zeros. Check with the simulation.

<details>
<summary>Show solution</summary>

$2\,(x^2 - 2x + 1) - 8 = 2x^2 - 4x - 6$. Zeros: $x^2 - 2x - 3 = 0 \Rightarrow x_1 = -1,\; x_2 = 3$. [Show in simulation](?form=allgemein&a=2&b=-4&c=-6)

</details>

### Exercise 3: How many zeros?

Decide without calculating the zeros how many zeros the functions have:

1. $f(x) = x^2 + 2x + 3$
2. $g(x) = -x^2 + 4x - 4$
3. $h(x) = 0.5x^2 - 2$

<details>
<summary>Show solution</summary>

1. $D = 4 - 12 = -8 < 0$: no zeros. [Show](?form=allgemein&b=2&c=3)
2. $D = 16 - 16 = 0$: one double zero at $x = 2$. [Show](?form=allgemein&a=-1&b=4&c=-4)
3. $D = 0 + 4 = 4 > 0$: two zeros ($x = \pm 2$). [Show](?form=allgemein&a=0.5&c=-2)

</details>

### Exercise 4: Throwing a ball (modelling)

The path of a ball is described by $h(x) = -0.2\,(x - 5)^2 + 6$ ($x$: distance in m, $h$: height in m). How high does the ball fly at most, and how far does it fly? The view “Throwing a ball” is good for checking.

<details>
<summary>Show solution</summary>

The vertex $S(5, 6)$ is the highest point: a height of 6 m after 5 m. Landing: $0.2\,(x-5)^2 = 6 \Rightarrow (x-5)^2 = 30 \Rightarrow x = 5 + \sqrt{30} \approx 10.5$ m. [Show in simulation](?mode=throw&a=-0.2&d=5&e=6)

</details>

### Exercise 5: A line through the parabola

Calculate the points of intersection of the parabola $f(x) = x^2$ with the line $y = x + 2$. For which $n$ is $y = 2x + n$ a tangent? [Load exercise](?mode=line&a=1&d=0&e=0&m=1&n=2&zeros=0&_hide=1)

<details>
<summary>Show solution</summary>

$x^2 = x + 2 \iff x^2 - x - 2 = 0 \iff (x + 1)(x - 2) = 0$: $S_1(-1, 1)$, $S_2(2, 4)$. Tangent: $x^2 - 2x - n = 0$ needs the discriminant $4 + 4n = 0$, so $n = -1$; point of contact $(1, 1)$. [Show the tangent](?mode=line&a=1&d=0&e=0&m=2&n=-1)

</details>

### Exercise 6: Zeros with the pq formula

Solve $x^2 - 2x - 3 = 0$ on paper. Write down the middle and the distance. [Load exercise](?mode=zeros&gl=1&zs=1&_hide=1)

<details>
<summary>Show solution</summary>

$p = -2$, $q = -3$: $x = 1 \pm \sqrt{1 + 3} = 1 \pm 2$. The middle is 1 and the distance is 2, so $x_1 = -1$ and $x_2 = 3$. [Show the working](?mode=zeros&gl=1&zs=4)

</details>

### Exercise 7: A support for the bridge

An arch is 60 m wide and 20 m high. The roadway is 3 m above the highest point. How long is the support 12 m from the left foot? [Load exercise](?mode=arch&bw=60&bh=20&bx=12&_hide=1)

<details>
<summary>Show solution</summary>

Origin in the middle: $a = 20 \div 30^2 = \frac{1}{45}$, the place is $x = -18$. Height of the arch: $y = -\frac{18^2}{45} + 20 = 12.8$ m. The roadway is at a height of 23 m, so the support is $10.2$ m long. [Show in the simulation](?mode=arch&bw=60&bh=20&bx=12)

</details>

### Exercise 8: Twice the speed

From 50 km/h a car needs a braking distance of about 12 m on a dry road. How long is it from 100 km/h? And the reaction distance? [Load exercise](?mode=brake&bv=100&_hide=1)

<details>
<summary>Show solution</summary>

Four times as long: about 48 m. The reaction distance only doubles, from about 14 m to about 28 m. [Show in the simulation](?mode=brake&bv=100)

</details>

## Ideas for the classroom

- **Use:** introducing the vertex form (grade 9), linking the different forms, preparing the quadratic formula.
- **Throwing a ball as a starter:** first let the ball be thrown, then ask: what do $d$, $e$ and the sign of $a$ mean? The highest point and the landing point appear in the picture when **Zeros** is switched on.
- **Game “Match the parabola”:** the parabolas are numbered; the same number means the same parabola. Good practice for reading the stretch factor via “1 to the right, $a$ up”.
- **Comparing methods:** three groups solve the same equation with different methods. On the board, everyone marks the middle and the distance.
- **Modelling with the bridge arch:** groups choose different origins and compare their equations. The same height of the arch means both models are right.
- **Estimating the braking distance:** let students estimate how much longer it is at twice the speed, then tap “Brake”.
- **Common stumbling blocks:**
  - The sign of $d$ is misread: $(x + 2)^2$ shifts to the **left**.
  - "Stretched" is confused with "wider". The dashed comparison with the standard parabola helps.
  - The coefficient $b$ of the standard form is taken for a shift – dragging the vertex shows that $b$ and $c$ change together.
- **Regional differences:** depending on the region, students work with the $pq$ formula (normal form $x^2 + px + q$) or the $abc$ formula. The simulation shows the discriminant $b^2 - 4ac$; for $a = 1$ it equals $p^2 - 4q$.
- **Rounded values:** if zeros or the vertex cannot be shown exactly with two decimal places, the simulation shows "≈" instead of "=" (e.g. $x_2 \approx 10.48$ for the ball). This is a good opportunity to talk about exact values such as $5 + \sqrt{30}$.
- **Exercise mode:** **Share → Hide results** hides the equations, the vertex and the zeros. This turns any setup into a reading exercise.
- **Notation:** some curricula and textbooks write the term as $a \cdot (x + d)^2 + e$. Under **Display → Notation of the vertex form** you can switch the simulation to this notation; a positive $d$ then shifts to the left.
