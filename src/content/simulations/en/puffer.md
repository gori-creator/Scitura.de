---
description: "Buffers: water and buffer solution compared when hydrochloric acid or sodium hydroxide is added, particle view, buffer curve with buffer range and buffer capacity, Henderson–Hasselbalch equation, acetate, ammonia, phosphate and blood buffers, practice tasks."
---

## What is it about?

If you add just 2 mL of hydrochloric acid (c = 1 mol/L) to 100 mL of pure water, the pH falls from 7 to 1.7. If you add the same amount to a **buffer solution**, the pH hardly changes: for example from 4.75 to 4.57.

A buffer contains a **weak acid HA and its conjugate base A⁻** in similar amounts, for example acetic acid and sodium acetate. Both particles capture additions:

- **Acid added:** the base captures the H₃O⁺ ions: A⁻ + H₃O⁺ → HA + H₂O
- **Base added:** the acid captures the OH⁻ ions: HA + OH⁻ → A⁻ + H₂O

So the added ions disappear almost completely. Only the **ratio** of HA to A⁻ changes – and the pH depends on it only logarithmically.

### Experiment

In **Experiment** mode two beakers stand side by side: 100 mL of water on the left, 100 mL of buffer on the right. Both contain universal indicator and a pH meter. Choose hydrochloric acid or sodium hydroxide and the amount added (1 mmol = 1 mL of the 1 mol/L solution). Below the beakers you can see how much the pH has changed.

The **particle view** shows 20 buffer particles in the current ratio. When you add acid, A⁻ particles turn into HA particles. Once the buffer is exhausted, free H₃O⁺ or OH⁻ ions appear.

| Buffer | Acid HA | Base A⁻ | pK_a | Buffer range |
|---|---|---|---|---|
| Acetate buffer | CH₃COOH | CH₃COO⁻ | 4.75 | 3.75 to 5.75 |
| Phosphate buffer | H₂PO₄⁻ | HPO₄²⁻ | 7.21 | 6.2 to 8.2 |
| Ammonia buffer | NH₄⁺ | NH₃ | 9.25 | 8.3 to 10.3 |
| Blood buffer (37 °C) | H₂CO₃ (CO₂) | HCO₃⁻ | 6.1 (apparent) | – |

### Henderson–Hasselbalch

The law of mass action for the acid HA leads to the **Henderson–Hasselbalch equation**:

$$\text{pH} = \text{p}K_a + \lg \frac{c(\text{A}^-)}{c(\text{HA})}$$

Since both particles are dissolved in the same volume, you can use amounts instead of concentrations.

- **With equal amounts**, lg 1 = 0, so **pH = pK_a**.
- Ten times as much base: pH = pK_a + 1. Ten times as much acid: pH = pK_a − 1.
- Outside **pK_a ± 1 (buffer range)** the solution barely buffers, because one of the two components is almost missing.

**Example:** 100 mL of acetate buffer with 10 mmol each of CH₃COOH and CH₃COO⁻. After adding 2 mmol HCl there are 12 mmol CH₃COOH and 8 mmol CH₃COO⁻:

$$\text{pH} = 4.75 + \lg \frac{8}{12} = 4.75 - 0.18 = 4.57$$

**Henderson–Hasselbalch** mode shows the fractions of HA and A⁻ against pH. The curves cross at pH = pK_a. The sliders for c(HA) and c(A⁻) move the working point.

### Buffer curve and buffer capacity

**Buffer curve** mode shows the pH against the amount added: hydrochloric acid on the left, sodium hydroxide on the right. The water curve jumps even with tiny additions. The buffer curve stays flat in the green band.

How much a buffer can capture depends on its **concentration**: 100 mL of acetate buffer with 0.1 mol/L each capture at most 10 mmol HCl, because then all the CH₃COO⁻ is used up. Beyond that the pH falls steeply – the buffer is **exhausted** (dashed lines).

One measure of this is the **buffer capacity** β: how much strong acid or base (in mol/L) is needed to change the pH by 1? It is largest at pH = pK_a. For the acetate buffer with 0.1 mol/L each, β ≈ 115 mmol/(L · pH); with 0.01 mol/L each only 12 mmol/(L · pH).

**Diluting** does not change the ratio. So the pH stays the same, but the capacity falls.

### Blood buffer

Our blood has a pH of 7.35 to 7.45. The most important buffer is the **carbonic acid/hydrogen carbonate** system. For dissolved CO₂ and HCO₃⁻ in blood the apparent value pK_a’ = 6.1 applies. With c(HCO₃⁻) = 24 mmol/L and c(CO₂) = 1.2 mmol/L

$$\text{pH} = 6.1 + \lg \frac{24}{1.2} = 6.1 + \lg 20 = 7.4$$

The ratio 20 : 1 is far outside the "ideal" range. In a beaker this solution buffers poorly – try it. In the body it still works, because the **lungs** breathe out CO₂ and the **kidneys** adjust HCO₃⁻. The phosphate buffer and proteins also help.

### Limits of the simulation

- The calculation uses concentrations instead of activities. In concentrated buffer solutions the measured pH therefore differs a little (by about 0.1 at 0.1 mol/L).
- The exact calculation includes all equilibria (including autoprotolysis and other protolysis steps). Henderson–Hasselbalch is an approximation that becomes inaccurate for very dilute buffers and ratios beyond 10 : 1.
- For blood the apparent value 6.1 at 37 °C is used. Regulation by the lungs and kidneys is not simulated; the beaker is a closed system.
- The added solution always has 1 mol/L; the volume grows accordingly.
- The colours of the universal indicator are guide values.

## Try it

- [Acetate buffer and water](?mode=versuch&buf=acetate&ca=0.1&cb=0.1&add=hcl&n=2): Increase the amount added. When does the buffer's pH change noticeably?
- [Sodium hydroxide into the ammonia buffer](?mode=versuch&buf=ammonium&ca=0.1&cb=0.1&add=naoh&n=3): Which particle captures the OH⁻ ions?
- [Blood buffer](?mode=versuch&buf=blood&ca=0.0012&cb=0.024&add=hcl&n=0.5): Compare adding acid and adding base.
- [Buffer exhausted](?mode=kurve&buf=acetate&ca=0.1&cb=0.1&add=hcl&n=12): Where is the limit? Why exactly there?
- [Dilute buffer](?mode=kurve&buf=acetate&ca=0.01&cb=0.01&add=hcl&n=0.5): Compare with the 0.1 mol/L buffer.
- [Henderson–Hasselbalch 1 : 1](?mode=verhaeltnis&buf=acetate&ca=0.1&cb=0.1): Set a ratio of 10 : 1.
- [Phosphate buffer pH 7.5](?mode=verhaeltnis&buf=phosphate&ca=0.05&cb=0.1): Which ratio do you need for pH 7.0?
- [Practice](?mode=ueben&qn=1): Twelve kinds of task at basic and advanced level.

## Tasks

**1. How does a buffer work?** Explain with reaction equations why the pH of an acetate buffer hardly changes when a little hydrochloric acid is added. [Load task](?mode=versuch&buf=acetate&ca=0.1&cb=0.1&add=hcl&n=2&_hide=1)

<details>
<summary>Solution</summary>

The acetate ions capture the oxonium ions: CH₃COO⁻ + H₃O⁺ → CH₃COOH + H₂O. No free H₃O⁺ ions remain; only the ratio c(CH₃COO⁻)/c(CH₃COOH) becomes a little smaller. By Henderson–Hasselbalch the pH only falls by lg(12/8) ≈ 0.18.

</details>

**2. pH of a buffer.** An ammonia buffer contains c(NH₄⁺) = 0.2 mol/L and c(NH₃) = 0.1 mol/L (pK_a = 9.25). Calculate the pH. [Load task](?mode=verhaeltnis&buf=ammonium&ca=0.2&cb=0.1&_hide=1)

<details>
<summary>Solution</summary>

pH = 9.25 + lg(0.1/0.2) = 9.25 − 0.30 = 8.95.

</details>

**3. Adding base.** 100 mL of ammonia buffer contain 10 mmol each of NH₄⁺ and NH₃. 3 mmol NaOH are added. Calculate the pH and compare with water. [Load task](?mode=versuch&buf=ammonium&ca=0.1&cb=0.1&add=naoh&n=3&_hide=1)

<details>
<summary>Solution</summary>

NH₄⁺ + OH⁻ → NH₃ + H₂O: 7 mmol NH₄⁺, 13 mmol NH₃. pH = 9.25 + lg(13/7) = 9.52. Water would then have pH 12.46.

</details>

**4. Making a buffer.** You are to make a phosphate buffer with pH 7.5 (pK_a = 7.21). In what ratio must HPO₄²⁻ and H₂PO₄⁻ be? [Load task](?mode=verhaeltnis&buf=phosphate&ca=0.05&cb=0.1&_hide=1)

<details>
<summary>Solution</summary>

lg(c(HPO₄²⁻)/c(H₂PO₄⁻)) = 7.5 − 7.21 = 0.29, so the ratio is 10^0.29 ≈ 2 : 1.

</details>

**5. Capacity (advanced).** Two acetate buffers are both 1 : 1, one at 0.1 mol/L, the other at 0.01 mol/L. Compare the pH and the buffer effect when 0.5 mmol HCl is added to 100 mL of each. [Load task](?mode=kurve&buf=acetate&ca=0.01&cb=0.01&add=hcl&n=0.5&_hide=1)

<details>
<summary>Solution</summary>

Both start at pH 4.75. Concentrated: 10.5 mmol HA and 9.5 mmol A⁻, pH = 4.75 + lg(9.5/10.5) = 4.71. Dilute: 1.5 mmol HA and 0.5 mmol A⁻, pH = 4.75 + lg(0.5/1.5) = 4.27. The dilute buffer has a ten times smaller capacity.

</details>

**6. Blood buffer (advanced).** In acidosis the blood pH falls to 7.2. Calculate the ratio c(HCO₃⁻) : c(CO₂) (pK_a’ = 6.1) and explain how the lungs can counteract. [Load task](?mode=verhaeltnis&buf=blood&ca=0.0012&cb=0.024&_hide=1)

<details>
<summary>Solution</summary>

lg(c(HCO₃⁻)/c(CO₂)) = 7.2 − 6.1 = 1.1, ratio ≈ 12.6 : 1 (instead of 20 : 1). Breathing faster removes more CO₂; c(CO₂) falls, the ratio rises and the pH rises again.

</details>

## Ideas for teaching

- **Opening experiment:** Two beakers with water and acetate buffer, both with universal indicator. Add hydrochloric acid drop by drop: the water changes colour at once, the buffer does not. Then use the simulation with the same amounts.
- **Make a buffer:** Weigh out acetic acid and sodium acetate, measure the pH and compare with Henderson–Hasselbalch. The difference of about 0.1 leads to the limit "concentration instead of activity".
- **Record a buffer curve:** Titrate a buffer with sodium hydroxide and find the half-equivalence point (pH = pK_a) – link to acid–base titration.
- **Cross-curricular biology:** Blood buffer, breathing and acidosis. The simulation shows how poorly the blood buffer works in a closed beaker – the lungs are crucial.
- **Everyday life:** Buffers in food (citrate), shampoos and calibration solutions for pH meters.
- **Next:** Acid strength and protolysis, pH value, acid–base titration.
