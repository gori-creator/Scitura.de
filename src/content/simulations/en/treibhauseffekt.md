## What is it about?

The Earth receives its energy almost entirely from the **Sun**. If its temperature stays the same, it must on average give off as much energy as it takes in. Into space this is only possible by **radiation**. This page follows the energy step by step: first without air, then with one layer of air, then with the individual gases.

All energy flows are averages in watts per square metre of the Earth's surface, taken over day and night and all latitudes.

### Sunlight in: why divide by 4?

Facing the Sun, about $S = 1361\,\tfrac{\text{W}}{\text{m}^2}$ arrive above the atmosphere (the **solar constant**). The Earth only catches as much as a disc of area $\pi R^2$. The energy is spread over the whole sphere $4\pi R^2$, so on average

$$
\frac{S}{4} = \frac{1361}{4} \approx 340\,\tfrac{\text{W}}{\text{m}^2}
$$

### Reflection: the albedo

Clouds, ice, snow and bright ground send part of the sunlight straight back. This share is the **albedo** $a$. For the whole Earth $a \approx 0.30$, so $(1-a)\cdot\frac{S}{4} \approx 238\,\tfrac{\text{W}}{\text{m}^2}$ are absorbed. Ocean and forest are dark, fresh snow reflects most of the light.

### Heat radiation out: the equilibrium

The hotter a body, the more it radiates. For an ideal radiator the **Stefan–Boltzmann law** says $P/A = \sigma T^4$ with $\sigma \approx 5.67\cdot10^{-8}\,\tfrac{\text{W}}{\text{m}^2\,\text{K}^4}$. In equilibrium absorbed equals emitted:

$$
(1-a)\cdot\frac{S}{4} = \sigma T^4 \quad\Rightarrow\quad T \approx 255\,\text{K} \approx -19\,°\text{C}
$$

The measured mean temperature of the Earth is about 15 °C. The difference of more than 30 degrees is the **natural greenhouse effect**.

### Air as a layer

Sunlight passes through the air almost unhindered. The heat radiation of the ground, however, is largely absorbed by **greenhouse gases**. The model puts the whole atmosphere into one layer that absorbs a share $\varepsilon$ of the ground's radiation. The layer warms up and radiates itself, **equally upwards and downwards**. The downward part is the **back radiation**. From the budget at each boundary:

$$
T_\text{ground} = T_\text{eff}\cdot\left(\frac{2}{2-\varepsilon}\right)^{1/4}
$$

| Share $\varepsilon$ | Ground temperature | Meaning |
| --- | --- | --- |
| 0 | 255 K (−19 °C) | no greenhouse gases |
| 0.78 | 288 K (15 °C) | matches today's mean temperature |
| 1 | 303 K (30 °C) | the layer absorbs everything |

The value 0.78 is not measured; it is chosen so that the model matches today's temperature. With it the ground emits $390\,\tfrac{\text{W}}{\text{m}^2}$: 238 from the Sun and 152 from back radiation. Upwards $86 + 152 = 238\,\tfrac{\text{W}}{\text{m}^2}$ leave for space, so the budget closes at the top and at the bottom.

**Not a mirror:** greenhouse gases do not simply reflect the radiation. They absorb it, warm up and emit anew. The simulation also shows the wrong mirror idea: with $\varepsilon = 0.78$ it would give almost 100 °C at the ground.

### Which gas absorbs what?

The Sun (about 5772 K) radiates most strongly near 0.5 µm, the Earth (about 288 K) near 10 µm. This is **Wien's displacement law** $\lambda_\text{max} = b/T$ with $b \approx 2898\,\mu\text{m K}$. Since the two ranges hardly overlap, air can be transparent for one and opaque for the other.

- **Water vapour** (H₂O) absorbs over broad ranges.
- **Carbon dioxide** (CO₂) acts mainly near 15 µm.
- **Methane** (CH₄) near 7.7 µm, **ozone** (O₃) near 9.6 µm and in the ultraviolet.
- **Nitrogen and oxygen**, about 99 % of dry air, hardly absorb heat radiation at all.
- Between about 8 and 13 µm lies the **atmospheric window**, where much radiation goes straight to space.

The bars in the simulation are a simplified scheme. Real spectra consist of very many fine lines.

### More CO₂

Before industrialisation the CO₂ share was about 280 ppm (parts per million), in the early 2020s about 420 ppm. The extra disturbance of the radiation budget, the **radiative forcing**, can be estimated as

$$
\Delta F \approx 5.35 \cdot \ln\frac{c}{c_0}\;\tfrac{\text{W}}{\text{m}^2}
$$

The relation is **logarithmic**: every doubling adds the same step. The long-term warming per doubling is the **climate sensitivity**. The IPCC (Sixth Assessment Report) gives a likely range of 2.5 to 4 °C with a best estimate of 3 °C. The simulation only shows the state reached after a very long time. It is not a forecast for any particular year.

Two things must be kept apart: the **natural** greenhouse effect (about 33 degrees) makes the Earth habitable. The **additional** effect comes from gases added by people, mainly by burning coal, oil and gas.

### Feedbacks

Warming changes the Earth, and that acts back on the temperature.

- **Water vapour:** warm air can hold more of it. This amplifies the warming.
- **Ice and albedo:** melting ice makes the surface darker. This amplifies too.
- **Clouds:** they can act both ways. Their contribution is the most uncertain.
- **Stronger emission:** a warmer Earth radiates more. This damping effect limits everything.

If each round adds $f$ times the previous one, the total is finite for $f<1$:

$$
\Delta T = \Delta T_0\,(1 + f + f^2 + \dots) = \frac{\Delta T_0}{1-f}
$$

The values of $f$ in the simulation are rough guide values (draft), not measurements. They are chosen so that about 1.15 °C without feedback becomes about 3 °C per doubling.

### Glasshouse and planets

A **glasshouse** gets warm mainly because its roof traps the heated air. The atmosphere has no roof. The name "greenhouse effect" is only a picture; the cause is different. Comparing bodies in space: **Venus**, with its dense CO₂ envelope, is far hotter at the ground than its sunlight suggests. **Mars** has almost pure CO₂ but so little air that the effect stays small. The **Moon** has no air; its temperature swings widely.

More on heat transfer: [Conduction, convection and radiation](../../../physics/thermodynamics/conduction-convection-radiation/); on the spectrum: [Electromagnetic spectrum](../../../physics/oscillations-and-waves/electromagnetic-spectrum/); on power generation: [Energy supply](../../../physics/electricity-and-magnetism/energy-supply-power-plants-electricity-mix/).

## Limits of the models

- The real atmosphere is not a thin layer: temperature and pressure change with height.
- Heat is also carried upwards by rising air and evaporation. The layer model leaves this out.
- One albedo is used for the whole Earth; clouds and seasons are missing.
- The oceans store a lot of heat, so temperature follows a change only with a long delay.
- Values for planets and the Moon are rounded; for the Moon the comparison value is a mean at the equator.

## Try it

- [Earth without atmosphere](?mode=bilanz&alb=0.3): follow the numbers from the solar constant to the temperature.
- [Snowball](?mode=bilanz&alb=0.6): how much does a bright Earth cool?
- [Today's layer](?mode=schicht&eps=0.78): check at every boundary that in equals out.
- [Mirror idea](?mode=schicht&eps=0.78&mir=1): why does it not fit the measurement?
- [Atmospheric window](?mode=gase&lam=11): which gas acts there?
- [Glasshouse with open window](?mode=vergleich&vt=haus&dach=1): what happens to the air?
- [Practise](?mode=ueben&qn=1): twelve kinds of tasks on two levels.

## Exercises

**1. Earth without air.** Find the equilibrium temperature for $a = 0.30$ and $S = 1361\,\tfrac{\text{W}}{\text{m}^2}$. [Load task](?mode=bilanz&alb=0.3&_hide=1)

<details><summary>Show solution</summary>

Absorbed: $0.7 \cdot 340.25 \approx 238\,\tfrac{\text{W}}{\text{m}^2}$. From $\sigma T^4 = 238$ follows $T = \sqrt[4]{238 / (5.67\cdot10^{-8})}\,\text{K} \approx 255\,\text{K}$, about −19 °C.

</details>

**2. More radiation from the ground than from the Sun?** With $\varepsilon = 0.78$ the ground emits $390\,\tfrac{\text{W}}{\text{m}^2}$ but absorbs only $238\,\tfrac{\text{W}}{\text{m}^2}$ of sunlight. Where does the rest come from? [Load task](?mode=schicht&eps=0.78&_hide=1)

<details><summary>Show solution</summary>

From back radiation: $238 + 152 = 390$. No energy is created. It goes back and forth between ground and air before reaching space. Exactly 238 W/m² leave at the top.

</details>

**3. A little more absorption.** By how many degrees does the ground warm if $\varepsilon$ rises from 0.78 to 0.82? [Load task](?mode=schicht&eps=0.82&_hide=1)

<details><summary>Show solution</summary>

From 14.9 °C to 17.3 °C, about 2.4 degrees.

</details>

**4. Doubling CO₂.** Calculate the forcing for 560 ppm instead of 280 ppm. [Load task](?mode=co2&c=560&ecs=3&_hide=1)

<details><summary>Show solution</summary>

$\Delta F = 5.35 \cdot \ln 2 \approx 3.7\,\tfrac{\text{W}}{\text{m}^2}$. With a sensitivity of 3 °C the final state is 3 °C warmer. At 1120 ppm (second doubling) another 3.7 W/m² are added.

</details>

**5. Amplification.** Without feedback it would be 1.15 °C; each round adds 0.64 times the previous one. What is the total? [Load task](?mode=rueck&fw=0.4&fi=0.11&fc=0.13&it=12&_hide=1)

<details><summary>Show solution</summary>

$\Delta T = 1.15\,°\text{C} / (1 - 0.64) \approx 3.2\,°\text{C}$. The additions get smaller and smaller; the total stays finite.

</details>

**6. Venus.** Venus receives about 2601 W/m² and has an albedo of 0.77. Find its equilibrium temperature and compare with the measured 737 K. [Load task](?mode=vergleich&vt=planeten&ort=venus&_hide=1)

<details><summary>Show solution</summary>

Absorbed: $0.23 \cdot 2601 / 4 \approx 150\,\tfrac{\text{W}}{\text{m}^2}$, giving about 227 K. The measured value is 737 K, about 510 K more. The main reason is the very dense CO₂ atmosphere together with the clouds.

</details>

## Teaching ideas

- **"The greenhouse effect is only bad."** Let students first calculate the Earth without air, then compare natural and additional effect on the scale.
- **"The ozone hole is the cause."** Show where ozone acts: mainly in the ultraviolet, which contributes little energy to the budget. Ozone hole and warming are two different problems.
- **"CO₂ reflects like a mirror."** Switch between the two ideas and compare the results with the measurement.
- **"Just like a glasshouse."** Compare open and closed roof and discuss the table.
- **"So little CO₂ cannot do anything."** The field of dots shows the small share. Yet several kilograms of CO₂ stand above every square metre, and the other 99 % hardly absorb heat radiation.
- **Model critique:** collect what the layer model lacks and explain why it still shows the basic idea.
