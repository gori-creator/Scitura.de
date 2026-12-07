---
description: "Le Chatelier's principle: disturbing a chemical equilibrium through concentration, pressure and temperature, comparing Q and K, gas syringe with particle view, van ’t Hoff equation, ammonia synthesis, practice tasks."
---

## What is it about?

A chemical equilibrium is stable – as long as nobody changes anything. If you add a substance, compress a gas or heat the system, it is no longer at equilibrium. It then reacts until it is at equilibrium again. In 1884 Henry Le Chatelier described which way this happens:

> If a **constraint** is applied to a system at equilibrium, the equilibrium shifts so that the effect of the constraint is **reduced**.

"Constraint" means: concentration, pressure or temperature is changed from outside. The system **counteracts** – it partly uses up an added substance, partly replaces a removed one, reduces an increased pressure or consumes supplied heat.

Important: the system **never fully** cancels the constraint. If you add Fe³⁺, there is still more Fe³⁺ at the end than before – just less than you added.

### Changing concentration

The classic school experiment is the **iron(III) thiocyanate equilibrium**:

$$\text{Fe}^{3+}(aq) + \text{SCN}^-(aq) \rightleftharpoons [\text{Fe(SCN)}]^{2+}(aq)$$

The complex [Fe(SCN)]²⁺ is blood red, the two ions are almost colourless. So the colour directly shows the position of equilibrium.

| Disturbance | What happens to Q? | Response | Colour |
|---|---|---|---|
| Add Fe³⁺ or SCN⁻ | Q becomes smaller than K | to the right | deeper red |
| Remove Fe³⁺ (bind it with fluoride or phosphate) | Q becomes larger than K | to the left | paler |
| Add complex | Q becomes larger than K | to the left | first darker, then slightly paler |
| Dilute with water | Q doubles | to the left | paler than dilution alone explains |

The law of mass action shows **why**. Adding Fe³⁺ makes the denominator of

$$Q = \frac{c([\text{Fe(SCN)}]^{2+})}{c(\text{Fe}^{3+}) \cdot c(\text{SCN}^-)}$$

larger, so Q becomes smaller than K. The forward reaction runs faster than the back reaction until Q equals K again. **K itself does not change.**

In **Concentration** mode the simulation shows the concentrations and the rates over time. At the moment of the disturbance one concentration jumps; afterwards all curves approach a new equilibrium. Below you can see: right after the addition v(forward) is larger than v(back); at the end both are equal again. You can apply up to five disturbances in a row.

**Worked example** (K_c = 300 L/mol, 5 mmol/L each of Fe³⁺ and SCN⁻ at the start): at equilibrium there are 2.26 mmol/L of complex. After adding 2.5 mmol/L of Fe³⁺, Q = 157 < 300. At the new equilibrium there are 2.9 mmol/L of complex.

**Dilution:** all concentrations are halved. There is one concentration in the numerator and two in the denominator – Q doubles to 600. The system shifts to the side with **more dissolved particles** (left). Instead of 1.13 mmol/L (half), only 0.83 mmol/L of complex remain. In esterification (same number of particles on both sides), diluting with an inert solvent shifts nothing.

**Removing a product** is the most important trick in industry: in esterification the water is removed, in lime burning CO₂ escapes, in the Haber–Bosch process ammonia is condensed out. Equilibrium keeps re-establishing itself, and in the end almost everything reacts.

### Changing pressure

Pressure only affects equilibria involving **gases**, and only if the **number of gas particles** changes. An example is brown nitrogen dioxide:

$$\text{N}_2\text{O}_4(g) \rightleftharpoons 2\ \text{NO}_2(g) \qquad K_c = 4.6 \cdot 10^{-3}\ \text{mol/L (25 °C)}$$

There is one gas particle on the left and two on the right. Pushing in the plunger of a **gas syringe** causes two steps:

1. **At once:** the gas is simply compressed. All concentrations double, the gas looks darker, the pressure doubles.
2. **Then:** Q = c²(NO₂)/c(N₂O₄) has doubled and is larger than K. Some NO₂ combines to N₂O₄. Since two particles become one, **the pressure falls a little again**. The gas becomes slightly paler again.

With 3 mmol of N₂O₄ in the gas syringe: at 100 mL, 17.8 % is dissociated and the pressure is 0.875 bar. Compressing to 50 mL raises the pressure at once to 1.75 bar, then it falls to 1.68 bar; only 12.9 % is dissociated.

In **Pressure** mode the particles in the gas syringe are drawn (1 particle in the picture = 0.1 mmol). You can see NO₂ particles combine to N₂O₄.

**Counter-example hydrogen iodide:** for H₂ + I₂ ⇌ 2 HI there are two gas particles on each side. Pressure shifts nothing. The violet colour of iodine vapour still gets darker on compression – because the same amount of iodine is in less space, not because more iodine forms.

Rule of thumb: **higher pressure → shift to the side with fewer gas particles.** Solids and liquids do not count. An inert gas (e.g. argon) at constant volume raises the total pressure but changes no concentration – so it shifts nothing.

### Changing temperature

Temperature is different from the other two: it **changes K**. Think of heat as a substance that is "formed" in the exothermic direction:

- **Heating** favours the **endothermic** direction (it consumes heat).
- **Cooling** favours the **exothermic** direction (it releases heat).

N₂O₄ → 2 NO₂ is endothermic (ΔH = +57.2 kJ/mol). In an ice bath the gas becomes almost colourless, in hot water dark brown. In the flask with 3 mmol in 100 mL, only 6.6 % is dissociated at 0 °C, 17.8 % at 25 °C, 38 % at 50 °C and 83 % at 100 °C.

How much K changes is described by the **van ’t Hoff equation** (ΔH assumed constant):

$$\ln\frac{K_2}{K_1} = -\frac{\Delta H}{R}\left(\frac{1}{T_2} - \frac{1}{T_1}\right)$$

For N₂O₄ from 25 °C to 50 °C: ln(K₂/K₁) = −57,200 / 8.314 · (1/323 − 1/298) = 1.79, so K₂ = 4.6 · 10⁻³ · 6.0 = 0.027 mol/L.

In **Temperature** mode you see the product fraction and lg K against temperature. For the **model A ⇌ B** you can choose ΔH freely: with ΔH > 0 the curves rise with temperature, with ΔH < 0 they fall, with ΔH = 0 they stay flat.

### Ammonia synthesis: temperature and pressure together

N₂ + 3 H₂ ⇌ 2 NH₃ is exothermic (ΔH = −91.8 kJ/mol), and four gas particles become two. According to Le Chatelier, **low temperature** and **high pressure** would be good. At 200 bar the equilibrium gas contains about 87 % ammonia at 200 °C but only 36 % at 450 °C. Still, the process runs at about 450 °C – otherwise the reaction would be far too slow, even with a catalyst. It is a **compromise between position and rate**. More on this in the simulation on the Haber–Bosch process.

### And the catalyst?

A catalyst speeds up forward and back reaction equally. It is **not a constraint**: equilibrium is reached faster, but its position is the same.

### Overview

| Constraint | Response | K |
|---|---|---|
| Add reactant / remove product | to the right | stays |
| Add product / remove reactant | to the left | stays |
| Increase pressure (reduce volume) | to the side with fewer gas particles | stays |
| Heating | in the endothermic direction | changes |
| Cooling | in the exothermic direction | changes |
| Catalyst | no shift | stays |

### Limits of the simulation

- The value K_c ≈ 300 L/mol for iron(III) thiocyanate is an average; depending on ionic strength the literature gives about 100 to 1000 L/mol. The direction of the shift does not depend on it.
- Time is model time; the rate laws are written as for elementary reactions.
- In the gas syringe the temperature stays constant. In reality the gas briefly warms up when compressed quickly.
- The temperature curves assume ΔH (and for ammonia ΔS) to be constant; for ammonia the ideal gas law is used, which is only approximately true at 200 bar.
- Le Chatelier's principle predicts the **direction**, not how far the equilibrium shifts. For that you need the law of mass action.

## Try it out

- [Add Fe³⁺](?mode=konz&cs=thio&st=addR&amt=50): Tap "Disturb". Compare the colour with the reference tube. Is there more or less Fe³⁺ at the end than before?
- [Remove Fe³⁺](?mode=konz&cs=thio&st=remR&amt=50): What happens to the red colour?
- [Dilute](?mode=konz&cs=thio&st=dil): Is the concentration of the complex exactly halved?
- [Add complex](?mode=konz&cs=thio&st=addP&amt=50): How do v(forward) and v(back) behave after the addition?
- [Ester: remove water](?mode=konz&cs=ester&st=remP&amt=80): Disturb several times in a row. How much ester forms in the end?
- [Dilute ester](?mode=konz&cs=ester&st=dil): Why does nothing shift here?
- [Gas syringe](?mode=druck&gs=no2&vol=100): Move the slider to 50 mL. Watch the pressure right after and after adjusting.
- [Pull out the plunger](?mode=druck&gs=no2&vol=30): Increase the volume. Which way does the system respond?
- [Hydrogen iodide](?mode=druck&gs=hi&vol=100): Change the volume. Why does the conversion stay the same?
- [NO₂ in an ice bath](?mode=temp&ts=no2&tc=0): Warm it slowly to 100 °C.
- [Ammonia](?mode=temp&ts=nh3&tn=450&pb=200): Change temperature and pressure. Which conditions give a lot of ammonia?
- [Model with ΔH](?mode=temp&ts=model&dh=-40&tc=25): Change the sign of ΔH. What happens to the curves?
- [Practice](?mode=ueben&qn=1): Twelve kinds of tasks at basic and advanced level.

## Tasks

**1. Concentration.** Potassium thiocyanate is added to a red solution with Fe³⁺ + SCN⁻ ⇌ [Fe(SCN)]²⁺. How does the colour change? Explain with Le Chatelier's principle and with Q. [Load task](?mode=konz&cs=thio&st=addR&amt=50&_hide=1)

<details>
<summary>Solution</summary>

SCN⁻ is a reactant. After the addition the denominator of Q is larger, Q < K. The system partly uses up the excess: more complex forms, the solution turns a deeper red. K stays the same.

</details>

**2. Pressure.** Predict for each reaction which way the equilibrium shifts when pressure is increased: a) N₂ + 3 H₂ ⇌ 2 NH₃, b) N₂O₄ ⇌ 2 NO₂, c) H₂ + I₂ ⇌ 2 HI, d) CaCO₃(s) ⇌ CaO(s) + CO₂(g). [Load task](?mode=druck&gs=no2&vol=100&_hide=1)

<details>
<summary>Solution</summary>

To the side with fewer gas particles: a) right (4 gas particles on the left, 2 on the right), b) left (1 on the left, 2 on the right), c) no shift (2 and 2), d) left (only CO₂ is a gas).

</details>

**3. Temperature.** 2 SO₂ + O₂ ⇌ 2 SO₃ is exothermic (ΔH = −197.8 kJ/mol). How do K and the yield of SO₃ change on heating? Why is the process still run at about 450 °C? [Load task](?mode=temp&ts=model&dh=-60&tc=25&_hide=1)

<details>
<summary>Solution</summary>

Heating favours the endothermic back reaction: K decreases, the yield falls. At low temperature, however, the reaction would be too slow even with a catalyst (V₂O₅). 450 °C is a compromise between position and rate.

</details>

**4. Gas syringe.** In a gas syringe with a brown NO₂/N₂O₄ mixture the volume is quickly halved. Describe what you see in the colour and explain both steps. [Load task](?mode=druck&gs=no2&vol=100&_hide=1)

<details>
<summary>Solution</summary>

First the gas gets darker: the same amount of NO₂ is in half the space (concentration doubled). Then it becomes slightly paler: Q = c²(NO₂)/c(N₂O₄) has doubled, Q > K, some NO₂ reacts to N₂O₄. Since the number of gas particles decreases, the pressure falls a little as well. It does not get as pale as before.

</details>

**5. New equilibrium (advanced).** In esterification (K_c = 4), 1 L contains ⅓ mol each of acid and alcohol and ⅔ mol each of ester and water. 1 mol of acid is added. Calculate the amount of ester at the new equilibrium. [Load task](?mode=konz&cs=ester&st=addR&amt=100&_hide=1)

<details>
<summary>Solution</summary>

x more mol react: (⅔ + x)² / ((4/3 − x)(⅓ − x)) = 4. Rearranged: 3x² − 8x + 4/3 = 0, so x = (8 − √48) / 6 = 0.179 mol. Ester: 0.667 + 0.179 = 0.846 mol. Only 0.155 mol of alcohol is left.

</details>

**6. Van ’t Hoff (advanced).** For N₂O₄ ⇌ 2 NO₂, K_c(298 K) = 4.6 · 10⁻³ mol/L and ΔH = +57.2 kJ/mol. Calculate K_c at 0 °C. [Load task](?mode=temp&ts=no2&tc=0&_hide=1)

<details>
<summary>Solution</summary>

ln(K₂/K₁) = −57,200 / 8.314 · (1/273 − 1/298) = −2.11. K₂ = 4.6 · 10⁻³ · e^(−2.11) = 5.6 · 10⁻⁴ mol/L. On cooling K decreases, the equilibrium lies further to the left (colourless).

</details>

## Ideas for teaching

- **Row of test tubes:** Divide a dilute iron(III) thiocyanate solution between five test tubes; one stays as reference, the others get FeCl₃, KSCN, NaF (or sodium phosphate) and water. Students predict the colour first and then check with the simulation what Q does.
- **Gas syringe with NO₂:** The experiment belongs in the fume cupboard (NO₂ is toxic). Show it as a video or teacher demonstration and explain it with the particle view of the simulation: first darker, then slightly paler again.
- **NO₂ ampoules in ice and hot water:** The temperature effect is striking and safe as long as the ampoules stay sealed.
- **Misconception "the system undoes the constraint":** Use the concentrations to show that at the end there is still more of the added substance than before.
- **Test the principle instead of memorising it:** Students justify every prediction with Q and K as well. Then they see why temperature is different (K changes) and why argon shifts nothing.
- **Next:** Haber–Bosch process (compromise between position and rate), solubility equilibria (common-ion effect), acid–base equilibria and buffers.
