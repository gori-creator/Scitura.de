---
description: Interactive prisms and cylinders – volume and surface area, folding nets, special bases, tubes, cans, filling and practice.
---

## What is it about?

A (right) **prism** has two congruent, parallel faces: the **base** and the **top**. The side faces are rectangles. For a **cylinder** the base is a circle. Together the side faces are called the **lateral surface**.

**Volume.** Imagine the solid cut into layers $1\,\text{cm}$ thick. Each layer has the volume $G \cdot 1\,\text{cm}$. If the solid is $h = 4\,\text{cm}$ tall, there are 4 such layers; at $h = 4.5\,\text{cm}$, four and a half. So

$$
V = G \cdot h \qquad \text{cylinder: } V = \pi r^2 \cdot h
$$

**Surface area.** If you roll the solid once along the floor, every side face leaves its print. Together the prints form a rectangle: its length is the **perimeter** $u$ of the base, its width the height $h$. With the base and the top you get the net:

$$
M = u \cdot h, \qquad O = 2 \cdot G + M \qquad \text{cylinder: } O = 2\pi r^2 + 2\pi r \cdot h
$$

Here $M$ is the lateral surface area and $O$ the total surface area.

**The cylinder as a limit.** A regular $n$-gon with circumradius $r$ consists of $n$ isosceles triangles. The more vertices it has, the more it resembles the circle: $G$ approaches $\pi r^2$ and $u$ approaches $2\pi r$. The prism becomes more and more like a cylinder.

## How to use it

Choose a view under **Topic**: stacking layers, rolling out, **folding nets**, **special bases** (trapezium, right triangle, L profile, parallelogram as lying prisms), **tube** (hollow cylinder with mass), **best can**, **filling** (litres), **changing r and h**, and **practice** with three series (classics, basics, advanced). The calculation in the picture can be switched off under **Display**.

## Limits of the model

All solids are right prisms and cylinders; seams, waste and wall thickness are ignored (except for the tube). The can is an ideal cylinder: real drinks cans are slimmer than the cheapest shape because they are easier to hold and stack and the lid is thicker than the wall. The densities are rounded guide values. Long tubes are drawn shortened.

## Try it

1. Press **Stack layers** and watch the calculation: how does the volume depend on the number of layers?
2. [Roll a hexagonal prism](?mode=oberflaeche&roll=45) and see the lateral surface appear.
3. [Almost a cylinder](?n=24&ghost=1): increase the number of vertices.
4. [Fold a cylinder net](?mode=netz&nb=kreis&r=1.5&kl=55). Where are the bases?
5. [L profile](?mode=grund&gf=lform&ga=10&gh=8&gd=2&gl=50): compare the two parts of the base.
6. [Concrete pipe](?mode=rohr&ra=30&ri=25&rh=200&mat=beton): how much material does the hole save?
7. [Find the best 850 ml can](?mode=dose&dv=850&dr=3.5).
8. [Fill the trough](?mode=fuellen&fk=rinne&fp=25) and compare with the rain barrel.
9. [Double the radius](?mode=faktor), then the height.
10. Practise: [basics](?mode=quiz&nv=1&q=1) or [advanced](?mode=quiz&nv=2&q=1).

## Exercises

### Exercise 1: Triangular prism

The base of a prism is an isosceles triangle with base side $g = 4\,\text{cm}$ and height $h_g = 3\,\text{cm}$; the legs are about $3.6\,\text{cm}$ long. The prism is $h = 5\,\text{cm}$ tall. Calculate the volume and the surface area. [Load exercise](?base=dreieck&g=4&hg=3&h=5&calc=0&_hide=1)

<details>
<summary>Show solution</summary>

$G = \tfrac{1}{2} \cdot 4\,\text{cm} \cdot 3\,\text{cm} = 6\,\text{cm}^2$, so $V = G \cdot h = 6\,\text{cm}^2 \cdot 5\,\text{cm} = 30\,\text{cm}^3$.

$u \approx 4\,\text{cm} + 2 \cdot 3.6\,\text{cm} \approx 11.2\,\text{cm}$, $M = u \cdot h \approx 56\,\text{cm}^2$ and $O = 2 \cdot G + M \approx 12\,\text{cm}^2 + 56\,\text{cm}^2 = 68\,\text{cm}^2$.

</details>

### Exercise 2: Cylinder

A cylinder has radius $r = 2\,\text{cm}$ and height $h = 4\,\text{cm}$. Calculate the volume and the surface area. [Load exercise](?base=kreis&r=2&h=4&calc=0&_hide=1)

<details>
<summary>Show solution</summary>

$V = \pi \cdot (2\,\text{cm})^2 \cdot 4\,\text{cm} = 16\pi\,\text{cm}^3 \approx 50.27\,\text{cm}^3$

$O = 2 \cdot \pi \cdot (2\,\text{cm})^2 + 2\pi \cdot 2\,\text{cm} \cdot 4\,\text{cm} = 8\pi\,\text{cm}^2 + 16\pi\,\text{cm}^2 = 24\pi\,\text{cm}^2 \approx 75.40\,\text{cm}^2$

</details>

### Exercise 3: The hexagon

In a regular hexagon each side is exactly as long as the circumradius. Explain why. Use this to calculate the lateral surface of a hexagonal prism with $r = 2\,\text{cm}$ and $h = 4\,\text{cm}$. [Load exercise](?mode=oberflaeche&calc=0&_hide=1)

<details>
<summary>Show solution</summary>

The hexagon consists of six triangles with an angle of $360^\circ : 6 = 60^\circ$ at the apex. Two sides of each triangle are circumradii. So the triangle is isosceles, and its base angles are equal: $(180^\circ - 60^\circ) : 2 = 60^\circ$. It is equilateral, so the side of the hexagon is as long as the radius.

$u = 6 \cdot 2\,\text{cm} = 12\,\text{cm}$, $M = u \cdot h = 12\,\text{cm} \cdot 4\,\text{cm} = 48\,\text{cm}^2$. [Show rolling out](?mode=oberflaeche&roll=100)

</details>

### Exercise 4: A drinks can

A can has a diameter of $7\,\text{cm}$ and a height of $11\,\text{cm}$. How much paper do you need (without overlap) for the label that covers the lateral surface? Does half a litre fit inside?

<details>
<summary>Show solution</summary>

$M = 2\pi r \cdot h = \pi \cdot 7\,\text{cm} \cdot 11\,\text{cm} \approx 241.9\,\text{cm}^2$.

$V = \pi \cdot (3.5\,\text{cm})^2 \cdot 11\,\text{cm} \approx 423.3\,\text{cm}^3 \approx 0.42\,\text{l}$ – half a litre ($500\,\text{cm}^3$) does not fit.

</details>

### Exercise 5: When is the prism almost a cylinder?

A prism with a regular $n$-gon and a cylinder have the same radius and the same height. From which number of vertices does the prism have more than $99\%$ of the cylinder’s volume? Try it with the simulation. [Load exercise](?n=6&ghost=1&_hide=1)

<details>
<summary>Show solution</summary>

At $n = 6$ it is about $82.7\%$, at $n = 12$ about $95.5\%$. From $n = 26$ vertices it is more than $99\%$ (at $n = 25$ only $98.95\%$). [n = 26](?n=26&ghost=1)

</details>

### Exercise 6: A 330 ml can

A drinks can has an inner radius of $3.3\,\text{cm}$ and is to hold $330\,\text{ml}$. How high must it be inside? How much sheet metal is needed for the can (without seams)?

<details>
<summary>Show solution</summary>

$330\,\text{ml} = 330\,\text{cm}^3$. $h = \frac{V}{\pi r^2} = \frac{330}{\pi \cdot 3.3^2} \approx \frac{330}{34.21} \approx 9.6\,\text{cm}$. Sheet metal: $O = 2\pi r^2 + 2\pi r h \approx 68.4 + 200.0 \approx 268\,\text{cm}^2$. [Practice](?mode=quiz&q=4)

</details>

### Exercise 7: Steel tube

A steel tube ($7.9\,\text{g/cm}^3$) is $100\,\text{cm}$ long with $R = 5\,\text{cm}$ and $r = 4\,\text{cm}$. What is its mass? [Load task](?mode=rohr&calc=0&_hide=1)

<details>
<summary>Show solution</summary>

$V = \pi (5^2 - 4^2) \cdot 100\,\text{cm}^3 = 900\pi\,\text{cm}^3 \approx 2827\,\text{cm}^3$, $m \approx 22.3\,\text{kg}$.

</details>

### Exercise 8: Water in a V-shaped trough

A trough is $60\,\text{cm}$ wide at the top, $30\,\text{cm}$ deep and $150\,\text{cm}$ long. How many litres does it hold, and how high is the water when it is a quarter full? [Load task](?mode=fuellen&fk=rinne&fp=25&calc=0&_hide=1)

<details>
<summary>Show solution</summary>

$135\,\text{l}$; half the height means a quarter of the cross-section, so the water is $15\,\text{cm}$ high.

</details>

### Exercise 9: Double the radius

A cylinder has $r = 2\,\text{cm}$ and $h = 4\,\text{cm}$. The radius is doubled. By what factors do volume and surface area grow? [Load task](?mode=faktor&calc=0&_hide=1)

<details>
<summary>Show solution</summary>

Volume: factor $4$. Surface: from $24\pi$ to $64\pi$, factor $\tfrac{8}{3} \approx 2.67$.

</details>

## Ideas for the classroom

- **Use:** around grade 8/9 (circle and cylinder): prisms and cylinders with net, surface area and volume. Best after calculating with circles (see the simulation on the number π).
- **Two approaches:** “Stack layers” justifies $V = G \cdot h$ (building on counting cubes in a cuboid), “Roll out” justifies $M = u \cdot h$. The calculation in the picture can be switched off under **Display → Calculation in the picture** (in links: `calc=0`).
- **Practice:** the tasks are numbered; the same number means the same task. The types take turns: triangular prism, cylinder volume, cylinder surface area, can height. Calculating with $\pi \approx 3.14$ is fine.
- **Common pitfalls:**
  - Lateral surface and volume are confused ($u \cdot h$ instead of $G \cdot h$) – also in the units $\text{cm}^2$ and $\text{cm}^3$.
  - For the cylinder, the diameter is used instead of the radius.
  - For the surface area, only one base is counted.
  - Students expect the volume to double when the radius doubles. In fact it becomes four times as large.
- **About the display:** when rolling, the prism tips over one edge at a time; the cylinder rolls without slipping, so that its print after one full turn is exactly $2\pi r$ long. The triangle is isosceles; the length of the legs is calculated and shown rounded.
- **Common misconceptions:** “the base is always at the bottom”; doubling the radius doubles the volume; half the height of a V-shaped trough means half the water; $(R-r)^2$ instead of $R^2 - r^2$ for a tube.
