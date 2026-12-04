---
description: "Three-dimensional coordinates in six views: a point with coordinate path, projections and mirror point, a cuboid with space diagonal, the distance between two points, a find-the-point task, top/front/side views with a riddle and the eight octants with random points – rotatable, with views from above, the front and the side."
---

## What is it about?

In a **three-dimensional coordinate system** the $x_1$ axis points towards you, the $x_2$ axis to the right and the $x_3$ axis up. A point $P(p_1, p_2, p_3)$ is reached along its **coordinate path**: $p_1$ units in the $x_1$ direction, then $p_2$, then $p_3$.

Two axes span a **coordinate plane**, e.g. the $x_1x_2$ plane ($x_3 = 0$). The projection of $P(2, 3, 4)$ onto it is $P_{12}(2, 3, 0)$. The distance from the origin is $\sqrt{p_1^2 + p_2^2 + p_3^2}$.

**Distance:** $\overline{PQ} = \sqrt{\Delta x_1^2 + \Delta x_2^2 + \Delta x_3^2}$ – Pythagoras twice, e.g. $P(1, 2, 2)$ to the origin: $3$. The space diagonal of a $4 \times 3 \times 2$ cuboid is $\sqrt{29} \approx 5.39$. A point in a coordinate plane or on an axis makes that plane or axis light up.

**Views:** the top view shows $x_1$ and $x_2$, the front view $x_2$ and $x_3$, the side view $x_1$ and $x_3$. Two views determine a point: $T'(2, -1)$ and $T''(-1, 3)$ give $T(2, -1, 3)$. **Octants:** the coordinate planes split space into eight octants (I–IV above, V–VIII below); points on a plane lie in none.

A drawing in perspective is ambiguous – many points in space land on the same spot. Helper lines or rotating the view reveal where a point really is.

## Try it

1. Press **Path from the origin** and follow how you get to $P(3, 4, 2)$. [Point](?x=3&y=4&z=2)
2. Hide the coordinate path and do not rotate: can you read off the coordinates reliably? [Without helper lines](?x=-2&y=3&z=-1.5&lines=0)
3. Turn on the **projections onto the coordinate planes**. Which coordinate is $0$ in each projection? [Three projections](?x=2&y=3&z=3&proj=1)
4. Tap corners of the **cuboid** and let Pythagoras run step by step. [Cuboid](?mode=box&x=0&y=0&z=0&a=4&b=3&c=2)
5. Drag the points $P$ and $Q$ in **Distance**. When is $\Delta x_3 = 0$? [Distance](?mode=dist&x=3&y=4&z=2&qx=-1&qy=1&qz=-2)
6. In **Find the point**: tap **New task** and drag the point to the requested coordinates. [Find the point](?mode=find&x=1&y=1&z=1)
7. In **Views**: tap a view – the camera looks from that direction. Which view shows the gable triangle of the house? [Views](?mode=views&fig=house)
8. Turn on the **riddle**: you only see the three views of $T$. Drag $P$ until all crosses are green. [Riddle](?mode=views&fig=none&quiz=1&x=0&y=0&z=0)
9. In **Octants**: tap an octant – $P$ jumps into it. Which signs change? [Octants](?mode=oct&x=2&y=-3&z=2)
10. Drop **50 random points** several times. How many land on a plane? [Random points](?mode=oct)

## Tasks

### Task 1: Reading coordinates

Read off the coordinates of the point. [Load task](?x=-2&y=3&z=-1.5&show=0&_hide=1)

<details>
<summary>Show solution</summary>

$P(-2, 3, -1.5)$ – below the $x_1x_2$ plane. [Show in simulation](?x=-2&y=3&z=-1.5)

</details>

### Task 2: Corners of a cuboid

A cuboid has corner $A(1, -2, 1)$ and edges $a = 2$, $b = 3$, $c = 2.5$. Give all corners. [Load task](?mode=box&x=1&y=-2&z=1&a=2&b=3&c=2.5&show=0&_hide=1)

<details>
<summary>Show solution</summary>

$A(1, -2, 1)$, $B(3, -2, 1)$, $C(3, 1, 1)$, $D(1, 1, 1)$, $E(1, -2, 3.5)$, $F(3, -2, 3.5)$, $G(3, 1, 3.5)$, $H(1, 1, 3.5)$. [Show in simulation](?mode=box&x=1&y=-2&z=1&a=2&b=3&c=2.5)

</details>

### Task 3: Distance

Find the distance between $P(3, 4, 2)$ and $Q(-1, 1, -2)$. [Load task](?mode=dist&x=3&y=4&z=2&qx=-1&qy=1&qz=-2&show=0&_hide=1)

<details>
<summary>Show solution</summary>

$\sqrt{16 + 9 + 16} = \sqrt{41} \approx 6.40$. [Show in simulation](?mode=dist&x=3&y=4&z=2&qx=-1&qy=1&qz=-2)

</details>

### Task 4: Point from two views

The top view of a point is $T'(2, -1)$, the front view $T''(-1, 3)$. Find $T$ and its side view. Why is there no point for $T'(2, -1)$ and $T''(1, 3)$?

<details>
<summary>Show solution</summary>

$T(2, -1, 3)$, side view $T'''(2, 3)$. In the second case the two views contradict each other in the shared $x_2$ ($-1$ versus $1$). [Show in simulation](?mode=views&fig=none&x=2&y=-1&z=3)

</details>

### Task 5: Octants

In which octant are $A(2, -3, 2)$, $B(-1, -2, -3)$ and $C(2, 0, 3)$? [Load task](?mode=oct&x=2&y=-3&z=2&show=0&_hide=1)

<details>
<summary>Show solution</summary>

$A$: IV, $B$: VII, $C$ lies in the $x_1x_3$ plane – no octant. [Show in simulation](?mode=oct&x=2&y=0&z=3)

</details>

### Task 6: Random points on planes

The random points have coordinates from $-4, -3.5, \ldots, 4$ (17 values, equally likely). What is the probability that a point lies on a coordinate plane? [Load task](?mode=oct)

<details>
<summary>Show solution</summary>

The probability that no coordinate is $0$ is $\left(\frac{16}{17}\right)^3 = \frac{4096}{4913}$. So $1 - \frac{4096}{4913} = \frac{817}{4913} \approx 16.6\,\%$. With $100$ points you expect about $100 \cdot \frac{4096}{4913} : 8 \approx 10.4$ points per octant. [Show in simulation](?mode=oct)

</details>

## Ideas for the classroom

- **Use:** upper secondary, basics of coordinate geometry in space, as an introduction to analytic geometry.
- **Ambiguity of the oblique drawing:** let learners read off points without helper lines – the discussion motivates the coordinate path, the perpendicular and the views. The views riddle works well in pairs.
- **Common stumbling blocks:**
  - The $x_1$ axis is confused with the “horizontal” $x$ axis of the plane.
  - In projections the wrong coordinate is set to $0$ (in the $x_1x_2$ plane it is $x_3$).
  - The foot point of the perpendicular is ignored.
  - Points on a coordinate plane are assigned to an octant.
  - Brackets are forgotten when calculating distances: $(-4)^2 = 16$.
