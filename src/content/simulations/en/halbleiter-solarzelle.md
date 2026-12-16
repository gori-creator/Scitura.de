---
description: Semiconductors and solar cells interactive – conductors, semiconductors and insulators in the band model with band gap, conductivity with heat and light, n and p doping with phosphorus and boron, p-n junction with depletion layer, solar cell with characteristic, maximum power and efficiency, blue and red light; predict first, then check.
---

## What is it about?

A computer chip, an LED and a solar cell have something in common: they are made of **semiconductors**, mostly **silicon**. A semiconductor conducts electricity **worse than a metal and better than an insulator**. The special thing: its conductivity can be changed – by **heat**, by **light** and by deliberately adding foreign atoms (**doping**).

The simulation has three views and a practice view.

### Conductor, semiconductor, insulator: the band model

The electrons of a crystal cannot have just any energy; they sit in **bands**:

- In the **valence band** the valence electrons sit firmly in the bonds. It is **full** (at low temperature).
- In the **conduction band** electrons can **move freely** and carry current. It is (almost) **empty**.
- Between them lies the **band gap**: a range of energy with no allowed energies for electrons. An electron must take up at least this energy to jump into the conduction band.

| Material | Bands | Band gap | Conductivity |
|---|---|---|---|
| **Conductor** (copper) | overlap | none | very good |
| **Semiconductor** (silicon, germanium) | separate | small (below about 4 eV, e.g. silicon 1.12 eV) | grows with heat and light |
| **Insulator** (fused quartz, diamond) | separate | large (above 4 eV) | practically zero |

When an electron jumps into the conduction band, a **hole** stays behind in the valence band. Electron and hole both contribute to the current. This happens when the semiconductor gets **warm** or when a **photon** (a particle of light) hits it whose energy is **at least as large as the band gap**. If the photon has too little energy, the light simply passes through.

In a **metal** it is the other way round: the electrons are already free. When it gets warm, the atomic cores vibrate more and slow the electrons down. The conductivity **falls** slightly.

### Doping: foreign atoms in the crystal

Pure silicon conducts only a little at room temperature. With **doping** single foreign atoms are built into the lattice. Each silicon atom has **4 valence electrons** and bonds with 4 neighbours.

- **Phosphorus** has **5** valence electrons. Four go into bonds, the fifth is left over and **free to move**: **n doping** (n for negative), free **electrons** appear.
- **Boron** has only **3** valence electrons. One bond stays incomplete: an electron is missing, a **hole**. A neighbouring electron can jump in, then the hole moves on and acts like a mobile **positive** charge: **p doping** (p for positive).

Important: a doped crystal is **not charged**. Besides the extra electron the phosphorus atom also brings an extra positive charge in its nucleus (15 instead of 14 protons). Boron lacks one valence electron, but its atomic core is one charge less positive (+3 instead of +4). The charge balance stays zero.

### The p-n junction

When a p crystal and an n crystal are joined, many electrons (right) meet many holes (left):

1. Electrons move from the n side to the p side, holes in the opposite direction.
2. At the boundary electron and hole meet and **vanish** (recombination).
3. **Fixed ions** are left behind: positive (⊕) on the n side, negative (⊖) on the p side.
4. They create an **electric field** that slows further electrons and holes.

The zone without free charge carriers is called the **depletion layer**.

### The solar cell

A solar cell is a large p-n junction: on top a **thin n layer**, below a **thick p layer**, two contacts outside.

1. A **photon** with enough energy creates an **electron-hole pair**.
2. The **field of the depletion layer** separates the pair: electrons move up (n side), holes move down (p side).
3. When a consumer is connected, the electrons flow back **outside** through it: **current** flows.

The **characteristic** shows how much current and voltage the cell delivers. Important points:

- **Short circuit:** the current is largest, the voltage is 0, the power is 0.
- **Open circuit:** the voltage is largest, the current is 0, the power is 0.
- **Maximum power:** in between there is a point where $P = U \cdot I$ is largest.

The **efficiency** is the share of the incident light power that the cell delivers as electrical power. More light raises the **current** a lot, the **voltage** hardly.

**Why is an efficiency of 100 % impossible?** Each photon yields at most **one** electron with the energy of the **band gap**. Photons with **less** energy pass through. For photons with **more** energy (blue light) the excess becomes **heat**. With the same light energy, red light has more photons (650/450 ≈ 1.4 times as many), and each yields one electron. Blue light is therefore not better just because it has more energy.

### Numbers and formulas (advanced level)

The energy of a photon and the cutoff wavelength for a band gap $E_g$:

$$E = \frac{h \cdot c}{\lambda} = \frac{1239.84\ \text{eV} \cdot \text{nm}}{\lambda} \qquad \lambda_{\text{cutoff}} = \frac{h \cdot c}{E_g}$$

- **Silicon:** $E_g = 1.12$ eV, cutoff wavelength $1107$ nm (near infrared). Germanium 0.66 eV (1879 nm), gallium arsenide 1.42 eV (873 nm), silicon carbide 3.26 eV, diamond 5.47 eV, fused quartz about 9 eV.
- **Photon of 500 nm:** 2.48 eV. Usable in silicon: $1.12 / 2.48 \approx 45\ \%$, the rest (55 %) becomes heat. **Photon of 1200 nm:** 1.03 eV, which is less than 1.12 eV: it passes through.
- **Share of excited electrons** (model, only band gap and temperature):

$$n \propto T^{1.5} \cdot e^{-E_g / (2kT)} \qquad k = 8.617 \cdot 10^{-5}\ \text{eV/K}$$

- **Copper:** the resistance rises by about 0.39 % per kelvin.
- **Solar cell as an ideal diode:**

$$I = I_L - I_0 \cdot \left(e^{U/U_T} - 1\right) \qquad U_T = \frac{k \cdot T}{e}$$

The photocurrent $I_L$ (equal to the short-circuit current) is proportional to the light intensity. The open-circuit voltage follows from $I = 0$:

$$U_L = U_T \cdot \ln\left(\frac{I_L}{I_0} + 1\right)$$

- **Model cell** (100 cm², 25 °C, $U_T = 25.7$ mV): at 1000 W/m² $I_K = 4.00$ A and $U_L = 0.680$ V. Maximum power: **2.29 W** at 0.598 V and 3.84 A. Fill factor $FF = P_{\max} / (U_L \cdot I_K) = 0.843$. Efficiency $2.29\ \text{W} / 10\ \text{W} = 22.9\ \%$.
- **Half the light** (500 W/m²): $I_K = 2.00$ A, $U_L = 0.662$ V. The current halves, the voltage drops only by about $U_T \cdot \ln 2 \approx 18$ mV.
- **Hot cell:** in the model the open-circuit voltage drops by about 2 mV per kelvin.

All values are **model values** with textbook band gaps at 300 K; real cells deviate a little.

## How to use it

- Choose a **view**: conductor, semiconductor, insulator; doping and p-n junction; solar cell; practice.
- **Conductor, semiconductor, insulator:** tap the material at the top. With **“Predict first”** you tap your prediction first, then **“Heat”**. You can also set the **temperature** and **“Light on”** with the **wavelength** yourself. The gauge shows the conductivity.
- **Doping and p-n junction:** part **“Doping”**: choose the dopant atom (none, phosphorus, boron), set the number, **“Build in”**. With boron, **“Hole moves”** shows step by step how the hole moves on. Part **“p-n junction”**: predict, then **“Join”**.
- **Solar cell:** part **“Characteristic and power”**: **“Light on”**, then change the **light intensity** and the **load** or tap the chart. **“Set maximum power”** picks the best load. Part **“Colour of the light”**: predict, **“Light on”**, then change the **wavelength**; the bar shows what is usable and what becomes heat.
- **Level “advanced”** shows energies in eV, the cutoff wavelength, formulas, the fill factor and the cell temperature.

## Safety

- There are no hazardous substances in the simulation.
- In experiments with **lamps**: do not touch hot lamps, never look directly into strong light sources.
- **Gallium arsenide** contains arsenic and is toxic. It is not used in schools; the simulation shows it only in the band model.
- Solar cells and silicon wafers are brittle; fragments are sharp.

## Limits of the model

- The band diagram shows **no band profile inside the crystal**; the band bending at the p-n junction is only hinted at. The height of the band gap is not to scale in the picture.
- The share of excited electrons is a **model** (only band gap and temperature, no effective masses). The conductivity is shown **relatively**.
- In the model, light raises the conductivity by a fixed amount as soon as the photons have enough energy (photoconductivity); the light intensity is not considered.
- The silicon lattice is drawn **two-dimensionally**; real silicon has a three-dimensional diamond lattice.
- The solar cell is an **ideal diode** without series and parallel resistance and without reflection; the photocurrent is proportional to the light intensity. Real cells reach about 20 to 24 %, modules a little less.
- In the “Colour” part the simulation considers **only one photon**; sunlight is a mixture of all wavelengths.
- The temperature dependence of the open-circuit voltage is simplified (about −2 mV per kelvin).
- The p-n junction shows only a few particles; the number of vanishing pairs is an example value.

## Try it out

1. Compare copper, silicon and fused quartz in the band model. [Load example](?mode=baender&mt=si&tc=25&lt=0&ht=0&ask=0&vb=offen)
2. Predict: what happens to the conductivity of silicon when it is heated? [Load example](?mode=baender&mt=si&tc=25&lt=0&ht=0&ask=1&vb=offen)
3. Heat copper. What is different from silicon? [Load example](?mode=baender&mt=cu&tc=150&lt=0&ht=1&ask=0&vb=offen)
4. Shine red and infrared light (1200 nm) on silicon. From which wavelength does an electron jump? [Load example](?mode=baender&mt=si&tc=25&lt=1&wl=1200&lvl=vertieft&ht=0&ask=0&vb=offen)
5. Dope silicon with phosphorus. Where is the free electron? [Load example](?mode=dotierung&tp=dotieren&dp=p&dn=2&dd=1&hs=0&ask=0&vd=offen)
6. Dope with boron and let the hole move. [Load example](?mode=dotierung&tp=dotieren&dp=b&dn=1&dd=1&hs=2&ask=0&vd=offen)
7. Predict: where do the electrons go when a p crystal and an n crystal are joined? [Load example](?mode=dotierung&tp=uebergang&dd=0&ask=1&vd=offen)
8. Set the solar cell to maximum power. [Load example](?mode=solarzelle&sp=kennlinie&on=1&ir=1000&ld=0.16&ct=25&ask=0&vs=offen)
9. Halve the light intensity. What changes for current and voltage? [Load example](?mode=solarzelle&sp=kennlinie&on=1&ir=500&ld=0.3&ct=25&ask=0&vs=offen)
10. Compare short circuit (load 0) and open circuit (load open). [Load example](?mode=solarzelle&sp=kennlinie&on=1&ir=1000&ld=0&ct=25&ask=0&vs=offen)
11. Predict: is blue or red light better for the cell? [Load example](?mode=solarzelle&sp=farbe&on=0&wl=450&ask=1&vs=offen)
12. Heat the cell to 75 °C. What happens to the voltage? [Load example](?mode=solarzelle&sp=kennlinie&on=1&ir=1000&ld=0.13&ct=75&lvl=vertieft&ask=0&vs=offen)

## Tasks

### Task 1: Conductor, semiconductor, insulator

Assign copper, silicon and fused quartz: conductor, semiconductor or insulator? Justify with the band model. [Load task](?mode=baender&mt=cu&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

**Copper** is a **conductor**: valence and conduction band overlap, there are many free electrons. **Silicon** is a **semiconductor**: the band gap is small (1.12 eV), heat or light make electrons jump. **Fused quartz** is an **insulator**: with about 9 eV the band gap is so large that practically no electron jumps.

</details>

### Task 2: Heating

How does the conductivity of silicon change on heating, and that of copper? Explain the difference. [Load task](?mode=baender&mt=si&ask=1&vb=offen&_hide=1)

<details>
<summary>Show solution</summary>

For **silicon it rises** strongly: more electrons jump across the band gap, there are more charge carriers. For **copper it falls** a little (about 0.4 % per kelvin): the electrons are already free, but the vibrating atomic cores collide with them more often. So a semiconductor hardly conducts when cold and much better when warm, a metal the other way round.

</details>

### Task 3: Doping

Phosphorus has five valence electrons. Which type forms when silicon is doped with phosphorus? What about boron? [Load task](?mode=dotierung&tp=dotieren&dp=p&dn=1&dd=0&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

With **phosphorus** an **n type** forms: four electrons go into bonds, the fifth moves freely. With **boron** (3 valence electrons) a **p type** forms: one bond stays incomplete, a **hole** appears that moves like a positive charge.

</details>

### Task 4: Charged?

Is an n-doped crystal negatively charged? Justify. [Load task](?mode=dotierung&tp=dotieren&dp=p&dn=2&dd=0&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

No, it is **neutral**. Each phosphorus atom brings an extra electron **and** an extra proton (+1 proton, +1 electron). The charge balance stays zero. The free electrons make the crystal conductive, but not charged.

</details>

### Task 5: Reading the characteristic

Set 1000 W/m² and 25 °C. Read off the short-circuit current and the open-circuit voltage of the cell. [Load task](?mode=solarzelle&sp=kennlinie&on=1&ir=1000&ld=0&ct=25&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

The **short-circuit current** is **4.00 A** (the point of the curve at $U = 0$). The **open-circuit voltage** is **0.680 V** (the point of the curve at $I = 0$). At half the light intensity they are 2.00 A and 0.662 V.

</details>

### Task 6: Less light

The light intensity halves. What happens to the current, what to the voltage? [Load task](?mode=solarzelle&sp=kennlinie&on=1&ir=500&ld=0.3&ct=25&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

The **current halves** (4.00 A → 2.00 A): half as many photons create half as many electron-hole pairs. The **voltage** drops only a little (0.680 V → 0.662 V, about 18 mV). “Twice the light, twice the voltage” is therefore wrong.

</details>

### Task 7: Cutoff wavelength

Gallium arsenide has a band gap of 1.42 eV. Up to which wavelength can light excite electrons? [Load task](?mode=baender&mt=gaas&lt=1&wl=870&lvl=vertieft&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

$$\lambda_{\text{cutoff}} = \frac{h \cdot c}{E_g} = \frac{1239.84\ \text{eV} \cdot \text{nm}}{1.42\ \text{eV}} \approx 873\ \text{nm}$$

Longer waves (infrared) have too little energy and pass through. For comparison: silicon 1107 nm.

</details>

### Task 8: Photon energy

How much energy in eV does a photon of 620 nm (orange-red) have? Is it enough for silicon? [Load task](?mode=baender&mt=si&lt=0&wl=620&lvl=vertieft&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

$$E = \frac{1239.84\ \text{eV} \cdot \text{nm}}{620\ \text{nm}} \approx 2.00\ \text{eV}$$

That is more than the band gap of silicon (1.12 eV): an electron jumps into the conduction band.

</details>

### Task 9: Usable share

A photon of 700 nm hits a silicon cell. At most what percentage of its energy is usable? [Load task](?mode=solarzelle&sp=farbe&wl=700&on=0&lvl=vertieft&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

$E = 1239.84 / 700 \approx 1.77$ eV. Only the band gap is usable: $1.12 / 1.77 \approx 63\ \%$. The remaining 37 % (0.65 eV) becomes heat. At 450 nm (2.76 eV) it is only 41 %.

</details>

### Task 10: Power

A solar cell delivers 0.60 V and 3.80 A at its operating point. How large is the power? [Load task](?mode=solarzelle&sp=kennlinie&on=1&ir=1000&ld=0.16&ct=25&lvl=vertieft&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

$$P = U \cdot I = 0.60\ \text{V} \cdot 3.80\ \text{A} = 2.28\ \text{W}$$

That is close to the maximum power of the model cell (2.29 W at 0.598 V and 3.84 A).

</details>

### Task 11: Efficiency

A cell of 100 cm² delivers 2.29 W at 1000 W/m². How large is the efficiency? [Load task](?mode=solarzelle&sp=kennlinie&on=1&ir=1000&ld=0.16&ct=25&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

Incident: $1000\ \text{W/m}^2 \cdot 0.01\ \text{m}^2 = 10$ W. Efficiency: $\eta = 2.29\ \text{W} / 10\ \text{W} = 22.9\ \%$. This is close to what silicon can do: the Shockley–Queisser limit (theoretical maximum of a single p-n junction cell) is about 29–33 % for silicon, and laboratory cells have exceeded 26 %. The reason: photons below the band gap pass through, the excess above it becomes heat.

</details>

### Task 12: Half the light, open-circuit voltage

In full sun $U_L = 0.680$ V. How large is it at half the light intensity? ($U_T = 25.7$ mV) [Load task](?mode=solarzelle&sp=kennlinie&on=1&ir=1000&ld=10&ct=25&lvl=vertieft&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

The photocurrent $I_L$ halves, $\ln(I_L / I_0)$ drops by $\ln 2 = 0.693$:

$$\Delta U = -U_T \cdot \ln 2 = -25.7\ \text{mV} \cdot 0.693 \approx -17.8\ \text{mV}$$

$$U_L \approx 0.680\ \text{V} - 0.018\ \text{V} = 0.662\ \text{V}$$

</details>

## Curriculum links

Semiconductors and solar cells fit into upper-secondary chemistry (grades 11 to 13) as an elective topic, usually under “solar cells or light sources”. Depending on the curriculum they include:

- conductors, semiconductors and insulators in the band model
- conductivity of metals and semiconductors with temperature and light
- doping with elements of main groups 3 and 5, n and p conduction
- p-n junction and depletion layer
- structure and working of the solar cell, characteristic, efficiency
- energy conversion and limits of using sunlight

This simulation covers the focus on **solar cells**.

## Ideas for teaching

- **Prediction:** keep “Predict first” switched on. The class votes before “Heat”, “Join” and “Light on”, then compares.
- **Real experiment:** a small solar cell with meters and a lamp: measure current and voltage at different distances and with shading. In the simulation change the load and compare the characteristic.
- **Role play p-n junction:** the class acts as electrons and holes; at the boundary pairs “vanish”.
- **Typical misconceptions:**
  - “Semiconductors simply conduct half as well as metals.” – A semiconductor hardly conducts when cold and much better when warm or lit; in a metal it is the other way round (view “Conductor, semiconductor, insulator”, heating).
  - “A doped crystal is electrically charged.” – Phosphorus brings a proton along with the electron; the charge balance shows zero (view “Doping”).
  - “A hole is just a gap and cannot move.” – “Hole moves” shows: a neighbouring electron jumps in, the hole moves on and acts like a positive charge.
  - “Twice the light gives twice the voltage.” – The current doubles, the open-circuit voltage rises only by about 18 mV (part “Characteristic”).
  - “Blue light is always better for a solar cell because it has more energy.” – Each photon yields at most one electron with the energy of the band gap; the excess becomes heat (part “Colour”).
- **Going further:** light-emitting diodes (the reverse of the solar cell), photovoltaics in the power grid, the transistor, production of ultrapure silicon.

## Related simulations

- Diode in a circuit with forward and reverse direction, transistor: [Diode and transistor](../../../physics/electricity-and-magnetism/diode-and-transistor/)
- Light as particles and the energy of a photon: [Photoelectric effect](../../../physics/atomic-nuclear-and-quantum-physics/photoelectric-effect-retarding-field/)
- Energy levels and spectral lines: [Line spectra and energy levels](../../../physics/atomic-nuclear-and-quantum-physics/line-spectra-energy-levels/)
- Free electrons in a metal: [Metallic bonding](../../atoms-and-bonding/metallic-bonding/)
- Solar modules in the power grid: [Energy supply](../../../physics/electricity-and-magnetism/energy-supply-power-plants-electricity-mix/)
