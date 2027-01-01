---
description: "A glass sphere in space: equation of the sphere and point test, circle of intersection with a plane, a line that misses the sphere, tangent or secant via the discriminant, and the tangent plane at a point on the sphere – rotatable, with the calculation alongside."
---

## What is it about?

A **sphere** $K$ with centre $M$ and radius $r$ consists of all points $X$ at distance $r$ from $M$: $|\overrightarrow{MX}| = r$. Squaring gives the **equation of the sphere** in vector and in coordinate form:

$$
K:\ (\vec x - \vec m)^2 = r^2 \qquad\Longleftrightarrow\qquad (x_1 - m_1)^2 + (x_2 - m_2)^2 + (x_3 - m_3)^2 = r^2
$$

For $M(1, 2, 3)$ and $r = 3$ it reads $(x_1 - 1)^2 + (x_2 - 2)^2 + (x_3 - 3)^2 = 9$.

**Point test:** substitute a point $P$ into the left-hand side and compare with $r^2$. Smaller means inside, equal means on the sphere, larger means outside. Example: $P(1, 7, 3)$ gives $0 + 25 + 0 = 25 > 9$, so $P$ lies outside.

**Sphere and plane:** what matters is the distance $d$ of the centre from the plane $E:\ n_1x_1 + n_2x_2 + n_3x_3 = c$ (Hesse normal form):

$$
d = \frac{|\vec n \cdot \vec m - c|}{|\vec n|}
$$

- $d > r$: no common point,
- $d = r$: $E$ touches $K$ at exactly one point (tangent plane),
- $d < r$: $E$ cuts $K$ in a **circle of intersection**. Its centre $M'$ is the foot of the perpendicular from $M$ to $E$; its radius follows from Pythagoras’ theorem: $\rho = \sqrt{r^2 - d^2}$. If $E$ passes through $M$, the circle of intersection is a **great circle** with $\rho = r$.

**Sphere and line:** substitute $g:\ \vec x = \vec a + t \cdot \vec u$ into the equation of the sphere to get a quadratic equation $At^2 + Bt + C = 0$. Its discriminant $D = B^2 - 4AC$ decides: $D > 0$ **secant** (two points of intersection), $D = 0$ **tangent** (one point of contact), $D < 0$ the line **misses** the sphere (no common point).

**Tangent plane:** at a point $B$ on the sphere, the tangent plane is perpendicular to the radius $\overrightarrow{MB}$. So this vector is a normal vector:

$$
T:\ (\vec x - \vec b) \cdot (\vec b - \vec m) = 0
$$

### From the general form to the centre

The equation of a sphere is often multiplied out, for example $x_1^2 + x_2^2 + x_3^2 - 2x_1 - 4x_2 - 6x_3 + 5 = 0$. Sort it by coordinates and **complete the square three times**. This gives $(x_1 - 1)^2 + (x_2 - 2)^2 + (x_3 - 3)^2 = 9$. If the right-hand side is negative, it is not a sphere. If it is zero, only one point is left.

### The Earth as a sphere

- **Circles of latitude:** the plane for the latitude $\varphi$ is at distance $d = R \times \sin\varphi$ from the centre of the Earth. The circle of latitude has the radius $\rho = \sqrt{R^2 - d^2} = R \times \cos\varphi$.
- **View from a satellite:** all tangents from the satellite $S$ touch the Earth in a circle. The right-angled triangle gives $d = \frac{R^2}{|MS|}$. The visible share of the surface is $\frac{h}{2\,|MS|}$, so always less than half.

The calculation uses a smooth sphere with $R = 6371$ km. In reality the Earth is slightly flattened at the poles. In practice there is only reception once the satellite is a few degrees above the horizon. The photo of the Earth is only an illustration.

### Two spheres

A navigation device knows its distances to satellites. Each distance defines a sphere. Two spheres whose centres are $a$ apart intersect in a circle if $|r_1 - r_2| < a < r_1 + r_2$. Subtracting the two equations removes the squares and leaves the **plane of the circle of intersection**. A third sphere usually leaves two points. Real devices need at least four satellites because their own clock is not exact either.

## Try it

1. Drag the point $P$ through space and watch the point test in the panel. When does “$>$” turn into “$=$”? [Point on K](?p1=1&p2=2&p3=6)
2. Drag the centre $M$ and the radius (handle at the bottom right of the sphere). How does the coordinate form change?
3. Choose “Sphere and plane” and tap **Slide the plane through the sphere**. The circle of intersection grows into a great circle and shrinks back to a point. [Load plane](?mode=plane)
4. Put the plane through the centre. How large is $\rho$? [Great circle](?mode=plane&n1=1&n2=1&n3=1&c=6)
5. In “Sphere and line”, move the line parallel to $x_3$ further and further outwards: secant, tangent, missing line. Watch the sign of $D$. [Tangent](?mode=line&a1=4&a2=2&a3=0&u1=0&u2=0&u3=1) · [Missing line](?mode=line&a1=5&a2=2&a3=0&u1=0&u2=0&u3=1)
6. In “Tangent plane”, drag the point $B$ over the sphere. The right angle between $\overrightarrow{MB}$ and the plane is always kept. [Tangent plane](?mode=tangent)
7. Start **Fly around**: only from all sides can you see that the circle of intersection really lies in the plane.
8. **Rearranging the equation:** go through the four steps. Which two equations do not give a sphere? [Read off the centre](?mode=form&st=4) · [Not a sphere at all](?mode=form&gl=6&st=4)
9. **Circles of latitude:** at which latitude is the circle half as long as the equator? Estimate first. [52.5°](?mode=earth) · [60°](?mode=earth&br=60)
10. **View from a satellite:** how much of the Earth can you see from the space station? [GPS](?mode=sat) · [Space station](?mode=sat&so=iss)
11. **Two spheres:** change the distance $a$ until the spheres only just touch. There are two ways. [Circle of intersection](?mode=pair) · [Touching](?mode=pair&ab=9)
12. **Practice:** exercises at two levels, with worked solutions. [Basic level](?mode=train&an=1) · [Advanced level](?mode=train&nv=2&an=1)

## Exercises

### Exercise 1: Point test

Given the sphere $K$ with $M(1, 2, 3)$ and $r = 3$. First set up the equation of the sphere yourself (the simulation shows it as a check), then test whether $P(1, 2, 6)$, $Q(2, 2, 3)$ and $R(5, 2, 3)$ lie inside, on or outside $K$. [Load exercise](?p1=1&p2=2&p3=6&show=0&_hide=1)

<details>
<summary>Show solution</summary>

$K:\ (x_1 - 1)^2 + (x_2 - 2)^2 + (x_3 - 3)^2 = 9$.
$P$: $0 + 0 + 9 = 9$, so on $K$. $Q$: $1 + 0 + 0 = 1 < 9$, inside. $R$: $16 + 0 + 0 = 16 > 9$, outside. [Show P](?p1=1&p2=2&p3=6) · [Show Q](?p1=2&p2=2&p3=3) · [Show R](?p1=5&p2=2&p3=3)

</details>

### Exercise 2: Circle of intersection

The plane $E:\ x_3 = 5$ cuts $K$. Calculate the centre and radius of the circle of intersection. [Load exercise](?mode=plane&n1=0&n2=0&n3=1&c=5&show=0&_hide=1)

<details>
<summary>Show solution</summary>

$d = |3 - 5| = 2 < 3$, so there is a circle of intersection. The foot of the perpendicular lies vertically above $M$: $M'(1, 2, 5)$. Radius $\rho = \sqrt{9 - 4} = \sqrt 5 \approx 2.24$. [Show in the simulation](?mode=plane&n1=0&n2=0&n3=1&c=5)

</details>

### Exercise 3: Touching planes

For which values of $c$ does the plane $x_3 = c$ touch the sphere $K$? Give the points of contact. [Load exercise](?mode=plane&n1=0&n2=0&n3=1&c=4&show=0&_hide=1)

<details>
<summary>Show solution</summary>

Touching means $d = |3 - c| = 3$, so $c = 6$ or $c = 0$. Points of contact $(1, 2, 6)$ and $(1, 2, 0)$ – the “north pole” and the “south pole” of the sphere. [c = 6](?mode=plane&n1=0&n2=0&n3=1&c=6) · [c = 0](?mode=plane&n1=0&n2=0&n3=1&c=0)

</details>

### Exercise 4: A line through the sphere

Find the common points of $K$ and $g:\ \vec x = \begin{pmatrix} 1 \\ 2 \\ -5 \end{pmatrix} + t \cdot \begin{pmatrix} 0 \\ 0 \\ 1 \end{pmatrix}$. [Load exercise](?mode=line&a1=1&a2=2&a3=-5&u1=0&u2=0&u3=1&show=0&_hide=1)

<details>
<summary>Show solution</summary>

Substituting: $0^2 + 0^2 + (-5 + t - 3)^2 = 9$, so $(t - 8)^2 = 9$, i.e. $t^2 - 16t + 55 = 0$. $D = 256 - 220 = 36 > 0$: secant. $t_1 = 5$, $t_2 = 11$, points of intersection $S_1(1, 2, 0)$ and $S_2(1, 2, 6)$. [Show in the simulation](?mode=line&a1=1&a2=2&a3=-5&u1=0&u2=0&u3=1)

</details>

### Exercise 5: Tangent plane

Show that $B(3, 4, 4)$ lies on $K$ and find the tangent plane at $B$ in coordinate form. [Load exercise](?mode=tangent&b1=3&b2=4&b3=4&show=0&_hide=1)

<details>
<summary>Show solution</summary>

Point test: $4 + 4 + 1 = 9$ ✓. Normal vector $\overrightarrow{MB} = \begin{pmatrix} 2 \\ 2 \\ 1 \end{pmatrix}$, so $2x_1 + 2x_2 + x_3 = c$ with $c = 2 \cdot 3 + 2 \cdot 4 + 4 = 18$: $T:\ 2x_1 + 2x_2 + x_3 = 18$. [Show in the simulation](?mode=tangent&b1=3&b2=4&b3=4)

</details>

### Exercise 6: A slanted plane

Investigate the position of $E:\ 2x_1 - x_2 + 2x_3 = 12$ relative to the sphere $K$ and, if there is one, calculate the centre and radius of the circle of intersection. [Load exercise](?mode=plane&show=0&_hide=1)

<details>
<summary>Show solution</summary>

$d = \frac{|2 - 2 + 6 - 12|}{\sqrt{4 + 1 + 4}} = \frac{6}{3} = 2 < 3$: circle of intersection with $\rho = \sqrt 5$. Substitute the perpendicular line $\vec x = \begin{pmatrix} 1 \\ 2 \\ 3 \end{pmatrix} + s \begin{pmatrix} 2 \\ -1 \\ 2 \end{pmatrix}$ into $E$: $6 + 9s = 12$, $s = \tfrac23$, so $M'\left(\tfrac73, \tfrac43, \tfrac{13}3\right)$. [Show in the simulation](?mode=plane)

</details>

### Exercise 7: Centre and radius

Find the centre and radius of the sphere $x_1^2 + x_2^2 + x_3^2 - 6x_1 + 2x_2 - 4x_3 - 2 = 0$. [Load exercise](?mode=form&gl=3&st=1&_hide=1)

<details>
<summary>Show solution</summary>

$(x_1 - 3)^2 + (x_2 + 1)^2 + (x_3 - 2)^2 = 2 + 9 + 1 + 4 = 16$, so $M(3, -1, 2)$ and $r = 4$. [Show the working](?mode=form&gl=3&st=4)

</details>

### Exercise 8: Half the equator

What is the radius of the circle of latitude at $60°$? How long is it compared with the equator? [Load exercise](?mode=earth&br=60&_hide=1)

<details>
<summary>Show solution</summary>

$\rho = 6371 \times \cos 60° \approx 3186$ km, exactly half of $R$. So the circumference is also half as long: about $20{,}015$ km. [Show in the simulation](?mode=earth&br=60)

</details>

### Exercise 9: Two distances

Two satellites are at $M_1(0, 0, 0)$ and $M_2(6, 0, 0)$. A receiver is 5 and 4 units away from them. On which circle does it lie? [Load exercise](?mode=pair&ab=6&q1=5&q2=4&_hide=1)

<details>
<summary>Show solution</summary>

Subtract the equations $x_1^2 + x_2^2 + x_3^2 = 25$ and $(x_1 - 6)^2 + x_2^2 + x_3^2 = 16$: $12x_1 - 36 = 9$, so $x_1 = 3.75$. Radius: $\rho = \sqrt{25 - 3.75^2} \approx 3.31$. [Show in the simulation](?mode=pair&ab=6&q1=5&q2=4)

</details>

## Ideas for the classroom

- **Use:** upper secondary, analytic geometry: the sphere with its equation, its position relative to planes and lines, and the tangent plane – scope and weighting differ between curricula. Suitable as an introduction (the sphere as a set of points) and for practice.
- **Link to what is known:** the equation of the sphere is the spatial distance $|\overrightarrow{MX}|$ – like the equation of a circle in the plane. The circle of intersection takes up the distance between a point and a plane and Pythagoras’ theorem.
- **Animation as a discussion starter:** while the plane slides through, the class can guess beforehand how $\rho$ depends on $d$ (not a linear relationship but a quarter circle).
- **The Earth as a model:** groups work out the length of the circle of latitude through their own town and check it with an atlas or a globe.
- **Acting out positioning:** hold two strings at two points in the room. Where can their common end be? The circle becomes visible at once.
- **Common pitfalls:**
  - Signs in the equation of the sphere are mixed up: $M(1, -2, 3)$ gives $(x_2 + 2)^2$.
  - The right-hand side is $r^2$, not $r$ – the point test compares with $r^2$.
  - The radius of the circle of intersection is given as $r$ or $r - d$ instead of $\sqrt{r^2 - d^2}$.
  - For the distance between point and plane, dividing by $|\vec n|$ is forgotten.
  - For the tangent plane, $\vec b$ is taken as the normal vector instead of $\vec b - \vec m$.
