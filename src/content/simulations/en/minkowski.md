## What is it about?

In special relativity, space and time belong together. A **Minkowski diagram** shows both in one picture: position $x$ horizontally and time vertically as the distance $ct$ that light travels in that time. Because $x$ and $ct$ use the same scale, light always runs at **45°**.

The simulation uses one space direction and no gravity. Clocks and rulers are ideal. The unit is the **light second** (ls), about 300,000 km. In “Simultaneity” one unit is 300 m, the path of light in 1 µs; for the twins it is one light year.

### Events and world lines

An **event** is something that happens at one place and time: a point in the diagram. All events of an object form its **world line**. It is not the path through space: a car driving straight ahead also draws a line that runs upwards.

- An object at rest has a vertical world line.
- The slope is $\Delta x / \Delta(ct) = v/c = \beta$. **Steep means slow, flat means fast.**
- The world line of a body stays steeper than the light line everywhere.

The **light cone** of an event consists of the light lines through it. It separates the future, the past and everything that is neither.

### The second frame

If a frame $S'$ moves with $\beta = v/c$ relative to $S$, its axes are **tilted** in the diagram of $S$, both towards the light line:

- the $ct'$ axis is the world line of the origin of $S'$: $x = \beta \cdot ct$,
- the $x'$ axis holds all events with $ct' = 0$: $ct = \beta \cdot x$.

The tilt angle fulfils $\tan\alpha = \beta$. Read coordinates **parallel to the axes**, not with a perpendicular. The calculation is the **Lorentz transformation**

$$x' = \gamma\,(x - \beta\,ct), \qquad ct' = \gamma\,(ct - \beta\,x), \qquad \gamma = \frac{1}{\sqrt{1-\beta^2}}.$$

Units on the tilted axes are longer on paper. The hyperbolas $x^2 - (ct)^2 = \pm 1$ hit every axis exactly at its 1. One unit of $S'$ is $\sqrt{(1+\beta^2)/(1-\beta^2)}$ times as long on paper as a unit of $S$.

### Simultaneity, dilation, contraction

Simultaneous in $S$ means on a parallel to the $x$ axis, in $S'$ on a parallel to the $x'$ axis. It follows:

- Two strikes that are simultaneous on the platform happen one after the other for the passengers.
- A moving clock shows less: $t = \gamma\,\tau$.
- A moving rod is measured shorter in the direction of motion: $L = L_0 / \gamma$. This is a measurement of both ends at the same time, not a photograph.

Both are **symmetric**: $S$ finds the clocks and rods of $S'$ changed, and vice versa.

### Causality and interval

The **spacetime interval** $s^2 = (\Delta ct)^2 - (\Delta x)^2$ is the same in all inertial frames.

| Type | Condition | Meaning |
| --- | --- | --- |
| timelike | $s^2 > 0$ | cause and effect possible, order fixed |
| lightlike | $s^2 = 0$ | only light connects the events |
| spacelike | $s^2 < 0$ | no influence possible, order depends on the frame |

### Twins

A clock shows the **proper time** of its world line: for each leg $c\,\tau = \sqrt{(\Delta ct)^2 - (\Delta x)^2}$. The travelling sister has a bent world line with less proper time although it looks **longer** in the picture. The situation is not symmetric: only she changes inertial frame when turning round. The short acceleration is neglected in this model and is not the cause of the difference.

The light clock, train and tunnel, muons and $E = mc^2$ are in [Time dilation and length contraction](../time-dilation-length-contraction/).

## Try it

- [A car at half the speed of light](?mode=lesen&ob=gleich&vb=0.5&x0=-1&tn=3): let time run and compare diagram and road.
- [Light cone](?mode=lesen&ob=anfahr&vb=0.5&x0=-2&tn=3&lk=1): the accelerating line approaches 45° but never reaches it.
- [One event in two frames](?mode=system&th=ereignis&b=0.6&ex=2&et=3)
- [Wrong reading with a perpendicular](?mode=system&th=ereignis&b=0.5&ex=3&et=2&lot=1)
- [Units from hyperbolas](?mode=system&th=einheiten&b=0.6&hy=1)
- [0.6 c plus 0.6 c](?mode=system&th=addition&b=0.6&u=0.6)
- [Two strikes](?mode=gleich&gb=0.6&gl=4&gw=bahn&gt=2)
- [Moving clock](?mode=masse&mw=uhr&mr=sp&mb=0.6&ml=2) and [the other way round](?mode=masse&mw=uhr&mr=s&mb=0.6&ml=2)
- [Spacelike](?mode=kausal&kx=4&kt=2&kb=0.8)
- [Twins](?mode=zwillinge&zb=0.8&zd=4&zt=5&zl=gleich)

## Tasks

**1. Reading a speed.** A world line passes through the origin and through $x = 3$ ls, $ct = 5$ ls. How fast is the object?

<details><summary>Show solution</summary>

$\beta = x/ct = 3/5 = 0.6$, so $v = 0.6\,c$.

</details>

**2. Converting coordinates.** An event has $x = 2$ ls, $ct = 3$ ls. Find $x'$ and $ct'$ for $\beta = 0.6$. [Load task](?mode=system&th=ereignis&b=0.6&ex=2&et=3&_hide=1)

<details><summary>Show solution</summary>

$\gamma = 1.25$, $x' = 1.25 \cdot (2 - 0.6 \cdot 3) = 0.25$ ls, $ct' = 1.25 \cdot (3 - 0.6 \cdot 2) = 2.25$ ls. Check: $3^2 - 2^2 = 5 = 2.25^2 - 0.25^2$.

</details>

**3. Unit on the tilted axis.** How long is one unit of $S'$ on paper at $\beta = 0.6$, measured in units of $S$? [Load task](?mode=system&th=einheiten&b=0.6&_hide=1)

<details><summary>Show solution</summary>

$\sqrt{(1 + 0.36)/(1 - 0.36)} = \sqrt{2.125} \approx 1.46$.

</details>

**4. Strikes on a train.** A train with rest length 1200 m moves at $0.6\,c$. Two strikes hit front and rear simultaneously on the platform. Which one is earlier for the passengers, and by how much? [Load task](?mode=gleich&gb=0.6&gl=4&gw=bahn&_hide=1)

<details><summary>Show solution</summary>

The front one, by $\Delta t' = \beta L_0 / c = 0.6 \cdot 1200\,\text{m} / (300\,\text{m/µs}) = 2.4$ µs. On the platform the strike points are 960 m apart (contracted length).

</details>

**5. Spacelike or not?** Event B is $\Delta x = 4$ ls and $\Delta ct = 2$ ls from A. Can A cause B? At which $\beta$ are they simultaneous? [Load task](?mode=kausal&kx=4&kt=2&kb=0&_hide=1)

<details><summary>Show solution</summary>

$s^2 = 2^2 - 4^2 = -12 < 0$: spacelike, so no causation. Simultaneous at $\beta = \Delta ct / \Delta x = 0.5$; for larger $\beta$ B is before A.

</details>

**6. Twins.** A sister flies at $0.8\,c$ to a star 4 ly away and back. How much younger is she when they meet again? [Load task](?mode=zwillinge&zb=0.8&zd=4&zt=10&_hide=1)

<details><summary>Show solution</summary>

On Earth $2 \cdot 4 / 0.8 = 10$ years pass, for her $10 \cdot \sqrt{1 - 0.64} = 6$ years. She is 4 years younger.

</details>

**7. Radio greetings.** At $\beta = 0.6$ and 3 ly distance Earth sends a signal every year. How many does the traveller receive on the way out and back? [Load task](?mode=zwillinge&zb=0.6&zd=3&zt=10&zl=erde&_hide=1)

<details><summary>Show solution</summary>

The trip takes 10 Earth years. Signal $k$ reaches the ship on the way out at $k/(1 - 0.6) = 2.5k$. Up to the turnaround ($ct = 5$) 2 arrive, the other 8 on the way back.

</details>

## For teachers

Common misconceptions worth discussing:

- “The steeper line is the faster one.”
- “The world line is the path.”
- “Coordinates are read with a perpendicular.”
- “A unit has the same length on every axis.”
- “Simultaneous for one means simultaneous for all.”
- “Spacelike events have a fixed order.”
- “The longer line in the picture means more time” and “acceleration makes you younger”.

A good start is squared paper: students draw a car, a walker and a light signal, read off speeds, construct the tilted axes and check their results with the simulation.
