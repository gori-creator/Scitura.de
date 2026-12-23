## What is it about?

A single [simple pendulum](../simple-pendulum/) is the very picture of regularity. Hang a second pendulum from its mass and you get a **double pendulum**. It follows laws just as fixed, yet it can swing wildly and seemingly unpredictably. It is a place to study what **deterministic chaos** means.

The simulation has seven views: the motion with its trace, small oscillations, sensitivity to the start, forecasting, energy, order and chaos (a map of start angles and a number sequence) and practice.

## The motion

Two point masses $m_1$ and $m_2$ hang on massless rigid rods of length $l_1$ and $l_2$. The angles $\theta_1$ and $\theta_2$ are measured from the vertical. The equations of motion follow from kinetic minus potential energy (Lagrangian method):

$$
(m_1+m_2)\,l_1\,\ddot\theta_1 + m_2\,l_2\cos\Delta\,\ddot\theta_2 = -m_2\,l_2\sin\Delta\,\dot\theta_2^2 - (m_1+m_2)\,g\sin\theta_1
$$

$$
l_1\cos\Delta\,\ddot\theta_1 + l_2\,\ddot\theta_2 = l_1\sin\Delta\,\dot\theta_1^2 - g\sin\theta_2, \qquad \Delta = \theta_1-\theta_2
$$

In general there is no formula for the solution. The computer therefore solves the equations step by step (fourth-order Runge–Kutta, step size $0.002\ \text{s}$). The step size is fixed so that a shared link gives the same picture. Only for very unequal masses or lengths and fast motion is a step subdivided by a fixed rule, otherwise energy would be lost or created there. [Far out](?mode=pendel&a1=120&a2=120&t=8)

## Small swings: two normal modes

For small angles one may replace $\sin\theta$ by $\theta$ and drop the squared velocities. Then there are two **normal modes** in which both rods swing in step. For equal masses and equal lengths $L$

$$
\omega^2 = \frac{g}{L}\,\bigl(2 \mp \sqrt2\bigr), \qquad \frac{\theta_2}{\theta_1} = \pm\sqrt2
$$

The slow mode is **in phase**, the fast one **opposite**. For $L = 1\ \text{m}$ the frequencies are $0.382\ \text{Hz}$ and $0.921\ \text{Hz}$. Every other small motion is a superposition of the two. It never repeats exactly, because the frequency ratio $1+\sqrt2$ is not a fraction, but it is completely predictable. [In phase](?mode=klein&mo=gleich&amp=2) and [opposite](?mode=klein&mo=gegen&amp=2).

The approximation holds only for very small angles. At $8^\circ$ the frequency of the opposite mode already shifts so much that the full calculation visibly differs after some seconds. [Try it](?mode=klein&mo=gegen&amp=8&nl=1)

Superpositions of coupled oscillators return in [waves](../transverse-longitudinal-waves/). A single oscillator with a linear force is the [spring pendulum](../spring-pendulum/), and driving from outside is shown in [resonance](../driven-oscillation-resonance/).

## Sensitivity: the butterfly effect

Start two double pendulums from almost the same position and their difference first grows **exponentially**:

$$
d(t) \approx d_0 \cdot e^{\lambda t}, \qquad T_2 = \frac{\ln 2}{\lambda}
$$

$\lambda$ is called the **Lyapunov exponent**, $T_2$ is the **doubling time**. In the view $\lambda$ is **measured**: as the slope of the fitted line to $\ln d$, from the start of the growth until $30^\circ$ is first reached. The difference $d$ is a combined measure of both angle differences and (rescaled) angular velocity differences. After that it cannot go on: an angle can differ by at most half a turn. The difference **saturates**.

For the start $120^\circ/120^\circ$ and a difference of $0.001^\circ$ the simulation measures $\lambda \approx 1.18\ \text{s}^{-1}$, so a doubling about every $0.59\ \text{s}$, and after roughly $9\ \text{s}$ $30^\circ$ is reached. These numbers hold for this run only. Other starts and smaller start differences give other values, because the growth is not equally strong everywhere. [Measure](?mode=empfind&dk=3&t=20)

## How far does a forecast reach?

If the start is known only to $\delta$ and an error up to the tolerance $\varepsilon$ is acceptable, the forecast is useful for about

$$
t \approx \frac{\ln(\varepsilon/\delta)}{\lambda}
$$

Measuring ten times more precisely adds only the **fixed** span $\ln 10/\lambda$, for $\lambda = 1.2\ \text{s}^{-1}$ a little under two seconds. A computer with 16 digits helps just as little: its errors double too. Even the step size matters: two calculations with $0.002\ \text{s}$ and $0.001\ \text{s}$ and the **same start** separate after about $14\ \text{s}$. [Compare](?mode=vorher&vgl=rechnung&dk=3)

The atmosphere is sensitive in this sense too. A weather forecast usually loses its value after about two weeks. That is an order of magnitude and depends on the weather situation and the size of the structures considered. The atmosphere is also far more complicated than a double pendulum. Climate, meaning long-term averages, is a different question.

## Energy

Without friction

$$
E = E_\text{kin} + E_\text{pot} = \text{const.}
$$

with the potential energy above the rest position $E_\text{pot} = (m_1+m_2)g\,l_1(1-\cos\theta_1) + m_2 g\,l_2(1-\cos\theta_2)$. Chaos does **not** violate energy conservation. Energy is even a test for the numerical method: the Euler method invents energy, and too large a step falsifies it as well. A small energy error, however, does not prove that the path is accurate. [See Euler](?mode=energie&vf=euler&a1=90&a2=90&t=20)

A flip needs energy: at least $2m_2 g l_2$ for the lower rod and $2(m_1+m_2) g l_1$ for the upper one. With friction the energy drops until no flip is possible any more, and the motion becomes small and regular. [With friction](?mode=energie&gam=0.3&t=25)

## Order and chaos

The **map** colours each start point $(\theta_1, \theta_2)$ by the time until the first flip. Inside the dashed boundary there is not enough energy for any flip. Outside, regions with early and late flips lie densely and jaggedly side by side. The map has $101 \times 101$ points and stops after $15\ \text{s}$. It does not show whether a motion is chaotic, only when the first rod flips. [Map](?mode=karte&kt=flip)

A second, much simpler example is the **logistic map** $x_{n+1} = r\,x_n(1-x_n)$. For $r = 3.2$ it alternates between two values, for $r = 3.5$ between four, and for $r = 4$ it is chaotic with the exponent $\lambda = \ln 2$ per step. [Period 4](?mode=karte&kt=log&r=3.5) and [chaos](?mode=karte&kt=log&r=4).

## Five things that are easy to get wrong

1. **Chaos is not chance.** The same start gives the same path. [Same start](?mode=empfind&dk=gleich)
2. **A more precise computer only helps a little.** [Forecast](?mode=vorher&dk=5)
3. **The double pendulum is not always chaotic.** [Small angles](?mode=empfind&a1=12&a2=12&dk=3&np=8&t=30)
4. **Chaos breaks no conservation laws.** [Energy](?mode=energie&t=12)
5. **Small differences do not always stay small.** [Butterfly effect](?mode=empfind&dk=5&t=20)

## Limits of the model

The rods are rigid and massless, the joints frictionless and the motion stays in a plane. Friction is only a simple drag. A real double pendulum behaves qualitatively alike, not second by second. And the simulation too shows after a long time only **one possible path**: rounding and step size act like a tiny different start. On different devices the path may therefore differ after a long time.

## Tasks

**1. Doubling.** The difference doubles every $0.6\ \text{s}$ and starts at $0.001^\circ$. After which time is it about $30^\circ$? [Load task](?mode=empfind&dk=3&_hide=1)

<details><summary>Show solution</summary>

$30 / 0.001 = 30{,}000 \approx 2^{14.9}$, so about $14.9 \cdot 0.6\ \text{s} \approx 9\ \text{s}$.

</details>

**2. Ten times more precise.** $\lambda = 1.2\ \text{s}^{-1}$. How much longer does the forecast hold if the start is known ten times better? [Load task](?mode=vorher&dk=4&_hide=1)

<details><summary>Show solution</summary>

$\Delta t = \ln 10 / \lambda = 2.30 / 1.2\ \text{s} \approx 1.9\ \text{s}$, independent of the original error.

</details>

**3. Normal frequency.** $L = 1\ \text{m}$, equal masses. What is the frequency of the in-phase mode? [Load task](?mode=klein&mo=gleich&_hide=1)

<details><summary>Show solution</summary>

$\omega = \sqrt{9.81\,(2-\sqrt2)}\ \text{s}^{-1} \approx 2.397\ \text{s}^{-1}$, so $f = \omega/(2\pi) \approx 0.382\ \text{Hz}$.

</details>

**4. Energy.** $m_1 = m_2 = 1\ \text{kg}$, $l_1 = l_2 = 1\ \text{m}$, released from rest at $\theta_1 = \theta_2 = 120^\circ$. How large is the energy? Is it enough for an upper flip? [Load task](?mode=energie&a1=120&a2=120&t=0&_hide=1)

<details><summary>Show solution</summary>

$E = 2 \cdot 9.81 \cdot 1.5 + 9.81 \cdot 1.5 = 44.1\ \text{J}$. The upper rod needs at least $2 \cdot 2 \cdot 9.81 = 39.2\ \text{J}$: a flip is energetically possible. Energy alone does not say that it happens.

</details>

**5. Logistic map.** $r = 3.5$, $x_0 = 0.3$. Calculate $x_1$ and $x_2$. [Load task](?mode=karte&kt=log&r=3.5&x0=0.3&_hide=1)

<details><summary>Show solution</summary>

$x_1 = 3.5 \cdot 0.3 \cdot 0.7 = 0.735$; $x_2 = 3.5 \cdot 0.735 \cdot 0.265 = 0.6817$.

</details>

## Ideas for lessons

- **Experiment:** build a double pendulum from two strips and screws, start it twice from "the same" position and film it. How well can the position be repeated?
- **Test a guess:** before starting the sensitivity view, estimate when the difference becomes visible, then measure.
- **Mathematics:** exponential growth, log scales and fitted lines.
- **Numerical methods:** compare Euler and Runge–Kutta and use energy as a test quantity.
- **Discussion:** why is "deterministic" not the same as "predictable"?
