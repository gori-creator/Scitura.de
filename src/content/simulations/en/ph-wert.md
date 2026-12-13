---
description: "pH value: measuring and calculating solutions of strong and weak acids and bases and salt solutions, universal indicator, pH meter, particle view, dilution series, autoprotolysis of water at different temperatures, practice tasks."
---

## What is it about?

Whether a solution is acidic, neutral or basic depends on how many **oxonium ions** H₃O⁺ (also called hydronium ions) and **hydroxide ions** OH⁻ it contains. The concentrations are often very small and span many powers of ten: from about 1 mol/L in concentrated acid to 10⁻¹⁴ mol/L in strong alkali. That is why we do not give the concentration itself but its negative logarithm:

$$\text{pH} = -\lg \frac{c(\text{H}_3\text{O}^+)}{\text{mol/L}} \qquad c(\text{H}_3\text{O}^+) = 10^{-\text{pH}}\ \text{mol/L}$$

**One step on the pH scale is a factor of 10.** A solution with pH 3 contains ten times as many H₃O⁺ ions as one with pH 4 and a hundred times as many as one with pH 5.

### Measuring a solution

In the **Measure a solution** view you choose a substance and its concentration. The slider shows lg(c₀): −1 means 0.1 mol/L, −2 means 0.01 mol/L. You see

- a **beaker with universal indicator** and a **pH meter** (macroscopic level),
- the **pH scale** with the reading and some everyday substances for comparison,
- in the card the concentrations, the pH and the school formula,
- a **particle view** with 12 particles of the dissolved substance (particle level).

| Substance | Type | Reaction with water |
|---|---|---|
| Hydrochloric acid HCl | strong acid | HCl + H₂O → H₃O⁺ + Cl⁻ (complete) |
| Acetic acid CH₃COOH | weak acid | CH₃COOH + H₂O ⇌ H₃O⁺ + CH₃COO⁻ |
| Ammonium chloride NH₄Cl | salt, weakly acidic | NH₄⁺ + H₂O ⇌ H₃O⁺ + NH₃ |
| Sodium acetate CH₃COONa | salt, weakly basic | CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻ |
| Ammonia NH₃ | weak base | NH₃ + H₂O ⇌ NH₄⁺ + OH⁻ |
| Sodium hydroxide NaOH | strong base | NaOH → Na⁺ + OH⁻ (complete) |

**Strong acids** give up their proton to water completely. Then c(H₃O⁺) = c₀ and

$$\text{pH} = -\lg c_0$$

Hydrochloric acid at 0.1 mol/L has pH 1, at 0.01 mol/L pH 2.

**Weak acids** react only to a small extent. Acetic acid at 0.1 mol/L has pH 2.88, not 1. Only about 1.3 % of the molecules have given up a proton – the particle view shows this. The law of mass action gives approximately

$$\text{pH} = \tfrac{1}{2} \cdot (\text{p}K_a - \lg c_0)$$

For acetic acid (pK_a = 4.75) with c₀ = 0.1 mol/L: pH = ½ · (4.75 + 1) = 2.875 ≈ 2.88.

**Bases** are calculated via pOH. Because of the autoprotolysis of water, at 25 °C

$$\text{pH} + \text{pOH} = 14$$

Sodium hydroxide at 0.01 mol/L: pOH = 2, pH = 12. Ammonia (pK_b = 14 − 9.25 = 4.75) at 0.1 mol/L: pOH = ½ · (4.75 + 1) = 2.88, pH = 11.12.

**Salt solutions** are not always neutral. In ammonium chloride NH₄⁺ is a weak acid, the solution is weakly acidic (pH 5.13 at 0.1 mol/L). In sodium acetate the acetate ion is a weak base (pH 8.87).

The simulation calculates the pH **exactly** (via the charge balance, including the ions from water). The school formula is shown below it. At low concentrations the card shows how far off the formula is.

### Dilution series

In the **Dilution series** view the solution is diluted 1 : 10 eight times in a row. The test tubes show the colour of the universal indicator, the graph the pH.

- **Strong acid:** each step raises the pH by 1 – c(H₃O⁺) becomes ten times smaller.
- **Weak acid:** each step raises the pH by only about ½. On dilution a larger fraction of the acid reacts with water.
- **Near pH 7:** the water itself supplies 10⁻⁷ mol/L H₃O⁺. The curve flattens and approaches 7. Hydrochloric acid at 10⁻⁸ mol/L has pH 6.98, not 8. **An acid never becomes basic by dilution.**

The dashed line shows what the school formula would predict. It crosses 7 – a sign that the formula no longer applies there.

### Water and temperature

Even pure water conducts electricity slightly. It contains ions from **autoprotolysis**:

$$2\ \text{H}_2\text{O} \rightleftharpoons \text{H}_3\text{O}^+ + \text{OH}^- \qquad K_W = c(\text{H}_3\text{O}^+) \cdot c(\text{OH}^-)$$

At 25 °C K_W ≈ 10⁻¹⁴ mol²/L², so c(H₃O⁺) = c(OH⁻) = 10⁻⁷ mol/L and pH = 7. There are about 550 million water molecules per H₃O⁺ ion.

Autoprotolysis is **endothermic**. On warming K_W becomes larger and the pH of pure water falls:

| ϑ | K_W in mol²/L² | pH (pure water) |
|---|---|---|
| 0 °C | 1.1 · 10⁻¹⁵ | 7.47 |
| 25 °C | 1.0 · 10⁻¹⁴ | 7.00 |
| 60 °C | 9.6 · 10⁻¹⁴ | 6.51 |
| 100 °C | 5.4 · 10⁻¹³ | 6.13 |

Hot water with pH 6.5 is still **neutral**, because c(H₃O⁺) = c(OH⁻). "Neutral" means equal amounts of H₃O⁺ and OH⁻ ions. Only at 25 °C does this coincide with pH 7.

### Limits of the simulation

- Concentrations are used instead of activities. Above about 0.1 mol/L the measured pH therefore differs slightly.
- The solutions are calculated at 25 °C; only the "Water and temperature" view changes the temperature.
- The universal indicator colours are typical values; each manufacturer has a slightly different colour scale.
- The pH values of everyday substances are typical values; real samples vary.
- The particle view shows only the dissolved substance, not the water. It shows proportions, not real numbers.

## Try it out

- [Hydrochloric acid](?mode=loesung&sub=hcl&lc=-1): Change the concentration in steps of 1. By how much does the pH change?
- [Acetic acid](?mode=loesung&sub=acetic&lc=-1): Compare with hydrochloric acid of the same concentration. How many particles have reacted?
- [Ammonia](?mode=loesung&sub=nh3&lc=-1): Calculate the pH via pOH and check.
- [Ammonium chloride](?mode=loesung&sub=nh4cl&lc=-1): Why is the solution of a salt acidic?
- [Sodium acetate](?mode=loesung&sub=naac&lc=-1): And why is this one basic?
- [Very dilute acid](?mode=loesung&sub=hcl&lc=-7): Compare the exact value with the school formula.
- [Diluting hydrochloric acid](?mode=verduennen&sub=hcl&lc=-1&n=0): Increase the number of steps up to 8.
- [Diluting acetic acid](?mode=verduennen&sub=acetic&lc=-1&n=3): How large is ΔpH per step?
- [Cold water](?mode=wasser&tc=0): Warm up to 100 °C. Is hot water acidic?
- [Practice](?mode=ueben&qn=1): Twelve kinds of task at basic and advanced level.

## Tasks

**1. Calculating pH.** Calculate the pH of hydrochloric acid with c = 0.001 mol/L and of sodium hydroxide solution with c = 0.001 mol/L. [Load task](?mode=loesung&sub=hcl&lc=-3&_hide=1)

<details>
<summary>Solution</summary>

Hydrochloric acid: c(H₃O⁺) = 10⁻³ mol/L, pH = 3. Sodium hydroxide: c(OH⁻) = 10⁻³ mol/L, pOH = 3, pH = 14 − 3 = 11.

</details>

**2. Factor 10.** Gastric juice has about pH 1.5, coffee about pH 5. How many times more H₃O⁺ ions does gastric juice contain? [Load task](?mode=loesung&sub=hcl&lc=-1.5&_hide=1)

<details>
<summary>Solution</summary>

Difference of 3.5 pH steps: 10^3.5 ≈ 3200 times as many H₃O⁺ ions.

</details>

**3. Strong and weak acid.** Hydrochloric acid and acetic acid both have c₀ = 0.1 mol/L. Explain why their pH values (1 and 2.88) differ. [Load task](?mode=loesung&sub=acetic&lc=-1&_hide=1)

<details>
<summary>Solution</summary>

HCl gives up its proton to water completely, c(H₃O⁺) = 0.1 mol/L. Acetic acid reacts only to about 1.3 % (equilibrium lies to the left, pK_a = 4.75): c(H₃O⁺) = 0.0013 mol/L, pH = 2.88.

</details>

**4. Diluting.** Hydrochloric acid with pH 2 is diluted 1000-fold. a) What is its pH then? b) A student thinks that after another 1000-fold dilution it has pH 8. Comment. [Load task](?mode=verduennen&sub=hcl&lc=-2&n=3&_hide=1)

<details>
<summary>Solution</summary>

a) pH 5. b) Wrong: at such low concentrations the water itself supplies more H₃O⁺ than the acid. The pH approaches 7 but stays below it (at 10⁻⁸ mol/L: pH 6.98). An acid never becomes basic by dilution.

</details>

**5. Weak base (advanced level).** Calculate the pH of an ammonia solution with c₀ = 0.01 mol/L (pK_b = 4.75). What percentage of the NH₃ molecules have reacted? [Load task](?mode=loesung&sub=nh3&lc=-2&_hide=1)

<details>
<summary>Solution</summary>

pOH = ½ · (4.75 + 2) = 3.38, pH = 10.62. c(OH⁻) = 10⁻³·³⁸ = 4.2 · 10⁻⁴ mol/L; fraction 4.2 · 10⁻⁴ / 0.01 = 4.2 %.

</details>

**6. Hot water (advanced level).** At 60 °C K_W = 9.6 · 10⁻¹⁴ mol²/L². Calculate the pH of pure water and decide whether it is acidic. [Load task](?mode=wasser&tc=60&_hide=1)

<details>
<summary>Solution</summary>

c(H₃O⁺) = √(9.6 · 10⁻¹⁴) mol/L = 3.1 · 10⁻⁷ mol/L, pH = 6.51. The water is not acidic but neutral: c(H₃O⁺) = c(OH⁻).

</details>

## Ideas for teaching

- **Start with household substances:** test lemon juice, vinegar, mineral water, soap solution and cleaner with universal indicator and place them on the scale of the simulation.
- **Understanding the logarithm:** prepare a dilution series of hydrochloric acid (1 mL each to 10 mL) in a test-tube rack and compare with the "Dilution series" view. Students see: diluted ten times, pH + 1.
- **Strong versus weak:** measure hydrochloric acid and acetic acid of the same concentration with a pH meter. The particle view shows why the values differ.
- **Misconception "neutral = pH 7":** use the "Water and temperature" view to clarify that neutral means c(H₃O⁺) = c(OH⁻).
- **Misconception "dilution makes an acid basic":** show with the dilution series up to 8 steps.
- **Further:** acid strength and protolysis, buffers, acid–base titration.
