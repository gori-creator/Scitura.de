---
description: Batteries and rechargeable cells, interactive – cells in cross-section with a particle lens, discharge curves, lead–acid battery with a hydrometer, lithium-ion cell with CC-CV charging, cells in series and parallel, comparing cell types and capacity from Faraday’s laws.
---

## What is it about?

A battery does not store electricity; it stores **substances**: zinc and manganese dioxide, lead and lead dioxide, lithium in graphite. When the two terminals are connected through a device, these substances react with each other, but at separate places. At the **negative electrode** particles give off electrons (oxidation); at the **positive electrode** other particles take up electrons (reduction). The electrons flow through the device, while inside the cell ions move through the **electrolyte**. A technical cell is a galvanic cell in a handy package.

There are two kinds:

- **Primary cells** (batteries in the narrow sense) deliver current once. Afterwards the substances are used up and the reverse reaction does not run cleanly. Examples: zinc–carbon cell, alkaline cell.
- **Secondary cells** (rechargeable cells) can be charged. A charger forces the reverse reaction, which is an electrolysis. Examples: lead–acid battery, nickel–metal hydride cell, lithium-ion cell.

### Structure of a cell

Every cell has the same parts: the negative and positive electrodes with their active materials, an electrolyte that conducts ions, a **separator** that keeps the electrodes apart but lets ions through, **current collectors** that take the current from the active materials, and a case. In an alkaline cell the zinc powder sits as a gel in the middle and the manganese dioxide forms a ring along the steel can – which is why the can is the positive terminal.

### Electrode reactions during discharge

Alkaline cell (potassium hydroxide as electrolyte):

$$
\begin{aligned}
\text{negative (anode):}\quad & \text{Zn} + 2\,\text{OH}^- \rightarrow \text{ZnO} + \text{H}_2\text{O} + 2\,\text{e}^- \\
\text{positive (cathode):}\quad & 2\,\text{MnO}_2 + 2\,\text{H}_2\text{O} + 2\,\text{e}^- \rightarrow 2\,\text{MnO(OH)} + 2\,\text{OH}^-
\end{aligned}
$$

Lead–acid battery (dilute sulfuric acid):

$$
\begin{aligned}
\text{negative:}\quad & \text{Pb} + \text{SO}_4^{2-} \rightarrow \text{PbSO}_4 + 2\,\text{e}^- \\
\text{positive:}\quad & \text{PbO}_2 + \text{SO}_4^{2-} + 4\,\text{H}^+ + 2\,\text{e}^- \rightarrow \text{PbSO}_4 + 2\,\text{H}_2\text{O}
\end{aligned}
$$

Lead sulfate forms on both plates and the sulfuric acid is used up. So during discharge the **density of the acid** falls, from about 1.28 g/cm³ (full) to about 1.12 g/cm³ (empty). A hydrometer therefore measures the state of charge. A rule of thumb for the open-circuit voltage of a lead cell is $U_0 \approx \rho + 0.84\,\text{V}$ (density in g/cm³ as a number).

Lithium-ion cell: lithium is stored in graphite, moves as Li⁺ through the electrolyte and enters the metal oxide. When charging it moves back. This is called the “rocking chair” principle, because no metallic lithium should ever form.

$$
\text{LiC}_6 + \text{CoO}_2 \rightarrow \text{C}_6 + \text{LiCoO}_2
$$

### Charging: the poles stay, anode and cathode swap

When charging, all reactions run backwards. The negative electrode is now reduced, so it is the **cathode**. The positive electrode is oxidised, so it is the **anode**. The poles themselves do not change: the positive terminal of the cell is connected to the positive terminal of the charger. If a lead–acid battery is overcharged, the current splits water. Hydrogen forms at the negative electrode and oxygen at the positive one; together they form an **explosive mixture**.

### Capacity and energy

The **capacity** tells you how much charge a cell delivers, in ampere-hours: $Q = I \cdot t$, with $1\,\text{Ah} = 3600\,\text{C}$. The **energy** also depends on the voltage: $W = U \cdot Q$, in watt-hours. Cells **in series** add their voltages. Cells **in parallel** add their capacities. Either way the energy grows with the number of cells.

Faraday’s laws give the **theoretical capacity** of an electrode material. For zinc ($z = 2$, $M = 65.38$ g/mol):

$$
\frac{Q}{m} = \frac{z \cdot F}{M} = \frac{2 \cdot 96\,485\,\tfrac{\text{C}}{\text{mol}}}{65.38\,\tfrac{\text{g}}{\text{mol}}} = 2952\,\tfrac{\text{C}}{\text{g}} = 820\,\tfrac{\text{mAh}}{\text{g}}
$$

Real cells reach only part of this: the case, collectors, electrolyte and water add mass, and not all of the material reacts.

### Discharge curve and internal resistance

Under load the voltage at the terminals, the **terminal voltage**, is lower than the **open-circuit voltage** $U_0$. Part of the voltage is lost across the **internal resistance** $R_i$:

$$
U = U_0 - I \cdot R_i
$$

“Empty” does not mean “no voltage”: a cell counts as empty when the terminal voltage reaches the **cut-off voltage**, about 0.9 V for an alkaline cell. At high current this happens earlier, and you get less charge and less energy out of the cell.

## Try it

1. [Alkaline cell](?mode=aufbau&cell=alkaline): press play and tap the parts. Where do particles give off electrons, where do they take them up?
2. [Lithium-ion cell](?mode=aufbau&cell=li-ion): watch the particle lenses at both electrodes. Which particle moves through the electrolyte?
3. [Zinc–carbon vs alkaline](?mode=entladen&cell=zinc-carbon&ref=alkaline&rate=0.1): both cells deliver the same current. Which one lasts longer, and why?
4. [Discharging lead–acid](?mode=entladen&cell=lead-acid&rate=0.2): watch the hydrometer. Why does the acid get weaker?
5. [Overcharging lead–acid](?mode=laden&cell=lead-acid&over=1&soc=0.5&crate=0.2): what happens when the battery is full and current keeps flowing?
6. [Charging Li-ion](?mode=laden&cell=li-ion&soc=0.1&crate=0.5): constant current first, then constant voltage. When does the current start to fall?
7. [Car battery](?mode=schaltung&cell=lead-acid&ns=6&np=1): six lead cells in series. How do voltage and capacity depend on the circuit?
8. [Battery pack 3s2p](?mode=schaltung&cell=li-ion&ns=3&np=2): what changes if you add a third string in parallel?
9. [Smartphone](?mode=vergleich&app=phone&cell=lead-acid): why is there no lead–acid battery in a smartphone? Choose a better cell type.
10. [High current](?mode=entladen&lvl=adv&cell=alkaline&load=motor&rate=1): the terminal voltage drops. Compare it with the open-circuit voltage.
11. [Lithium](?mode=kapazitaet&lvl=adv&mat=li&m=1&cell=li-ion): why does one gram of lithium deliver so much more charge than one gram of lead?

## How to use it

- **View:** Structure, Discharge, Charge, Circuit, Comparison and Capacity. The Capacity view and the curves with the open-circuit voltage are meant for the higher level.
- **Structure:** press play and the cell works. Electrons run through the wire, ions through the electrolyte, and the lenses show how the substances change at the negative and positive electrodes. Tap a part to name it. For rechargeable cells, **Direction** switches to charging.
- **Discharge:** choose the cell type, device and load (1 C is the current that empties the cell in about one hour). Play discharges in time-lapse. **Keep curve** stores a curve for comparison; the **comparison curve** shows another cell type at the same current.
- **Charge:** choose the charging current and the initial state of charge. For lead–acid, the hydrometer shows the density. **Keep charging without cut-off** shows what happens when overcharging.
- **Circuit:** number of cells in series and of strings in parallel; the calculation is on the right.
- **Comparison:** choose an application and tap an area in the chart. The card lists reasons for and against the cell type.
- **Capacity:** choose the electrode material and the mass; the calculation goes from mass via amount of substance to charge.
- **Numbers** hides results so you can calculate first.

## Model limits

- The discharge curves are simplified curves of typical cells (**typical values**), not manufacturers’ data. Temperature is not taken into account.
- The internal resistance is constant (**model assumption**). In reality it rises towards the end of discharge and in the cold. A simple knee models the steep drop just before the end.
- At high current the cell delivers less charge; the simulation uses Peukert’s law with a fixed exponent (**model assumption**).
- The acid density of the lead–acid cell changes linearly with the state of charge; the open-circuit voltage follows the rule of thumb $U_0 \approx \rho + 0.84\,\text{V}$ (**typical value**).
- Energy densities, cycle numbers and self-discharge are rounded typical values (**typical values**) and vary widely with the design.
- The reactions of the zinc–carbon and alkaline cells use the usual school notation with MnO(OH); the real chemistry of the manganese dioxide electrode is more complicated.

## Tasks

### Task 1: The alkaline cell (basic level)

Write the electrode reactions of the alkaline cell during discharge. Which pole is the anode, which the cathode? How do you recognise oxidation and reduction? [Load task](?mode=aufbau&cell=alkaline&_hide=1)

<details>
<summary>Show solution</summary>

Negative pole (anode, oxidation): $\text{Zn} + 2\,\text{OH}^- \rightarrow \text{ZnO} + \text{H}_2\text{O} + 2\,\text{e}^-$. Zinc gives off electrons; its oxidation number rises from 0 to +II. Positive pole (cathode, reduction): $2\,\text{MnO}_2 + 2\,\text{H}_2\text{O} + 2\,\text{e}^- \rightarrow 2\,\text{MnO(OH)} + 2\,\text{OH}^-$. Manganese takes up electrons and goes from +IV to +III. Overall: $\text{Zn} + 2\,\text{MnO}_2 + \text{H}_2\text{O} \rightarrow \text{ZnO} + 2\,\text{MnO(OH)}$. [Show in the simulation](?mode=aufbau&cell=alkaline&ox=1)

</details>

### Task 2: Battery or rechargeable? (basic level)

Why can a lead–acid battery be charged but a zinc–carbon cell cannot? Explain using the reactions. [Load task](?mode=laden&cell=zinc-carbon&_hide=1)

<details>
<summary>Show solution</summary>

In the lead–acid battery the lead sulfate stays on both plates as a solid. When charging it can be turned back into lead and lead dioxide; the reaction runs cleanly in reverse. In the zinc–carbon cell the zinc can dissolves as Zn²⁺ and ammonia forms. Charging would deposit zinc unevenly, and gas would form. The cell can leak or burst. [Show in the simulation](?mode=aufbau&cell=lead-acid&dir=chg)

</details>

### Task 3: How long does the cell last? (basic level)

An AA cell has 2500 mAh. How long can it run a device drawing 250 mA, in theory? Compare with the simulation and explain the difference. [Load task](?mode=entladen&cell=alkaline&rate=0.1&_hide=1)

<details>
<summary>Show solution</summary>

$t = Q / I = 2500\,\text{mAh} / 250\,\text{mA} = 10\,\text{h}$. The simulation gives only about 8 h and just under 2 Ah. The 2500 mAh apply to a small current (25 mA). At 250 mA the voltage reaches the cut-off of 0.9 V earlier, and part of the zinc and manganese dioxide stays unused. [Show in the simulation](?mode=entladen&cell=alkaline&rate=0.1)

</details>

### Task 4: Energy in watt-hours (basic level)

Calculate the energy of an AA cell (1.5 V; 2.5 Ah) and of a smartphone battery (3.85 V; 4000 mAh). How many AA cells would you need for the energy of the smartphone battery? [Load task](?mode=schaltung&cell=alkaline&ns=1&np=1&_hide=1)

<details>
<summary>Show solution</summary>

$W = U \cdot Q = 1.5\,\text{V} \cdot 2.5\,\text{Ah} = 3.75\,\text{Wh}$. Smartphone: $3.85\,\text{V} \cdot 4.0\,\text{Ah} = 15.4\,\text{Wh}$. That is about four AA cells ($15.4 / 3.75 \approx 4.1$). [Show in the simulation](?mode=schaltung&cell=alkaline&ns=1&np=1)

</details>

### Task 5: The car battery (basic level)

A lead cell has 2.0 V. How many cells does a 12 V car battery need, and how are they connected? How much energy does the battery store at 60 Ah? [Load task](?mode=schaltung&cell=lead-acid&ns=1&np=1&_hide=1)

<details>
<summary>Show solution</summary>

$12\,\text{V} / 2.0\,\text{V} = 6$ cells in series. In series the voltages add up and the capacity stays at 60 Ah. $W = 12\,\text{V} \cdot 60\,\text{Ah} = 720\,\text{Wh}$. [Show in the simulation](?mode=schaltung&cell=lead-acid&ns=6&np=1)

</details>

### Task 6: The hydrometer (basic level)

Discharge the lead–acid cell and watch the hydrometer. Why does the density of the acid fall? Which open-circuit voltage do you expect at a density of 1.20 g/cm³? [Load task](?mode=entladen&cell=lead-acid&rate=0.2&_hide=1)

<details>
<summary>Show solution</summary>

At both plates sulfate ions are bound as lead sulfate, and at the positive plate H⁺ also turns into water. There is less sulfuric acid and more water, so the solution becomes weaker and lighter. Rule of thumb: $U_0 \approx 1.20 + 0.84 = 2.04\,\text{V}$, roughly half charged. [Show in the simulation](?mode=entladen&cell=lead-acid&rate=0.2)

</details>

### Task 7: Charging and overcharging (higher level)

Write the electrode reactions when charging the lead–acid cell and assign anode and cathode. What happens if you keep charging when the battery is full? How much hydrogen forms in one hour at 12 A? [Load task](?mode=laden&cell=lead-acid&over=1&soc=0.5&crate=0.2&_hide=1)

<details>
<summary>Show solution</summary>

Negative pole (now cathode, reduction): $\text{PbSO}_4 + 2\,\text{e}^- \rightarrow \text{Pb} + \text{SO}_4^{2-}$. Positive pole (now anode, oxidation): $\text{PbSO}_4 + 2\,\text{H}_2\text{O} \rightarrow \text{PbO}_2 + \text{SO}_4^{2-} + 4\,\text{H}^+ + 2\,\text{e}^-$. Once the lead sulfate is used up, the current splits water: hydrogen at the negative pole, oxygen at the positive pole – an explosive mixture. $n(\text{e}^-) = 12\,\text{A} \cdot 3600\,\text{s} / 96\,485\,\tfrac{\text{C}}{\text{mol}} = 0.448\,\text{mol}$, $n(\text{H}_2) = 0.224\,\text{mol} \approx 5.5\,\text{L}$ (at 25 °C) and half as much oxygen. That is why you ventilate and avoid sparks when charging. [Show in the simulation](?mode=laden&cell=lead-acid&over=1&soc=0.5&crate=0.2)

</details>

### Task 8: The lithium-ion cell (higher level)

Write the electrode reactions when charging. Why does the charger limit the voltage to 4.2 V and finish with a falling current (CC-CV)? Why must no metallic lithium form? [Load task](?mode=aufbau&cell=li-ion&dir=chg&lvl=adv&_hide=1)

<details>
<summary>Show solution</summary>

Negative pole (cathode when charging): $\text{C}_6 + \text{Li}^+ + \text{e}^- \rightarrow \text{LiC}_6$. Positive pole (anode when charging): $\text{LiCoO}_2 \rightarrow \text{CoO}_2 + \text{Li}^+ + \text{e}^-$. If charging is too fast or goes above 4.2 V, the lithium cannot enter the graphite quickly enough. It then deposits as metal in fine needles (dendrites). These can pierce the separator and cause an internal short circuit; the cell can heat up strongly and catch fire. So the charger first uses a constant current and then holds 4.2 V while the current falls. [Show in the simulation](?mode=laden&cell=li-ion&soc=0.1&crate=0.5)

</details>

### Task 9: Capacity of one gram of zinc (higher level)

Use Faraday’s laws to calculate the maximum charge (in mAh) that one gram of zinc can deliver. How much zinc do you need at least for 2.5 Ah? [Load task](?mode=kapazitaet&lvl=adv&mat=zn&m=1&cell=alkaline&_hide=1)

<details>
<summary>Show solution</summary>

$n(\text{Zn}) = 1\,\text{g} / 65.38\,\tfrac{\text{g}}{\text{mol}} = 0.0153\,\text{mol}$, $n(\text{e}^-) = 2 \cdot n = 0.0306\,\text{mol}$, $Q = n(\text{e}^-) \cdot F = 2952\,\text{C} = 0.820\,\text{Ah} = 820\,\text{mAh}$. For 2.5 Ah you need $2.5 / 0.820 \approx 3.05\,\text{g}$ of zinc. A real AA cell contains a little more, because not all of the zinc reacts. [Show in the simulation](?mode=kapazitaet&lvl=adv&mat=zn&m=1&cell=alkaline)

</details>

### Task 10: Theoretical energy density of the lead–acid battery (higher level)

From the overall reaction $\text{Pb} + \text{PbO}_2 + 2\,\text{H}_2\text{SO}_4 \rightarrow 2\,\text{PbSO}_4 + 2\,\text{H}_2\text{O}$, calculate the theoretical capacity per kilogram of reactants and the energy density at 2.05 V. Compare with the typical value of 30–40 Wh/kg. [Load task](?mode=kapazitaet&lvl=adv&mat=pb&m=1&cell=lead-acid&_hide=1)

<details>
<summary>Show solution</summary>

Each formula conversion moves 2 mol of electrons, i.e. $2 \cdot 26.8\,\text{Ah} = 53.6\,\text{Ah}$. The mass of the reactants is $207.2 + 239.2 + 2 \cdot 98.08 = 642.6\,\text{g}$. So $53.6\,\text{Ah} / 0.6426\,\text{kg} = 83.4\,\tfrac{\text{Ah}}{\text{kg}}$ and $83.4 \cdot 2.05\,\text{V} \approx 171\,\tfrac{\text{Wh}}{\text{kg}}$. Real batteries reach only about a fifth of this: grids, case and the water in the acid add mass, and the plates do not react completely. [Show in the simulation](?mode=kapazitaet&lvl=adv&mat=pb&m=1&cell=lead-acid)

</details>

### Task 11: Internal resistance (higher level)

A cell has an open-circuit voltage of 3.7 V and an internal resistance of 0.15 Ω. What terminal voltage do you measure at 2 A? How much power turns into heat inside the cell? Check the calculation with the alkaline cell in the simulation (also 0.15 Ω). [Load task](?mode=entladen&lvl=adv&cell=alkaline&rate=0.8&_hide=1)

<details>
<summary>Show solution</summary>

$U = U_0 - I \cdot R_i = 3.7\,\text{V} - 2\,\text{A} \cdot 0.15\,\Omega = 3.4\,\text{V}$. Inside the cell $P = I^2 \cdot R_i = 4\,\text{A}^2 \cdot 0.15\,\Omega = 0.6\,\text{W}$ becomes heat. In the simulation the terminal voltage at 2 A is also 0.30 V below the open-circuit voltage. The cell therefore reaches the cut-off after about 1.2 Ah instead of 2.5 Ah. [Show in the simulation](?mode=entladen&lvl=adv&cell=alkaline&rate=0.8)

</details>

### Task 12: Battery pack 3s2p (higher level)

A battery pack is made of lithium-ion cells with 3.6 V and 3.0 Ah each: three in series, two such strings in parallel. Calculate voltage, capacity and energy. How heavy would a lead–acid battery with the same energy be (about 35 Wh/kg), if one lithium cell weighs 47 g? [Load task](?mode=schaltung&cell=li-ion&ns=3&np=2&_hide=1)

<details>
<summary>Show solution</summary>

$U = 3 \cdot 3.6\,\text{V} = 10.8\,\text{V}$, $Q = 2 \cdot 3.0\,\text{Ah} = 6.0\,\text{Ah}$, $W = 10.8\,\text{V} \cdot 6.0\,\text{Ah} = 64.8\,\text{Wh}$. The six cells weigh $6 \cdot 47\,\text{g} = 0.28\,\text{kg}$; a lead–acid battery would need $64.8 / 35 \approx 1.9\,\text{kg}$, almost seven times as much. [Show in the simulation](?mode=schaltung&cell=li-ion&ns=3&np=2)

</details>

## Curriculum

Batteries and rechargeable cells belong to electrochemistry in upper secondary school in most curricula, often with a first introduction in lower secondary. Depending on the curriculum this includes:

- structure and function of primary and rechargeable cells as galvanic cells; electrode reactions with oxidation and reduction
- charging as electrolysis; roles of anode and cathode when charging and discharging
- capacity and energy, cells in series and in parallel
- comparing cell types by voltage, energy density, lifetime, raw materials, safety and disposal
- at the higher level: capacity from Faraday’s laws, characteristic curves with internal resistance, the lithium-ion cell as an example of modern energy storage

## Ideas for the classroom

- **Open a battery – but only on screen:** real batteries are not opened. The cross-sections in the simulation replace this. Learners name the parts themselves first and then check by tapping.
- **Practical: lead–acid cell:** two lead sheets in dilute sulfuric acid, charge briefly at 4 V (brown lead dioxide forms at the positive pole), then run a small motor or an LED. Safety goggles; sulfuric acid is corrosive, lead and lead compounds are toxic. Charging produces an explosive gas mixture, so ventilate and keep flames away. Carry out a risk assessment according to the school’s current rules.
- **Measure instead of believing:** discharge an AA cell through a resistor (about 10 Ω) and measure the voltage every quarter of an hour. The curve looks like the one in the simulation.
- **Justify applications:** in the Comparison view, groups each choose a cell for one application and defend their choice. Then everyone compares the reasons: mass, self-discharge, cycles, current.
- **Disposal and raw materials:** old batteries go into the collection box. Lead–acid batteries are almost completely recycled; in lithium cells cobalt, nickel and lithium are valuable and critical raw materials.
- **Typical misconceptions:**
  - “A battery stores electricity.” – It stores substances that react during discharge.
  - “Electrons move through the electrolyte.” – Ions move in the electrolyte; electrons only through the wire.
  - “A flat battery has no voltage left.” – Its voltage is just below the cut-off voltage.
  - “When charging, the positive pole becomes the negative pole.” – The poles stay; anode and cathode swap.
  - “More volts means a longer running time.” – Running time depends on the energy and the consumption.
  - “More current gets more out of the battery.” – At high current it delivers less charge and less energy.
- **Further topics:** fuel cell (the reactants are supplied from outside), electrolysis and Faraday’s laws, electrochemical series.
