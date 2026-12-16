---
description: Soil and fertiliser interactive – measure and lime soil pH, availability of nutrients and heavy metals against pH, ion exchange on a clay particle, fertilising with the law of the minimum, yield curve and nitrate in seepage water; predict first, then check.
---

## What is it about?

Soil feeds the plants – and it filters the water that seeps down to the groundwater. Three questions are at the centre:

1. **How acidic is the soil, and what does lime do?** The **pH** decides which nutrients a plant can take up and whether toxic substances such as **aluminium** and **heavy metals** (cadmium, zinc) become mobile.
2. **What does the soil hold on to, and what is lost?** Clay particles are **negatively charged**. They hold cations (calcium, potassium, ammonium …) and exchange them. Anions such as **nitrate** are not held by anything – they are washed out.
3. **How much fertiliser is right?** The **scarcest nutrient** decides the yield (law of the minimum). Nitrogen beyond what the plant needs ends up as **nitrate** in the seepage water.

The soil values are **model values** of the order of magnitude found in textbooks and lime recommendations. They show the connections but do not replace a soil analysis.

### Soil pH and liming

For the measurement a **soil sample** is stirred into **calcium chloride solution**; the pH meter shows the value. Each soil type has a **target range**:

| Soil type | pH (measured) | Target range | Lime per pH unit |
|---|---|---|---|
| sandy soil | 5.0 | 5.4 to 5.8 | 2.5 t CaCO₃/ha |
| loam soil | 5.8 | 6.3 to 7.0 | 5.0 t CaCO₃/ha |
| clay soil | 6.9 | 6.4 to 7.2 | 8.0 t CaCO₃/ha |
| forest soil | 4.2 | 4.5 to 5.5 (protective liming) | 3.0 t CaCO₃/ha |

**Clay soil** needs the most lime for the same rise in pH: it has many exchange sites and **buffers** strongly. **Liming** (calcium carbonate) uses up the oxonium ions of the soil; the pH rises.

The diagram **availability against pH** is qualitative:

- **Nitrogen, phosphorus, potassium, calcium and magnesium** are readily available at about **pH 6 to 7**. When it is more acidic or more basic they are less available.
- **Aluminium ions** are mobile below about pH 5 and damage the roots.
- **Lead** only becomes mobile at strongly acidic pH (below about 4.5).
- **Heavy metals** such as cadmium are mobile at acidic pH. They get into plants and groundwater more easily. Liming makes them **less mobile** – they **do not disappear**.

Lime works mainly through the **pH**: it makes existing nutrients available but does not replace nitrogen, phosphorus or potassium fertiliser.

Light sandy soils have a lower target range: they buffer little and lime is washed out quickly; at a higher pH trace nutrients such as manganese become scarce. Forests are mostly limed with dolomite (calcium magnesium carbonate), which also supplies magnesium.

### Ion exchange on a clay particle

A clay particle is a tiny platelet with many **negative charges** (24 in the model). **Cations** sit on it. A calcium ion (2+) takes two sites, an aluminium ion (3+) three. Which ions stay depends on the **binding strength**:

Al³⁺ > H₃O⁺ > Ca²⁺ > Mg²⁺ > K⁺ ≈ NH₄⁺ > Na⁺

Strong ions – or many weaker ones – **displace** weaker ones into the soil solution, where the seepage water can carry them away. **Nitrate ions** are negative like the clay particle and are **never bound**.

- **Acid rain:** oxonium ions displace calcium and magnesium; the soil acidifies. The rain also brings nitrate and sulfate ions (from nitric and sulfuric acid); each click adds 6 oxonium, 2 nitrate and 2 sulfate ions.
- **Liming:** calcium ions replace bound oxonium ions.
- **Potash fertiliser, ammonium nitrate:** potassium and ammonium are bound; chloride and nitrate stay in the solution.
- **Plant root:** takes up potassium and gives off oxonium ions.

### Fertilising and nitrate

Plants mainly need **nitrogen (N), phosphorus (P) and potassium (K)**. The **law of the minimum** (Liebig) says: the nutrient that is scarcest decides the yield. In the **minimum barrel** the shortest stave limits the water level. More of another nutrient does not help.

The yield follows a **levelling-off curve** (after Mitscherlich): the first kilograms of nitrogen bring a lot, later less and less. What the plant does not take up is the **surplus**. It is washed out as **nitrate** with the seepage water. For drinking water the **limit is 50 mg of nitrate per litre**.

### Numbers and values (advanced level)

- **Liming:**

$$\begin{gathered}\mathrm{CaCO_3(s) + 2\,H_3O^+(aq) \rightarrow}\\ \mathrm{Ca^{2+}(aq) + CO_2(g) + 3\,H_2O(l)}\end{gathered}$$

  Lime requirement = (target pH − pH) × lime per pH unit; sandy soil from pH 5.0 to 5.6: $0.6 \cdot 2.5 = 1.5$ t CaCO₃/ha.
- **Exchange:** clay–Ca + 2 H₃O⁺ ⇌ clay–(H₃O)₂ + Ca²⁺. One Ca²⁺ replaces two K⁺ (charges count).
- **Yield (wheat):** $Y = 10\ \text{t/ha} \cdot (1 - e^{-c \cdot N_{tot}})$ with $c = 0.0115$ per kg/ha for N and K, $0.0384$ for P. With 60 kg N in the soil and 160 kg N fertiliser: $N_{tot} = 220$, $Y = 9.20$ t/ha.
- **Uptake:** 23 kg N per t of grain (with straw): $23 \cdot 9.20 = 211.7$ kg; **surplus** 8.3 kg N/ha.
- **Nitrate in seepage water:**

$$c = \dfrac{U \cdot 4.43 \cdot 10^6\ \text{mg/kg}}{s \cdot 10^4\ \text{L}}$$

  Here $U$ is the surplus in kg N/ha and $s$ the seepage water in mm. In short: $c \approx U \cdot 442.7 / s$. 40 kg N/ha at 200 mm: $40 \cdot 442.7 / 200 \approx 88.5$ mg/L. The factor 4.43 is $M(\mathrm{NO_3^-}) / M(\mathrm{N}) = 62.00 / 14.01$.
- **Permitted surplus:** at 250 mm just $50 \cdot 250 / 442.7 \approx 28$ kg N/ha.

## Controls

- Choose the **view**: soil pH and liming, ion exchange, fertilising and nitrate, or practice. The **level “advanced”** shows equations and calculations.
- **Soil pH and liming:** tap the **soil type** at the top. **“Measure pH”** puts the sample into the beaker; only then does the pH meter show a value. The **Lime** slider does the liming: the new pH and the lime requirement appear. With **“Predict first”** you tap beforehand what happens to cadmium.
- **Ion exchange:** the six buttons each trigger one action; **“Reset”** returns to the starting state. The link remembers the whole sequence.
- **Fertilising and nitrate:** choose the soil reserve and move the sliders for nitrogen, phosphorus, potassium and seepage water. The nitrate bar stays hidden until you have made the prediction “More fertiliser = more yield?”. **“Set recommendation”** sets a dose that matches the need.

## Safety

- Take **soil samples** wearing gloves and wash your hands afterwards.
- Keep **calcium chloride solution** out of your eyes; wear goggles.
- **Ground limestone** (calcium carbonate) is hardly irritating, but do not breathe in the dust; **quicklime** (calcium oxide) is corrosive and **slaked lime** (calcium hydroxide) strongly irritates skin and eyes. Neither belongs in pupils' hands.
- **Fertilisers** (especially ammonium nitrate) do not belong in pupils' hands and are only used as the teacher instructs. Lime fertilisers containing quicklime or slaked lime irritate skin and eyes; fertilisers made of ground limestone are hardly irritating.

## Model limits

- The **exchange** is a simple equilibrium with fixed binding strengths. Real soils have pH-dependent charges and humus.
- The **lime requirement** is linear in pH and valid for 0 to 20 cm depth. In reality it also depends on humus, clay content and depth.
- The **nitrate calculation** knows no denitrification and no mineralisation in autumn. It shows the order of magnitude.
- The **availability diagram** is qualitative, not a measured value.
- The **law of the minimum** is calculated here in Mitscherlich form; in reality nutrients also act together.

## Try it

1. Measure the pH of the sandy soil and lime it to the target range. [Load example](?mode=ph&so=sand&me=1&li=0&ask=0&vc=offen)
2. Why does clay soil need more lime than sandy soil? Compare both. [Load example](?mode=ph&so=ton&me=1&li=0&ask=0&vc=offen)
3. What is mobile in the forest soil at pH 4.2? [Load example](?mode=ph&so=wald&me=1&li=0&ask=0&vc=offen)
4. Let acid rain fall on the arable soil. Which ions are displaced? [Load example](?mode=austausch&ac=aa)
5. When fertilising with ammonium nitrate: which ion stays, which is washed out? [Load example](?mode=austausch&ac=nr)
6. Which nutrient is in the minimum on the depleted soil? [Load example](?mode=duengung&bv=arm&fn=160&fp=60&fk=0&sw=200&ask=0&vd=offen)
7. Compare the matching dose (160 kg N) with over-fertilising (250 kg N). [Load example](?mode=duengung&bv=gut&fn=250&fp=0&fk=0&sw=200&ask=0&vd=offen)

## Tasks

### Task 1: Lime or fertiliser?

A farmer says: “Lime is a fertiliser that feeds the soil.” What is too simple about that? [Load task](?mode=ph&so=sand&me=1&li=2&ask=0&vc=offen&_hide=1)

<details>
<summary>Show solution</summary>

Lime mainly raises the pH. The amount of nutrients in the soil hardly changes; but the higher pH makes existing nutrients more available, and aluminium and heavy metals become less mobile.

</details>

### Task 2: Cadmium

What happens to cadmium in the soil when the pH falls? And when you lime? [Load task](?mode=ph&so=wald&me=1&li=0&ask=0&vc=offen&_hide=1)

<details>
<summary>Show solution</summary>

When the pH falls cadmium becomes **more mobile**: plants can take it up and seepage water can move it. Liming makes it **less mobile**. It stays in the soil, though, it does not disappear.

</details>

### Task 3: Nitrate is washed out

Why is nitrate lost in rain, but ammonium hardly at all? [Load task](?mode=austausch&ac=nr&_hide=1)

<details>
<summary>Show solution</summary>

The clay particle is negatively charged. Positive ammonium ions are bound, negative nitrate ions are repelled. They stay in the soil solution and the seepage water carries them away.

</details>

### Task 4: More fertiliser?

Double the nitrogen dose from 100 to 200 kg/ha. Does the yield double? [Load task](?mode=duengung&bv=gut&fn=200&fp=0&fk=0&sw=200&ask=0&vd=offen&_hide=1)

<details>
<summary>Show solution</summary>

No. The yield only rises from about 8.4 to 9.5 t/ha, the curve levels off. The surplus and the nitrate in the seepage water rise clearly, though.

</details>

### Task 5: Lime requirement (advanced level)

A sandy soil (pH 5.0, 2.5 t CaCO₃/ha per pH unit) is to be limed to pH 5.6. How much lime is needed? [Load task](?mode=ph&so=sand&me=1&li=1.5&lvl=vertieft&ask=0&vc=offen&_hide=1)

<details>
<summary>Show solution</summary>

$0.6 \cdot 2.5\ \text{t/ha} = 1.5$ t CaCO₃ per hectare.

</details>

### Task 6: Nitrate in seepage water (advanced level)

At 250 kg N/ha the surplus is about 86.5 kg N/ha and the seepage water 200 mm. How much nitrate does the seepage water contain? How does it compare with the limit? [Load task](?mode=duengung&bv=gut&fn=250&fp=0&fk=0&sw=200&lvl=vertieft&ask=0&vd=offen&_hide=1)

<details>
<summary>Show solution</summary>

$c = 86.5 \cdot 442.7 / 200 \approx 191$ mg/L. That is almost **four times** the limit of 50 mg/L.

</details>

## Curriculum links

Soil and fertiliser fit into upper-secondary chemistry (grades 11 to 13). Depending on the curriculum they cover:

- soil analysis: soil pH, heavy metals
- soil pollution and soil protection (liming, fertilising as needed, catch crops)
- fertilisers: nutrients N, P, K, law of the minimum
- ion exchange and buffering in soil
- nitrate in groundwater and drinking water

## Ideas for teaching

- **Prediction:** keep “Predict first” on. The class votes before liming (cadmium) and before the nitrate bar is uncovered, then compares.
- **Stations:** measure soil pH with test strips on samples from the school garden and compare with the target range.
- **Typical misconceptions:**
  - “More fertiliser always gives more yield.” – The curve levels off, surplus and nitrate rise.
  - “One nutrient can replace a missing other one.” – Minimum barrel: the shortest stave decides.
  - “Lime replaces fertiliser.” – It mainly changes the pH.
  - “All ions in the fertiliser stay in the soil.” – Nitrate is washed out, cations are held.
  - “Heavy metals disappear when you lime.” – They stay, they are only less mobile.
- **Going further:** pH and buffers, lime and carbonates, ammonia synthesis, carbon cycle.
