---
description: Sustainability and energy balance interactive – two ways of making PET, aluminium and ammonia with energy and carbon dioxide per kilogram, recycled share and electricity mix; atom economy and E factor; energy balance with minimum demand, waste heat and efficiency; predict first, then check.
---

## What is it about?

A product can be made in different ways: a bottle from **new plastic** or from **used bottles**, a can from **bauxite** or from **scrap**, **fertiliser ammonia** from natural gas or from water and electricity. Which way is more **sustainable**? That depends on what you measure. The simulation compares three things:

1. **Energy and carbon dioxide (CO₂)** per kilogram of product.
2. **Atom economy** and **E factor**: how much of the input ends up in the product, how much becomes waste?
3. **Energy balance**: how much energy is needed at least, and where does the rest go?

All values are **model values** in the order of magnitude of published life-cycle studies. They vary by about ± 30 % between studies. What matters is the **comparison**, not the second decimal place.

### Compare routes

- **Recycling** saves energy, but by different amounts. Aluminium from scrap needs about **94 %** less energy than new aluminium (10 instead of 170 MJ per kg). For PET it is about **69 %** (25 instead of 80 MJ per kg).
- With the **recycled share** slider you mix both routes. At 50 % the value is exactly halfway.
- **Ammonia** is the raw material for nitrogen fertiliser. The **grey** route uses natural gas (1.8 kg CO₂ per kg). The **green** route makes hydrogen from water using **electricity** and needs 10.5 kWh per kg. How much CO₂ that causes depends on the **electricity**.
- With wind power (10 g CO₂ per kWh) green is much better. With the grid mix (about 380 g per kWh) green is **worse** than grey. Above about **171 g per kWh** grey is better. So “green” does not always mean “better”.
- The line **“Per item”** converts to a bottle (25 g), a can (13 g) or the ammonia for 1 kg of nitrogen in fertiliser.

### Atom economy and E factor

The **atom economy (AE)** tells you which share of the mass of all starting materials ends up in the wanted product. The rest is **by-product**.

$$\mathrm{AE} = \frac{\nu_P \cdot M(\text{product})}{\sum \nu_i \cdot M(\text{reactant}_i)}$$

(The masses refer to one formula unit of the equation; $\nu$ are the coefficients.)

The **E factor** tells you how much **waste** is made per kilogram of product:

$$E = \frac{m_\text{waste}}{m_\text{product}}$$

Water is usually not counted. In the model (reactants in the stoichiometric ratio, nothing recycled, auxiliaries not recovered) this becomes:

$$E = \frac{1}{\mathrm{AE} \cdot \eta} - 1 + m_{\text{auxiliaries}}$$

($\eta$ is the yield, $m_{\text{auxiliaries}}$ in kg per kg of product.) By-products, unreacted starting materials and auxiliaries such as solvents count as waste. An E factor of 0 would mean: no waste.

The simulation shows one reaction pair at a time:

| Pair | Route A | Route B | Lesson |
|---|---|---|---|
| Ethylene oxide | chlorohydrin process, AE 25.5 % | direct oxidation, AE 100 % | the new route saves chlorine and salt waste |
| Ethanol | fermentation, AE 51.1 % | hydration of ethene, AE 100 % | renewable raw material and atom economy point in different directions |
| Hydrogen | steam reforming, AE 15.5 % | electrolysis, AE 11.2 % | electrolysis has the lower AE, but its by-product oxygen is harmless |
| Single reactions | ammonia synthesis, AE 100 % | acetylsalicylic acid (aspirin), AE 75.0 % | If only one product forms (synthesis, addition) the atom economy is 100 %; if a by-product such as acetic acid forms, it is lower. |

A **high atom economy** alone does **not** make a process clean: with a low yield or a lot of solvent the E factor still rises.

### Energy balance

Every production needs an **input** of energy. Part of it is the **minimum demand**: it is stored as energy in the product or is needed for heating and melting. The rest becomes **waste heat**. Energy is **not lost**; it becomes heat that often escapes unused.

- The **efficiency** is minimum demand divided by input.
- Part of the waste heat can be **used**, for example for heating. That lowers the input. The minimum demand can never be saved.
- Primary aluminium: minimum demand 31.1 MJ per kg, input 170 MJ per kg. That gives only about 18 %.
- Ammonia (grey): minimum demand 18.6 MJ per kg, input 32 MJ per kg. That is about 58 %.

### Numbers and values (advanced level)

Molar masses: C 12.011; H 1.008; O 15.999; N 14.007; Cl 35.45; Ca 40.078; Al 26.982 g/mol.

- **Chlorohydrin process:** equation and calculation (sum of the molar masses of the reactants $\Sigma M = 28.05 + 70.90 + 74.09 = 173.05$ g/mol):

$$\begin{gathered}\mathrm{C_2H_4(g) + Cl_2(g) + Ca(OH)_2(aq)} \\ \mathrm{\rightarrow C_2H_4O(g) + CaCl_2(aq) + H_2O(l)}\end{gathered}$$

$$\mathrm{AE} = \frac{44.05}{173.05} = 25.5\ \%$$

- **Fermentation:** $\mathrm{C_6H_{12}O_6(aq) \rightarrow 2\,C_2H_5OH(l) + 2\,CO_2(g)}$, AE $= 92.14 / 180.16 = 51.1\ \%$.
- **E factor:** direct oxidation with 80 % yield: $1/0.8 - 1 = 0.25$. With 5 kg of solvent per kg of product: $0.25 + 5 = 5.25$.
- **Aluminium, minimum demand:** $\mathrm{Al_2O_3(s) \rightarrow 2\,Al(s) + 1.5\,O_2(g)}$ with $\Delta_\mathrm{r}H = +1675.7$ kJ: $1675.7 / (2 \cdot 26.98) = 31.05$ kJ/g, which is about $31.1$ MJ/kg. Remelting: heating from 25 to 660 °C with $c = 0.90$ J/(g·K) gives 0.57 kJ/g, melting $10.71 / 26.98 = 0.40$ kJ/g, together 0.97 MJ/kg.
- **Ammonia, minimum demand** (lower heating value): $(1.5 \cdot 241.8 - 45.9) / 17.03 = 18.6$ MJ/kg.
- **Green ammonia:** 10.5 kWh = 37.8 MJ per kg. At 380 g CO₂ per kWh that is $10.5 \cdot 0.38 = 3.99$ kg CO₂. Break-even with grey: $1.8 / 10.5 = 0.171$ kg per kWh, so 171 g per kWh.

## Controls

- Choose the **view**: compare routes, atom economy and E factor, energy balance or practice. The **level** switch (basic / advanced) also shows the calculations.
- **Compare routes:** tap the **product** at the top. With **“Predict first”** you tap on the right which route causes less CO₂ (route A, route B or the same) and then **“Reveal CO₂”**. The energy bars are always visible, the CO₂ bars only after your prediction. **Recycled share** (PET, aluminium) or **CO₂ per kWh of electricity** (ammonia) change the comparison. On the electricity scale you can tap wind, solar, grid mix and coal.
- **Atom economy:** choose a **reaction pair**. Both reactions are shown one below the other with equation, mass bar, atom economy and E factor. **Yield** and **auxiliaries** change the E factor.
- **Energy balance:** choose a **case** (aluminium primary or recycled, ammonia grey or green). The wide arrow shows input, minimum demand and waste heat. **Waste heat used** (0 to 60 %) lowers the input.
- **Practice:** 12 tasks, tap or type the answer, then **“Check”**.

## Model limits

- The life-cycle assessment is strongly **simplified**: only energy and CO₂, only up to the factory gate. Water, land use, toxicity and transport are missing.
- Values vary with the study, country and year. What counts is the order of magnitude and the comparison.
- The atom economy counts **every** by-product as waste, even if it can be used (oxygen, acetic acid).
- The E factor in the model counts unreacted starting materials as waste; there is no recycling of them.
- The minimum demand comes from enthalpies (lower heating value), without entropy and without extracting the raw materials.
- For green ammonia the plant itself is calculated without CO₂.
- For aluminium and grey ammonia the **input** is the whole energy use including raw material and power-station losses; for green ammonia it is only the electricity. The figures are therefore only roughly comparable.
- For the remelting, the heat capacity of aluminium is a model assumption, taken as constant (0.90 J/(g·K), value at 25 °C).
- Advanced: with carbon anodes the minimum demand drops to about 20 MJ/kg because the carbon reacts too; 31 MJ/kg applies to splitting Al₂O₃ alone.

## Try it

1. Predict: which route causes less CO₂ for PET? [Load example](?mode=wege&pd=pet&ask=1&vw=offen&rv=0&rc=0)
2. PET: how do new and recycled differ? [Load example](?mode=wege&pd=pet&rc=0&ask=0&vw=offen&rv=0)
3. A bottle with 50 % recycled share. [Load example](?mode=wege&pd=pet&rc=50&ask=0&vw=offen&rv=0)
4. Aluminium: primary versus recycled. [Load example](?mode=wege&pd=alu&rc=0&ask=0&vw=offen&rv=0)
5. Green ammonia with wind power. [Load example](?mode=wege&pd=nh3&gr=10&ask=0&vw=offen&rv=0)
6. Green ammonia with the grid mix. [Load example](?mode=wege&pd=nh3&gr=380&ask=0&vw=offen&rv=0)
7. Ethylene oxide: two routes. [Load example](?mode=atom&rp=eo&yi=100&ax=0)
8. Ethanol: fermentation versus hydration. [Load example](?mode=atom&rp=ethanol&yi=100&ax=0)
9. Hydrogen: steam reforming versus electrolysis. [Load example](?mode=atom&rp=h2&yi=100&ax=0)
10. E factor with 80 % yield and 5 kg of solvent. [Load example](?mode=atom&rp=eo&yi=80&ax=5&lvl=vertieft)
11. Energy balance of primary aluminium. [Load example](?mode=energie&ec=alu-prim&wr=0)
12. Ammonia: using the waste heat. [Load example](?mode=energie&ec=nh3-grau&wr=40)
13. The twelve tasks. [Load example](?mode=ueben&qn=1&qa=)

## Tasks

### Task 1: Recycling aluminium

New aluminium needs 170 MJ per kg, recycled aluminium 10 MJ per kg. How many percent of energy does recycling save? [Load task](?mode=wege&pd=alu&rc=0&ask=1&vw=offen&rv=0&_hide=1)

<details>
<summary>Show solution</summary>

$(1 - 10/170) \cdot 100\ \% \approx 94\ \%$. For aluminium, recycling saves almost all the energy. For PET it is only about 69 %.

</details>

### Task 2: Ammonia with coal power

Which route causes less CO₂ for ammonia if the electricity causes 800 g CO₂ per kWh? [Load task](?mode=wege&pd=nh3&gr=800&ask=1&vw=offen&rv=0&_hide=1)

<details>
<summary>Show solution</summary>

Green: $10.5\ \text{kWh} \cdot 0.8\ \text{kg/kWh} = 8.4$ kg CO₂ per kg. Grey: 1.8 kg. With coal power the **grey** route is better.

</details>

### Task 3: Ammonia synthesis

How large is the atom economy of $\mathrm{N_2(g) + 3\,H_2(g) \rightarrow 2\,NH_3(g)}$? [Load task](?mode=atom&rp=einzeln&yi=100&ax=0&_hide=1)

<details>
<summary>Show solution</summary>

100 %. All atoms of the reactants end up in the product, there is no by-product. This is true for every reaction with only one product, for example additions.

</details>

### Task 4: Ethylene oxide

Which process for ethylene oxide has the higher atom economy, the chlorohydrin process or direct oxidation? [Load task](?mode=atom&rp=eo&yi=100&ax=0&_hide=1)

<details>
<summary>Show solution</summary>

Direct oxidation (100 %). The chlorohydrin process reaches only 25.5 %; the rest becomes calcium chloride and water.

</details>

### Task 5: Break-even for ammonia

From which CO₂ emission of the electricity (in g per kWh) is green ammonia better than grey? [Load task](?mode=wege&pd=nh3&gr=380&ask=1&vw=offen&rv=0&_hide=1)

<details>
<summary>Show solution</summary>

Break-even when $10.5\ \text{kWh} \cdot x = 1.8$ kg. This gives $x = 0.171$ kg per kWh, so about **171 g per kWh**. Below that green is better, above it grey.

</details>

### Task 6: E factor 0

A process has an E factor of 0. What does that mean? [Load task](?mode=atom&rp=eo&yi=100&ax=0&_hide=1)

<details>
<summary>Show solution</summary>

No waste is produced. The E factor is the mass of waste divided by the mass of product. This is an ideal that real processes hardly reach.

</details>

### Task 7: Fermentation (advanced level)

Calculate the atom economy of $\mathrm{C_6H_{12}O_6(aq) \rightarrow 2\,C_2H_5OH(l) + 2\,CO_2(g)}$. [Load task](?mode=atom&rp=ethanol&yi=100&ax=0&lvl=vertieft&_hide=1)

<details>
<summary>Show solution</summary>

$M(\text{glucose}) = 180.16$ g/mol, $2 \cdot M(\text{ethanol}) = 92.14$ g/mol. $\mathrm{AE} = 92.14 / 180.16 = 51.1\ \%$.

</details>

### Task 8: E factor (advanced level)

Direct oxidation has an atom economy of 100 %. What is the E factor at 80 % yield, and what with an additional 5 kg of solvent per kg of product? [Load task](?mode=atom&rp=eo&yi=80&ax=5&lvl=vertieft&_hide=1)

<details>
<summary>Show solution</summary>

$E = 1/(1 \cdot 0.8) - 1 = 0.25$. With solvent: $0.25 + 5 = 5.25$. Despite 100 % atom economy a lot of waste is made.

</details>

### Task 9: Chlorohydrin process (advanced level)

Calculate the atom economy of the chlorohydrin process for ethylene oxide. [Load task](?mode=atom&rp=eo&yi=100&ax=0&lvl=vertieft&_hide=1)

<details>
<summary>Show solution</summary>

$M(\mathrm{C_2H_4}) + M(\mathrm{Cl_2}) + M(\mathrm{Ca(OH)_2}) = 28.05 + 70.90 + 74.09 = 173.05$ g/mol. $M(\mathrm{C_2H_4O}) = 44.05$ g/mol. $\mathrm{AE} = 44.05 / 173.05 = 25.5\ \%$.

</details>

### Task 10: Minimum energy for aluminium (advanced level)

How much energy is needed at least to produce 1 kg of aluminium from aluminium oxide? ($\Delta_\mathrm{f}H^\circ(\mathrm{Al_2O_3}) = -1675.7$ kJ/mol) [Load task](?mode=energie&ec=alu-prim&wr=0&lvl=vertieft&_hide=1)

<details>
<summary>Show solution</summary>

For 2 mol of Al you need 1675.7 kJ. $1675.7\ \text{kJ} / (2 \cdot 26.98\ \text{g}) = 31.05$ kJ/g, which is about **31.1 MJ** per kg. In practice about 170 MJ per kg are used.

</details>

### Task 11: CO₂ of green ammonia (advanced level)

How much CO₂ does 1 kg of green ammonia cause at 380 g CO₂ per kWh of electricity? [Load task](?mode=wege&pd=nh3&gr=380&ask=1&vw=offen&rv=0&lvl=vertieft&_hide=1)

<details>
<summary>Show solution</summary>

$10.5\ \text{kWh} \cdot 380\ \text{g/kWh} = 3990$ g, so about **4.0 kg** of CO₂. That is more than twice as much as the grey route (1.8 kg).

</details>

### Task 12: Efficiency (advanced level)

For grey ammonia 32 MJ per kg are used, at least 18.6 MJ per kg are needed. What is the efficiency? [Load task](?mode=energie&ec=nh3-grau&wr=0&lvl=vertieft&_hide=1)

<details>
<summary>Show solution</summary>

$18.6 / 32 = 0.58$, so about **58 %**. The remaining 13.4 MJ per kg become waste heat; part of it can be used.

</details>

## Safety

The simulation is a pure calculation model; there are no experiments with substances. The processes mentioned (chlorohydrin process, direct oxidation, electrolysis, steam reforming) are industrial processes with chlorine, pressure and high temperatures. They are **not** recreated in school lessons.

## Curriculum

The topic fits the introductory phase of upper secondary school (grades 11 to 13), with revision later. Depending on the curriculum it includes:

- assessing production processes by sustainability and energy balance
- principles of green chemistry: atom economy, E factor, avoiding waste, energy efficiency
- recycling of plastics and metals; circular economy
- balancing and evaluating: naming the limits of a simple life-cycle assessment
- reaction enthalpy and the energy balance of a reaction (advanced level)

## Ideas for teaching

- **Prediction:** leave “Predict first” switched on. The class votes before the CO₂ bars become visible.
- **Group work:** each group investigates one product and presents what the result depends on (recycled share, electricity). Then evaluation: which further data would you need?
- **Typical misconceptions:**
  - “Recycling is always worth the same.” – Aluminium saves about 94 % of the energy, PET clearly less; the bars stand side by side.
  - “Green is always better.” – Green ammonia with coal power causes more CO₂ than grey; the electricity slider shows the switch at about 171 g per kWh.
  - “A high atom economy means a clean process.” – With a low yield and a lot of solvent the E factor rises despite 100 % atom economy.
  - “Energy is lost in the factory.” – It becomes waste heat; only part can be used, the minimum demand remains.
- **Further topics:** [Plastics](../../natural-products-and-plastics/plastics/) (kinds of recycling), [Winning and recycling metals](../../redox-and-electrochemistry/winning-metals/), [Haber-Bosch process](../../kinetics-and-equilibrium/haber-bosch-process/), [Hess's law](../../energetics/hess-law/) (reaction enthalpy), [Carbon cycle](../carbon-cycle/).
