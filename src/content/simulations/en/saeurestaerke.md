---
description: "Acid strength and protolysis: proton transfer according to Brønsted with conjugate acid–base pairs, ampholytes, pK_a ladder with pK_b, position of protolysis equilibria, degree of protolysis and Ostwald’s dilution law, practice tasks."
---

## What is it about?

According to **Brønsted**, an **acid** is a particle that can give up a proton (H⁺) – a **proton donor**. A **base** is a particle that can accept a proton – a **proton acceptor**. An acid–base reaction is therefore a **proton transfer**, which is why it is also called **protolysis**.

When an acid gives up its proton, it turns into a base: its **conjugate base**. The two form a **conjugate acid–base pair**:

$$\text{HA} \rightleftharpoons \text{H}^+ + \text{A}^-$$

A proton cannot fly around freely, though. It always needs a taker. Every protolysis therefore involves **two** acid–base pairs:

$$\underbrace{\text{HCl}}_{\text{acid 1}} + \underbrace{\text{H}_2\text{O}}_{\text{base 2}} \rightarrow \underbrace{\text{Cl}^-}_{\text{base 1}} + \underbrace{\text{H}_3\text{O}^+}_{\text{acid 2}}$$

### Proton transfer

In **Proton transfer** mode you choose a reaction. The animation shows the proton moving from the acid to the base. Particles of one pair share a colour: pair 1 blue, pair 2 red. Below it is the reaction equation with brackets for both pairs. The card on the right gives the pK_a values of both acids and the position of the equilibrium.

| Reaction | Acid 1 | Base 2 | lg K | Equilibrium |
|---|---|---|---|---|
| Hydrogen chloride in water | HCl | H₂O | 6 | far right |
| Acetic acid in water | CH₃COOH | H₂O | −4.75 | left |
| Ammonia in water | H₂O | NH₃ | −4.75 | left |
| Autoprotolysis | H₂O | H₂O | −14 | very far left |
| Hydrogen carbonate as a base | H₂O | HCO₃⁻ | −7.65 | left |
| HCl and NH₃ as gases | HCl | NH₃ | 15.25 | right |

Water acts as a base towards HCl and as an acid towards NH₃. Particles that can do both are called **ampholytes**. HCO₃⁻ is an ampholyte too. The last reaction shows that acid–base reactions do not need water: gaseous HCl and NH₃ form white smoke of solid ammonium chloride.

### How strong is an acid?

The law of mass action applies to the reaction of an acid HA with water. The concentration of water hardly changes, so it is included in the **acid constant** K_a:

$$K_a = \frac{c(\text{H}_3\text{O}^+) \cdot c(\text{A}^-)}{c(\text{HA})} \qquad \text{p}K_a = -\lg \frac{K_a}{\text{mol/L}}$$

**The smaller the pK_a, the stronger the acid.** A difference of 1 in pK_a means a factor of 10 in K_a.

The conjugate base has a base constant K_b. At 25 °C

$$\text{p}K_a + \text{p}K_b = 14$$

**The stronger an acid, the weaker its conjugate base.** Cl⁻ is practically no base at all, while CO₃²⁻ is a fairly strong one.

### pK_a ladder

**pK_a ladder** mode shows 13 acid–base pairs ordered by increasing pK_a from top to bottom. The acid is on the left, its conjugate base on the right. Select a pair: the card shows K_a, pK_b, a rough classification and the pH of a 0.1 mol/L solution.

The ladder lets you predict how two pairs react with each other:

- **The equilibrium always lies on the side of the weaker acid** (larger pK_a).
- The equilibrium constant is lg K = pK_a(acid 2) − pK_a(acid 1).
- An acid therefore reacts largely with any base that is **further down** the ladder.

**Levelling effect:** acids with pK_a < 0 (HCl, HNO₃, the first step of H₂SO₄) are stronger than H₃O⁺. In water they give up their proton completely. The strongest acid that can exist in water is therefore H₃O⁺, and all very strong acids look equally strong in water. Their differences only show in other solvents.

Note on H₃O⁺ and H₂O: the ladder uses the values 0 and 14 that are common today. Older books use −1.74 and 15.74. Both are in use; what matters is which one your book uses.

### Protolysis equilibrium

In **Protolysis equilibrium** mode you compare two acids at the same concentration. The plot shows the **degree of protolysis** α against lg c₀:

$$\alpha = \frac{c(\text{A}^-)}{c_0}$$

Below it is a particle view with 10 acid particles per solution. In hydrochloric acid (α = 100 %) all of them have become Cl⁻ and H₃O⁺. In 0.1 mol/L acetic acid (α = 1.3 %) not a single particle in the picture is protolysed.

The degree of protolysis follows **Ostwald’s dilution law**:

$$K_a = \frac{\alpha^2 \cdot c_0}{1 - \alpha} \qquad \text{for } \alpha \ll 1: \quad \alpha \approx \sqrt{\frac{K_a}{c_0}}$$

**Dilution raises the degree of protolysis.** Diluted a hundredfold, α becomes about ten times larger. Acetic acid at 10⁻⁴ mol/L is already 34 % protolysed. The approximation gives 42 % there and no longer works – it only holds while α is small.

### Limits of the simulation

- The calculation uses concentrations instead of activities, at 25 °C.
- The degree of protolysis in the plot is calculated exactly, including the autoprotolysis of water. At very low concentrations it therefore differs slightly from Ostwald’s law.
- The pK_a values of very strong acids (HCl −7, H₂SO₄ −3, HNO₃ −1.37; values from the IQB formula collection) are estimates; tables give other numbers as well.
- H₂SO₄ and H₃PO₄ give up several protons. The ladder only shows the first step.
- The classification "strong", "weak" is a rough rule of thumb; books draw the limits differently.
- The particle view shows proportions, not real numbers, and no water.

## Try it

- [HCl in water](?mode=bronsted&rx=hcl): Which particle is acid 1, which is base 2? Which pairs belong together?
- [Ammonia in water](?mode=bronsted&rx=nh3): Here water is the acid. Compare with the HCl reaction.
- [Autoprotolysis](?mode=bronsted&rx=water): Two water molecules react with each other. How is lg K related to K_w?
- [HCl and NH₃ as gases](?mode=bronsted&rx=gas): Do acids need water?
- [pK_a ladder](?mode=leiter&ac=acetic): Find a base that acetic acid reacts with largely.
- [Carbonic acid](?mode=leiter&ac=h2co3): How strong is the conjugate base HCO₃⁻?
- [Hydrochloric versus acetic acid](?mode=gleichgewicht&a1=hcl&a2=acetic&lc=-1): Dilute step by step. How does α change?
- [Formic acid versus hydrogen cyanide](?mode=gleichgewicht&a1=formic&a2=hcn&lc=-1): Both are weak – but how different?
- [Dilute acetic acid](?mode=gleichgewicht&a1=hcl&a2=acetic&lc=-4): Compare the exact value and the approximation.
- [Practice](?mode=ueben&qn=1): Twelve kinds of task at basic and advanced level.

## Tasks

**1. Find the pairs.** For the reaction NH₃ + H₂O ⇌ NH₄⁺ + OH⁻, give both acid–base pairs and name acid 1 and base 2. [Load task](?mode=bronsted&rx=nh3&_hide=1)

<details>
<summary>Solution</summary>

Acid 1 is H₂O (gives up the proton), base 2 is NH₃ (accepts it). Pairs: H₂O/OH⁻ and NH₄⁺/NH₃.

</details>

**2. Ampholyte.** Show with two reaction equations that HCO₃⁻ is an ampholyte. [Load task](?mode=leiter&ac=hco3&_hide=1)

<details>
<summary>Solution</summary>

As an acid: HCO₃⁻ + H₂O ⇌ CO₃²⁻ + H₃O⁺. As a base: HCO₃⁻ + H₂O ⇌ H₂CO₃ + OH⁻. The constants show which reaction dominates: pK_a(HCO₃⁻) = 10.33, pK_b(HCO₃⁻) = 14 − 6.35 = 7.65. The base reaction dominates: a solution of baking soda (NaHCO₃) is weakly basic.

</details>

**3. K_a and pK_a.** Hydrogen fluoride has pK_a = 3.20. Calculate K_a and the pK_b of F⁻. [Load task](?mode=leiter&ac=hf&_hide=1)

<details>
<summary>Solution</summary>

K_a = 10⁻³·²⁰ mol/L = 6.3 · 10⁻⁴ mol/L. pK_b(F⁻) = 14 − 3.20 = 10.80.

</details>

**4. Position of the equilibrium.** Predict whether acetic acid reacts largely with the cyanide ion CN⁻: CH₃COOH + CN⁻ ⇌ CH₃COO⁻ + HCN. [Load task](?mode=leiter&ac=hcn&_hide=1)

<details>
<summary>Solution</summary>

pK_a(CH₃COOH) = 4.75, pK_a(HCN) = 9.21. HCN is the weaker acid, so the equilibrium lies to the right. lg K = 9.21 − 4.75 = 4.46, K ≈ 2.9 · 10⁴.

</details>

**5. Degree of protolysis (advanced).** Calculate the degree of protolysis of acetic acid with c₀ = 0.01 mol/L using the approximation, and the pH. [Load task](?mode=gleichgewicht&a1=hcl&a2=acetic&lc=-2&_hide=1)

<details>
<summary>Solution</summary>

α ≈ √(1.78 · 10⁻⁵ / 0.01) = 0.042 = 4.2 % (exactly 4.1 %). c(H₃O⁺) = α · c₀ ≈ 4.2 · 10⁻⁴ mol/L, pH ≈ 3.38 (exactly 3.38 as well).

</details>

**6. Same concentration, different pH (advanced).** Phosphoric acid and acetic acid both have c₀ = 0.1 mol/L. Explain why the approximation α ≈ √(K_a/c₀) fits phosphoric acid badly. [Load task](?mode=gleichgewicht&a1=h3po4&a2=acetic&lc=-1&_hide=1)

<details>
<summary>Solution</summary>

The approximation assumes α ≪ 1, i.e. 1 − α ≈ 1. For phosphoric acid (pK_a = 2.16) it gives α ≈ 26 %; the exact value is 23 %. With such a large α you have to solve Ostwald’s law with 1 − α. For acetic acid (α = 1.3 %) the error is below 1 %.

</details>

## Ideas for teaching

- **Start with ammonium chloride smoke:** Hold two cotton balls with concentrated hydrochloric acid and ammonia solution next to each other (fume hood!). The white smoke shows an acid–base reaction without water – then use Proton transfer mode with the gas reaction.
- **Mark the pairs:** Students copy equations and mark the pairs in two colours, as in the simulation.
- **Predict with the ladder:** For pairs from the ladder, predict whether a reaction "goes" and justify it with lg K.
- **Compare conductivity:** Compare hydrochloric and acetic acid of the same concentration in a conductivity experiment and explain with the particle view.
- **Dilution:** Measure the pH of a dilution series of acetic acid and calculate α. Students find that α increases on dilution.
- **Next:** pH value, buffers, acid–base titration.
