---
description: "An electron gets through a barrier it could never cross classically: wave function, transmission, scanning tunnelling microscope, alpha decay and technology."
---

## What is it about?

A ball without enough speed does not get over a hill. It rolls back, every time. For electrons, protons or alpha particles this is not quite true: they have a chance of being detected behind a barrier although their energy $E$ is smaller than the barrier height $V$. This is **quantum tunnelling**.

The particle does **not borrow any energy**. Its energy stays the same all the time. If the potential is the same on both sides, the wave behind the barrier has the same wavelength as before, only a smaller amplitude.

## The wave inside the barrier

A particle is described by a **wave function** $\psi$. It is not a path. Its squared magnitude $|\psi|^2$ tells how often the particle is found at a place, for an incoming wave however only compared with the entrance.

- **On the left** the wave comes in and part of it is reflected. Incoming and reflected parts form a partly standing wave.
- **Inside the barrier** $\psi$ no longer oscillates but decays exponentially: $\psi \sim e^{-\kappa x}$. (At the right edge a small rising part is added.)
- **On the right** a smaller wave runs on.

At both edges $\psi$ and its derivative are continuous. The **decay constant** is

$$
\kappa = \frac{\sqrt{2m\,(V-E)}}{\hbar}
$$

$$
\frac{\hbar^2}{2m_e} \approx 0.0381\ \text{eV nm}^2
$$

## Transmission probability

The **transmission probability** $T$ is the fraction of particles that get through. The rest $R = 1 - T$ is reflected. For a rectangular barrier of width $d$ it can be calculated exactly ($E<V$):

$$
T = \frac{1}{1+\dfrac{V^2\,\sinh^2(\kappa d)}{4E\,(V-E)}}
$$

For thick barriers ($\kappa d \gg 1$) this becomes approximately

$$
T \approx \frac{16\,E\,(V-E)}{V^2}\; e^{-2\kappa d}
$$

Often only $T \approx e^{-2\kappa d}$ is written. This is an **approximation without prefactor**: it describes the dependence on $d$ well, but the number itself can be off by a factor of 4, and by more for energies close to $0$ or $V$. The simulation shows both approximations next to the exact value.

For $E > V$ the wave oscillates inside the barrier as well. Then $\sinh$ is replaced by $\sin$, and there are **resonances** with $T = 1$ (when a multiple of half the wavelength fits into the barrier). Otherwise part of the wave is reflected although the energy is sufficient.

## The scanning tunnelling microscope

A very fine tip is brought to within about half a nanometre of a conducting surface. The vacuum in between is a barrier of a few electronvolts (work function $\varphi$). With a small voltage a **tunnelling current** of about one nanoampere flows, and it depends exponentially on the distance $s$:

$$
I \sim e^{-2\kappa s}
$$

$$
\kappa = \frac{\sqrt{2m_e\,\varphi}}{\hbar}
$$

For $\varphi$ between 4 and 5 eV the current changes by a factor of about **8 to 10** per $0.1$ nm (at $4.5$ eV about $8.8$). This is why tiny height differences can be measured.

- **Constant height:** the tip moves at a fixed height and the current is recorded. Fast, but only for very flat samples.
- **Constant current:** a feedback loop moves the tip with a piezo crystal so that the current stays the same. The height is recorded.

The image mainly shows the **electron density** at the surface, not the atomic nuclei directly. A foreign kind of atom can appear brighter or darker although it sits at the same height. Gerd Binnig and Heinrich Rohrer received the Nobel Prize for the microscope in 1986.

## Alpha decay

Inside the nucleus an alpha particle keeps hitting the **Coulomb wall**. Classically it could not get out, because the wall (about 26 MeV for Po-212) is far above its energy (about 9 MeV). Thanks to tunnelling it has a tiny chance at every hit. In 1928 George Gamow explained the **Geiger–Nuttall** rule in this way: a little more decay energy shortens the half-life by many orders of magnitude.

The simulation uses a very simple model (spherical nucleus, hit frequency $v/(2R)$, alpha particle already formed). For the nuclei shown, the calculated half-lives are off by up to a factor of about 40. The model still follows the trend well over about 24 powers of ten. **Draft:** the measured values are rounded literature values; check a chart of nuclides for exams.

## Technology and nature

- **Flash memory:** electrons sit on an insulated "floating gate". Without voltage the oxide layer (a few nanometres) is practically impenetrable; with a high voltage the field tilts it and makes it thinner, and electrons tunnel to write or erase.
- **Tunnel diode:** in one voltage range the current falls as the voltage rises (negative differential resistance). The curve in the simulation is a model curve.
- **Sun:** at $15.7$ million kelvin $kT \approx 1.35$ keV, but the Coulomb wall of two protons is about 1000 keV. Without tunnelling there would be no fusion. The most favourable collisions are around 6 keV (Gamow window).

## Limits of the model

The barrier is an idealised rectangle, the particle moves in one dimension and alone. The simulation says **nothing about a "tunnelling time"** or speeds inside the barrier. Counting experiments show random individual results; only the frequencies follow from the wave function.

## Try it

1. [Thin barrier](?mode=vergleich&E=3&V=5&d=0.3): how many of 200 electrons get through? Send new electrons. Why does the number vary?
2. [Above the hill](?mode=vergleich&E=6&V=5&d=0.4): the ball always gets over. And the electrons?
3. [Wave in the barrier](?mode=welle&E=3&V=5&d=0.4&z=re): compare wavelength and amplitude left and right.
4. [Change the width](?mode=durchlass&xv=d&E=3&V=5&d=0.4): what happens to $T$ at double width?
5. [Sweep the energy](?mode=durchlass&xv=E&E=4&V=5&d=0.6&na=0): find the resonances above $V$.
6. [Mass](?mode=durchlass&xv=m&E=3&V=5&d=0.1): why does the proton tunnel so much worse?
7. [Tunnelling microscope](?mode=stm&sm=i&s=0.5&phi=4.5): where is the foreign atom, and how high does it appear?
8. [U-238 and Po-212](?mode=alpha&nu=u238): compare both nuclei and change the decay energy a little.
9. [Sun](?mode=technik&tk=sonne&tm=15.7): change the temperature. How does the Gamow window move?

## Tasks

### Task 1: Decay

An electron with $3$ eV hits a barrier $5$ eV high. Calculate $\kappa$ and the distance over which $\psi$ falls to $1/e$. [Load task](?mode=welle&E=3&V=5&d=0.4&_hide=1)

<details>
<summary>Show solution</summary>

$\kappa = \sqrt{2 / 0.0381}\ \text{nm}^{-1} \approx 7.25\ \text{nm}^{-1}$, so $1/\kappa \approx 0.14$ nm. [Show in the simulation](?mode=welle&E=3&V=5&d=0.4)

</details>

### Task 2: Estimate the transmission

What is $T$ for this barrier with $d = 0.4$ nm? Compare the approximation without prefactor with the exact formula. [Load task](?mode=durchlass&xv=d&E=3&V=5&d=0.4&_hide=1)

<details>
<summary>Show solution</summary>

$e^{-2\kappa d} = e^{-5.80} \approx 0.0030$. With the prefactor $16 \cdot 3 \cdot 2/25 = 3.84$ one obtains $0.012$. The exact formula gives $T \approx 0.0116$, i.e. $1.16\,\%$. [Show in the simulation](?mode=durchlass&xv=d&E=3&V=5&d=0.4)

</details>

### Task 3: Double width

How does $T$ change when the barrier is widened from $0.4$ nm to $0.8$ nm? [Load task](?mode=durchlass&xv=d&E=3&V=5&d=0.8&_hide=1)

<details>
<summary>Show solution</summary>

$T$ falls from $0.0116$ to about $3.5 \cdot 10^{-5}$, roughly 330 times smaller. The estimate $e^{2\kappa \cdot 0.4\,\text{nm}} = e^{5.8} \approx 330$ agrees. Half as much would be wrong. [Show in the simulation](?mode=durchlass&xv=d&E=3&V=5&d=0.8)

</details>

### Task 4: Microscope

In a scanning tunnelling microscope $\varphi = 4.5$ eV. By what factor does the current rise when the tip comes $0.1$ nm closer? [Load task](?mode=stm&sm=h&s=0.5&phi=4.5&_hide=1)

<details>
<summary>Show solution</summary>

$\kappa = \sqrt{4.5 / 0.0381}\ \text{nm}^{-1} \approx 10.87\ \text{nm}^{-1}$, factor $e^{2 \cdot 10.87 \cdot 0.1} \approx 8.8$. [Show in the simulation](?mode=stm&sm=h&s=0.5&phi=4.5)

</details>

### Task 5: Alpha decay

Po-212 emits alpha particles with $Q = 8.95$ MeV, the daughter nucleus has $Z = 82$. At what distance would a classical particle be stopped at the Coulomb wall? [Load task](?mode=alpha&nu=po212&_hide=1)

<details>
<summary>Show solution</summary>

$r_c = \dfrac{2 Z e^2}{4\pi\varepsilon_0 Q} = \dfrac{2 \cdot 82 \cdot 1.44\ \text{MeV fm}}{8.95\ \text{MeV}} \approx 26.4$ fm. The nucleus itself is only about 9 fm large. [Show in the simulation](?mode=alpha&nu=po212)

</details>

### Task 6: Sun

Estimate the temperature at which $kT$ would reach the height of the Coulomb wall of two protons (about 1030 keV). [Load task](?mode=technik&tk=sonne&tm=15.7&_hide=1)

<details>
<summary>Show solution</summary>

$T = E/k = 1.03 \cdot 10^{6}\ \text{eV} / (8.617 \cdot 10^{-5}\ \text{eV/K}) \approx 1.2 \cdot 10^{10}$ K, about 12 billion kelvin, far more than inside the Sun. [Show in the simulation](?mode=technik&tk=sonne&tm=15.7)

</details>

More tasks with random numbers are in the view [Practice](?mode=ueben&qn=1).

## For teachers

- **Use:** upper secondary quantum physics; the tunnelling microscope as an application, alpha decay in nuclear physics.
- **Model and simplifications:** stationary solution for a rectangular barrier; approximations labelled as such; Gamow model and flash values are guide values (draft).
- **Related:** [Particle in a box](../particle-in-a-box/), [Photoelectric effect](../photoelectric-effect-retarding-field/), [Radioactivity](../radioactive-decay/), [Fission and fusion](../nuclear-fission-fusion/).
- **Typical misconceptions:**
  - "The particle borrows energy." The energy is the same left, inside and right (table in the wave view).
  - "Double width, half the transmission." The transmission falls exponentially (graph with logarithmic axis).
  - "Above the barrier everything gets over." Reflection and resonances for $E > V$.
  - "The microscope photographs atoms." It measures the electron density; the foreign atom appears lower.
  - "$\psi$ is the path of the electron." Each electron is detected as a whole, left or right.
  - "The Sun is hot enough." $kT$ is three orders of magnitude below the Coulomb wall.
