## What is it about?

The planets drift slowly against the starry sky, mostly from west to east. This is called **prograde** motion. Sometimes a planet stops, runs **retrograde** in the opposite direction for a few weeks, stops again and carries on. A **loop** or an **S-shaped arc** appears against the stars. For centuries this puzzled astronomers.

### The explanation: relative motion

A planet **never** really turns round. Earth and the planet orbit the Sun in the same sense, the inner one faster than the outer one. When Earth overtakes an outer planet, the **line of sight** from Earth to it swings back for a few weeks, just as an overtaken car seems to fall behind against distant mountains.

- **Outer planets** (Mars, Jupiter, Saturn) are retrograde around **opposition**.
- **Inner planets** (Mercury, Venus) are retrograde around **inferior conjunction**, that is while they overtake Earth.

### Why a loop and not just back and forth?

The planets’ orbits are slightly tilted against the plane of Earth’s orbit (the **ecliptic**). So the ecliptic **latitude** $\beta$ changes while the overtaking happens. If this happens far from the **nodes** (where the orbit crosses the ecliptic), the way back lies beside the way there: a loop. If it happens near a node, the latitude changes sign and an S or Z shape appears. Without inclination the planet would go back and forth along one line.

### Configurations and visibility

The **elongation** is the angle between the Sun and the planet as seen from Earth.

| Configuration | Position | Visibility |
|---|---|---|
| opposition (outer only) | opposite the Sun | all night, closest to Earth |
| conjunction | beyond the Sun | not visible |
| quadrature | elongation $90^\circ$ | east: evening, west: morning |
| inferior conjunction (inner only) | between Earth and Sun | not visible |
| greatest elongation (inner only) | farthest from the Sun | best in evening or morning sky |

For circular orbits the greatest elongation of an inner planet satisfies $\sin e_{\max} = a/1\,\mathrm{AU}$, giving $46.3^\circ$ for Venus and $22.8^\circ$ for Mercury. In the real sky these values vary, especially for Mercury.

### Sidereal and synodic

The **sidereal** period $T$ is the time for one orbit around the Sun. The **synodic** period $S$ is the time until Sun, Earth and planet are arranged the same way again:

$$\frac{1}{S} = \left|\frac{1}{T_\text{Earth}} - \frac{1}{T_\text{planet}}\right|$$

| Planet | $T$ in d | $S$ in d | retrograde in d | arc |
|---|---|---|---|---|
| Mercury | 87.969 | 115.9 | 23 | $13.8^\circ$ |
| Venus | 224.701 | 583.9 | 42 | $16.2^\circ$ |
| Mars | 686.98 | 779.9 | 73 | $16.0^\circ$ |
| Jupiter | 4332.59 | 398.9 | 121 | $10.0^\circ$ |
| Saturn | 10759.22 | 378.1 | 138 | $6.8^\circ$ |

The last two columns are values of the circular-orbit model. Real orbits are ellipses, so duration and arc change from one time to the next, noticeably for Mars.

## The world views

In the **geocentric** view Earth is at rest. Ptolemy explained retrograde motion with circles on circles: the planet moves on an **epicycle** whose centre travels on the **deferent** around Earth. In the **heliocentric** view (Copernicus) retrograde motion follows from the orbits around the Sun without extra circles. The simulation shows that with suitably chosen circles both models give **the same directions**. Other observations were needed to tell them apart, such as Galileo’s **phases of Venus**.

In the simple Ptolemaic model Venus always stays between Earth and the Sun. Then it could only be seen as a crescent at most. However, from 1610, Galileo observed all phases up to a small, almost full disc. That fits motion around the Sun. (It also fits Tycho Brahe’s mixed model, in which the planets orbit the Sun and the Sun orbits Earth. So the phases alone do not prove that Earth moves.)

## Model and limits

- Circular orbits with uniform motion, no ellipses, no perturbations by other planets.
- Orbit radii, periods and inclinations are rounded table values.
- Time $t$ counts days from opposition or inferior conjunction; the simulation names **no calendar dates**.
- The position relative to the node can be chosen freely and does not belong to a particular year.
- Latitude is stretched in the sky chart; the factor is stated next to it.

## Try it

- [Mars just before overtaking](?mode=sonne&pl=mars&t=-60): move the time and watch the dashed line of sight. The numbered points on the right show the directions one after the other.
- [Loop](?mode=himmel&pl=mars&t=60&u=90&nf=1) and [S shape](?mode=himmel&pl=mars&t=60&u=0&nf=1): what changes, what stays?
- [No inclination](?mode=himmel&pl=mars&t=60&u=90&nf=0): is there still retrograde motion?
- [Saturn](?mode=zeit&pl=saturn&t=0): compare duration and arc with Mars.
- [Two world views](?mode=welt&pl=mars&t=40&wb=beide&bahn=1): compare the numbers in the table.
- [Eastern quadrature](?mode=stell&pl=mars&t=106): when can Mars be seen now?
- [Venus as a crescent](?mode=venus&t=36&vm=kopernikus) and [Ptolemy](?mode=venus&t=180&vm=ptolemaeus)

## Tasks

**1. No real turning round.** A classmate says: “Mars flies backwards in autumn.” What do you answer? [Load task](?mode=sonne&pl=mars&t=0)

<details><summary>Show solution</summary>

Mars always orbits the Sun in the same sense. Only the direction from Earth to it swings back, because the faster Earth is overtaking it.

</details>

**2. Synodic period.** For Mars, with $T_\text{E} = 365.256$ d and $T = 686.98$ d, find the time between two oppositions. [Load task](?mode=stell&pl=mars&t=0&_hide=1)

<details><summary>Show solution</summary>

$\dfrac{1}{S} = \dfrac{1}{365.256\,\mathrm{d}} - \dfrac{1}{686.98\,\mathrm{d}}$, so $S \approx 779.9$ d, a good two years.

</details>

**3. An inner planet.** Venus takes 224.701 d for one orbit. What is its synodic period? [Load task](?mode=stell&pl=venus&t=0&_hide=1)

<details><summary>Show solution</summary>

As an inner planet: $\dfrac{1}{S} = \dfrac{1}{224.701\,\mathrm{d}} - \dfrac{1}{365.256\,\mathrm{d}}$, so $S \approx 583.9$ d.

</details>

**4. Midnight.** Why can Mars be seen at midnight at opposition but Venus never? [Load task](?mode=stell&pl=venus&t=71)

<details><summary>Show solution</summary>

At midnight you look away from the Sun. An outer planet can be there, an inner one cannot: in this model Venus never gets more than about $46^\circ$ from the Sun.

</details>

**5. Greatest elongation.** A planet orbits inside Earth’s orbit with $a = 0.723$ AU. How large can its elongation get? [Load task](?mode=stell&pl=venus&t=-71&_hide=1)

<details><summary>Show solution</summary>

The angle is greatest when the line of sight touches the orbit. In the right-angled triangle $\sin e = 0.723$, so $e \approx 46.3^\circ$.

</details>

**6. Loop or arc?** Predict what appears for $u_0 = 0^\circ$ and for $u_0 = 90^\circ$ and give reasons. [Load task](?mode=himmel&pl=mars&t=60&u=0&nf=1&_hide=1)

<details><summary>Show solution</summary>

For $u_0 = 0^\circ$ the overtaking happens at the node and the latitude changes sign: an S shape. For $u_0 = 90^\circ$ the planet is far from the node and the latitude stays on one side: a loop.

</details>

**7. Venus in the telescope.** Venus is once 0.277 AU and once 1.723 AU away. When does it look bigger, and by what factor? [Load task](?mode=venus&t=0&vm=kopernikus&_hide=1)

<details><summary>Show solution</summary>

Apparent width is inversely proportional to distance: $1.723/0.277 \approx 6.2$. Close to Earth it is a good six times as wide, but then lit only as a thin crescent or not at all.

</details>

## Going further

Elliptical orbits and Kepler’s laws are shown in [Planetary orbits](../../mechanics/planetary-orbits-keplers-laws/). Stars are the subject of [Stars and the Hertzsprung–Russell diagram](../stars-hertzsprung-russell-diagram/), the universe as a whole of [Expanding universe](../expanding-universe-hubble/).

## Ideas for the classroom

- **Schoolyard model:** two people walk in circles around a “Sun”, the inner one faster. The inner one keeps pointing at the outer one and on to the wall. The pointing direction drifts back for a while.
- **Before the simulation:** students sketch how they imagine the backward motion and then check the sketch against the view from above.
- **Long-term observation:** mark the position of a bright planet on a star chart over several weeks. Check in a current sky calendar beforehand whether it can be seen.
- **Debating world views:** if both models give the same directions, how do you decide? Collect criteria such as simplicity, new observations and physics.
