---
description: "Conductometric titration with burette, conductivity cell and particle lens: why the curve kinks, equivalence point from fitted lines, mixtures and precipitation titrations, dilution correction, Kohlrausch and Ostwald, practice tasks."
---

## What is it about?

In a **conductometric titration** you measure the **electrical conductivity** of the solution instead of the pH. A cell with two platinum plates dips into the solution; an **alternating voltage** is applied between the plates. The ions move back and forth in the field and so carry the current. A direct voltage would decompose the solution at the electrodes (electrolysis), so alternating voltage is used.

### What determines the conductivity?

Each ion contributes to the conductivity – the more of it there is and the **faster** it moves, the more. For dilute solutions Kohlrausch's law holds:

$$\kappa = \sum_i c_i \cdot \lambda_i$$

Here $c_i$ is the concentration and $\lambda_i$ the **ionic conductivity** (molar conductivity of the ion). With c in mol/L and λ in S·cm²/mol, κ comes out directly in mS/cm.

| Ion | λ in S·cm²/mol (25 °C) |
|---|---|
| H₃O⁺ | 349.7 |
| OH⁻ | 198.0 |
| Cl⁻ | 76.3 |
| K⁺ | 73.5 |
| NO₃⁻ | 71.4 |
| Ag⁺ | 61.9 |
| Na⁺ | 50.1 |
| CH₃COO⁻ | 40.9 |
| Ba²⁺ | 127.2 (2 · 63.6) |
| SO₄²⁻ | 160.0 (2 · 80.0) |

**H₃O⁺ and OH⁻ are especially fast.** This is not because they are small: a proton is passed on from water molecule to water molecule along hydrogen bonds, without any single particle travelling the whole way (**Grotthuss mechanism**). For OH⁻ the same happens in the opposite direction.

### Why does the curve kink?

The shape of the curve depends on which ions **disappear** in the reaction and which **come in**.

- **Hydrochloric acid with sodium hydroxide:** each OH⁻ removes one H₃O⁺, and one Na⁺ comes in. The number of ions stays the same, but the fast H₃O⁺ is replaced by the slow Na⁺: κ falls. After the equivalence point nothing reacts any more, Na⁺ and OH⁻ are added: κ rises. The result is a **V shape** with its minimum at the equivalence point.
- **Acetic acid with sodium hydroxide:** acetic acid is hardly protolysed, there are few ions at the start. The neutralisation forms Na⁺ and CH₃COO⁻: κ rises slowly. After the equivalence point OH⁻ is added: the rise becomes steeper.
- **Mixture of hydrochloric and acetic acid:** first the strong acid reacts (κ falls), then the weak one (κ rises slowly), after that κ rises steeply. **Two kinks** – both acids are determined separately.
- **Acetic acid with ammonia:** ions form from two weak electrolytes (NH₄⁺, CH₃COO⁻): κ rises. After the equivalence point ammonia forms hardly any ions: the curve levels off. The pH jump would hardly be visible here, the kink in conductivity is sharp.
- **Baryta water with sulfuric acid:** Ba²⁺ and SO₄²⁻ precipitate as BaSO₄, OH⁻ and H₃O⁺ form water. At the equivalence point the solution is almost free of ions, κ falls almost to zero.
- **Sodium chloride with silver nitrate (precipitation titration):** AgCl precipitates, Cl⁻ is replaced by NO₃⁻. Both conduct about equally well, the curve is almost flat. After that Ag⁺ and NO₃⁻ stay dissolved: κ rises.

### Evaluation with fitted lines

Close to the equivalence point the curve is slightly rounded. So a **fitted line** is drawn through the readings **before** and **after** the kink. Where they cross gives the equivalence volume. As in every titration:

$$c(\text{sample}) = \frac{c(\text{titrant}) \cdot V(\text{EP})}{V(\text{sample})}$$

For baryta water with sulfuric acid the branch after the equivalence point flattens a little, because HSO₄⁻ forms increasingly as more acid is added. The lines then cross slightly before the equivalence point; use the readings close to the kink for the line.

### Dilution

With every millilitre of titrant the volume grows and all concentrations become a little smaller. This bends the branches. Two remedies:

- put **plenty of water** in the beaker and use a **concentrated titrant** (about ten times the concentration of the sample) – then the volume hardly changes;
- **convert** the readings: $\kappa' = \kappa \cdot \dfrac{V_0 + V}{V_0}$ with the starting volume $V_0$.

The water does not change the amount of sample, so the equivalence point stays at the same volume.

### When is conductometric titration better than pH titration?

- for **cloudy or coloured** solutions (no indicator needed);
- for **weak acids with weak bases** (hardly any pH jump);
- for **mixtures** (several kinks);
- for **precipitation titrations** (e.g. chloride with silver nitrate);
- for very **dilute** solutions.

### Kohlrausch and Ostwald (advanced level)

The **molar conductivity** $\Lambda = \kappa / c$ is the conductivity per mole of solute.

- **Strong electrolytes** (HCl, NaCl, KCl) are fully split into ions. Λ falls only a little as the concentration rises, because the ions slow each other down (ionic atmosphere). Kohlrausch: $\Lambda = \Lambda^\circ - k \cdot \sqrt{c}$. Extending the line to $c = 0$ gives the **limiting molar conductivity** $\Lambda^\circ = \lambda^+ + \lambda^-$.
- **Weak electrolytes** (acetic acid, ammonia) are only protolysed to a small extent. The **degree of protolysis** α follows **Ostwald's dilution law** $K = \dfrac{\alpha^2 \cdot c}{1 - \alpha}$. The more dilute, the larger α. So Λ falls steeply as c rises, and Λ° cannot be read off by extending the curve.

### Limits of the model

- The simulation uses ionic conductivities at **infinite dilution**. Real values are a few per cent lower from about 0.01 mol/L. This hardly affects the position of the kinks.
- Temperature 25 °C. The conductivity rises by about 2 % per kelvin, so measurements are made at constant temperature.
- Concentrations instead of activities; CO₂ from the air is not included.
- The particle lens shows ratios, not real numbers of particles; water is not shown.

## Try it out

- [Hydrochloric acid with sodium hydroxide](?mode=labor&sys=hcl-naoh&cs=0.1&vs=20&aq=80&ct=0.5&v=0&lens=1): Add sodium hydroxide in small steps. Watch the particle lens: which ion disappears, which comes in?
- [Ion contributions](?mode=ionen&sys=hcl-naoh&v=2): Move the volume. Which share of the conductivity shrinks, which grows?
- [Acetic acid](?mode=kurve&sys=ac-naoh&fit=1): Why is the conductivity so small at the start?
- [Mixture with two kinks](?mode=kurve&sys=mix-naoh&cs=0.05&c2=0.1&fit=1): Find both concentrations.
- [Baryta water with sulfuric acid](?mode=labor&sys=baoh-h2so4&cs=0.05&v=1.5&lens=1): Keep adding up to the equivalence point. What happens to the solution and the reading?
- [Chloride in water](?mode=kurve&sys=nacl-agno3&cs=0.01&vs=100&aq=0&ct=0.05&fit=1): Why is the curve almost flat before the kink?
- [Dilution](?mode=kurve&sys=hcl-naoh&aq=0&ct=0.1&corr=0): The branches are curved. Switch on “Correct for dilution”.
- [Conductivity and pH](?mode=vergleich&cmp=ph&sys=ac-nh3): Compare the kink with the pH jump.
- [Kohlrausch](?mode=kohlrausch&kc=0.01): How do strong and weak electrolytes differ?
- [Unknown sample](?mode=labor&sys=hcl-naoh&uk=1&un=1&v=0&tab=1): Titrate and find the concentration.
- [Practice](?mode=ueben&qn=1): Twelve kinds of tasks, six at basic level and six at advanced level.

## Tasks

**1. Explain the shape.** Explain why the conductivity first falls and then rises when hydrochloric acid is titrated with sodium hydroxide, although the number of ions stays the same before the equivalence point. [Load task](?mode=ionen&sys=hcl-naoh&v=2&_hide=1)

<details><summary>Show solution</summary>

Before the equivalence point each Na⁺ replaces one H₃O⁺. H₃O⁺ conducts about seven times as well (λ = 350 instead of 50 S·cm²/mol), so κ falls. After that nothing reacts: additional Na⁺ and OH⁻ (λ = 198) increase κ.

</details>

**2. Find the concentration.** 20 mL of hydrochloric acid are titrated with sodium hydroxide (c = 0.5 mol/L). The fitted lines cross at 3.6 mL. Calculate c(HCl). [Load task](?mode=labor&sys=hcl-naoh&uk=1&un=212&v=7&_hide=1)

<details><summary>Show solution</summary>

$c(\text{HCl}) = 0.5 \cdot 3.6 / 20 = 0.09\ \text{mol/L}$

</details>

**3. Calculate the conductivity.** Calculate the conductivity of hydrochloric acid with c = 0.005 mol/L.

<details><summary>Show solution</summary>

$\kappa = 0.005 \cdot (349.65 + 76.31) = 2.13\ \text{mS/cm}$

</details>

**4. Match the curve.** Sketch the curves for (a) hydrochloric acid with ammonia solution and (b) acetic acid with ammonia solution and explain the course after the equivalence point. [Compare afterwards](?mode=vergleich&cmp=nh3)

<details><summary>Show solution</summary>

(a) falls (H₃O⁺ is replaced by NH₄⁺), then almost flat. (b) rises (NH₄⁺ and CH₃COO⁻ form), then almost flat. In both cases further ammonia, a weak base, forms hardly any ions.

</details>

**5. Mixture (advanced level).** 20 mL of a mixture of hydrochloric and acetic acid are titrated with sodium hydroxide (c = 0.5 mol/L). Kinks at 2.0 mL and 6.0 mL. Calculate both concentrations. [Load task](?mode=kurve&sys=mix-naoh&cs=0.05&c2=0.1&_hide=1)

<details><summary>Show solution</summary>

$c(\text{HCl}) = 0.5 \cdot 2.0 / 20 = 0.05\ \text{mol/L}$; $c(\text{acetic acid}) = 0.5 \cdot (6.0 - 2.0) / 20 = 0.10\ \text{mol/L}$

</details>

**6. Precipitation titration (advanced level).** 100 mL of tap water need 5.0 mL of silver nitrate solution (c = 0.02 mol/L) up to the kink. How many mg of chloride does one litre contain? [Load task](?mode=kurve&sys=nacl-agno3&cs=0.001&vs=100&aq=0&ct=0.02&_hide=1)

<details><summary>Show solution</summary>

$n(\text{Cl}^-) = 0.02 \cdot 5.0 = 0.10\ \text{mmol}$ in 100 mL, so 1.0 mmol/L. $\beta = 1.0 \cdot 35.45 = 35.5\ \text{mg/L}$.

</details>

**7. Kohlrausch (advanced level).** Why can Λ° of potassium chloride be found by extending the measured curve, but not that of acetic acid? [Load task](?mode=kohlrausch&kc=0.01&_hide=1)

<details><summary>Show solution</summary>

KCl is fully dissociated; Λ depends linearly on √c (Kohlrausch), and the line can be extended to c = 0. For acetic acid the degree of protolysis α changes strongly with c (Ostwald): Λ rises steeply at small c, there is no straight line. Λ° of acetic acid is obtained from λ(H₃O⁺) + λ(CH₃COO⁻).

</details>

## Ideas for teaching

- **Starter:** Compare the conductivity of water, hydrochloric acid, sodium hydroxide and salt solution of the same concentration. Why does hydrochloric acid conduct best?
- **Guess before measuring:** Students sketch the curve for HCl + NaOH before they titrate (“Guess first”).
- **Particle level:** In the “Ion contributions” view, describe which area shrinks and which grows.
- **Real experiment:** Conductometric titration is a typical school experiment (safety goggles; barium compounds are toxic, silver nitrate is corrosive and stains the skin). The simulation does not replace it but helps with preparation and evaluation.
- **Common misconceptions:** “ions disappear in a neutralisation”, “κ is zero at the equivalence point”, “more ions always conduct better”, “weak acids cannot be titrated”.
- **Connections:** acid–base titration with pH curve, solubility product, electrolysis (why alternating voltage), Ostwald's dilution law.
