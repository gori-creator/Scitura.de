## What is it about?

Copper conducts electricity very well, silicon only moderately and diamond hardly at all, although all of them consist of atoms with electrons. The **band model** explains the difference. It describes which energies electrons in a solid may have and how these energies are filled.

The simulation has seven views: from atom to crystal, conductor, semiconductor and insulator, occupation and temperature, resistance and temperature, light and band gap, superconductivity and practice. How **doping** makes semiconductors conduct and how a pn junction works is shown in [Diode and transistor](../diode-and-transistor/) and [Semiconductors and solar cell](../../../chemistry/light-and-environment/semiconductors-solar-cell/).

## Levels become bands

A single atom has sharp **energy levels**. When two atoms come close, their electrons influence each other and each level splits in two. With $N$ atoms each level gives $N$ levels. In a crystal with about $10^{23}$ atoms they lie so close that we speak of a **band**, although there are finitely many. Counting spin, a band holds $2N$ electrons.

The smaller the distance, the stronger the coupling and the wider the band. Between bands there may be a **band gap**: energies no electron in the crystal can have. Squeezed together, bands can even **overlap**. The simulation uses a simple model of a chain with nearest-neighbour interaction only; the two levels are schematic.

## Conductor, semiconductor, insulator

- **Metal with a half-filled band** (copper, sodium): free states lie directly above the occupied ones.
- **Metal by overlap** (magnesium): two electrons per atom would fill the band, but it overlaps with the next one.
- **Semiconductor:** full **valence band**, empty **conduction band**, small gap (silicon 1.12 eV, germanium 0.66 eV).
- **Insulator:** large gap (diamond 5.47 eV, fused silica about 9 eV).

The boundary of about 4 eV between semiconductor and insulator is a **convention**. An insulator has many electrons too: full bands carry no net current.

## Occupation and temperature

The **Fermi distribution**

$$
f(E) = \frac{1}{e^{(E - E_F)/(kT)} + 1}
$$

with $k = 8.617 \cdot 10^{-5}\ \text{eV/K}$ gives $f = \tfrac12$ at the **Fermi level** $E_F$. At 300 K, $kT \approx 0.0259$ eV. In a pure semiconductor $E_F$ lies only approximately in the middle of the gap (silicon at 300 K: about 13 meV below).

The intrinsic electron density is

$$
n_i = \sqrt{N_c N_v} \cdot \left(\frac{T}{300\ \text{K}}\right)^{1.5} \cdot e^{-E_g/(2kT)}
$$

with $2kT$ in the exponent because electron and hole are created together. For silicon the model gives about $6.7 \cdot 10^{9}$ pairs per cm³ at 300 K and $9.5 \cdot 10^{14}$ at 600 K (approximation; the gap is taken as constant).

## Resistance and temperature

In a **metal** the number of conduction electrons stays the same; the ion cores vibrate more, collisions become more frequent and resistance **rises** (copper: $\alpha = 0.0039\ \text{K}^{-1}$). In a **pure semiconductor** far more carriers appear and resistance **falls**, roughly like $e^{E_g/(2kT)}$. A **Pt100** sensor (100 Ω at 0 °C) rises almost linearly, an **NTC** falls strongly, from 10 kΩ at 25 °C to about 700 Ω at 100 °C. See also [Ohm's law](../ohms-law/).

## Light and band gap

A photon has the energy $E = hc/\lambda$ with $hc \approx 1240\ \text{eV nm}$. If $E \ge E_g$ it is absorbed, otherwise it passes. The **cut-off wavelength** is $\lambda_g = hc/E_g$. Silicon absorbs up to about 1107 nm, diamond (227 nm) lets all visible light pass, cadmium sulfide (512 nm) looks yellow. See also the [photoelectric effect](../../atomic-nuclear-and-quantum-physics/photoelectric-effect-retarding-field/).

In an **LED** electrons fall across the gap and emit photons; about 1.95 eV gives red, 2.66 eV blue. Silicon has an **indirect** gap and is no good light source. Stimulated emission leads to the [laser](../../atomic-nuclear-and-quantum-physics/laser-population-inversion/); the bands themselves follow from quantum mechanics as in the [particle in a box](../../atomic-nuclear-and-quantum-physics/particle-in-a-box/).

## Superconductivity

Below a **critical temperature** $T_c$ some materials lose their direct-current resistance **completely**. Literature values (draft): aluminium 1.18 K, mercury 4.15 K, lead 7.2 K, niobium 9.25 K, the cuprate YBa₂Cu₃O₇ about 92 K. A superconductor also expels a magnetic field (**Meissner-Ochsenfeld effect**), which does not follow from zero resistance alone. Stable levitation relies mainly on flux pinning in type II superconductors.

**Safety:** experiments with liquid nitrogen or helium are for the teacher only, with goggles, suitable gloves and good ventilation.

## Limits of the model

The diagrams show energies, not positions. The number of drawn dots grows logarithmically with the real number of particles. Real bands depend on the wave vector, and impurities change semiconductors strongly.

## Try it

- [One atom](?mode=bildung&na=1&d=1): increase the number of atoms.
- [40 atoms](?mode=bildung&na=40&d=1&z=1): press play and watch the bands form.
- [Two electrons per atom](?mode=bildung&na=20&d=1.3&z=2): reduce the distance until the bands overlap.
- [Magnesium](?mode=stoffe&st=mg): compare with copper and diamond.
- [Fermi step](?mode=besetzung&bm=metall&t=300&de=0.05): try 0 K and 1000 K.
- [Warm silicon](?mode=besetzung&bm=halb&sm=si&t=600): how many pairs appear?
- [Lattice picture](?mode=widerstand&wm=stoffe&t=550&gitter=1): what changes in copper, what in silicon?
- [Zinc oxide](?mode=licht&lr=absorb&lm=zno&nm=300): why does it absorb UV but pass visible light?
- [Blue LED](?mode=licht&lr=led&ld=blue): which minimum voltage does it need?
- [Levitation](?mode=supra&sv=schweben&sl=ybco&th2=77): warm it above 92 K.

## Tasks

**1. Counting states.** A chain has 20 atoms. How many levels does a band have, how many electrons fit? [Load task](?mode=bildung&na=20&d=1&_hide=1)

<details><summary>Show solution</summary>

20 levels, with spin $2 \cdot 20 = 40$ electrons.

</details>

**2. Three materials.** Classify copper, silicon and diamond using band diagrams. [Load task](?mode=stoffe&st=si&_hide=1)

<details><summary>Show solution</summary>

Copper: half-filled band, metal. Silicon: full valence band, small gap (1.12 eV), semiconductor. Diamond: large gap (5.47 eV), insulator.

</details>

**3. Fermi function.** At 300 K, $kT = 0.0259$ eV. How likely is a state 0.05 eV above $E_F$ occupied? [Load task](?mode=besetzung&bm=metall&t=300&de=0.05&_hide=1)

<details><summary>Show solution</summary>

$x \approx 1.93$, so $f = 1/(e^{1.93} + 1) \approx 0.126$.

</details>

**4. Pairs when hot.** By which factor does the electron density of silicon grow from 300 K to 600 K (model)? [Load task](?mode=besetzung&bm=halb&sm=si&t=600&_hide=1)

<details><summary>Show solution</summary>

$2^{1.5} \cdot e^{10.8} \approx 1.4 \cdot 10^{5}$.

</details>

**5. Copper wire.** A wire has 10 Ω at 300 K. What is its resistance at 400 K? [Load task](?mode=widerstand&wm=stoffe&t=400&_hide=1)

<details><summary>Show solution</summary>

$R = 10\ \Omega \cdot (1 + 0.0039 \cdot 100) = 13.9\ \Omega$.

</details>

**6. Transparency.** From which wavelength does pure silicon carbide (3.26 eV) let light pass? [Load task](?mode=licht&lr=absorb&lm=sic&nm=500&_hide=1)

<details><summary>Show solution</summary>

$\lambda_g = 1240/3.26 \approx 380$ nm, so visible light passes.

</details>

**7. Critical temperature.** Is lead superconducting at 5 K? Aluminium? [Load task](?mode=supra&sv=kurve&sl=pb&ts=5&_hide=1)

<details><summary>Show solution</summary>

Lead: yes (5 K < 7.2 K). Aluminium: no ($T_c = 1.18$ K).

</details>

## Ideas for the classroom

- Predict whether resistance rises or falls before moving the temperature.
- Address misconceptions: "an insulator has no electrons", "metals conduct worse when warm because electrons are missing", "a superconductor has just very little resistance".
- Explain clinical thermometer, remote control, MRI scanner and sunscreen with the views of the simulation.
- Measure an NTC or a lamp filament while heating and compare with the curves.
