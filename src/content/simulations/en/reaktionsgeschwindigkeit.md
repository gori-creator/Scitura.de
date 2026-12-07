---
description: Reaction rate interactive – measure gas volume, loss of mass and the disappearing cross, find mean and instantaneous rates, compare concentration, temperature and particle size, count collisions in a particle box and set up rate laws.
---

## What is it about?

An effervescent tablet fizzes faster in warm water than in cold, flour dust can explode, while a block of wood burns quietly. Chemical reactions run at different speeds. The **reaction rate** tells you how fast the concentration of a substance changes.

### Mean reaction rate

You measure how the concentration of a reactant or product changes in a time interval $\Delta t$:

$$
\bar v = -\frac{\Delta c(\text{reactant})}{\Delta t} = \frac{\Delta c(\text{product})}{\Delta t}
$$

The minus sign makes the rate positive even though the concentration of the reactants falls. The unit is usually $\tfrac{\text{mol}}{\text{L} \cdot \text{s}}$ or $\tfrac{\text{mol}}{\text{L} \cdot \text{min}}$.

In the graph, $\bar v$ is the gradient of the **secant** between two measured points.

### With respect to which substance?

In $2\,\text{N}_2\text{O}_5 \rightarrow 4\,\text{NO}_2 + \text{O}_2$, two particles of N₂O₅ give four particles of NO₂. So the concentration of NO₂ rises twice as fast as that of N₂O₅ falls. To get a single value for the reaction, divide by the coefficient:

$$
v = -\frac{1}{2} \cdot \frac{\Delta c(\text{N}_2\text{O}_5)}{\Delta t} = \frac{1}{4} \cdot \frac{\Delta c(\text{NO}_2)}{\Delta t} = \frac{\Delta c(\text{O}_2)}{\Delta t}
$$

At school the rate is often simply given with respect to one substance. That substance must then be named.

### Instantaneous reaction rate

The rate is not the same throughout the reaction. At the start there are many reactant particles, later fewer and fewer – the curve flattens. The rate at one moment is the gradient of the **tangent** to the curve, mathematically the derivative $v = -\tfrac{dc}{dt}$. The rate at the very start is called the **initial rate** $v_0$.

### How is the rate measured?

Concentrations can rarely be measured directly in a school experiment. Instead you measure a quantity that changes with the conversion:

- **Gas volume** (magnesium in hydrochloric acid, gas syringe): $\text{Mg} + 2\,\text{HCl} \rightarrow \text{MgCl}_2 + \text{H}_2$
- **Loss of mass** (marble in hydrochloric acid on a balance): carbon dioxide escapes, $\text{CaCO}_3 + 2\,\text{HCl} \rightarrow \text{CaCl}_2 + \text{H}_2\text{O} + \text{CO}_2$
- **Time until the solution turns cloudy** (sodium thiosulfate and hydrochloric acid over a cross): sulfur precipitates until the cross can no longer be seen. The shorter the time $t$, the faster the reaction; $1/t$ is a measure of the rate.

### Factors

- **Concentration:** higher concentration – faster reaction. The particles collide more often.
- **Temperature:** the **10-degree rule** says that 10 K more roughly doubles to quadruples the rate. The particles collide slightly more often, but above all far more collisions have enough energy.
- **Particle size:** in reactions with solids, only particles at the surface react. Powder has a much larger surface area than a lump.
- **Catalyst:** it lowers the activation energy (separate simulation).

Important when comparing: **change only one factor at a time** and keep all others the same. Otherwise you cannot tell which factor caused the change.

### Faster does not mean more

Whether a reaction is fast or slow does not change how much product is formed in the end. That is set by the limiting reactant. At 20 °C, 0.05 g of magnesium always gives about 49.5 mL of hydrogen – just faster at high concentration.

### Explanation with collision theory

Particles react only when they collide. Not every collision leads to a reaction: an **effective collision** needs at least the **activation energy** (and the right orientation). In the "Particles" view, all collisions and the effective collisions are counted separately.

### Advanced: rate law and order of reaction

The rate often depends on the concentrations according to a **rate law**:

$$
v = k \cdot c(\text{A})^a \cdot c(\text{B})^b
$$

$k$ is the **rate constant** (it depends on temperature), $a$ and $b$ are the **orders** with respect to A and B, and $a + b$ is the overall order. The orders are **measured**; they cannot be read from the coefficients of the equation.

With the **method of initial rates** you change the starting concentration of one substance and keep the others the same. If $v_0$ doubles when $c(\text{A})$ is doubled, the order with respect to A is 1. If it quadruples, the order is 2; if it stays the same, it is 0.

You can also recognise the order from the course of the reaction:

| Order | Law | Straight line for | Half-life |
|---|---|---|---|
| 0 | $v = k$ | $c$ against $t$ | $t_{1/2} = c_0 / (2k)$, gets shorter |
| 1 | $v = k \cdot c$ | $\ln c$ against $t$ | $t_{1/2} = \ln 2 / k$, always the same |
| 2 | $v = k \cdot c^2$ | $1/c$ against $t$ | $t_{1/2} = 1/(k \cdot c_0)$, doubles |

## How to use it

- **Experiment:** choose the experiment, the concentration, the temperature and (for solids) the particle size. "Start" runs the measurement; the curve and the table fill up. Under "Compare", a second experiment B is run that differs in exactly one factor. The cross experiment produces a series of five beakers.
- **Mean and instantaneous rate:** drag the points $t_1$ and $t_2$ along the curve or set them with the sliders. On the right you see the calculation, the rate with respect to each substance and a table for intervals of equal length.
- **Particles:** two particle boxes run at the same time. All collisions between A and B and the effective collisions are counted.
- **Rate law:** on the left, the table of the method of initial rates; on the right, the plot of $c$, $\ln c$ or $1/c$ against $t$ with a line of best fit and coefficient of determination $R^2$.
- **Basic** shows fewer numbers and calculations; **advanced** shows all calculations and the rate law.
- **Practice:** 14 tasks, the first seven at basic level, the others at advanced level.

## Model limits

- The rate constants of the school experiments, the factors for particle size (1 : 3 : 12) and the activation energies (45–55 kJ/mol) are model values. They show how the curves differ, not how long a real experiment takes.
- The temperature stays constant in the model; the heat of reaction is ignored. The gas volume is converted to 20 °C; the oxide layer on the magnesium is missing.
- Marble: some CO₂ stays dissolved and water evaporates; the real loss of mass is slightly different.
- Cross experiment: in the model the cross disappears at a fixed sulfur concentration (0.005 mol/L).
- Particle box: two-dimensional, few particles, a heat bath keeps the temperature constant. A collision is effective if the energy along the line of impact exceeds a threshold; orientation is ignored. To get enough effective collisions, the temperatures are far apart (300 K and 450 K in the model).
- The values for N₂O₅, ester saponification and NO₂ are rounded literature values; tert-butyl chloride and NH₃ on tungsten are model values.

## Tasks

### Task 1: Mean rate from a measured curve

Magnesium ribbon (0.05 g) reacts with hydrochloric acid (1 mol/L, 20 °C). After 20 s, 20.8 mL of hydrogen have formed, after 60 s 39.4 mL and after 100 s 45.9 mL. Calculate the mean rate (in mL/s) from 0 to 20 s and from 60 to 100 s. What do you notice? [Load task](?mode=versuch&rx=mg&c=1&T=20&zer=grob&m=0.05&vary=none&vt=0&_hide=1)

<details>
<summary>Show solution</summary>

From 0 to 20 s: $20.8\,\text{mL} / 20\,\text{s} = 1.04\,\tfrac{\text{mL}}{\text{s}}$. From 60 to 100 s: $(45.9 - 39.4)\,\text{mL} / 40\,\text{s} = 0.16\,\tfrac{\text{mL}}{\text{s}}$. The rate falls sharply because less and less magnesium is left. [Show in the simulation](?mode=versuch&rx=mg&c=1&T=20&zer=grob&m=0.05&vary=none&vt=100)

</details>

### Task 2: More acid – more gas?

The experiment from task 1 is repeated with hydrochloric acid of concentration 2 mol/L. Predict how the curve changes and check with the comparison experiment. [Load task](?mode=versuch&rx=mg&c=1&T=20&zer=grob&m=0.05&vary=c&c2=2&vt=0&_hide=1)

<details>
<summary>Show solution</summary>

At the start the curve rises twice as steeply (2.74 instead of 1.37 mL/s in the model), but it ends at the same volume of 49.5 mL. The amount of hydrogen is set by the magnesium, the limiting reactant; the acid is in excess in both experiments. [Show in the simulation](?mode=versuch&rx=mg&c=1&T=20&zer=grob&m=0.05&vary=c&c2=2&vt=3600)

</details>

### Task 3: Marble on the balance

50 mL of hydrochloric acid (1 mol/L) react with an excess of marble chips. Calculate the loss of mass for complete conversion. [Load task](?mode=versuch&rx=marmor&c=1&T=20&zer=grob&vary=none&vt=0&_hide=1)

<details>
<summary>Show solution</summary>

$n(\text{HCl}) = 1\,\tfrac{\text{mol}}{\text{L}} \cdot 0.050\,\text{L} = 0.050\,\text{mol}$, so $n(\text{CO}_2) = 0.025\,\text{mol}$ and $m(\text{CO}_2) = 0.025\,\text{mol} \cdot 44.01\,\tfrac{\text{g}}{\text{mol}} = 1.10\,\text{g}$. The balance reading drops by this mass because the gas escapes. [Show in the simulation](?mode=versuch&rx=marmor&c=1&T=20&zer=grob&vary=none&vt=3600)

</details>

### Task 4: Chips or powder?

Compare marble chips and marble powder under otherwise identical conditions. Which quantities must stay the same? Explain the difference at particle level. [Load task](?mode=versuch&rx=marmor&c=1&T=20&zer=grob&vary=grain&zer2=fein&vt=0&_hide=1)

<details>
<summary>Show solution</summary>

The concentration and volume of the acid, the temperature and the mass of marble must stay the same. The powder reacts much faster (in the model half the acid is used up after 12.5 s instead of 150 s); the loss of mass at the end is the same. Only particles at the surface of the solid can be hit by acid particles; powder has a much larger surface area. [Show in the simulation](?mode=versuch&rx=marmor&c=1&T=20&zer=grob&vary=grain&zer2=fein&vt=3600)

</details>

### Task 5: Cross experiment and the 10-degree rule

In the cross experiment (c = 0.15 mol/L) the cross disappears after 19.9 s at 20 °C and after 9.5 s at 30 °C. By what factor is the reaction faster? Does this fit the 10-degree rule? [Load task](?mode=versuch&rx=thio&ser=T&ct=0.15&vt=0&_hide=1)

<details>
<summary>Show solution</summary>

The rate is proportional to $1/t$: factor $19.9\,\text{s} / 9.5\,\text{s} \approx 2.1$. This fits the 10-degree rule (factor 2 to 4 per 10 K). The whole series shows that the time roughly halves with every 10 K (44 s, 20 s, 9.5 s, 4.7 s, 2.5 s). [Show in the simulation](?mode=versuch&rx=thio&ser=T&ct=0.15&vt=3600)

</details>

### Task 6: Why does temperature have such a strong effect?

In the particle view, compare the two boxes at low and high temperature. How much does the number of collisions rise, and how much the number of effective collisions? [Load task](?mode=teilchen&sc=temp&_hide=1)

<details>
<summary>Show solution</summary>

The number of collisions rises only moderately (by a factor of about 1.2 in the model) because the particles are a little faster. The fraction of effective collisions, however, rises sharply (from about 5 % to about 13.5 %) because far more collisions reach the activation energy. The rate therefore grows by a factor of about 3. [Show in the simulation](?mode=teilchen&sc=temp)

</details>

### Task 7: Rate with respect to different substances (advanced)

In the decomposition $2\,\text{N}_2\text{O}_5 \rightarrow 4\,\text{NO}_2 + \text{O}_2$, $c(\text{N}_2\text{O}_5)$ falls from 1.00 to 0.689 mol/L in the first 10 minutes. Calculate the mean rate with respect to N₂O₅, NO₂ and O₂, and the rate of reaction. [Load task](?mode=rate&lvl=vertieft&rr=n2o5&how=mittel&t1=0&t2=10&bez=0&_hide=1)

<details>
<summary>Show solution</summary>

$\Delta c(\text{N}_2\text{O}_5)/\Delta t = -0.311\,\text{mol/L} / 10\,\text{min} = -0.0311\,\tfrac{\text{mol}}{\text{L} \cdot \text{min}}$. For NO₂ twice as much and positive: $0.0622$; for O₂ a quarter of that: $0.0156\,\tfrac{\text{mol}}{\text{L} \cdot \text{min}}$. Dividing by the coefficients (−2, 4, 1) gives the same rate of reaction for every substance, $v = 0.0156\,\tfrac{\text{mol}}{\text{L} \cdot \text{min}}$. [Show in the simulation](?mode=rate&lvl=vertieft&rr=n2o5&how=mittel&t1=0&t2=10&bez=1)

</details>

### Task 8: Method of initial rates (advanced)

For the saponification of ethyl ethanoate with sodium hydroxide solution (25 °C) the following is measured: $c(\text{ester}) = c(\text{OH}^-) = 0.02\,\text{mol/L}$: $v_0 = 2.64 \cdot 10^{-3}\,\tfrac{\text{mol}}{\text{L} \cdot \text{min}}$; ester doubled: $5.28 \cdot 10^{-3}$; hydroxide ions doubled: $5.28 \cdot 10^{-3}$. Set up the rate law and calculate $k$. [Load task](?mode=gesetz&lvl=vertieft&gr=ester&gs=1&dT=0&plot=c&show=0&_hide=1)

<details>
<summary>Show solution</summary>

Both doublings double $v_0$: order 1 with respect to the ester and order 1 with respect to OH⁻, overall order 2. $v = k \cdot c(\text{ester}) \cdot c(\text{OH}^-)$, $k = 2.64 \cdot 10^{-3} / (0.02 \cdot 0.02) = 6.6\,\tfrac{\text{L}}{\text{mol} \cdot \text{min}}$. [Show in the simulation](?mode=gesetz&lvl=vertieft&gr=ester&gs=1&dT=0&plot=inv&show=1)

</details>

### Task 9: Order is not the coefficient (advanced)

In the hydrolysis of tert-butyl chloride, $(\text{CH}_3)_3\text{CCl} + \text{OH}^- \rightarrow (\text{CH}_3)_3\text{COH} + \text{Cl}^-$, doubling $c(\text{OH}^-)$ does not change the initial rate. What follows from this? Explain with the mechanism. [Load task](?mode=gesetz&lvl=vertieft&gr=tbucl&gs=1&dT=0&plot=c&show=0&_hide=1)

<details>
<summary>Show solution</summary>

The order with respect to OH⁻ is 0: $v = k \cdot c((\text{CH}_3)_3\text{CCl})$, even though OH⁻ appears in the equation. In the first, slow step the chloride ion leaves (SN1); only then does the carbocation react quickly with OH⁻. The slowest step determines the rate. [Show in the simulation](?mode=gesetz&lvl=vertieft&gr=tbucl&gs=1&dT=0&plot=ln&show=1)

</details>

### Task 10: Order from the plot (advanced)

For the decomposition of N₂O₅, the plot of $\ln c$ against $t$ gives a straight line with gradient $-0.0372\,\text{min}^{-1}$. What is the order? Calculate $k$ and the half-life. [Load task](?mode=gesetz&lvl=vertieft&gr=n2o5&gs=1&dT=0&plot=c&show=0&_hide=1)

<details>
<summary>Show solution</summary>

A straight line for $\ln c$ against $t$ means first order: $\ln c = \ln c_0 - k \cdot t$. So $k = 0.0372\,\text{min}^{-1}$ and $t_{1/2} = \ln 2 / k = 18.6\,\text{min}$, independent of the starting concentration. [Show in the simulation](?mode=gesetz&lvl=vertieft&gr=n2o5&gs=1&dT=0&plot=ln&show=1&hl=1)

</details>

## Curriculum links

Reaction rate is part of kinetics at upper secondary level almost everywhere, often with a required experiment. Depending on the curriculum this includes:

- mean and instantaneous reaction rate from measurements (secant, tangent)
- effect of concentration, temperature (10-degree rule), particle size and catalyst; controlling variables
- explanation with collision theory: collision frequency, effective collisions, activation energy
- at advanced level: rate law, order of reaction, rate constant, half-life

## Ideas for teaching

- **Real experiment and simulation together:** the cross experiment is a quick student experiment (beaker, paper with a cross, stopwatch). Groups measure different concentrations and plot $1/t$ against $c$; the simulation provides a series for comparison.
- **Safety:** eye protection. Hydrochloric acid from 1 mol/L is an irritant; the cross experiment produces sulfur dioxide (pungent smell) – ventilate well, use small amounts and neutralise the solutions afterwards. Hydrogen from the magnesium experiment is flammable. Follow your school's current risk assessment rules.
- **Prediction:** before each comparison, have students sketch the curve for B into the graph; then start.
- **Everyday life:** food in the fridge, flour dust explosions, wood shavings for lighting a fire, effervescent tablets in warm and cold water.
- **Common misconceptions:**
  - "The rate is the same throughout the reaction." – The curve flattens; mean rates in equal intervals decrease.
  - "Higher concentration or temperature gives more product." – The final volume stays the same; only the time changes.
  - "Every collision leads to a reaction." – Only a small fraction of collisions is effective.
  - "Temperature only works because particles collide more often." – Above all, the fraction of effective collisions rises.
  - "The order of reaction is the coefficient in the equation." – N₂O₅ decomposes by first order; tert-butyl chloride is zero order in OH⁻.
  - "When comparing, you may change several things at once." – Control variables.
- **Further topics:** activation energy and the Arrhenius equation, catalysis, chemical equilibrium as equal rates of forward and reverse reactions.
