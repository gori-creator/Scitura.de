---
description: Activation energy interactive – ignite iron and sulfur, dehydrate copper sulfate hydrate, hydrogen pop test, effective collisions with energy and orientation, energy distribution at two temperatures and Arrhenius analysis of real data sets.
---

## What is it about?

A mixture of iron and sulfur powder can lie in a test tube at room temperature for as long as you like without reacting. Heat it briefly with a burner and it starts to glow – and keeps glowing after the burner has been taken away. Hydrogen and oxygen only react when a flame is held to the mouth of the tube, but then with a bang. Many reactions need a **push** to get started, even though they release energy.

### Energy diagram and activation energy

On the way from reactants to products, bonds have to be loosened and new ones formed. In between lies a high-energy **transition state**. In the energy diagram this is a hill between reactants and products.

- The **activation energy** $E_A$ is the height of the hill, measured from the reactants.
- The **reaction enthalpy** $\Delta_r H$ is the difference between products and reactants: negative for exothermic and positive for endothermic reactions.
- For the reverse reaction $E_A(\text{rev}) = E_A - \Delta_r H$. For an exothermic reaction the hill is therefore higher when seen from the products.

The activation energy tells you **how fast** a reaction runs. Whether energy is released or needed is decided by $\Delta_r H$. The two quantities are independent of each other.

### Ignition: exothermic or endothermic?

For the **iron–sulfur mixture** ($\text{Fe} + \text{S} \rightarrow \text{FeS}$, $\Delta_r H \approx -100\,\tfrac{\text{kJ}}{\text{mol}}$) the burner only supplies the activation energy at the start. Once the first particles react, more energy is released than was needed for activation. It heats the neighbouring particles and the reaction keeps going on its own. If the burner is removed too early, the temperature is not yet high enough – the mixture cools down again.

**Dehydrating copper sulfate hydrate** ($\text{CuSO}_4 \cdot 5\,\text{H}_2\text{O} \rightarrow \text{CuSO}_4 + 5\,\text{H}_2\text{O}$), on the other hand, needs a constant supply of energy: the reaction is endothermic. The blue salt only turns white while the burner is heating it.

In the **hydrogen pop test** a short flame at the mouth of the tube is enough: the reaction is strongly exothermic and runs through the whole gas in a fraction of a second.

### Collision theory: when is a collision effective?

Particles can only react when they collide. An **effective collision** needs two conditions:

1. The **collision energy** is at least as large as the activation energy.
2. The **orientation** is right: the atoms between which the new bond forms have to meet. For $\text{NO}_2 + \text{CO} \rightarrow \text{NO} + \text{CO}_2$ an O atom of NO₂ has to hit the C atom of CO.

The collision energy is linked to the speed at which the particles move towards each other: $E = \tfrac{1}{2} \mu v^2$ with the reduced mass $\mu = \tfrac{m_1 m_2}{m_1 + m_2}$. For NO₂ and CO ($\mu = 17.41\,\tfrac{\text{g}}{\text{mol}}$), $134\,\tfrac{\text{kJ}}{\text{mol}}$ needs about $3900\,\tfrac{\text{m}}{\text{s}}$; at 25 °C the particles approach each other at only about $600\,\tfrac{\text{m}}{\text{s}}$ on average. Only a tiny fraction of collisions is effective.

### Energy distribution and temperature

In a portion of a substance the particles do not all have the same energy. The **Maxwell–Boltzmann distribution** describes which fraction of the particles has which energy: most have little, a few have a lot. The mean is $\tfrac{3}{2} RT$, only about $3.7\,\tfrac{\text{kJ}}{\text{mol}}$ at 25 °C.

At a higher temperature the curve becomes flatter and wider. The fraction of particles with at least $E_A$ (the area to the right of $E_A$) is small but **grows strongly**. For $E_A = 50\,\tfrac{\text{kJ}}{\text{mol}}$ it rises from $9.0 \cdot 10^{-9}$ at 25 °C to $1.7 \cdot 10^{-8}$ at 35 °C, almost doubling. This explains the **10-degree rule** (van 't Hoff rule): 10 K more doubles to quadruples the rate.

### Advanced: the Arrhenius equation

Svante Arrhenius found for the rate constant:

$$
k = A \cdot e^{-\frac{E_A}{R \cdot T}}
$$

$A$ is the **pre-exponential factor** (it contains the collision frequency and the orientation), $e^{-E_A/(RT)}$ the fraction of collisions with enough energy. Taking logarithms gives a straight line:

$$
\ln k = \ln A - \frac{E_A}{R} \cdot \frac{1}{T}
$$

If you plot $\ln k$ against $1/T$ (**Arrhenius plot**), the gradient is $m = -E_A/R$, so $E_A = -m \cdot R$. Two measurements give:

$$
E_A = \frac{R \cdot \ln(k_2/k_1)}{\dfrac{1}{T_1} - \dfrac{1}{T_2}}
$$

Conversely you can work out which activation energy belongs to a 10-degree factor: a factor of 2 between 20 °C and 30 °C corresponds to $E_A \approx 51\,\tfrac{\text{kJ}}{\text{mol}}$, a factor of 3 to about $81\,\tfrac{\text{kJ}}{\text{mol}}$.

## How to use it

- **Ignition:** Choose the experiment and whether the burner is removed after a certain time. "Start" runs the experiment (90 s in 15 s); the slider "Time since the start" jumps to any moment. On the left the test tube with temperature display and a close-up of the particles, on the right temperature and conversion and the energy diagram with the current state.
- **Collision:** Set collision energy and orientation and trigger a collision. The ball in the energy diagram rolls up the hill as far as the energy allows. "100 random collisions" draws energy and orientation at random at the chosen temperature and counts the effective collisions.
- **Energy distribution:** Set one or two temperatures and the activation energy. The area to the right of $E_A$ is shaded; an inset magnifies the tail by a power of ten. On the right 100 particles each, coloured by their energy.
- **Arrhenius:** Choose a data set, mark two rows for the two-point calculation, show or hide the line of best fit.
- **Basic** shows fewer numbers; **advanced** shows all calculations.
- **Practice:** 12 tasks, the first six at basic level, the others at advanced level.

## Model limits

- Activation energies, pre-exponential factors, heat capacities and heat losses of the ignition experiments are model values. They show the typical course, not exact times or temperatures. The sample is treated as evenly hot; in reality a glowing zone moves through the mixture.
- $\Delta_r H$ for FeS is a rounded literature value; the other values come from standard enthalpies of formation. Copper sulfate hydrate releases its water in stages; the model works per mole of water ($+299.3 / 5 \approx +59.9\,\tfrac{\text{kJ}}{\text{mol}}$).
- Collision theory: the molecules are rigid ball models and the orientation is simplified to three cases. For random collisions the orientation is right in one third of the cases; the energy fraction follows $e^{-E_A/(RT)}$.
- Energy distribution: Maxwell–Boltzmann distribution of the kinetic energy of an ideal gas.
- The data for N₂O₅ and HI are rounded literature values; the model reaction follows the Arrhenius equation exactly.

## Tasks

### Task 1: Reading an energy diagram

In an energy diagram the peak lies $134\,\tfrac{\text{kJ}}{\text{mol}}$ above the reactants and the products lie $224.9\,\tfrac{\text{kJ}}{\text{mol}}$ below the reactants. Give $E_A$, $\Delta_r H$ and the activation energy of the reverse reaction. Is the reaction exothermic or endothermic? [Load task](?mode=stoss&lvl=vertieft&rxc=no2co&e=0&ori=gut&nums=0)

<details>
<summary>Show solution</summary>

$E_A = 134\,\tfrac{\text{kJ}}{\text{mol}}$, $\Delta_r H = -224.9\,\tfrac{\text{kJ}}{\text{mol}}$ (exothermic). Reverse reaction: $E_A(\text{rev}) = 134 + 224.9 = 358.9\,\tfrac{\text{kJ}}{\text{mol}}$. [Show in the simulation](?mode=stoss&lvl=vertieft&rxc=no2co&e=150&ori=gut&nums=1)

</details>

### Task 2: Burner removed too early

The iron–sulfur mixture is heated once for 10 s and once for 20 s. Compare the temperature curves. Why does the mixture keep glowing only in the second case? [Load task](?mode=zuendung&mix=fes&heat=kurz&toff=10&vt=90)

<details>
<summary>Show solution</summary>

After 10 s the mixture is still too cold: very few particles have enough energy, less heat is released than is lost to the surroundings – it cools down. After 20 s so many particles react that the energy released heats the mixture further; the reaction speeds itself up and goes to completion. [Show in the simulation](?mode=zuendung&mix=fes&heat=kurz&toff=20&vt=90)

</details>

### Task 3: Copper sulfate hydrate

Heat copper sulfate hydrate and remove the burner after 20 s. Describe what happens to the conversion and compare with iron and sulfur. [Load task](?mode=zuendung&mix=cuso4&heat=kurz&toff=20&vt=90)

<details>
<summary>Show solution</summary>

The conversion stops at just under 20 % as soon as the burner is gone. The reaction is endothermic: it needs not only the activation energy but a constant supply of energy from outside. With iron and sulfur the reaction itself supplies the energy for the next particles. [Show in the simulation](?mode=zuendung&mix=cuso4&heat=dauer&toff=20&vt=90)

</details>

### Task 4: Too little energy or wrong orientation?

NO₂ and CO collide (a) with $100\,\tfrac{\text{kJ}}{\text{mol}}$ in a suitable orientation, (b) with $180\,\tfrac{\text{kJ}}{\text{mol}}$ with the N atom first. Predict whether the collisions are effective and check in the simulation. [Load task](?mode=stoss&rxc=no2co&e=100&ori=gut&_hide=1)

<details>
<summary>Show solution</summary>

(a) Not effective: $100 < 134\,\tfrac{\text{kJ}}{\text{mol}}$; the ball rolls back and the particles bounce apart. (b) Not effective although the energy is enough: the orientation is wrong. [Show in the simulation](?mode=stoss&rxc=no2co&e=180&ori=ende)

</details>

### Task 5: How fast must the particles be?

Calculate the reduced mass of NO₂ ($46.01\,\tfrac{\text{g}}{\text{mol}}$) and CO ($28.01\,\tfrac{\text{g}}{\text{mol}}$) and the relative speed for a collision with $E_A = 134\,\tfrac{\text{kJ}}{\text{mol}}$. Compare with the mean of $602\,\tfrac{\text{m}}{\text{s}}$ at 25 °C. [Load task](?mode=stoss&lvl=vertieft&rxc=no2co&e=135&ori=gut&Tc=25&nums=0)

<details>
<summary>Show solution</summary>

$\mu = \tfrac{46.01 \cdot 28.01}{74.02} = 17.41\,\tfrac{\text{g}}{\text{mol}}$. $v = \sqrt{2E/\mu} = \sqrt{2 \cdot 134\,000 / 0.01741}\,\tfrac{\text{m}}{\text{s}} \approx 3923\,\tfrac{\text{m}}{\text{s}}$ – more than six times the mean. That is why only a tiny fraction of collisions is effective. [Show in the simulation](?mode=stoss&lvl=vertieft&rxc=no2co&e=135&ori=gut&Tc=25&nums=1)

</details>

### Task 6: Energy distribution at 25 °C and 35 °C

Set $E_A = 50\,\tfrac{\text{kJ}}{\text{mol}}$, 25 °C and 35 °C. How do the curve, the mean energy and the fraction above $E_A$ change? [Load task](?mode=verteilung&lvl=vertieft&T1=25&two=1&T2=35&ea=50&nums=0&_hide=1)

<details>
<summary>Show solution</summary>

The curve becomes a little flatter and wider; the mean energy rises only from $3.72$ to $3.84\,\tfrac{\text{kJ}}{\text{mol}}$ (+3 %). The fraction above $E_A$, however, rises from $9.0 \cdot 10^{-9}$ to $1.7 \cdot 10^{-8}$, a factor of 1.89. [Show in the simulation](?mode=verteilung&lvl=vertieft&T1=25&two=1&T2=35&ea=50&nums=1)

</details>

### Task 7: Two-point calculation (advanced level)

N₂O₅ decomposes in solution with $k_1 = 3.46 \cdot 10^{-5}\,\text{s}^{-1}$ at 25 °C and $k_2 = 4.87 \cdot 10^{-3}\,\text{s}^{-1}$ at 65 °C. Calculate $E_A$. [Load task](?mode=arrhenius&lvl=vertieft&ds=n2o5&p1=1&p2=5&fit=0&nums=0&_hide=1)

<details>
<summary>Show solution</summary>

$\ln(k_2/k_1) = \ln 140.8 = 4.947$; $\tfrac{1}{298.15\,\text{K}} - \tfrac{1}{338.15\,\text{K}} = 3.967 \cdot 10^{-4}\,\text{K}^{-1}$. $E_A = \tfrac{8.314 \cdot 4.947}{3.967 \cdot 10^{-4}}\,\tfrac{\text{J}}{\text{mol}} \approx 103.7\,\tfrac{\text{kJ}}{\text{mol}}$. [Show in the simulation](?mode=arrhenius&lvl=vertieft&ds=n2o5&p1=1&p2=5&fit=0&nums=1)

</details>

### Task 8: Arrhenius line (advanced level)

Use the line of best fit through all five data points to find the activation energy for the decomposition of hydrogen iodide. [Load task](?mode=arrhenius&lvl=vertieft&ds=hi&p1=1&p2=5&fit=1&nums=0&_hide=1)

<details>
<summary>Show solution</summary>

The gradient is about $m \approx -21\,900\,\text{K}$, so $E_A = -m \cdot R \approx 182\,\tfrac{\text{kJ}}{\text{mol}}$ (literature: about 184 kJ/mol). The points lie very well on a straight line ($R^2 > 0.999$). [Show in the simulation](?mode=arrhenius&lvl=vertieft&ds=hi&p1=1&p2=5&fit=1&nums=1)

</details>

### Task 9: 10-degree rule and activation energy (advanced level)

What activation energy does a reaction have that becomes exactly twice as fast from 20 °C to 30 °C? And by what factor does the decomposition of N₂O₅ ($E_A = 103.7\,\tfrac{\text{kJ}}{\text{mol}}$) speed up in the same range? [Load task](?mode=arrhenius&lvl=vertieft&ds=modell&eam=50&p1=2&p2=3&fit=1&nums=0)

<details>
<summary>Show solution</summary>

$E_A = \tfrac{R \cdot \ln 2}{1/293.15 - 1/303.15} = \tfrac{8.314 \cdot 0.693}{1.125 \cdot 10^{-4}}\,\tfrac{\text{J}}{\text{mol}} \approx 51.2\,\tfrac{\text{kJ}}{\text{mol}}$. For N₂O₅: $e^{103\,700 \cdot 1.125 \cdot 10^{-4} / 8.314} = e^{1.40} \approx 4.07$ – more than the 10-degree rule says. The larger $E_A$, the stronger the effect of temperature. [Show in the simulation](?mode=arrhenius&lvl=vertieft&ds=n2o5&p1=1&p2=2&fit=1&nums=1)

</details>

### Task 10: Boltzmann factor and distribution (advanced level)

For $E_A = 50\,\tfrac{\text{kJ}}{\text{mol}}$ calculate the ratio $e^{-E_A/(R T_2)} / e^{-E_A/(R T_1)}$ for 25 °C and 35 °C. Compare with the ratio of the areas in the "Energy distribution" view. [Load task](?mode=verteilung&lvl=vertieft&T1=25&two=1&T2=35&ea=50&nums=1)

<details>
<summary>Show solution</summary>

$\tfrac{1}{298.15} - \tfrac{1}{308.15} = 1.088 \cdot 10^{-4}\,\text{K}^{-1}$; $e^{50\,000 \cdot 1.088 \cdot 10^{-4} / 8.314} = e^{0.655} \approx 1.92$. The ratio of the areas is 1.89 – almost the same. The Arrhenius equation essentially captures the fraction of particles with enough energy. [Show in the simulation](?mode=verteilung&lvl=vertieft&T1=25&two=1&T2=35&ea=50&nums=1)

</details>

More tasks with changing numbers: [Practice](?mode=ueben&qn=1)

## Curriculum links

Activation energy and collision theory often appear at lower secondary level (energy diagram, ignition, catalyst) and are deepened in upper secondary reaction kinetics. Depending on the curriculum this includes:

- energy diagram with activation energy and reaction enthalpy, exothermic and endothermic reactions
- ignition and activation in experiments (iron and sulfur, hydrogen pop test)
- collision theory: effective collisions, collision energy and orientation
- energy distribution of the particles and the 10-degree rule
- at advanced level: the Arrhenius equation, finding $E_A$ from data

## Ideas for teaching

- **Real experiment and simulation together:** Ignite iron and sulfur in a test tube (fume cupboard), then let students remove the burner too early in the simulation. Heat copper sulfate hydrate in a test tube and remove the burner – the colour change stops.
- **Safety:** Safety glasses. Iron and sulfur only in small amounts and in the fume cupboard (sulfur dioxide possible); pop test only with small volumes of gas in a test tube. Risk assessment according to the school's current rules.
- **Ball-and-hill model:** A ball has to be rolled over a hill before it can roll into the deeper valley. What happens with too little momentum?
- **Prediction:** Before triggering a collision, have students predict whether it will be effective and why.
- **Common misconceptions:**
  - "An exothermic reaction starts by itself." – Exothermic reactions often need an activation energy too; the iron–sulfur mixture lies unchanged without ignition.
  - "The activation energy is used up in the reaction." – It is released again on the way down; the overall balance is $\Delta_r H$.
  - "The larger the activation energy, the more energy is released." – $E_A$ and $\Delta_r H$ are independent.
  - "Every collision with enough energy leads to a reaction." – The orientation has to be right too.
  - "At a higher temperature all particles have enough energy." – Only a small fraction, but it grows strongly.
  - "Temperature lowers the activation energy." – $E_A$ stays the same; more particles reach it. Only a catalyst changes the path.
- **Further topics:** catalysis (a different reaction path with a lower activation energy), reaction rate and rate law, chemical equilibrium.
