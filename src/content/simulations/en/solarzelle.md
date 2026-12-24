---
description: Solar cell and solar module, interactive – characteristic with load resistor, maximum power and fill factor, series and parallel circuits, shade and bypass diode, tilt and sun position, yield of balcony and roof systems with practice tasks.
---

## What is it about?

A **solar cell** turns light directly into electrical energy. A **solar module** consists of many cells in series. How much power it delivers depends on the light, the temperature, shade, orientation and the connected load. This page shows the module **in operation**. How a cell works inside (band model, doping, p-n junction) is explained in the simulation [Semiconductors and solar cell](../../../chemistry/light-and-environment/semiconductors-solar-cell/).

The simulation has six views and a practice view. It calculates with two models: a **school module** with 6 cells (open-circuit voltage 4.08 V, short-circuit current 0.800 A, at most 2.75 W) and a **roof module** with 60 cells (40.8 V, 12.0 A, at most 413 W), both at **standard test conditions**: 1000 W/m² and 25 °C cell temperature.

### Getting started: voltage, current, power

A module without a load (**open circuit**) has a voltage, but no current flows. If the terminals are connected directly (**short circuit**), a large current flows but the voltage is zero. In both cases the delivered power is

$$P = U \cdot I = 0$$

Power only comes out with a suitable **load**. In the graph it is the area of the rectangle under the **operating point**, where the characteristic meets the line $I = U/R$.

### Maximum power (MPP) and fill factor

Changing the resistance moves the operating point. At one place the power is largest: the **maximum power point** (MPP). For the school module it lies at 3.59 V and 0.767 A, that is at a resistance of about 4.7 Ω.

The **fill factor** compares two rectangles:

$$FF = \frac{U_\text{MPP} \cdot I_\text{MPP}}{U_{oc} \cdot I_{sc}}$$

$U_{oc}$ is the open-circuit voltage, $I_{sc}$ the short-circuit current. In the model $FF \approx 0.84$; real modules are usually somewhat lower because of internal resistances.

### Light and heat

- The **short-circuit current** is **proportional** to the irradiance: half the light, half the current.
- The **open-circuit voltage** depends only **logarithmically** on the light: at 500 instead of 1000 W/m² it drops only from 4.08 V to 3.97 V for the school module.
- **Heat** lowers the voltage (about 2 mV per kelvin and cell) and so the power. The roof module gives about 351 W at 65 °C instead of 413 W at 25 °C.

### Series and parallel

- **In series** the voltages add, the current stays that of one module.
- **In parallel** the currents add, the voltage stays that of one module.
- In a series string the **weakest** module limits the current of all.

Six roof modules in series have about 245 V DC at open circuit. That can be lethal. Such systems are installed and tested only by qualified electricians.

### Shade and bypass diode

Real modules are divided into groups, here three per module. A **bypass diode** lies parallel to each group. If a shaded group cannot deliver the current, the diode conducts and leads the current past it. This costs about 0.5 V (model value).

The power curve then often has **two maxima**: one at low voltage (shaded groups bypassed) and one at high voltage (all groups working but with little current). The controller in the inverter must find the higher one. A shadow mainly blocks direct light; diffuse light from the sky remains.

### Tilt and sun position

Only **direct** sunlight follows the cosine law:

$$E_\text{module, direct} = E_\text{direct} \cdot \cos\theta$$

$\theta$ is the angle between sun ray and module normal. **Diffuse** light from the whole sky adds to it. Under an overcast sky almost everything is diffuse; then tilting steeply does not help but hurts a little, because the surface sees less sky.

The simulation computes the sun position from latitude, date and **solar time** (12 h: sun highest, in the south in the northern hemisphere). At 50° latitude the sun is 63° high at noon on 21 June and only 17° on 21 December. Clock time differs because of time zones and summer time.

### Yield: power is not energy

- **kW** is a power.
- **kWp** (kilowatt peak) is the power of the modules under standard conditions.
- **kWh** is an energy: power times time.

The view “Yield” calculates a model year for a site at 50° latitude. Monthly irradiation, daily load profile, losses and all prices are **guide values**; individual years, places and households differ considerably. The **self-consumption share** is the part of the generation used in the home. **Self-sufficiency** is the part of the consumption covered by the system. This page gives no purchase or legal advice.

## Controls

- Choose a **view**: characteristic, maximum power, series and parallel, shade, tilt, yield, practice.
- Module, load, graph, shade and system can be tapped directly on the canvas.
- In “Characteristic”, **“Resistance for maximum power”** sets the load to the MPP.
- In “Tilt”, **“Play the day”** runs the sun along its path.
- “Practice” offers twelve kinds of tasks on two levels.

## Try it

- [School module with resistor](?mode=kennlinie&typ=klein&last=r&E=1000&T=25&R=8): change the resistance and watch the area.
- [Short circuit](?mode=kennlinie&typ=klein&last=kurz&E=1000&T=25): why is the power zero?
- [Half the light](?mode=kennlinie&typ=klein&last=r&E=500&T=25&R=8): what happens to current and voltage?
- [Fill factor](?mode=leistung&typ=klein&E=1000&T=25&gr=ff): compare the two rectangles.
- [Hot module](?mode=leistung&typ=dach&E=1000&T=65&gr=pu): compare with the dashed curve.
- [Light and voltage](?mode=leistung&typ=klein&E=500&T=25&gr=licht): do both grow alike?
- [Three in series](?mode=schaltung&typ=klein&ns=3&np=1&E=1000&R=14) and [three in parallel](?mode=schaltung&typ=klein&ns=1&np=3&E=1000&R=1.6): what adds up?
- [Shade without bypass](?mode=schatten&nm=3&sg=1&ss=80&by=0&E=1000): how much does the power drop?
- [With bypass diodes](?mode=schatten&nm=3&sg=2&ss=70&by=1&E=1000): find both maxima.
- [Winter noon](?mode=neigung&mon=12&uhr=12&beta=70&az=0&lat=50&sky=klar): set the tilt to 0° and compare.
- [Overcast sky](?mode=neigung&mon=3&uhr=12&beta=60&az=0&lat=50&sky=bedeckt): does tilting help?
- [Balcony system](?mode=ertrag&anl=balkon&kb=0.8&wr=800&beta=70&az=0&cons=2500&bat=0&gr2=tag&mm=6): how much is used at home?
- [Roof system with battery](?mode=ertrag&anl=dach&kd=10&beta=35&az=0&cons=4000&bat=8&gr2=tag&mm=6): what does the battery add?
- [Tilt and azimuth](?mode=ertrag&anl=dach&kd=6&beta=35&az=0&cons=4000&bat=0&gr2=winkel): where is the optimum?

## Tasks

**1. Power at the operating point.** The school module runs at 1000 W/m² on 8 Ω. Read voltage and current and calculate the power. [Load task](?mode=kennlinie&typ=klein&last=r&E=1000&T=25&R=8&_hide=1)

<details><summary>Show solution</summary>

$U \approx 3.93$ V and $I \approx 0.492$ A, so $P = U \cdot I \approx 1.93$ W. That is less than the possible 2.75 W.

</details>

**2. Half the light.** How do short-circuit current and open-circuit voltage change when the irradiance drops from 1000 to 500 W/m²? [Load task](?mode=kennlinie&typ=klein&last=r&E=500&T=25&R=8&_hide=1)

<details><summary>Show solution</summary>

The short-circuit current halves from 0.800 A to 0.400 A. The open-circuit voltage drops only from 4.08 V to 3.97 V.

</details>

**3. Fill factor.** Calculate the fill factor of the school module from $U_{oc}$, $I_{sc}$ and the maximum power point. [Load task](?mode=leistung&typ=klein&E=1000&T=25&gr=ff&_hide=1)

<details><summary>Show solution</summary>

$FF = (3.59\,\text{V} \cdot 0.767\,\text{A}) / (4.08\,\text{V} \cdot 0.800\,\text{A}) \approx 0.84$.

</details>

**4. Temperature.** By what percentage does the maximum power of the roof module fall when the cells are at 65 °C instead of 25 °C? [Load task](?mode=leistung&typ=dach&E=1000&T=65&gr=pu&_hide=1)

<details><summary>Show solution</summary>

From about 413 W to 351 W, that is by about 15 %.

</details>

**5. Series circuit.** What are the open-circuit voltage and short-circuit current of three school modules in series? [Load task](?mode=schaltung&typ=klein&ns=3&np=1&E=1000&R=14&_hide=1)

<details><summary>Show solution</summary>

$U_{oc} = 3 \cdot 4.08\,\text{V} = 12.24$ V, $I_{sc} = 0.800$ A as for one module.

</details>

**6. Shade.** In a string of two roof modules two of six groups are shaded (70 % less light). Explain why there are two maxima with bypass diodes. [Load task](?mode=schatten&nm=2&sg=2&ss=70&by=1&E=1000&_hide=1)

<details><summary>Show solution</summary>

At large current the shaded groups are bypassed: the other four groups give about 539 W at lower voltage. At small current all six groups work: higher voltage, but only about 267 W.

</details>

**7. Winter tilt.** At noon on 21 December the sun is about 17° high at 50° latitude. Compare a flat module with one tilted by 70°. [Load task](?mode=neigung&mon=12&uhr=12&beta=0&az=0&lat=50&sky=klar&_hide=1)

<details><summary>Show solution</summary>

A flat module receives about 230 W/m², a module tilted 70° about 630 W/m². Direct light hits the steep module almost at right angles.

</details>

**8. Self-consumption.** A balcony system of 0.8 kWp (tilted 70°, south) produces 685 kWh in the model year, 557 kWh of which are used in the home; the household uses 2500 kWh. Calculate self-consumption share and self-sufficiency. [Load task](?mode=ertrag&anl=balkon&kb=0.8&wr=800&beta=70&az=0&cons=2500&bat=0&gr2=jahr&_hide=1)

<details><summary>Show solution</summary>

Self-consumption share $557 / 685 \approx 81\,\%$, self-sufficiency $557 / 2500 \approx 22\,\%$.

</details>

## Common misconceptions

- “A short circuit gets the most out of the cell.” – No: there $U = 0$, so $P = 0$.
- “Twice the light, twice the voltage.” – Only the current doubles.
- “The hotter the better.” – Heat costs voltage and power.
- “A little shade costs a little power.” – In a series string without bypass diode the darkest spot sets the current.
- “10 kWp means 10 kW all day.” – kWp is the peak power under standard conditions.
- “The best tilt is always the same.” – It depends on season, latitude and clouds.

## Safety when experimenting

- Experiment only with **small modules** and **extra-low voltage**.
- Never climb onto roofs.
- Do not connect larger modules in series yourself; the DC voltage can be lethal and can strike arcs.
- Do not look into the sun. Lamps in the experiment get hot.

## Limits of the model

- The cell is an **ideal diode** without internal resistances, with the same values as in the chemistry simulation (100 cm²: 4.00 A, 0.680 V, 2.29 W).
- Shaded cells without bypass are not treated as breakdown or heating.
- The sky is clear or overcast; ground reflection is only roughly included in the yearly yield.
- The yield rests on monthly averages with clear, changeable and dull model days. Real households fluctuate more, so self-consumption may be lower.
- Prices are assumed and can be changed; purchase, maintenance and subsidies are not included.

## For teachers

**Ages 13–15:** “Characteristic” needs only $P = U \cdot I$ and reading off values: short circuit, open circuit, operating point. No diode equation is required. A real school module, a multimeter and a variable resistor give the same curve.

**Ages 15–17:** MPP, fill factor, temperature, circuits and bypass diode. Links: [Ohm’s law](../ohms-law/), [series and parallel circuits](../series-and-parallel-circuits/), [diode and transistor](../diode-and-transistor/).

**Project idea:** estimate the yield of a system for your own school and discuss the assumptions. For the grid see [energy supply](../energy-supply-power-plants-electricity-mix/).
