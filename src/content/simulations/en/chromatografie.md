---
description: "Chromatography: paper chromatography of felt-tip and food colours, finding Rf values, identifying substances with references, particle model (sticking to the stationary phase, moving with the mobile phase), thin-layer chromatography of leaf pigments with choice of solvent, gas chromatography with retention time and peak area, practice tasks."
---

## What is it about?

A black felt-tip pen writes black – but is its ink **one** substance? **Chromatography** (Greek *chroma* = colour, *graphein* = to write) answers this. You put a small dot of the ink on a **start line** (drawn in pencil) on a strip of filter paper and stand the paper in a container with a little **solvent**, e.g. water. The solvent rises through the paper and carries the dyes along – but **different distances**. One dot becomes several spots: the black ink is a **mixture**.

Every chromatography has two parts:

| | Paper chromatography | Thin-layer (TLC) | Gas chromatography (GC) |
|---|---|---|---|
| **stationary phase** (stays put) | cellulose fibres of the paper (with bound water) | silica on a glass plate or aluminium foil | thin film inside a long column |
| **mobile phase** (moves) | solvent, e.g. water | solvent, e.g. petroleum ether and acetone | carrier gas, e.g. helium |

### Why do substances move different distances?

Each dye particle **sticks** to the stationary phase for a while and then **dissolves** in the solvent again. Only while it is dissolved does it move along. A substance that sticks for a long time stays low; a substance that dissolves well in the solvent moves almost up to the front. This has nothing directly to do with the mass or size of the particles – a different solvent can even reverse the order.

If a particle sticks $k$ times as long as it moves ($k$ is the **retention factor**), it is moving only for the share $\frac{1}{1+k}$ of the time:

$$ R_f = \frac{\text{distance moved by the substance}}{\text{distance moved by the solvent}} = \frac{z_S}{z_F} = \frac{1}{1+k} $$

Both distances are measured **from the start line**, for the spot to its **centre**. $R_f$ is always between 0 and 1 and has no unit. It depends on the substance, the paper or plate and the solvent – **not** on how long you wait.

### Identifying substances

Next to the sample you put **reference substances** (pure substances). If a spot of the sample is at the same height as a reference, it is probably the same substance. You can only be sure if it also matches with a second solvent.

### Rules for the experiment

- Draw the start line in **pencil**: graphite does not dissolve and does not move (ballpoint or felt-tip ink would run).
- Start line **above** the solvent level, otherwise the sample dissolves into the solvent.
- Cover the tank so the air inside is saturated with solvent vapour.
- Take the paper out shortly before the top edge and **mark the front at once** – it cannot be seen once dry.
- Apply small dots; large dots give broad spots that run into each other.

## Try it

1. **Paper chromatography view:** [Black felt-tip pen with water](?mode=papier&l1=schwarz&l2=blau&l3=rot&l4=gelb&fm=wasser). Tap “Run again”. How many spots appear in lane 1? Which are at the same height as the references? One spot has no partner – which reference is missing?
2. [Green felt-tip pen](?mode=papier&l1=gruen&l2=gelb&l3=blau&l4=leer): green is a mixture of yellow and blue here.
3. [Food colours in salt solution](?mode=papier&l1=lebensmittel&l2=gelb&l3=orange&l4=rot&fm=salz): the coating of coloured chocolate sweets. Compare with water as the solvent.
4. [Ethanol as the solvent](?mode=papier&l1=schwarz&l2=rot&l3=gelb&l4=blau&fm=ethanol): red now moves further than yellow – the order is reversed.
5. [White spirit](?mode=papier&l1=schwarz&l2=gruen&l3=braun&l4=lebensmittel&fm=benzin): the non-polar solvent hardly carries the (polar) dyes.
6. [Start line too low](?mode=papier&sunk=1): the ink dissolves into the solvent.
7. **Evaluate Rf view:** [Black pen with references](?mode=auswerten&l1=schwarz&l2=violett&l3=rot&l4=gelb&fm=wasser). Tap the spots, read the ruler and work out $R_f$.
8. **Particle model view:** [blue hardly sticks, red sticks a lot](?mode=teilchen&kA=0.5&kB=3). Compare the measured share of time with $\frac{1}{1+k}$. What happens with [equal sticking](?mode=teilchen&kA=2&kB=2)?
9. **Choose the solvent (TLC) view:** leaf pigments from spinach on silica. At [5 % acetone](?mode=dc&ac=5) almost everything stays at the start, at [90 % acetone](?mode=dc&ac=90) everything bunches just below the front. [30 % acetone](?mode=dc&ac=30) separates all five pigments.
10. **Gas chromatography view:** [alkanes at 100 °C](?mode=gc&gs=alkane&T=100) – each extra CH₂ group roughly doubles the retention factor $k$. [At 160 °C](?mode=gc&gs=alkane&T=160) it is faster, but the peaks move closer together.

### What is different in thin-layer and gas chromatography?

**Thin-layer chromatography:** silica is very polar. A non-polar solvent (petroleum ether) hardly displaces the pigments from the silica, a polar one (acetone) does so strongly. How strongly a solvent “pushes” is described by the **eluent strength** $\varepsilon$. Mixing both gives a value in between. Non-polar β-carotene moves almost with the front, the more polar xanthophylls stay lower. Whether two spots are separated is given by the **resolution**

$$ R_s = \frac{\Delta z}{2\,(\sigma_1 + \sigma_2)} $$

with the distance $\Delta z$ between the spot centres and the spot widths $\sigma$. From $R_s \approx 1$ spots count as separated, from $1.5$ as fully separated.

**Gas chromatography:** the sample is vaporised and blown by the carrier gas through a long, heated column. A detector at the end records a **chromatogram** (signal against time). A substance appears after its **retention time**

$$ t_R = t_M \cdot (1 + k), $$

where $t_M$ is the **dead time** (the time air needs, which does not stick at all). The **area** of a peak is proportional to the amount of substance. The hotter the column, the smaller $k$ and the earlier the substances arrive.

## Tasks

1. A spot moved 3.2 cm, the front 8.0 cm. Calculate $R_f$.
<details><summary>Show solution</summary>

$R_f = 3.2 \text{ cm} : 8.0 \text{ cm} = 0.40$.

</details>

2. A dye has $R_f = 0.62$. The front is 6.0 cm above the start line. How far has the spot moved?
<details><summary>Show solution</summary>

$z_S = R_f \cdot z_F = 0.62 \cdot 6.0 \text{ cm} \approx 3.7 \text{ cm}$.

</details>

3. [Load the brown felt-tip pen](?mode=auswerten&l1=braun&l2=rot&l3=orange&l4=blau&fm=wasser&_hide=1). Which dyes does it contain? Give reasons using the $R_f$ values.
<details><summary>Show solution</summary>

Three spots with $R_f \approx 0.45$, $0.55$ and $0.80$. They are at the same height as Allura red (lane 2), Sunset yellow (lane 3) and Brilliant blue (lane 4). So the brown pen is a mixture of these three dyes (in the model).

</details>

4. Why don't we simply measure the distance of the spot, but calculate $R_f$?
<details><summary>Show solution</summary>

The distance depends on how long the chromatogram runs. The ratio to the front stays the same. This lets you compare chromatograms that ran for different times.

</details>

5. (Advanced) A dye particle on average sticks to the paper four times as long as it moves with the solvent. What is its $R_f$? Check with the [particle view](?mode=teilchen&kA=4&kB=1&_hide=1).
<details><summary>Show solution</summary>

$k = 4$, so $R_f = \frac{1}{1+4} = 0.20$. The red dye with $k = 1$ has $R_f = 0.50$.

</details>

6. (Advanced) Two spots are 0.6 cm apart and both have width $\sigma = 0.15$ cm. Are they separated?
<details><summary>Show solution</summary>

$R_s = \frac{0.6}{2 \cdot (0.15 + 0.15)} = 1.0$. Just separated, but not fully (that would need $R_s \geq 1.5$).

</details>

7. (Advanced) Dead time $t_M = 1.0$ min, heptane at 100 °C has $k = 1.8$. When does the heptane peak appear? Check in the [GC view](?mode=gc&gs=alkane&T=100).
<details><summary>Show solution</summary>

$t_R = 1.0 \text{ min} \cdot (1 + 1.8) = 2.8$ min.

</details>

8. (Advanced) [Load the unknown sample](?mode=gc&gs=unbekannt&T=100&_hide=1). Which substances does it contain, and in what ratio? Compare with the [alkanes at the same temperature](?mode=gc&gs=alkane&T=100).
<details><summary>Show solution</summary>

The peaks at 2.8 min and 9.8 min match heptane and nonane. The nonane peak has twice the area (it is wider, but not twice as high): twice as much nonane as heptane.

</details>

More tasks with checking and a score are in the [Practice](?mode=ueben&qn=1) view.

## Model and limits

- The $R_f$ values of the dyes are **model values** with the right order and size. In a real experiment they depend on the type of paper, tank saturation, temperature and humidity. That is why references are always put on the **same** paper.
- The front rises according to the Lucas–Washburn law ($h^2 \sim t$): fast at first, then slower and slower. Evaporation is ignored.
- Leaf pigments: linear eluent-strength model (Snyder), $\lg k = a - A \cdot \varepsilon$, and Snyder's mixing rule for two solvents.
- Gas chromatography: temperature dependence after van ’t Hoff with model values; real instruments often use a temperature programme.

## Ideas for teaching

- **Real experiment first:** felt-tip pens on coffee filter paper with water, coating of chocolate sweets with 1 % salt solution. The simulation helps with evaluation and with the explanation at particle level. Wear safety goggles; leaf pigments with petroleum ether and acetone only in a fume cupboard (highly flammable).
- **Predict before showing:** before switching to ethanol or white spirit, let students predict how the spots will change.
- **Typical misconceptions:** “black is one substance” (task 3), “heavy particles stay low” (ethanol reverses the order; particle view: only the sticking time matters), “Rf depends on the running time” (while playing, each spot stays at the same share of the front), “same height proves same substance” (second solvent).
- **Crime case:** which of three felt-tip pens wrote the ransom note? Apply sample and three pens side by side.
- **Curriculum:** paper chromatography is taught in almost all German states in years 5–8, the $R_f$ value is named explicitly in several; thin-layer and gas chromatography appear in some states in upper secondary (advanced course).
