## What is it about?

Laser light is special: it has almost a single wavelength, is tightly bundled and **coherent**, its waves stay in step over long distances. The word LASER describes how it is made: *Light Amplification by Stimulated Emission of Radiation*.

## Three ways light and atoms interact

- **Absorption:** an atom in the lower level takes up a photon of the right energy and becomes excited.
- **Spontaneous emission:** after a random time an excited atom emits a photon in a random direction. This is how discharge tubes and the Sun shine.
- **Stimulated emission:** a photon hits an **excited** atom and triggers a second one with the same energy, direction, polarisation and phase.

A photon fits when its energy equals the spacing of the levels:

$$ \Delta E = h \cdot f = \frac{h \cdot c}{\lambda} \approx \frac{1239.84\ \text{eV}\cdot\text{nm}}{\lambda} $$

Energy is conserved: before there is an excited atom and one photon, afterwards an atom in the ground state and two photons. The atom pays for the second photon.

## Populations and inversion

Normally almost all atoms are low. In thermal equilibrium the **Boltzmann distribution** holds

$$ \frac{N_2}{N_1} = e^{-\Delta E/(k T)} < 1 $$

so heating alone never puts more atoms up than down. Light is amplified more often than absorbed only if $N_2 > N_1$: **population inversion**. For this the medium is **pumped**.

| System | Path of the atoms | Share up at pump rate $r$ (in spontaneous rates) |
| --- | --- | --- |
| 2 levels | the same transition pumps and empties | $r/(1+2r)$, at most 50 % |
| 3 levels (ruby) | pump level, then fast to E₂, laser down to the ground state | $r/(1+r)$, inversion only for $r > 1$ |
| 4 levels (Nd:YAG, He–Ne) | laser ends in E₁, which empties quickly | inversion already at small pump rates |

These are simplified rate equations: the pump level empties at once, levels are equally degenerate, and there is no laser light in this part yet.

## The resonator

Two mirrors send the light through the medium again and again. One mirror lets a small part out, this is the beam. On each round trip the light grows by the factor

$$ F = R \cdot (1-V) \cdot (1+g)^2 $$

($R$ reflectance of the output mirror, $V$ other losses, here 0.5 %, $g$ gain per pass). The laser **starts only if** $F > 1$. The threshold is

$$ g_\text{th} = \frac{1}{\sqrt{R\,(1-V)}} - 1 $$

As the light grows it uses up excited atoms and the gain drops until it equals the threshold (**saturation**). More reflection is not always better: with $R$ near 100 % much light stays inside but little comes out.

Only standing waves fit between the mirrors (see [standing waves](../../oscillations-and-waves/standing-waves/)). Their frequencies are spaced by $\Delta\nu = c/(2L)$. Several such **modes** can run at once.

## Laser light compared

- The **line width** is small but not zero. For a He–Ne laser about 1.5 GHz, roughly 0.002 nm. The **coherence length** is about $\lambda^2/\Delta\lambda \approx c/\Delta\nu$, here about 0.2 m. Stabilised lasers reach far more.
- The beam is narrow but **not perfectly parallel**: diffraction opens it. For an ideal beam of diameter $d_0$ roughly $\theta = 4\lambda/(\pi d_0)$.
- Coherent light shows interference particularly well ([double slit and grating](../../optics/double-slit-grating/), [Mach–Zehnder interferometer](../mach-zehnder-interferometer/)).

## Safety (draft; the standard and the device label count)

What is dangerous is not the total power but the **power per area**: the eye focuses a beam onto a tiny spot on the retina. Roughly after IEC 60825-1 for visible continuous light:

| Class | Feature |
| --- | --- |
| 1 | safe in normal use (very weak or enclosed) |
| 2 | up to 1 mW, do not stare in, close your eyes |
| 3R | up to 5 mW, looking into the beam can harm |
| 3B | up to 500 mW, dangerous to the eyes, goggles |
| 4 | above that, also skin, fire hazard, scattered light dangerous |

Classes 1M and 2M (viewing through optics) are left out. Relying on the blink reflex is not safe. **Never look into a beam**, never point it at people, animals, vehicles or aircraft, and never open or modify a device. In schools the guidelines for safety in teaching apply.

## Try it

- [Stimulated emission](?mode=atom&pr=stim&tr=hene&ph=match): count photons and energy before and after.
- [Wrong energy](?mode=atom&pr=stim&tr=rubin&ph=high): what happens to the photon?
- [Spontaneous emission](?mode=atom&pr=spon&tn=12): press “Once more” several times. Is there a preferred direction?
- [Two levels, pumped very hard](?mode=besetzung&sys=2&w=10): is that enough for inversion?
- [Four levels, weakly pumped](?mode=besetzung&sys=4&w=0.3&g1=10): compare with three levels.
- [Lower level empties too slowly](?mode=besetzung&sys=4&w=3&g1=0.5): why is there no inversion then?
- [The laser builds up](?mode=resonator&g=2&R=99&len=30&gr=zeit): press “Switch the laser on”.
- [Best mirror?](?mode=resonator&g=3&R=99.9&len=30&gr=spiegel): where is the largest output?
- [Modes](?mode=resonator&g=4&R=99&len=80&gr=moden): what happens if you shorten the resonator?
- [Bulb against laser](?mode=licht&src=lamp&D=10): switch to LED and laser and compare.
- [Measuring distance](?mode=anwendung&use=dist&dm=18): how long is the pulse under way?

## Tasks

**1. Energy and frequency.** A He–Ne laser emits at 632.8 nm. What is the energy of one photon in eV? [Load task](?mode=atom&pr=stim&tr=hene&_hide=1)

<details><summary>Show solution</summary>

$E = 1239.84\ \text{eV·nm} / 632.8\ \text{nm} \approx 1.96\ \text{eV}$.

</details>

**2. Inversion in a three-level system.** The pump rate is three times the spontaneous rate. By how much is the upper share larger than the lower one? [Load task](?mode=besetzung&sys=3&w=3&_hide=1)

<details><summary>Show solution</summary>

Up $3/4 = 75\,\%$, down $1/4 = 25\,\%$, difference 50 percentage points.

</details>

**3. Threshold.** The output mirror has $R = 99\,\%$, other losses 0.5 %. What gain per pass is needed at least? [Load task](?mode=resonator&g=2&R=99&_hide=1)

<details><summary>Show solution</summary>

$g_\text{th} = 1/\sqrt{0.99 \cdot 0.995} - 1 \approx 0.0076 = 0.76\,\%$.

</details>

**4. Mode spacing.** A resonator is 30 cm long. What is the frequency spacing of the modes? [Load task](?mode=resonator&len=30&gr=moden&_hide=1)

<details><summary>Show solution</summary>

$\Delta\nu = c/(2L) = 2.998\cdot 10^8 / 0.6\ \text{Hz} \approx 500\ \text{MHz}$.

</details>

**5. Travel time.** A target is 18 m away. How long does a laser pulse take to get there and back? [Load task](?mode=anwendung&use=dist&dm=18&_hide=1)

<details><summary>Show solution</summary>

$t = 2d/c = 36\ \text{m} / (2.998\cdot10^8\ \text{m/s}) \approx 120.1\ \text{ns}$. The pulse travels there and back.

</details>

**6. Pointer and retina.** Why can a 1 mW beam endanger the eye although 1 mW is little? [Load task](?mode=sicherheit&pw=1&_hide=1)

<details><summary>Show solution</summary>

The eye focuses the parallel light onto a spot of the order of 20 µm (assumption). There the power per area is about $3\cdot10^6\ \text{W/m}^2$, more than when looking at the Sun (about $4\cdot10^5\ \text{W/m}^2$ with a 3 mm pupil).

</details>

## Ideas for the classroom

- Let students set up the energy balance of the atom before the result is shown (link with `_hide=1`).
- Let them guess before the graph: can a two-level system be inverted by pumping?
- Compare the laser threshold with a barrel with a hole (loss) and a tap (gain): it only overflows if the inflow is large enough.
- Read the safety rules together before every demonstration; let students look for the laser class on the device label.
- Going further: [line spectra](../line-spectra-energy-levels/), [standing waves](../../oscillations-and-waves/standing-waves/), [double slit](../../optics/double-slit-grating/) and [particle in a box](../particle-in-a-box/).

Model limits: one atom with sharp levels, rate equations without the time course of the atoms, a simplified resonator with one 100 % mirror and rough values for the light sources. Safety figures are a draft.
