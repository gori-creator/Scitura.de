## What is it about?

An electron confined to a very small region behaves like a **wave**. This happens, for example, in a chain of double bonds or in a tiny semiconductor crystal. The simplest model is the **infinitely deep potential well** in one dimension: between $x = 0$ and $x = L$ no force acts, and at the edges there are infinitely high walls. This single assumption already implies that only certain energies are possible.

The simulation has seven views: from the standing wave to the well, energy levels, position of the particle, transitions and light, dyes and quantum dots, finite well, and practice.

## From the standing wave to the energy

At the walls the wave function $\psi$ must be zero. So only waves fit into the well for which a whole number $n$ of half wavelengths fills the width $L$:

$$
n \cdot \frac{\lambda_n}{2} = L \qquad\Rightarrow\qquad \lambda_n = \frac{2L}{n}, \qquad n = 1, 2, 3, \dots
$$

With the de Broglie relation $p = h / \lambda$ and the kinetic energy $E = p^2 / (2m)$ we get

$$
E_n = \frac{h^2}{8 m L^2} \cdot n^2
$$

A string fixed at both ends obeys the same condition for its [standing waves](../../oscillations-and-waves/standing-waves/). The difference: on a string a piece of material oscillates, while for the electron $\psi$ is a quantity used to calculate probabilities.

For electrons this form is handy ($L$ in nanometres):

$$
E_n = 0.376\ \text{eV} \cdot \frac{n^2}{(L / \text{nm})^2}
$$

## Three things that are easy to get wrong

1. **The energy is never zero.** $n = 0$ would give $\psi = 0$ everywhere, so there would be no particle. The smallest energy is $E_1$ (zero-point energy). [Try zero energy](?mode=welle&k=0)
2. **The levels are not equally spaced.** Since $E_n$ grows with $n^2$, the gaps from the bottom are 3, 5, 7, … times $E_1$. [Look at the levels](?mode=topf&n=3)
3. **The wavy line is not a path.** The electron does not fly back and forth on the curve. $\psi(x)$ assigns a number to every point. [The wrong picture](?mode=topf&n=3&bahn=1)

## Where is the particle?

The wave function of state $n$ is

$$
\psi_n(x) = \sqrt{\frac{2}{L}} \, \sin\!\left(\frac{n \pi x}{L}\right)
$$

The probability density is not $\psi$ itself but its **squared magnitude** $|\psi|^2$. $\psi$ can be negative, a probability cannot. The probability of finding the particle between $aL$ and $bL$ is the area under $|\psi_n|^2$:

$$
P = (b - a) - \frac{\sin(2 \pi n b) - \sin(2 \pi n a)}{2 \pi n}
$$

In the ground state the middle fifth ($0.4L$ to $0.6L$) holds about $38.7\,\%$. A classical particle moving back and forth at constant speed would spend $20\,\%$ of the time there. For $n = 2$ it is only about $4.9\,\%$, because there is a **node** in the middle. So the middle is not always the most probable place.

A single measurement gives a single position. Only many measurements on freshly prepared particles in the same state produce the distribution $|\psi|^2$. The simulation imitates these measurements with random numbers. For very large $n$ the loops are so dense that the distribution looks almost uniform.

## Transitions and light

When it changes from one level to another, the electron absorbs or emits a **photon**. Its energy is the difference of the two levels:

$$
\Delta E = |E_a - E_b| = h f = \frac{h c}{\lambda}, \qquad h c \approx 1240\ \text{eV} \cdot \text{nm}
$$

Only the range from about 380 nm to 780 nm is visible. The simulation colours the light only in this case and otherwise calls it invisible. In the symmetric well, light practically only drives jumps in which $n$ changes by an **odd** number (selection rule). The simulation still shows the other jumps and points this out.

Real atoms have other levels than the well, because the attraction of the nucleus is not a box. Their spectra are shown in [Line spectra and energy levels](../line-spectra-energy-levels/).

## Dyes and quantum dots

In a chain with alternating single and double bonds the $\pi$ electrons are spread over the whole chain. The **box model** treats the chain as a well of length $L = N \cdot 139\ \text{pm}$, where $N$ is the number of these electrons. By the Pauli principle each level takes at most two electrons. The transition with the longest wavelength goes from $n = N/2$ to $n = N/2 + 1$:

$$
\Delta E = (N + 1) \cdot \frac{h^2}{8 m L^2}
$$

For the cyanine with $N = 10$ the model gives 579 nm, the measured value is about 519 nm (rounded literature values, still to be checked). Order of magnitude and trend are right: longer chains absorb at longer wavelengths. For **β-carotene** the same model gives 1340 nm, but about 450 nm is measured. Here single and double bonds differ in length, and the simple box model fails. More about colour and absorption: [Dyes](../../../chemistry/light-and-environment/dyes/).

**Quantum dots** are semiconductor crystals a few nanometres across. The smaller the crystal, the larger the gaps and the shorter the wavelength of the glow. The simulation shows only a **sketch** without measured values: the real colour also depends on the material.

## The finite well

Real walls are not infinitely high. With height $V_0$, $\psi$ does not drop to zero at once outside but decays **exponentially**. With a small probability the particle can be found where it could not be classically. The **penetration depth** is $1/\kappa$ with

$$
\kappa = \frac{\sqrt{2 m (V_0 - E)}}{\hbar}
$$

The energies follow from the matching conditions at the walls. With $\xi = kL/2$, $\eta = \kappa L/2$ and $R = \frac{L}{2\hbar} \sqrt{2 m V_0}$ we have $\xi^2 + \eta^2 = R^2$ and

$$
\xi \tan \xi = \eta \ \ (\text{even states}), \qquad -\xi \cot \xi = \eta \ \ (\text{odd states})
$$

These equations have no closed-form solution. The simulation solves them numerically. There are only **finitely many** bound states, namely $\lfloor 2R/\pi \rfloor + 1$, and every energy lies below that of the infinite well, because the wave has more room.

If the wall is thin and there is a free region behind it, the particle can get through. This **tunnel effect** is not modelled here; it is only an outlook.

## Try it

- [Three half waves fit](?mode=welle&k=3), [two and a half do not](?mode=welle&k=2.5).
- [Ground state](?mode=topf&n=1): what is its energy for $L = 1$ nm?
- [Proton in a nucleus](?mode=topf&n=2&tl=k&lf=10): why are the energies in the MeV range?
- [1000 measurements for n = 2](?mode=ort&n=2&xa=0.4&xb=0.6&nm=1000): how many hits are in the middle fifth?
- [Blue light](?mode=licht&na=2&nb=1&lb=0.65) and [infrared](?mode=licht&na=2&nb=1&lb=1).
- [Cyanine with 10 electrons](?mode=farb&ne=10), [β-carotene](?mode=farb&st=carotin), [quantum dots](?mode=farb&st=punkte&qd=1).
- [Finite well](?mode=endlich&v0=6&fz=4): how far does the highest state reach out?

## Exercises

**1. Energy levels.** An electron is in a well with $L = 1\,\text{nm}$. Calculate $E_1$ and $E_3$. [Load task](?mode=topf&n=3&lb=1&_hide=1)

<details><summary>Show solution</summary>

$E_1 = \frac{h^2}{8 m L^2} \approx 0.376\,\text{eV}$ and $E_3 = 9 \cdot E_1 \approx 3.38\,\text{eV}$.

</details>

**2. Narrower well.** How do the energies change if the well is half as wide?

<details><summary>Show solution</summary>

Since $E \sim 1/L^2$, all energies become **four times** as large.

</details>

**3. Which colour?** In a well 0.65 nm wide an electron jumps from $n = 2$ to $n = 1$. What is the wavelength of the photon? [Load task](?mode=licht&na=2&nb=1&lb=0.65&_hide=1)

<details><summary>Show solution</summary>

$\Delta E = 3 E_1 = 3 \cdot \frac{0.376}{0.65^2}\,\text{eV} \approx 2.67\,\text{eV}$, so $\lambda \approx \frac{1240}{2.67}\,\text{nm} \approx 464\,\text{nm}$. This is blue light.

</details>

**4. Probability near the edge.** What is the probability of finding the particle in the left quarter in the ground state? [Load task](?mode=ort&n=1&xa=0&xb=0.25&_hide=1)

<details><summary>Show solution</summary>

$P = 0.25 - \frac{\sin(\pi/2)}{2\pi} \approx 0.25 - 0.159 = 9.1\,\%$. Classically it would be 25 %.

</details>

**5. Dye chain.** For $N = 8$, calculate the wavelength of the longest-wavelength transition. [Load task](?mode=farb&ne=8&_hide=1)

<details><summary>Show solution</summary>

$L = 8 \cdot 0.139\,\text{nm} = 1.112\,\text{nm}$, $\Delta E = 9 \cdot \frac{0.376}{1.112^2}\,\text{eV} \approx 2.74\,\text{eV}$, $\lambda \approx 453\,\text{nm}$ (rough model, about 416 nm measured).

</details>

**6. How many states?** An electron is in a well with $L = 1\,\text{nm}$ and $V_0 = 2\,\text{eV}$. How many bound states are there?

<details><summary>Show solution</summary>

$2R/\pi \approx 1.631 \cdot 1 \cdot \sqrt{2} \approx 2.31$, so $\lfloor 2.31 \rfloor + 1 = 3$ states.

</details>

## Limits of the model

- Only one spatial dimension. Real crystals and atoms are three-dimensional.
- Walls like these do not exist. Even the finite well with vertical steps is an idealisation.
- In the box model the electrons do not influence each other.
- The nucleus is treated only as an order of magnitude: a proton in a box 10 fm wide has energies of a few MeV. Nuclear forces are not modelled.
- The calculation is not relativistic. It becomes inaccurate for very small boxes and large $n$.

## Ideas for lessons

- **String and well side by side:** the same condition $L = n \cdot \lambda / 2$, but the wave means something different.
- **Predictions:** estimate the probability in a region before revealing it.
- **Criticising the model:** compare cyanines and β-carotene. When can the model be trusted?
- **Connections:** [Electron diffraction](../electron-diffraction-graphite/) shows that electrons have wave properties.
