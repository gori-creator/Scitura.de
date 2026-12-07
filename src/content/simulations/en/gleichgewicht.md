---
description: "Chemical equilibrium: dynamic equilibrium in the particle model and in the siphon experiment, forward and back reaction, law of mass action, K_c and reaction quotient Q, catalyst, practice tasks."
---

## What is it about?

Many reactions do not go to completion. If you mix acetic acid and ethanol, ethyl acetate and water form – but even after days some acid and alcohol are left. Conversely, the ester partly splits back into acid and alcohol with water. Both reactions run side by side:

$$\text{CH}_3\text{COOH} + \text{C}_2\text{H}_5\text{OH} \rightleftharpoons \text{CH}_3\text{COOC}_2\text{H}_5 + \text{H}_2\text{O}$$

The double arrow ⇌ means: the **forward reaction** (to the right) and the **back reaction** (to the left) happen at the same time. After a while the concentrations stop changing. The system is in **chemical equilibrium**.

### Features of chemical equilibrium

- **Closed system:** No substance is added or lost (for gases: a sealed vessel).
- **Concentrations stay constant** – from outside, no change can be seen.
- **Dynamic:** The reactions do not stop. Forward and back reaction run equally fast: v(forward) = v(back). Each second, as many product particles form as break down.
- **Reachable from both sides:** Whether you start with the reactants or with the products – at the same temperature and amount of substance, the same composition is reached.
- **Equilibrium does not mean "half and half":** At equilibrium the concentrations of reactants and products are usually different.

### The particle model

In **Particles** mode, particles A, B, C and D fly around in a box. When an A meets a B, a pair C + D forms with a certain chance (forward reaction). When a C meets a D, A + B can form again (back reaction). At the start there are only A and B: only forward reactions happen. The more C and D form, the more often they meet – the back reaction becomes more frequent, the forward reaction less frequent. Finally the numbers just fluctuate around an average. The two counters "forward reactions per s" and "back reactions per s" are then equal on average.

With few particles the numbers fluctuate noticeably. A real test tube holds about 10²³ particles – there the fluctuations average out and the concentrations appear completely constant.

### The siphon experiment

A well-known model experiment: two measuring cylinders, one with 100 mL of water, the other empty. Dip a glass tube into each one down to the bottom, close it at the top with a finger and transfer the water into the **other** cylinder – both tubes at the same time. Repeat this round after round.

- The water stands for the amount of substance, the cylinders for the reactant and product side.
- The amount in the tube depends on how much water is in the cylinder – just as the rate of a reaction depends on concentration.
- A wider tube means a faster reaction (larger rate constant).

A tube takes the fraction f = (d_tube / d_cylinder)² of the water. With 12 mm in a 40 mm cylinder that is 9 %. In the end both tubes carry the same amount:

$$f_A \cdot V_A = f_B \cdot V_B \quad\Rightarrow\quad \frac{V_B}{V_A} = \frac{f_A}{f_B}$$

The ratio of the water volumes is a **constant of the model** – no matter which cylinder was full at the start. Yet water is still carried in every round: the equilibrium is dynamic.

### Forward and back reaction over time

In **Over time** mode you see the concentrations at the top and the rates at the bottom. For esterification (simplified):

$$v_\text{forward} = k_\text{forward} \cdot c(\text{acid}) \cdot c(\text{alcohol}) \qquad v_\text{back} = k_\text{back} \cdot c(\text{ester}) \cdot c(\text{water})$$

The forward reaction starts fast and slows down because the reactants are used up. The back reaction starts at zero and speeds up. Where the two curves meet, equilibrium is reached. If you also start from the right (dashed curves), the concentrations approach **the same** values.

### The law of mass action

Setting v(forward) = v(back) at equilibrium and rearranging gives

$$\frac{c(\text{ester}) \cdot c(\text{water})}{c(\text{acid}) \cdot c(\text{alcohol})} = \frac{k_\text{forward}}{k_\text{back}} = K_c$$

This is the **law of mass action** (Guldberg and Waage, 1864). In general, for a A + b B ⇌ c C + d D:

$$K_c = \frac{c^c(\text{C}) \cdot c^d(\text{D})}{c^a(\text{A}) \cdot c^b(\text{B})}$$

- **Products** go in the numerator, **reactants** in the denominator.
- The **coefficients** become **exponents**: for H₂ + I₂ ⇌ 2 HI, c²(HI) is in the numerator.
- Only the concentrations **at equilibrium** count.
- K_c depends on **temperature**, but not on the starting concentrations.

The derivation via the rates is strictly valid only for elementary reactions. The law of mass action itself holds in general; it follows from thermodynamics (see the simulation on Gibbs free energy).

**Unit of K_c:** It depends on Δν, the difference of the coefficients (products minus reactants). For esterification and for HI, Δν = 0: K_c has no unit. For N₂O₄ ⇌ 2 NO₂, Δν = 1: K_c in mol/L.

### What does K_c say about the position?

| K_c | Position of equilibrium | Example |
|---|---|---|
| very large (> 10⁴) | almost only products, reaction practically complete | oxyhydrogen to water |
| around 1 | reactants and products in similar amounts | esterification (K_c = 4) |
| very small (< 10⁻⁴) | almost only reactants | decomposition of water at room temperature |

In esterification (K_c = 4), 1 mol each of acid and alcohol give ⅔ mol of ester at equilibrium. Berthelot and Péan de Saint-Gilles found this as early as 1862.

### Reaction quotient Q: which way does the reaction go?

If you put **any** concentrations (not just those at equilibrium) into the fraction of the law of mass action, you get the **reaction quotient Q**. Comparing it with K_c tells you what happens:

- **Q < K:** Too little product. The forward reaction dominates, Q grows to K.
- **Q > K:** Too much product. The back reaction dominates, Q falls to K.
- **Q = K:** Equilibrium.

In **Law of mass action** mode, a scale shows where Q lies at the start and at equilibrium. Record several experiments with different starting values in the table: the equilibrium concentrations differ every time, the value of K_c stays the same.

### Increasing the yield

With an **excess** of one reactant, more of the other one is converted. With four times as much alcohol as acid, the ester yield rises from 67 % to about 93 % (relative to the acid). In industry a product is often removed as well (e.g. by distilling off water) – then equilibrium keeps re-establishing itself. More on this in the simulation on Le Chatelier's principle.

### The catalyst

A catalyst lowers the activation energy – for forward **and** back reaction alike. Both get faster by the same factor, K = k(forward)/k(back) stays the same. Equilibrium is reached **faster**, but its position does **not change**. For esterification, sulfuric acid is used as a catalyst.

### Examples with colour

- **Hydrogen iodide:** H₂ + I₂ ⇌ 2 HI. Iodine vapour is violet, the other gases are colourless. The colour fades but stays visible: some I₂ is always left. Max Bodenstein measured this equilibrium very accurately around 1895; at 425 °C, K_c ≈ 54.
- **Nitrogen dioxide:** N₂O₄ ⇌ 2 NO₂. NO₂ is brown, N₂O₄ colourless. At 25 °C, K_c = 4.6 · 10⁻³ mol/L. The more dilute the gas, the larger the dissociated fraction.

### Limits of the simulation

- The particles in the particle model are points without mass; the reaction is simplified to "meeting + chance".
- In the time course the time is model time. Real esterifications without a catalyst take days, HI formation at 425 °C minutes to hours.
- The rate laws are written as for elementary reactions. Many real reactions run via several steps.
- At higher concentrations the law of mass action with concentrations is only approximate (more precisely: with activities).
- The temperature is fixed; how K changes with temperature is shown in the simulation on Le Chatelier's principle.

## Try it out

- [Dynamic equilibrium](?mode=teilchen&na=40&nc=0&pf=0.6&pr=0.2): Watch the counters for forward and back reactions. When are they about equal?
- [Start from the right](?mode=teilchen&na=0&nc=40&pf=0.6&pr=0.2): At the start there are only C and D. Where do the numbers settle?
- [Equal chances](?mode=teilchen&na=40&nc=0&pf=0.4&pr=0.4): Equal reaction chances forward and back – how many A are left?
- [Siphon](?mode=modell&da=12&db=8&sv=a): How much water ends up in each cylinder? Does this change if cylinder B is full at the start?
- [Tubes of equal width](?mode=modell&da=10&db=10&sv=a): What happens if both tubes are equally wide?
- [Esterification from both sides](?mode=verlauf&rx=ester&both=1&cat=0): Do the solid and the dashed curves approach the same values?
- [Catalyst](?mode=verlauf&rx=ester&both=0&cat=1): Switch the catalyst off and on. What changes, what does not?
- [Hydrogen iodide](?mode=verlauf&rx=hi&both=1&cat=0): Watch the colour in the two flasks.
- [Nitrogen dioxide](?mode=verlauf&rx=no2&both=1&cat=0): Why is the NO₂ curve so low in comparison?
- [K_c stays the same](?mode=mwg&rx=ester&a=50&b=50&c=0&d=0): Record the experiment, change the starting values and record again. Compare the last column.
- [Excess alcohol](?mode=mwg&rx=ester&a=25&b=100&c=0&d=0): What percentage of the acid turns into ester?
- [Diluting NO₂](?mode=mwg&rx=no2&a=50&b=0&c=0&d=0): Reduce the starting concentration. How does the dissociated fraction change?
- [Model reaction](?mode=mwg&rx=model&k=1&a=50&b=50&c=0&d=0): Change K. From which K are there more products than reactants?
- [Practice](?mode=ueben&qn=1): Twelve kinds of tasks at basic and advanced level.

## Tasks

**1. Features.** Name four features of a chemical equilibrium. Explain why it is called "dynamic". [Load task](?mode=teilchen&na=40&nc=0&pf=0.6&pr=0.2&_hide=1)

<details>
<summary>Solution</summary>

Closed system; concentrations stay constant; forward and back reaction run equally fast; reachable from both sides. "Dynamic" because the reactions do not stop: in the particle model, particles keep reacting, just equally often in both directions.

</details>

**2. Setting up the law of mass action.** Write the law of mass action for H₂(g) + I₂(g) ⇌ 2 HI(g). What is the unit of K_c? [Load task](?mode=mwg&rx=hi&a=50&b=50&c=0&_hide=1)

<details>
<summary>Solution</summary>

K_c = c²(HI) / (c(H₂) · c(I₂)). Unit: (mol/L)² / (mol/L)² – K_c has no unit (Δν = 2 − 2 = 0).

</details>

**3. Calculating K_c.** In esterification, the equilibrium concentrations are c(acid) = c(alcohol) = 0.333 mol/L and c(ester) = c(water) = 0.667 mol/L. Calculate K_c. [Load task](?mode=mwg&rx=ester&a=50&b=50&c=0&d=0&_hide=1)

<details>
<summary>Solution</summary>

K_c = 0.667 · 0.667 / (0.333 · 0.333) = 0.445 / 0.111 = 4.0.

</details>

**4. Siphon.** Cylinder A (inner ⌀ 40 mm) holds a 12 mm tube, cylinder B an 8 mm tube. At the start, 100 mL are in A. Calculate the water volumes at equilibrium. What corresponds to the equilibrium constant in the model? [Load task](?mode=modell&da=12&db=8&sv=a&_hide=1)

<details>
<summary>Solution</summary>

f_A = (12/40)² = 0.09; f_B = (8/40)² = 0.04. At equilibrium 0.09 · V_A = 0.04 · V_B with V_A + V_B = 100 mL: V_A = 100 · 0.04 / 0.13 = 30.8 mL, V_B = 69.2 mL. The ratio V_B / V_A = f_A / f_B = 2.25 corresponds to K – it depends only on the tubes (the "rate constants"), not on the starting state.

</details>

**5. Yield (advanced).** 0.5 mol of acetic acid and 2 mol of ethanol are mixed in 1 L (K_c = 4). Calculate the amount of ester at equilibrium and the yield relative to the acid. [Load task](?mode=mwg&rx=ester&a=25&b=100&c=0&d=0&_hide=1)

<details>
<summary>Solution</summary>

x² / ((0.5 − x)(2 − x)) = 4 → x² = 4 · (1 − 2.5x + x²) → 3x² − 10x + 4 = 0 → x = (10 − √52) / 6 = 0.465 mol (the second solution 2.87 is larger than 0.5 and is discarded). Yield 0.465 / 0.5 = 93 % (instead of 67 % at 1 : 1).

</details>

**6. Dissociation of N₂O₄ (advanced).** 1 L initially holds 0.05 mol of N₂O₄. K_c(N₂O₄ ⇌ 2 NO₂) = 4.6 · 10⁻³ mol/L. Calculate the equilibrium concentrations and the fraction of N₂O₄ that has dissociated. [Load task](?mode=mwg&rx=no2&a=50&b=0&c=0&d=0&_hide=1)

<details>
<summary>Solution</summary>

x mol/L of N₂O₄ dissociate, forming 2x NO₂: (2x)² / (0.05 − x) = 0.0046 → 4x² + 0.0046x − 0.00023 = 0 → x = 0.00703. c(NO₂) = 0.0141 mol/L, c(N₂O₄) = 0.0430 mol/L. The dissociated fraction is 0.00703 / 0.05 = 14 %.

</details>

## Ideas for teaching

- **Start with the siphon:** First do the experiment for real with two measuring cylinders (ideally in groups with different tubes), record the values in a table, then compare with the simulation. The question "Why doesn't cylinder A run empty?" leads straight to dynamic equilibrium.
- **Critique the model:** What is good about the siphon model, what is wrong? (Good: dependence on amount, dynamic. Wrong: rounds instead of simultaneous reactions, water is not a substance that is transformed.)
- **Counting particles:** Students note the number of C particles every 10 seconds and draw a graph. Repeat with "Start from the right".
- **Jigsaw on the law of mass action:** Each group records an experiment with different starting values in Law of mass action mode. Collect on the board: the concentrations differ, the quotient is always 4.
- **Hydrogen iodide as history:** Bodenstein's measurements show how to demonstrate an equilibrium from both sides – at the same temperature the same colour results.
- **Next:** Disturbing the equilibrium with Le Chatelier's principle, industrial use in the Haber–Bosch process, link to ΔG° in Gibbs free energy.
