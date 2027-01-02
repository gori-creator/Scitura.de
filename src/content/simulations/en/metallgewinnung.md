---
description: "Winning and recycling metals: reducing agents for metal oxides and oxygen affinity, the blast furnace with its zones and mass balance, refining pig iron into steel, fused-salt electrolysis of aluminium with Faraday calculations, and recycling with an energy and CO₂ comparison."
---

## What is it about?

Almost no metal occurs pure in nature. Metals are found as **ores**: oxides, sulfides or carbonates. To win the metal, its partner – usually oxygen – has to be taken away again. That is a **reduction**.

This needs a substance that binds oxygen **more strongly** than the metal does: a **reducing agent**. Whether it works depends on the metal, the reducing agent and the temperature. This also explains why people won copper 7000 years ago, but aluminium only 200 years ago.

### Oxygen transfer

When a metal oxide is reduced, oxygen moves from the oxide to the reducing agent:

**2 CuO + C → 2 Cu + CO₂**

- Copper oxide gives up oxygen: it is **reduced**.
- Carbon takes up oxygen: it is **oxidised**.
- Both happen at the same time: a **redox reaction**.

### Who holds on to oxygen more tightly?

If you order the metals by how strongly they bind oxygen, you get a series (**oxygen affinity**):

| binds oxygen … | metals |
|---|---|
| very weakly (noble) | silver, mercury |
| weakly | copper, lead |
| moderately | tin, iron, zinc |
| very strongly (base) | aluminium, magnesium |

A reducing agent takes the oxygen from **all oxides above it**. Silver oxide and mercury oxide even decompose on heating alone. For copper and lead, charcoal in a simple fire is enough. Iron needs a hot furnace. No everyday chemical reducing agent can free aluminium or magnesium – you need electric current.

**Temperature matters:** Above about 700 °C, carbon burns to carbon monoxide (CO) instead of CO₂. This reaction becomes more and more favourable as the temperature rises. That is why carbon reduces zinc oxide only above about 1000 °C.

At a more advanced level, the binding strength is described with the Gibbs energy: the number in the simulation is ΔG = ΔH − T · ΔS for forming the oxide, per mole of O₂. The more negative it is, the more tightly the oxygen is held.

### The blast furnace

In the blast furnace, iron ore (mainly Fe₂O₃) is reduced to pig iron. A large furnace produces about 10 000 t per day.

- The **burden** is charged from the top: layers of ore, coke and limestone.
- **Hot blast** (air at about 1200 °C) is blown in at the bottom. Coke burns: C + O₂ → CO₂. The temperature rises to about 2000 °C.
- On the glowing coke, CO₂ immediately turns into **carbon monoxide**: CO₂ + C ⇌ 2 CO (Boudouard equilibrium).
- The CO gas rises and reduces the ore step by step: Fe₂O₃ → Fe₃O₄ → FeO → Fe. Overall: **Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂**.
- The iron takes up carbon (about 4 %). This lets it melt at about 1150 °C instead of 1538 °C.
- The lime binds the sand in the ore as **slag**: CaO + SiO₂ → CaSiO₃.
- Liquid **pig iron** collects at the bottom, with the lighter slag on top.

From the equation, one tonne of iron needs at least 1.43 t of Fe₂O₃ and produces at least 1.18 t of CO₂. A real blast furnace emits about 1.5 t of CO₂, because the heat also comes from coke.

### From pig iron to steel

Pig iron contains about 4 % carbon plus silicon, manganese and phosphorus. It is hard but **brittle**. Only below 2 % carbon is it called **steel**: tough, forgeable and weldable.

In the **converter**, a lance blows pure oxygen onto the liquid pig iron (**refining**):

- First silicon burns to SiO₂, then mainly carbon to CO.
- The reactions are exothermic: the melt gets hotter (up to about 1650 °C) even though it is not heated.
- Lime binds SiO₂ and P₂O₅ in the slag.

Depending on the carbon content, different steels result: deep-drawing sheet (0.05 %), structural steel (0.2 %), rail steel (0.7 %), tool steel (1 %).

### Aluminium: fused-salt electrolysis

Aluminium oxide can hardly be reduced chemically. It is split with electricity instead:

- Al₂O₃ melts only at 2050 °C. In molten **cryolite** it dissolves at about 960 °C.
- At the **negative pole** (cathode, bottom of the pot), liquid aluminium forms: Al³⁺ + 3 e⁻ → Al.
- At the **positive pole** (carbon anodes), oxygen forms and burns the anodes: C + O₂ → CO₂.
- Overall: **2 Al₂O₃ + 3 C → 4 Al + 3 CO₂**

The mass follows **Faraday's law**: m = M · I · t · η / (z · F) with z = 3. A cell at 300 kA produces about 2.3 t of aluminium per day. At 4.2 V, each kilogram needs at least 12.5 kWh of electricity.

One tonne of aluminium needs about 4 t of **bauxite**, giving 1.9 t of alumina (Al₂O₃). Red mud is left behind.

### Recycling

Metal from scrap needs much less energy than metal from ore, because there is no reduction step:

| metal | from ore | from scrap | saving |
|---|---|---|---|
| steel | ≈ 20 MJ/kg | ≈ 7 MJ/kg | ≈ 65 % |
| aluminium | ≈ 170 MJ/kg | ≈ 9 MJ/kg | ≈ 95 % |
| copper | ≈ 50 MJ/kg | ≈ 12 MJ/kg | ≈ 75 % |

These are rough values; they depend on the plant and the electricity mix. Metals can be remelted any number of times without losing quality.

## Try it out

1. **Reducing agents view:** [Copper oxide with charcoal](?mode=reduktion&ox=cuo&rm=c&temp=600). Tap “Heat”. Read off on the right: where is carbon, where is copper oxide?
2. Heat [silver oxide](?mode=reduktion&ox=ag2o&rm=heat&temp=300) without any reducing agent. What happens? Lower the temperature to 150 °C.
3. [Zinc oxide with carbon](?mode=reduktion&ox=zno&rm=c&temp=800): raise the temperature slowly. When does it work? What changes about the product of the carbon?
4. Try [aluminium oxide with carbon](?mode=reduktion&ox=al2o3&rm=c&temp=1500). Go through all the reducing agents. Which one succeeds?
5. **Thermite:** [Iron oxide with aluminium](?mode=reduktion&ox=fe2o3&rm=al&temp=1200). How large is ΔH?
6. **Blast furnace view:** [Reduction zone](?mode=hochofen&zone=reduktion&tag=10000). Tap all the zones one after another. Where is CO formed, where is it used up?
7. Set the [daily output](?mode=hochofen&zone=gestell&tag=6000) to 6000 t. How much ore and how much CO₂ are involved?
8. **Steel view:** [Refining](?mode=stahl&bz=0&st=bau&ms=300). Start blowing. Which substance disappears first? When does pig iron become steel?
9. **Aluminium view:** [Electrolysis](?mode=aluminium&ia=300&zt=24&eta=95). Double the current. How do mass and energy change?
10. **Recycling view:** [Drinks can](?mode=recycling&met=al&quote=75). Compare with [steel](?mode=recycling&met=fe&quote=50). For which metal does recycling pay off most?
11. **Prediction:** Can hydrogen reduce iron oxide? Guess first, then check with [iron oxide and hydrogen](?mode=reduktion&ox=fe2o3&rm=h2&temp=800).

## Exercises

**1. Basic.** What can you use in the lab to reduce copper oxide to copper? Write the equation. [Load task](?mode=ueben&qn=1&_hide=1)

<details><summary>Solution</summary>

Charcoal: 2 CuO + C → 2 Cu + CO₂. Carbon binds oxygen more strongly than copper. Copper oxide is reduced, carbon is oxidised.

</details>

**2. Basic.** Which substance reduces most of the iron oxide in the blast furnace? [Load task](?mode=ueben&qn=3&_hide=1)

<details><summary>Solution</summary>

The gas carbon monoxide: Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂. Coke supplies the heat and, via CO₂ + C ⇌ 2 CO, the reducing agent.

</details>

**3. Basic.** Why is limestone added to the blast furnace? [Load task](?mode=ueben&qn=4&_hide=1)

<details><summary>Solution</summary>

Limestone decomposes to CaO, which binds the gangue (mainly sand): CaO + SiO₂ → CaSiO₃. The liquid slag floats on the pig iron and is tapped separately.

</details>

**4. Basic.** How do pig iron and steel differ? [Load task](?mode=ueben&qn=5&_hide=1)

<details><summary>Solution</summary>

Pig iron contains about 4 % carbon and is brittle. Steel contains at most about 2 % carbon and is tough and forgeable.

</details>

**5. Basic.** Why is aluminium not produced in a blast furnace? [Load task](?mode=ueben&qn=2&_hide=1)

<details><summary>Solution</summary>

Aluminium binds oxygen much more strongly than carbon does. Coke could reduce Al₂O₃ only above about 2000 °C. That is why aluminium oxide is split with electricity.

</details>

**6. Basic.** Recycled aluminium needs about 9 MJ/kg, new aluminium about 170 MJ/kg. What percentage of the energy is saved? [Load task](?mode=ueben&qn=6&_hide=1)

<details><summary>Solution</summary>

1 − 9/170 ≈ 0.95: about 95 %.

</details>

**7. Basic.** Silver oxide decomposes on heating without a reducing agent. What does this tell you about silver? [Load task](?mode=ueben&qn=7&_hide=1)

<details><summary>Solution</summary>

Silver binds oxygen only very weakly: it is a noble metal. Above about 195 °C, Ag₂O decomposes into silver and oxygen: 2 Ag₂O → 4 Ag + O₂.

</details>

**8. Advanced.** What is the minimum mass of Fe₂O₃ needed for 1 t of iron? [Load task](?mode=ueben&qn=8&_hide=1)

<details><summary>Solution</summary>

n(Fe) = 10⁶ g / 55.85 g/mol = 17 906 mol; n(Fe₂O₃) = 8953 mol; m = 8953 mol · 159.7 g/mol ≈ 1.43 t.

</details>

**9. Advanced.** According to Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂, what is the minimum mass of CO₂ per tonne of iron? [Load task](?mode=ueben&qn=9&_hide=1)

<details><summary>Solution</summary>

n(CO₂) = 1.5 · 17 906 mol = 26 860 mol; m = 26 860 mol · 44.01 g/mol ≈ 1.18 t. A real blast furnace emits about 1.5 t.

</details>

**10. Advanced.** A cell runs for 24 h at 300 kA with 95 % current efficiency. How much aluminium is produced? [Load task](?mode=ueben&qn=10&_hide=1)

<details><summary>Solution</summary>

Q = 300 000 A · 86 400 s = 2.592 · 10¹⁰ C; n(Al) = Q · 0.95 / (3 · F) = 85 070 mol; m ≈ 2295 kg.

</details>

**11. Advanced.** How much electrical energy does 1 kg of aluminium need at 4.2 V and 100 % current efficiency? [Load task](?mode=ueben&qn=11&_hide=1)

<details><summary>Solution</summary>

Q = 3 · F · 1000 g / 26.98 g/mol = 1.073 · 10⁷ C; W = U · Q = 4.51 · 10⁷ J ≈ 12.5 kWh.

</details>

**12. Advanced.** What is the minimum mass of anode carbon used per tonne of aluminium? [Load task](?mode=ueben&qn=12&_hide=1)

<details><summary>Solution</summary>

From 2 Al₂O₃ + 3 C → 4 Al + 3 CO₂, n(C) = 3/4 · n(Al) = 27 797 mol; m ≈ 0.33 t. In practice it is about 0.42 t.

</details>

**13. Advanced.** When 100 t of pig iron are refined, the carbon content falls from 4.3 % to 0.1 % and 0.5 % silicon is burnt as well. How much oxygen is needed if carbon burns 90 % to CO and 10 % to CO₂? [Load task](?mode=ueben&qn=13&_hide=1)

<details><summary>Solution</summary>

C: 4.2 t = 349 700 mol; O₂ for it 0.55 · 349 700 mol = 192 300 mol. Si: 0.5 t = 17 800 mol, needing 17 800 mol O₂. Together 210 100 mol · 32 g/mol ≈ 6.7 t.

</details>

**14. Advanced.** Can carbon reduce zinc oxide at 600 °C? And at 1200 °C? Explain. [Load task](?mode=ueben&qn=14&_hide=1)

<details><summary>Solution</summary>

Only at 1200 °C. Above about 1000 °C, carbon as CO binds oxygen more strongly than zinc, because forming CO becomes more and more favourable as the temperature rises (ΔS > 0).

</details>

## Common misconceptions

- **“In the blast furnace, iron is melted out of the ore.”** The ore is reduced chemically. Only the already reduced iron, which contains carbon, melts.
- **“Coke reduces the ore directly.”** Most of the work is done by the gas CO, which forms from coke and CO₂.
- **“Steel is pure iron.”** Steel contains up to 2 % carbon and often alloying metals. The carbon is exactly what makes it hard.
- **“Aluminium was discovered so late because it is rare.”** Aluminium is the most common metal in the Earth's crust. It binds oxygen so strongly that only electrolysis could help.
- **“Recycling only saves raw materials.”** Above all, it saves energy: about 95 % for aluminium.
- **“A reducing agent always works.”** Whether an oxide is reduced depends on the partner and on the temperature.

## Model and limits

- ΔH and ΔS are assumed to be independent of temperature. Melting and boiling (zinc boils at 907 °C, mercury at 357 °C) are not included. Kinetics are missing: many reactions need a starting temperature even though they are possible.
- The blast furnace values are typical for a modern furnace. Every plant is different.
- The contents in the converter follow simplified curves.
- Energy and CO₂ values for recycling are rounded guide values; they depend strongly on the electricity mix.

## Ideas for the classroom

- **Experiment:** Heat copper oxide with charcoal powder in a test tube and pass the gas through limewater. Then explain the result with the simulation.
- **History:** Copper Age, Bronze Age, Iron Age – and aluminium, which around 1850 was more expensive than gold. Compare the timeline with the oxygen affinity series.
- **Calculating:** Mass balance of the blast furnace in groups; one zone per group.
- **Evaluating:** Blast furnace versus direct reduction with hydrogen (“green steel”): what changes for CO₂, what for electricity demand?
- Next steps: redox series, oxidation numbers, electrolysis and Faraday's laws, Gibbs energy (Ellingham diagram), corrosion.
