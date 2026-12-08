---
description: Interactive plastics – thermoplastics, thermosets and elastomers on heating and stretching, float-sink test to identify PP, PE, PS, PET and PVC, separating a mixture, and mechanical, feedstock and energy recovery with a mass balance.
---

## What is it about?

A yoghurt pot, a drink bottle, a bicycle inner tube and a wall socket are all made of plastic – yet they behave very differently. The pot softens in hot water, the inner tube stretches and springs back, the socket stays hard even over a candle and finally turns black. The reason lies in the **structure of the macromolecules**: how long and how ordered are the chains, and are they joined to each other (**cross-linked**)?

The simulation links three levels:

- **Substance level:** a sample on the hot plate, a strip in the stretching frame, chips in beakers, a furnace and a pyrolysis reactor.
- **Particle level:** chains, crystalline regions and cross-links that move with temperature; chains getting shorter during recycling.
- **Symbol level:** modulus-temperature curve, density scale, combustion equation with mass balance.

### Three groups of plastics

| Group | Particle picture | on heating | on stretching | Examples |
|---|---|---|---|---|
| Thermoplastic, amorphous | long, uncross-linked chains, disordered (coils) | first soft, then liquid | stays longer | PS, PVC, PMMA |
| Thermoplastic, semi-crystalline | uncross-linked, partly ordered in parallel (crystalline regions) | tough, then a clear melt | stays longer | PE, PP, PET |
| Elastomer | loosely cross-linked | stays rubbery, decomposes | springs back | rubber, silicone |
| Thermoset | tightly cross-linked | stays hard, decomposes | breaks | phenolic resin, epoxy resin |

In **thermoplastics** only intermolecular forces hold the chains together. On heating the chains become more mobile and finally slide past each other: the material melts and can be reshaped – even several times. In **thermosets** and **elastomers** the chains are joined by covalent bonds. These bonds do not come apart on heating; before the chains could slide, bonds within the chains break, and the material **decomposes**.

### Glass transition and melting (advanced level)

Below the **glass transition temperature** $T_g$ the chain segments are frozen; the material is hard and brittle (glassy, elastic modulus about $10^9$ Pa). Above $T_g$ chain segments can rotate: amorphous thermoplastics become rubbery soft (about $10^6$ Pa), and elastomers are already above $T_g$ at room temperature. In semi-crystalline thermoplastics the crystalline regions keep the material tough up to the **melting temperature** $T_m$; then they melt, the sample turns clear and flows.

| Example | $T_g$ | melting/flowing | decomposition |
|---|---|---|---|
| polystyrene (amorphous) | 100 °C | from about 155 °C | about 350 °C |
| polyethene HDPE (semi-crystalline) | −110 °C | 135 °C | about 350 °C |
| vulcanized rubber | −70 °C | – | about 250 °C |
| phenolic resin | about 200 °C | – | about 300 °C |

The values are rounded guide values; they vary with grade and additives.

### Identifying plastics: density

Most plastics look alike but have different **densities**. A chip floats if its density is lower than that of the liquid:

| Plastic | Code | Density in g/cm³ | Use |
|---|---|---|---|
| PP | 5 | 0.90–0.91 | lids, crates |
| LDPE | 4 | 0.92 | films, bags |
| HDPE | 2 | 0.95–0.96 | detergent bottles |
| PS | 6 | 1.05 | yoghurt pots |
| PET | 1 | 1.38 | drink bottles |
| PVC | 3 | 1.39 | pipes, window frames |

Three liquids are enough for an identification key:

- **Water** (0.998 g/cm³): PP and PE float, PS, PET and PVC sink.
- **Ethanol-water** with 50 % ethanol (0.914 g/cm³): only PP floats, PE sinks.
- **Saturated salt solution** with 26 % NaCl (1.197 g/cm³): PS floats, PET and PVC sink.

PET and PVC cannot be told apart by the float-sink test; other tests are needed (e.g. the Beilstein test for chlorine as a teacher demonstration).

The density of a sample follows from mass and volume: $\rho = m/V$, e.g. $0.50\,\text{g} / 0.52\,\text{cm}^3 = 0.96\,\tfrac{\text{g}}{\text{cm}^3}$ (HDPE).

### Recycling: three routes

1. **Mechanical:** sort, wash, grind, melt, reshape. The plastic is kept as a material. Each melting shortens the chains, though (15 % per pass in the simulation: after four passes $0.85^4 \approx 52\,\%$), and foreign plastics form weak spots. That is why waste must be **sorted by type**; otherwise only "downcycling" into park benches or plant pots remains. Thermosets cannot be melted.
2. **Feedstock:** in **pyrolysis** the plastic is heated to about 400–500 °C without air. C–C bonds break as in cracking; oil, gas and a solid residue form and serve as raw material for new monomers.
3. **Energy recovery:** burning in a waste incinerator. The energy is used, the carbon escapes as carbon dioxide.

### Combustion and mass balance

For polyethene (repeat unit C₂H₄):

$$
\text{C}_2\text{H}_4 + 3\,\text{O}_2 \;\rightarrow\; 2\,\text{CO}_2 + 2\,\text{H}_2\text{O}
$$

1 kg of PE ($n = 1000\,\text{g} / 28.05\,\tfrac{\text{g}}{\text{mol}} = 35.6\,\text{mol}$) gives $2 \cdot 35.6\,\text{mol} \cdot 44.01\,\tfrac{\text{g}}{\text{mol}} \approx 3.14\,\text{kg}$ of CO₂ and 1.28 kg of water. That is more mass than the plastic: the oxygen (3.42 kg) comes from the air. Mass is conserved, $1 + 3.42 = 3.14 + 1.28$.

PVC contains chlorine. Burning it produces **hydrogen chloride**, which forms hydrochloric acid with water:

$$
2\,\text{C}_2\text{H}_3\text{Cl} + 5\,\text{O}_2 \;\rightarrow\; 4\,\text{CO}_2 + 2\,\text{H}_2\text{O} + 2\,\text{HCl}
$$

1 kg of PVC (16.0 mol of units) gives 0.583 kg of HCl. Waste incinerators therefore need **flue gas cleaning**, which binds HCl, for example with lime.

## How to use it

- **Structure and heat:** choose a class of plastic, set the temperature or press "Heat". On the left the sample on the hot plate, the stretching frame and the particle picture, on the right the modulus-temperature curve. "Pull" stretches the strip, "Release" shows whether it springs back or stays longer.
- **Identify:** three standard liquids side by side, or mix a salt or ethanol-water solution yourself. On the right the density scale with all plastics and the position of the liquid. "Drop in" puts the chips in again.
- **Recycling:** choose a recovery route. Mechanical: number of passes and (advanced) share of foreign plastic; feedstock: pyrolysis and a comparison of the routes; energy: plastic and mass, on the right equation and mass balance.
- **Experiment:** a mixture of PP, HDPE, PS and PET is separated step by step. Choose the separating liquids, switch detergent on or off, press "Start"; on the right the fractions with mass and purity.
- **Basic** shows fewer numbers; **advanced** shows all calculations. **Practice:** 12 tasks, the first six at basic level, the others at advanced level.

## Model limits

- The modulus-temperature curves are qualitative (S-shaped transitions); real curves depend on grade, additives and heating rate.
- The particle picture shows a few short chains in two dimensions; real chains have thousands of units.
- Densities of plastics and solutions are guide values at 20 °C. Real waste contains fillers, dyes and foam that change the density.
- The chain shortening of 15 % per pass and the strength formula are a simplified model.
- The shares of the pyrolysis products (75 % oil and wax, 15 % gas, 10 % residue) are rounded guide values for polyolefins.
- Heating values are rounded guide values; combustion is assumed to be complete (no soot, no carbon monoxide).

## Try it

1. Heat polystyrene: when does it soften, when does it become liquid? [Load example](?mode=struktur&cls=amorph&T=130)
2. Heat a thermoset: does it melt? [Load example](?mode=struktur&cls=duroplast&T=320)
3. Stretch an elastomer and release it. [Load example](?mode=struktur&cls=elastomer&T=20&dehn=100&los=1)
4. Which plastics float in which liquid? [Load example](?mode=erkennen&fl=drei)
5. Mix a salt solution in which PS just floats. [Load example](?mode=erkennen&fl=salz&ws=8)
6. Recycling: how often can you melt it? [Load example](?mode=recycling&weg=werk&n=4)
7. How much CO₂ comes from 1 kg of PE? [Load example](?mode=recycling&weg=energie&kp=pehd&mk=1)
8. Separating a mixture without detergent. [Load example](?mode=versuch&seq=ws&netz=0&vt=20)

## Tasks

### Task 1: Three groups

Classify: bicycle inner tube, yoghurt pot, wall socket housing. Explain using the particle picture. [Load task](?mode=struktur&lvl=einfach&cls=elastomer)

<details>
<summary>Show solution</summary>

Inner tube: elastomer, loosely cross-linked, springs back after stretching. Yoghurt pot: thermoplastic (PS), uncross-linked chains, softens on heating. Socket: thermoset, tightly cross-linked, stays hard and decomposes on strong heating. [Show in the simulation](?mode=struktur&lvl=einfach&cls=duroplast&T=320)

</details>

### Task 2: Float-sink test

A chip floats in water but sinks in ethanol-water (0.914 g/cm³). Which plastic can it be? [Load task](?mode=erkennen&fl=drei&lvl=einfach)

<details>
<summary>Show solution</summary>

Density between 0.914 and 0.998 g/cm³: LDPE (0.92) or HDPE (0.96). PP (0.905) would float in ethanol-water as well, PS (1.05) already sinks in water. [Show in the simulation](?mode=erkennen&fl=drei)

</details>

### Task 3: Determining density

A sample has a mass of 0.50 g and displaces 0.52 cm³ of water. Calculate the density and identify the plastic. [Load task](?mode=erkennen&fl=drei&lvl=vertieft&nums=1)

<details>
<summary>Show solution</summary>

$\rho = 0.50\,\text{g} / 0.52\,\text{cm}^3 \approx 0.96\,\tfrac{\text{g}}{\text{cm}^3}$, so HDPE. It floats in water and sinks in ethanol-water. [Show in the simulation](?mode=erkennen&fl=ethanol&we=50&lvl=vertieft&nums=1)

</details>

### Task 4: Separating a mixture

A mixture contains PP, HDPE, PS and PET. Plan a separation into single-type fractions with as few liquids as possible. Why is detergent added? [Load task](?mode=versuch&seq=wasser&vt=0)

<details>
<summary>Show solution</summary>

Water separates PP and HDPE (top) from PS and PET (bottom). Ethanol-water separates PP (top) from HDPE; salt solution separates PS (top) from PET. Three liquids, four fractions. Detergent wets the surface so that no air bubbles stick and carry heavy chips upwards. [Show in the simulation](?mode=versuch&seq=ews&netz=1&vt=30)

</details>

### Task 5: Burning PE (advanced level)

Write the equation for the complete combustion of polyethene (unit C₂H₄) and calculate the mass of CO₂ from 1 kg of PE. [Load task](?mode=recycling&weg=energie&kp=pehd&mk=1&lvl=vertieft&nums=0)

<details>
<summary>Show solution</summary>

C₂H₄ + 3 O₂ → 2 CO₂ + 2 H₂O. $n = 1000\,\text{g} / 28.05\,\tfrac{\text{g}}{\text{mol}} = 35.6\,\text{mol}$; $m(\text{CO}_2) = 2 \cdot 35.6\,\text{mol} \cdot 44.01\,\tfrac{\text{g}}{\text{mol}} \approx 3.14\,\text{kg}$. The mass is larger than that of the plastic because oxygen from the air is added. [Show in the simulation](?mode=recycling&weg=energie&kp=pehd&mk=1&lvl=vertieft&nums=1)

</details>

### Task 6: Burning PVC (advanced level)

How much hydrogen chloride forms from 2 kg of PVC? What does that mean for a waste incinerator? [Load task](?mode=recycling&weg=energie&kp=pvc&mk=2&lvl=vertieft&nums=0)

<details>
<summary>Show solution</summary>

$n = 2000\,\text{g} / 62.50\,\tfrac{\text{g}}{\text{mol}} = 32\,\text{mol}$; 1 HCl per unit: $m = 32\,\text{mol} \cdot 36.46\,\tfrac{\text{g}}{\text{mol}} \approx 1.17\,\text{kg}$. HCl forms hydrochloric acid with water, attacks the plant and has to be bound in the flue gas cleaning. [Show in the simulation](?mode=recycling&weg=energie&kp=pvc&mk=2&lvl=vertieft&nums=1)

</details>

### Task 7: Limits of recycling (advanced level)

Each melting shortens the chains by 15 %. After how many passes has the chain length fallen below half? What does an additional 10 % of foreign plastic do? [Load task](?mode=recycling&weg=werk&n=0&lvl=vertieft&nums=0)

<details>
<summary>Show solution</summary>

$0.85^4 \approx 0.52$, $0.85^5 \approx 0.44$: after 5 passes. Foreign plastic lowers the strength further, because incompatible plastics do not mix and form weak spots. [Show in the simulation](?mode=recycling&weg=werk&n=5&fr=10&lvl=vertieft&nums=1)

</details>

More tasks with changing numbers: [Practice](?mode=ueben&qn=1)

## Curriculum

Plastics appear in grades 9/10 (properties, uses, recycling) and in upper secondary (structure-property relationships, macromolecules). Depending on the curriculum this includes:

- classification into thermoplastics, thermosets and elastomers; link to cross-linking and intermolecular forces
- behaviour on heating and deformation; amorphous and semi-crystalline; glass transition (advanced level)
- identifying and separating plastics (density, float-sink test)
- mechanical, feedstock and energy recovery; evaluation in terms of sustainability
- combustion with equation and amount-of-substance calculation; the problem of chlorine-containing plastics

## Ideas for teaching

- **Real experiment and simulation together:** float-sink test with chips cut from packaging (collect recycling codes) in water, salt solution and ethanol-water; the simulation then shows the density scale. Risk assessment according to the school's rules (ethanol is flammable).
- **Heating in a water bath:** shape strips of PS, PE and rubber in hot water and let them cool; do not heat thermosets or PVC openly.
- **Prediction:** before dropping the chips in, ask which ones will float.
- **Evaluation:** discuss the three recovery routes with the comparison table: what speaks for which route, for which waste?
- **Common misconceptions:**
  - "All plastics melt on heating." – Thermosets and elastomers decompose because the cross-links do not open.
  - "Elastomers are just soft thermoplastics." – Cross-links pull the chains back; thermoplastics stay stretched.
  - "All plastics are lighter than water." – PS, PET and PVC sink.
  - "Recycled plastic is as good as new." – Chains get shorter, foreign plastics interfere.
  - "Burning makes the waste disappear." – 1 kg of PE becomes 3.14 kg of CO₂.
  - "Thermosets can be melted like thermoplastics." – Only shredding, feedstock or energy recovery.
- **Further topics:** polymerization and polycondensation (production), cracking (pyrolysis), amount of substance and molar mass.
