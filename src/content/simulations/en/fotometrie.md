---
description: "Photometry: colour comparison with a comparison series and the detection limit by eye, absorption spectrum and complementary colour, how a photometer works, absorbance and transmission, the Beer–Lambert law, calibration line and finding an unknown concentration; practice tasks."
---

## What is it about?

How much copper is in waste water, how much nitrate in well water, how much dye in a drink? For coloured solutions: **the stronger the colour, the higher the concentration.** A **photometer** turns this into an exact measurement.

### Colour and complementary colour

White light contains all wavelengths from about 380 nm (violet) to 750 nm (red). A coloured solution **absorbs** part of it. We see the remaining light – the **complementary colour** of the absorbed colour.

| absorbed | wavelength | seen |
|---|---|---|
| blue | 430–480 nm | yellow, orange |
| green | 500–560 nm | violet, purple |
| orange | 590–620 nm | blue |
| red | 620–700 nm | blue-green, blue |

The **absorption spectrum** shows how strongly a solution absorbs at each wavelength. The wavelength of strongest absorption is called **λmax**. Potassium permanganate solution has λmax ≈ 525 nm: it absorbs green and looks violet.

### Comparing colours by eye (colorimetry)

The simplest measurement needs no instrument, only a **comparison series**: tubes with known concentrations, for example 0, 20, 40, 60, 80 and 100 % of a stock solution. You place them in front of a white background and look for the two tubes between which the colour of the sample lies. If it lies between 40 % and 60 %, you state "about 50 % ± 10 %". Test strips and colour cards for aquarium or pool water work the same way.

- The eye only sees **differences**. Two colours that hardly differ look the same to it. The difference is described by the **colour difference ΔE**. From about ΔE ≈ 3 it is reliably visible in a direct comparison.
- **Detection limit:** the smallest concentration whose colour can just be told apart from pure water. Below it the substance is there, but you cannot see it.
- **Looking from above:** if you look down through a long tube (Nessler tube, 10 cm instead of 1.5 cm), the light passes through much more solution. The colour gets stronger and the detection limit falls to about one seventh.
- **Too strong:** for very strongly coloured solutions, 80 % and 100 % look almost the same. Then you have to dilute.

The eye gives an **estimate**. A photometer measures more precisely and faster.

### The photometer

A **lamp** gives white light. A **monochromator** (prism or grating) lets only one wavelength through. This light with intensity **I₀** passes through the **cuvette** with the solution. Behind the cuvette a **detector** measures the intensity **I**.

- **Transmission:** T = I / I₀ (often in percent)
- **Absorbance** (extinction): A = lg(I₀ / I) = −lg T

Absorbance has no unit. A = 1 means 10 % of the light gets through; A = 2 only 1 %.

Before measuring, a **blank** (cuvette with pure solvent) is used to zero the device. Its intensity is taken as I₀, so only what the dissolved substance absorbs is measured.

### The Beer–Lambert law

**A = ε · c · d**

- c: amount concentration in mol/L
- d: path length of the cuvette in cm (usually 1 cm)
- ε: molar absorption coefficient in L/(mol·cm) – a property of the substance that depends on the wavelength

Absorbance is **proportional** to concentration and path length. Transmission is not: it falls **exponentially** (T = 10^(−ε·c·d)). Double the concentration means double the absorbance but squared transmission (50 % → 25 %).

### Calibration line

In practice ε from tables is rarely used. **Standard solutions** of known concentration are measured and A is plotted against c. The points lie on a straight line through the origin, the **calibration line**. Then the sample is measured and its concentration read off – or calculated from the equation of the line: c = A / slope.

It is best to measure at **λmax**: ε is largest there, the measurement most sensitive, and small deviations in wavelength hardly matter.

### Limits

Beer–Lambert only holds for **dilute** solutions. At high absorbance (from about A = 1.5) so little light reaches the detector that even a little stray light distorts the reading – the curve flattens. Samples that are too concentrated are therefore diluted and the dilution accounted for.

## How to use the simulation

- **Colour comparison:** tap the tubes of the comparison series and compare them with the sample. Switch on "Look down through the tube" and watch the detection limit.
- **Spectrum and colour:** choose a substance and move the wavelength through the spectrum. Compare the absorbed colour with the colour of the solution.
- **Photometer:** change concentration, path length and wavelength. Watch I, A and T and the two curves A(c) and T(c).
- **Calibration line:** six standards give a straight line. Choose a sample and read off its concentration.
- **Practice:** tasks for calculating and explaining.

## Tasks

**1. Complementary colour.** At which wavelength does methylene blue absorb most strongly? Use this to explain its colour. [Load task](?mode=spektrum&st=mblau&l=500&c=100&_hide=1)

<details>
<summary>Solution</summary>

λmax ≈ 664 nm, in the red (with a shoulder at 612 nm in the orange). The solution absorbs red and orange light; the remaining light looks blue.

</details>

**2. Twice as thick.** Set a permanganate solution with A ≈ 0.3 (d = 1 cm). Predict what happens to A and T at d = 2 cm, then check. [Load task](?mode=photometer&st=kmno4&l=525&c=25&d=1&_hide=1)

<details>
<summary>Solution</summary>

A = 2400 · 0.125 · 10⁻³ · 1 = 0.30, T = 50 %. At d = 2 cm, A = 0.60 (double), T = 10^(−0.6) = 25 % (not halved but squared: 0.5² = 0.25).

</details>

**3. Calculating concentration.** A potassium permanganate solution has A = 0.84 at 525 nm in a 1 cm cuvette. Calculate c (ε = 2400 L/(mol·cm)). [Load task](?mode=photometer&st=kmno4&l=525&c=70&d=1&_hide=1)

<details>
<summary>Solution</summary>

c = A / (ε · d) = 0.84 / (2400 · 1) mol/L = 3.5 · 10⁻⁴ mol/L = 0.35 mmol/L.

</details>

**4. Wrong wavelength.** Set 680 nm for potassium permanganate. How does the calibration line change? Why is λmax used? [Load task](?mode=kalibrierung&st=kmno4&l=680&d=1&pr=1&_hide=1)

<details>
<summary>Solution</summary>

At 680 nm permanganate hardly absorbs: ε is very small and the line almost flat. Small measurement errors then give large errors in c. At λmax the slope is largest and the measurement most sensitive.

</details>

**5. Reading a sample.** Use the calibration line to find the concentration of sample 2 (methylene blue). [Load task](?mode=kalibrierung&st=mblau&l=664&d=1&pr=2&_hide=1)

<details>
<summary>Solution</summary>

The sample has A ≈ 0.91. With the line (slope ≈ 0.072 per µmol/L), c ≈ 12.4 µmol/L – that is 62 % of the stock solution.

</details>

**6. Too concentrated.** Set methylene blue at 200 % and d = 2 cm. Why does the reading differ from ε · c · d, and what do you do in the lab? [Load task](?mode=photometer&st=mblau&l=664&c=200&d=2&_hide=1)

<details>
<summary>Solution</summary>

A = ε · c · d ≈ 5.9; only about a millionth of the light gets through. Stray light reaching the detector past the cuvette dominates; the device shows only about A = 2.5. You dilute the sample (or use a thinner cuvette), measure within the range of the standards and account for the dilution.

</details>

**7. Colour comparison.** Between which tubes of the comparison series does sample 1 (copper ions) lie? State the concentration with an error range. [Load task](?mode=farbvergleich&st=kupfer&pr=1&vg=20&oben=0&_hide=1)

<details>
<summary>Solution</summary>

The sample is stronger than 20 % and slightly paler than 40 %. So it contains about 30 % ± 10 % of the stock solution, that is about 7.5 mmol/L. The true value is 37 %: close to 40 % the eye hardly sees a difference any more.

</details>

**8. Detection limit.** How does the detection limit of potassium permanganate change when you look down through the tube? Explain with A = ε · c · d. [Load task](?mode=farbvergleich&st=kmno4&pr=3&vg=20&oben=0&_hide=1)

<details>
<summary>Solution</summary>

From the side (1.5 cm) permanganate is visible from about 6 µmol/L, from above (10 cm) already from about 0.9 µmol/L. The eye needs about the same absorbance. With a path 6.7 times longer, a concentration 6.7 times smaller is enough.

</details>

**9. Too strong.** Look down at the 80 % and 100 % tubes of potassium permanganate. What do you notice, and what follows? [Load task](?mode=farbvergleich&st=kmno4&pr=4&vg=80&oben=1&_hide=1)

<details>
<summary>Solution</summary>

The two tubes look almost equally dark (ΔE below 3). In this range the eye can no longer tell them apart. You look from the side or dilute the sample.

</details>

**10. Practice tasks.** [Load task](?mode=ueben&qn=1&_hide=1). Tasks on colour comparison: [comparison series](?mode=ueben&qn=13&_hide=1), [Nessler tube](?mode=ueben&qn=14&_hide=1), [detection limit](?mode=ueben&qn=15&_hide=1).
