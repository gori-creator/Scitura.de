---
description: Interactive electrolysis – copper(II) chloride and zinc iodide in a U-tube, splitting water in the Hofmann apparatus, decomposition voltage from the current–voltage curve, overpotential, deposition potentials and copper refining.
---

## What is it about?

In a galvanic cell a redox reaction runs by itself and delivers current. In **electrolysis** it is the other way round: an external power supply **forces** a redox reaction that would not run on its own. This is how chlorine, hydrogen, sodium hydroxide, aluminium and pure copper are produced; charging a rechargeable battery is an electrolysis as well.

A simple set-up consists of

- a **power supply** (direct voltage) whose negative and positive poles are each connected to an electrode,
- two **electrodes** made of a material that does not react itself (graphite, platinum),
- an **electrolyte solution** with mobile ions, for example copper(II) chloride solution in a U-tube,
- an **ammeter** in the circuit.

What happens at the electrodes is set by the pole:

- The **negative pole** supplies electrons. Particles are **reduced** there; this electrode is the **cathode**. With copper(II) chloride: $\text{Cu}^{2+} + 2\,\text{e}^- \rightarrow \text{Cu}$, a red copper layer grows.
- The **positive pole** takes up electrons. Particles are **oxidised** there; this electrode is the **anode**: $2\,\text{Cl}^- \rightarrow \text{Cl}_2 + 2\,\text{e}^-$, bubbles of yellow-green, pungent chlorine rise.
- Overall reaction: $\text{Cu}^{2+} + 2\,\text{Cl}^- \rightarrow \text{Cu} + \text{Cl}_2$

The rule from the galvanic cell still holds: **anode = oxidation, cathode = reduction.** Only the poles are swapped. In electrolysis the anode is the positive pole, in a galvanic cell it is the negative pole.

**What carries the current?** Electrons flow in the wire. There are no free electrons in the solution; there **ions** move: cations (Cu²⁺, Zn²⁺, H⁺) to the negative pole, anions (Cl⁻, I⁻, OH⁻) to the positive pole. Electrons are only handed over at the electrode surfaces. The particle lens in the “Experiment” view shows this.

### Zinc iodide and the back voltage

When zinc iodide solution is electrolysed, grey, needle-like zinc crystals grow at the negative pole, and the solution turns brown with iodine at the positive pole:

$$
\text{Zn}^{2+} + 2\,\text{I}^- \rightarrow \text{Zn} + \text{I}_2
$$

If you then disconnect the power supply and connect a voltmeter, it reads about **1.3 V**. The products zinc and iodine form a **galvanic cell** that works against the power supply. The power supply has to overcome at least this **back voltage** (also called polarisation voltage) before the electrolysis keeps running. It can be calculated with the Nernst equation from the potentials of the products. In the simulation (0.5 mol/L ZnI₂, i.e. $c(\text{I}^-) = 1\,\text{mol/L}$):

$$
U = E(\text{I}_2/\text{I}^-) - E(\text{Zn}^{2+}/\text{Zn}) = 0.54\,\text{V} - (-0.76\,\text{V} + 0.0296\,\text{V} \cdot \lg 0.5) \approx 1.31\,\text{V}
$$

### Decomposition voltage

If you raise the supply voltage slowly, hardly any current flows at first. Only above the **decomposition voltage** $U_Z$ does the current rise clearly and roughly linearly. You find $U_Z$ by drawing a straight line through the steep, straight part of the current–voltage curve and extending it to the U-axis (“Decomposition voltage” view). Above $U_Z$, approximately

$$
I = \frac{U - U_Z}{R},
$$

where $R$ is the resistance of the solution. Concentrated solutions conduct better, so the line is steeper.

For zinc iodide and zinc bromide, $U_Z$ almost equals the back voltage. For hydrochloric acid, $U_Z$ is about 2.2 V, clearly larger than the back voltage of 1.36 V. The difference is the **overpotential** (see below).

### Splitting water in the Hofmann apparatus

Pure water hardly conducts, because it contains almost no ions. Add a little sodium sulfate or sulfuric acid and water can be split. At platinum electrodes:

- at the negative pole: $4\,\text{H}_2\text{O} + 4\,\text{e}^- \rightarrow 2\,\text{H}_2 + 4\,\text{OH}^-$
- at the positive pole: $2\,\text{H}_2\text{O} \rightarrow \text{O}_2 + 4\,\text{H}^+ + 4\,\text{e}^-$
- overall: $2\,\text{H}_2\text{O} \rightarrow 2\,\text{H}_2 + \text{O}_2$

For the same four electrons, two molecules of hydrogen form but only one molecule of oxygen. At the same pressure and temperature, equal numbers of gas particles take up equal volumes (Avogadro's law), so $V(\text{H}_2) : V(\text{O}_2) = 2 : 1$. Tests: hydrogen burns with a **pop** (pop test), a glowing wooden splint **relights** in oxygen (glowing splint test).

The sodium sulfate is not used up. Its ions only carry the current. With universal indicator you still see a change: OH⁻ ions form at the negative pole (alkaline, blue to violet), H⁺ ions at the positive pole (acidic, red). Mixed again, the solution is neutral.

### Advanced: deposition potential and overpotential

Which reaction takes place at an electrode is decided by the **deposition potentials**:

- At the cathode, the substance that is easiest to reduce reacts, i.e. the one with the **highest** deposition potential.
- At the anode, the substance that is easiest to oxidise reacts, i.e. the one with the **lowest** deposition potential.
- The decomposition voltage is the difference: $U_Z = E_\text{deposition}(\text{anode}) - E_\text{deposition}(\text{cathode})$.

The deposition potential has two parts:

$$
E_\text{deposition} = E_\text{Nernst} \pm \eta
$$

$E_\text{Nernst}$ takes the concentrations into account (for water also the pH: $E(\text{H}^+/\text{H}_2) = -0.059\,\text{V} \cdot \text{pH}$, $E(\text{O}_2/\text{H}_2\text{O}) = 1.23\,\text{V} - 0.059\,\text{V} \cdot \text{pH}$). The **overpotential** $\eta$ is an extra amount needed mainly when **gases** form. At the cathode $\eta$ is subtracted, at the anode it is added. It depends on the

- **electrode material:** hydrogen forms on platinised platinum almost without overpotential (0.01 V at 1 mA/cm²), on graphite it needs 0.47 V, on mercury more than 1 V,
- **gas:** oxygen usually has a large overpotential, chlorine a small one,
- **current density:** the larger the current per area, the larger $\eta$. Typically about 0.12 V more per tenfold current density (Tafel line).

Example, splitting water on platinised platinum at 1 mA/cm²:

$$
U_Z = 1.23\,\text{V} + 0.46\,\text{V} + 0.01\,\text{V} = 1.70\,\text{V}
$$

### Advanced: why salt solution gives hydrogen and chlorine

In sodium chloride solution, two reactions compete at each electrode:

- **Cathode:** Na⁺ would need −2.71 V. Water is much easier to reduce: −0.41 V at pH 7, on graphite at 100 mA/cm² with overpotential about −1.12 V. **Hydrogen** forms, never sodium.
- **Anode:** Without overpotential, oxygen (0.82 V at pH 7) would clearly beat chlorine (1.36 V). With overpotential both are close together in concentrated solution, chlorine just ahead (1.52 V versus 1.56 V). Mainly **chlorine** forms. In dilute solution the chlorine potential rises according to Nernst, and then mainly oxygen forms.

This is how the chlor-alkali process produces chlorine, hydrogen and sodium hydroxide solution (the OH⁻ ions from the cathode stay in solution with the Na⁺ ions). The example shows: it is not the most abundant ion that reacts, but the substance with the most favourable deposition potential.

**Zinc**, too, can be deposited from aqueous solution, although $E°(\text{Zn}^{2+}/\text{Zn}) = -0.76\,\text{V}$ lies below the hydrogen potential: the overpotential of hydrogen on graphite and on zinc is so large that zinc wins. Zinc production by electrolysis is based on this.

### Advanced: copper refining

Crude copper contains a few percent of other metals. It is purified by hanging it as the **anode** in copper sulfate solution; the **cathode** is a thin sheet of pure copper. The voltage is small (in industry about 0.2 to 0.4 V), because the same reaction runs at both electrodes in opposite directions. The decomposition voltage is zero; only the voltage for the resistance of the solution is needed.

- At the anode, copper and all **less noble** metals (zinc, iron, nickel) go into solution as ions.
- **More noble** metals (silver, gold) are not oxidised at this small voltage. They fall to the bottom as **anode slime**, from which they are recovered later.
- Only **copper** is deposited at the cathode. Zn²⁺, Fe²⁺ and Ni²⁺ stay in solution, because their deposition potential is much lower.

Because the impurities use up charge without supplying copper, the copper ion concentration slowly decreases and the foreign ions build up. The electrolyte therefore has to be renewed regularly.

## How to use it

- **View:** Experiment (U-tube), Splitting water (Hofmann apparatus), Decomposition voltage (current–voltage curve), Deposition (potential ladders) and Refining. The last two are intended for the advanced level.
- **Level “Advanced”:** unlocks concentration, electrode material, current density and more electrolytes.
- **Play** runs the electrolysis in time-lapse; the charge that has flowed and the amount formed are shown in the side panel.
- **Disconnect power supply:** a voltmeter then measures the back voltage of the products.
- **Predict first:** before starting, choose what forms at each pole. The answer appears after both choices.
- **Pop test and glowing splint** in the Hofmann apparatus, once enough gas has collected.
- **Record value** or **Record a series** in “Decomposition voltage”. The best-fit line appears from two points in the steep part.

## Model limits

- The overpotentials are **guide values** from a table for 1 mA/cm², extrapolated with a typical Tafel slope (0.12 V per power of ten for H₂ and O₂, 0.04 V for Cl₂). Real values depend strongly on the surface and how it was treated. The table has no value for zinc.
- Overpotentials for depositing metals and for forming bromine and iodine are neglected.
- Salt solutions are treated as neutral (pH 7), although copper(II) chloride solution, for example, is slightly acidic. pH changes at the electrodes during the experiment are not included in the calculation.
- If two deposition potentials are less than 0.1 V apart, the simulation reports “mainly …, also …”; it does not calculate the exact proportions.
- Concentrations instead of activities; the resistance of the solution is estimated. The products are determined at a fixed current density and do not change at small voltages.
- In refining, the impurities are spread evenly through the anode.

## Tasks

### Task 1: Copper(II) chloride

Describe what can be observed at both poles when copper(II) chloride solution is electrolysed. Write the half-equations and the overall equation. [Load task](?el=cucl2&U=6&_hide=1)

<details>
<summary>Show solution</summary>

At the negative pole (cathode) a red copper layer forms: $\text{Cu}^{2+} + 2\,\text{e}^- \rightarrow \text{Cu}$ (reduction). At the positive pole (anode) bubbles of a yellow-green, pungent gas rise: $2\,\text{Cl}^- \rightarrow \text{Cl}_2 + 2\,\text{e}^-$ (oxidation). Overall: $\text{Cu}^{2+} + 2\,\text{Cl}^- \rightarrow \text{Cu} + \text{Cl}_2$. The blue colour of the solution fades a little over time. [Show in the simulation](?el=cucl2&U=6)

</details>

### Task 2: Predicting zinc iodide

What forms at the negative pole and what at the positive pole when zinc iodide solution is electrolysed? Predict first, then check. Why does the solution turn brown at one pole? [Load task](?el=zni2&U=4&ask=1&_hide=1)

<details>
<summary>Show solution</summary>

At the negative pole zinc ions are reduced and grey zinc crystals grow: $\text{Zn}^{2+} + 2\,\text{e}^- \rightarrow \text{Zn}$. At the positive pole iodide ions are oxidised: $2\,\text{I}^- \rightarrow \text{I}_2 + 2\,\text{e}^-$. Iodine dissolves brown together with the remaining iodide ions (as $\text{I}_3^-$), hence the brown streaks at the positive pole. No hydrogen forms although water is present (see task 11). [Show in the simulation](?el=zni2&U=4&lens=1)

</details>

### Task 3: What moves where?

Switch on the particle lens. Which particles move in the solution, which in the wire? In which direction? [Load task](?el=zni2&U=4&lens=1&_hide=1)

<details>
<summary>Show solution</summary>

Only ions move in the solution: the positive zinc ions to the negative pole, the negative iodide ions to the positive pole. Electrons flow only in the wire, from the negative pole of the power supply to the cathode and from the anode back to the positive pole. At the electrode surfaces they are passed to or taken from the ions. [Show in the simulation](?el=zni2&U=4&lens=1)

</details>

### Task 4: Splitting water

In the Hofmann apparatus twice as much gas forms at the negative pole as at the positive pole. Explain the ratio with the half-equations and name the tests. [Load task](?mode=wasser&wel=na2so4&U=8&_hide=1)

<details>
<summary>Show solution</summary>

Negative pole: $4\,\text{H}_2\text{O} + 4\,\text{e}^- \rightarrow 2\,\text{H}_2 + 4\,\text{OH}^-$, positive pole: $2\,\text{H}_2\text{O} \rightarrow \text{O}_2 + 4\,\text{H}^+ + 4\,\text{e}^-$. Four electrons give two molecules of H₂ and one molecule of O₂. Under equal conditions equal numbers of gas particles take up equal volumes, so $V(\text{H}_2) : V(\text{O}_2) = 2 : 1$. Hydrogen: pop test, oxygen: glowing splint relights. [Show in the simulation](?mode=wasser&wel=na2so4&U=8)

</details>

### Task 5: Why the salt?

Compare pure water and water with sodium sulfate in the Hofmann apparatus. Why is the salt added, and why is it not used up? [Load task](?mode=wasser&wel=water&U=12&_hide=1)

<details>
<summary>Show solution</summary>

Pure water contains very few ions (about $10^{-7}\,\text{mol/L}$ each of H⁺ and OH⁻). Even at 12 V only microamperes flow and practically no gas forms. Sodium sulfate supplies many ions that carry the current in the solution. Na⁺ and SO₄²⁻ do not react at the electrodes, however, because water is easier to reduce and to oxidise. So the salt is left over. [Show in the simulation](?mode=wasser&wel=na2so4&U=12)

</details>

### Task 6: Back voltage

Electrolyse zinc iodide solution (0.5 mol/L) for a while, then disconnect the power supply. What does the voltmeter show? Calculate the value from the standard potentials. [Load task](?el=zni2&U=4&_hide=1)

<details>
<summary>Show solution</summary>

Zinc and iodine form a galvanic cell. With $c(\text{Zn}^{2+}) = 0.5\,\text{mol/L}$ and $c(\text{I}^-) = 1\,\text{mol/L}$: $E(\text{Zn}) = -0.76\,\text{V} + 0.0296\,\text{V} \cdot \lg 0.5 \approx -0.77\,\text{V}$, $E(\text{I}_2/\text{I}^-) = 0.54\,\text{V}$, so $U \approx 1.31\,\text{V}$. Without the Nernst correction you get 1.30 V. The power supply has to overcome this back voltage. [Show in the simulation](?el=zni2&U=4)

</details>

### Task 7: Measuring the decomposition voltage (advanced)

Record the current–voltage curve of hydrochloric acid and determine the decomposition voltage. Compare it with the back voltage and interpret the difference. [Load task](?mode=kurve&el=hcl&uk=2.5&_hide=1)

<details>
<summary>Show solution</summary>

Up to about 2 V hardly any current flows; after that the current rises linearly. The best-fit line meets the U-axis at $U_Z \approx 2.2\,\text{V}$. The back voltage from the standard potentials is only $1.36\,\text{V} - 0\,\text{V} = 1.36\,\text{V}$. The difference of about 0.8 V is the overpotential, mainly for hydrogen on graphite. [Show in the simulation](?mode=kurve&el=hcl&uk=2.5)

</details>

### Task 8: 1.70 V for water (advanced)

Calculate the decomposition voltage of water (sulfuric acid, 0.5 mol/L) on platinised platinum at 1 mA/cm². How large is it on bright platinum? [Load task](?mode=abscheid&lvl=adv&el=h2so4&lc=-0.3&cat=pt-black&an=pt-black&j=1&_hide=1)

<details>
<summary>Show solution</summary>

The back voltage is $1.23\,\text{V}$ whatever the pH. Platinised platinum: $\eta(\text{O}_2) = 0.46\,\text{V}$, $\eta(\text{H}_2) = 0.01\,\text{V}$, so $U_Z = 1.23 + 0.46 + 0.01 = 1.70\,\text{V}$. Bright platinum: $\eta(\text{O}_2) = 1.11\,\text{V}$, $\eta(\text{H}_2) = 0.09\,\text{V}$, so $U_Z = 2.43\,\text{V}$. [Show (platinised)](?mode=abscheid&lvl=adv&el=h2so4&lc=-0.3&cat=pt-black&an=pt-black&j=1) · [Show (bright)](?mode=abscheid&lvl=adv&el=h2so4&lc=-0.3&cat=pt&an=pt&j=1)

</details>

### Task 9: Salt solution (advanced)

Concentrated sodium chloride solution (5 mol/L) is electrolysed on graphite at 100 mA/cm². Find the deposition potentials of all possible reactions, the products and the decomposition voltage. [Load task](?mode=abscheid&lvl=adv&el=nacl&lc=0.7&cat=graphite&an=graphite&j=100&_hide=1)

<details>
<summary>Show solution</summary>

Cathode: Na⁺ $-2.67\,\text{V}$; water $-0.41\,\text{V} - 0.71\,\text{V} = -1.12\,\text{V}$ → **hydrogen**. Anode: Cl₂ $1.32\,\text{V} + 0.20\,\text{V} = 1.52\,\text{V}$; O₂ $0.82\,\text{V} + 0.74\,\text{V} = 1.56\,\text{V}$ → mainly **chlorine**, with some oxygen. $U_Z = 1.52\,\text{V} - (-1.12\,\text{V}) = 2.64\,\text{V}$. Calculated without overpotential, oxygen would form instead, at only 1.23 V. [Show in the simulation](?mode=abscheid&lvl=adv&el=nacl&lc=0.7&cat=graphite&an=graphite&j=100) · [Without overpotential](?mode=abscheid&lvl=adv&el=nacl&lc=0.7&eta=0)

</details>

### Task 10: Dilute salt solution (advanced)

Why does dilute salt solution (0.1 mol/L) give mainly oxygen at the anode? [Load task](?mode=abscheid&lvl=adv&el=nacl&lc=-1&cat=graphite&an=graphite&j=100&_hide=1)

<details>
<summary>Show solution</summary>

According to Nernst, the chlorine potential rises when there is less chloride: $E = 1.36\,\text{V} - 0.059\,\text{V} \cdot \lg 0.1 \approx 1.42\,\text{V}$, with overpotential $1.62\,\text{V}$. Oxygen stays at $1.56\,\text{V}$ and is now easier to form. Mainly oxygen forms, with some chlorine. [Show in the simulation](?mode=abscheid&lvl=adv&el=nacl&lc=-1&cat=graphite&an=graphite&j=100)

</details>

### Task 11: Zinc instead of hydrogen (advanced)

$E°(\text{Zn}^{2+}/\text{Zn}) = -0.76\,\text{V}$ lies below the hydrogen potential at pH 7 ($-0.41\,\text{V}$). Even so, zinc bromide solution gives zinc on graphite. Explain. What would you expect without overpotential? [Load task](?mode=abscheid&lvl=adv&el=znbr2&lc=-0.3&cat=graphite&an=graphite&j=100&_hide=1)

<details>
<summary>Show solution</summary>

Hydrogen needs an overpotential of about 0.71 V on graphite at 100 mA/cm², so its deposition potential drops to $-1.12\,\text{V}$. Zinc (without significant overpotential, $-0.77\,\text{V}$ at 0.5 mol/L) is now higher and is deposited. Calculated without overpotential, hydrogen and oxygen would form instead of zinc and bromine. [Show in the simulation](?mode=abscheid&lvl=adv&el=znbr2&lc=-0.3&cat=graphite&an=graphite&j=100) · [Without overpotential](?mode=abscheid&lvl=adv&el=znbr2&lc=-0.3&eta=0)

</details>

### Task 12: Copper refining (advanced)

Crude copper with 5 % impurities (zinc, iron, nickel, silver, gold) is refined. What happens to each impurity? Why does the electrolyte have to be renewed after a while? [Load task](?mode=raffi&lvl=adv&imp=5&Ir=2&_hide=1)

<details>
<summary>Show solution</summary>

Zinc, iron and nickel are less noble than copper. They are oxidised at the anode as well and go into solution as Zn²⁺, Fe²⁺, Ni²⁺. They are not deposited at the cathode, because their potential lies far below that of copper. Silver and gold are more noble; they are not oxidised and fall to the bottom as anode slime. Pure copper forms at the cathode. Because part of the charge is used for the impurities, $c(\text{Cu}^{2+})$ decreases and the foreign ions build up. [Show in the simulation](?mode=raffi&lvl=adv&imp=5&Ir=2)

</details>

## Curriculum links

Electrolysis is a compulsory topic in upper secondary chemistry almost everywhere, and is often introduced qualitatively in grade 9 or 10. Depending on the curriculum it includes:

- electrolysis as a forced redox reaction, comparison with the galvanic cell
- cathode and anode, negative and positive pole, ion migration
- electrolysis of salt solutions (copper(II) chloride, zinc iodide or zinc bromide) and splitting water, with tests for the products
- decomposition voltage, back voltage, current–voltage curve
- at the advanced level: overpotential, deposition potentials, chlor-alkali process, copper refining

In several curricula the electrolysis of zinc iodide or zinc bromide solution is a required experiment. Calculating amounts with Faraday's laws follows in a separate simulation.

## Ideas for teaching

- **Real experiment and simulation together:** Electrolysing zinc iodide in a U-tube (graphite electrodes, 4 to 6 V) shows zinc crystals and brown streaks within a few minutes. Then disconnect the power supply and measure the back voltage. The simulation explains at particle level what you see.
- **Safety:** Safety goggles. Chlorine and bromine are toxic: only small amounts, short runs, fume cupboard. Copper(II) chloride is harmful and hazardous to the environment, zinc iodide and zinc bromide are corrosive or irritant and hazardous to the environment, sulfuric acid and sodium hydroxide are corrosive. Pop test only with small amounts of gas in a test tube. Power supply with current limit, low voltage. Risk assessment according to your school's current rules.
- **Use prediction:** With “Predict first” and hidden results, everyone commits before seeing the experiment.
- **Measure rather than read off:** In “Decomposition voltage”, first record single values and let students draw the line by hand, then compare with “Record a series”.
- **Common misconceptions:**
  - “Electrons travel through the solution.” – The particle lens shows: only ions in the solution, electrons only in the wire.
  - “The anode is always the negative pole.” – In electrolysis the anode is the positive pole. The anode is still where oxidation happens.
  - “Even a small voltage decomposes the substance.” – Below the decomposition voltage the ammeter stays almost at zero and nothing forms.
  - “The decomposition voltage is the difference of the standard potentials.” – Concentration and overpotential count as well; water needs 1.70 V on platinised platinum.
  - “Salt solution gives sodium” or “The most abundant ion reacts.” – The potential ladder shows why water wins.
  - “Pure water is easy to electrolyse.” – Only an electrolyte makes it conduct, and the electrolyte is not used up.
  - “In refining the impurities disappear.” – They end up in the solution or in the anode slime.
- **Going further:** Calculate amounts with Faraday's laws. Charging (electrolysis) and discharging (galvanic cell) a rechargeable battery. The fuel cell as the reverse of water electrolysis.
