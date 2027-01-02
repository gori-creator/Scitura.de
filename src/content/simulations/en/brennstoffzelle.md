---
description: Interactive fuel cell – PEM, alkaline, solid oxide and direct methanol cells in cross-section with particles, polarisation curve with losses, energy balance with ΔH, ΔG and T·ΔS, Carnot comparison, a stack in a car and the cycle of electrolysis and fuel cell.
---

## What is it about?

Hydrogen and oxygen react violently with each other: a mixture of the two gases is called **oxyhydrogen**. In a **fuel cell** the same substances react to form water, but without a flame and without a bang. The cell splits the reaction into two halves and sends the electrons between them through a wire. This produces electric current directly.

A fuel cell with a polymer membrane (**PEM cell**, as in a car or in the school experiment) consists of

- two **gas channels**: hydrogen flows in on the left, air on the right,
- two **gas diffusion layers** made of porous carbon paper, which spread the gas and conduct electrons,
- two thin **catalyst layers** with fine platinum grains,
- a **membrane** in the middle that lets only H⁺ ions through, no gas and no electrons,
- the **external circuit** with a load, for example a motor.

The two half reactions take place at the catalysts:

- **Negative pole (anode, oxidation):** $\text{H}_2 \rightarrow 2\,\text{H}^+ + 2\,\text{e}^-$. Hydrogen gives off electrons; the oxidation number of H rises from 0 to +I.
- **Positive pole (cathode, reduction):** $\text{O}_2 + 4\,\text{H}^+ + 4\,\text{e}^- \rightarrow 2\,\text{H}_2\text{O}$. Oxygen takes up electrons; the oxidation number of O falls from 0 to −II.
- **Overall reaction:** $2\,\text{H}_2 + \text{O}_2 \rightarrow 2\,\text{H}_2\text{O}$

The electrons flow outside through the wire from the negative to the positive pole and drive the motor on the way. Inside, the H⁺ ions close the circuit: they move through the membrane to the positive pole. Hydrogen and oxygen never meet directly. That is why people sometimes speak of "cold combustion", although nothing burns.

**A fuel cell is not a rechargeable battery.** It does not store any substances itself. It only delivers current as long as hydrogen and oxygen keep flowing in. If you turn off the gas, the current stops after a few moments.

### Other cell types

For the hydrogen cells the overall reaction is always the same. Depending on the electrolyte, however, a different ion moves, and water forms in a different place:

| Cell type | Electrolyte | Moving ion | Temperature | Water forms |
| --- | --- | --- | --- | --- |
| PEM cell | polymer membrane (acidic) | H⁺ to the positive pole | 60–90 °C | at the positive pole |
| alkaline cell (AFC) | potassium hydroxide solution | OH⁻ to the negative pole | 60–90 °C | at the negative pole |
| solid oxide cell (SOFC) | ceramic | O²⁻ to the negative pole | 600–1000 °C | at the negative pole (as steam) |
| direct methanol cell (DMFC) | polymer membrane | H⁺ to the positive pole | 60–90 °C | at the positive pole; CO₂ forms at the negative pole |

In the alkaline cell the half equations are $\text{H}_2 + 2\,\text{OH}^- \rightarrow 2\,\text{H}_2\text{O} + 2\,\text{e}^-$ and $\text{O}_2 + 2\,\text{H}_2\text{O} + 4\,\text{e}^- \rightarrow 4\,\text{OH}^-$.

### Voltage and efficiency

The largest voltage a cell can deliver follows from the Gibbs energy of reaction $\Delta G$:

$$
E = \frac{-\Delta G}{z \cdot F} = \frac{237.1\,\text{kJ/mol}}{2 \cdot 96\,485\,\text{C/mol}} \approx 1.23\,\text{V}
$$

The standard voltage is therefore 1.23 V. If the whole enthalpy of reaction $\Delta H$ became electricity, it would be 1.48 V (**thermoneutral voltage**). The difference $T \cdot \Delta S$ is released as heat even in the ideal case. The largest efficiency is therefore $\Delta G / \Delta H = 237.1 / 285.8 \approx 83\,\%$ (based on liquid water, the **higher heating value**). So at most 83 % of the enthalpy of reaction becomes electricity. With water as gas (**lower heating value**, 241.8 kJ/mol) it is 94.5 %.

Under load the voltage is smaller: part of it is lost so that the reaction runs fast enough (**activation**), at the resistance of the membrane (**ohmic loss**) and when not enough gas arrives (**concentration loss**). A PEM cell usually works at about 0.7 V. Its efficiency is then roughly $0.7\,\text{V} / 1.48\,\text{V} \approx 47\,\%$; the rest becomes heat.

### Faraday: how much hydrogen?

For each mole of hydrogen, 2 moles of electrons flow. A current of 1 A in one cell uses

$$
n = \frac{I \cdot t}{z \cdot F} = \frac{1\,\text{A} \cdot 3600\,\text{s}}{2 \cdot 96\,485\,\text{C/mol}} = 18.7\,\text{mmol} = 37.6\,\text{mg of hydrogen per hour}.
$$

Rule of thumb: 37.6 mg of hydrogen per ampere and hour in each cell. Many cells in a row (a **stack**) add up their voltages; the same current flows through every cell, and each uses its share. At 25 °C one mole of gas takes up 24.47 L. The school fuel cell therefore uses 22.8 mL of hydrogen and 11.4 mL of oxygen in 10 minutes at 0.3 A.

## Try it

1. [PEM with motor](?mode=aufbau&fc=pem&load=motor&gas=1) – Play: where does the H₂ molecule split, and which way do H⁺ and electrons go?
2. [Gas off](?mode=aufbau&fc=pem&gas=0&load=lamp) – How quickly does the lamp go out? What does this say about the difference from a rechargeable battery?
3. [Alkaline cell](?mode=aufbau&fc=afc&roles=1) – Which way does OH⁻ move? Where does the water form here?
4. [Oxidation numbers](?mode=aufbau&fc=pem&ox=1) – Which element is oxidised, which is reduced?
5. [Characteristic](?mode=kennlinie&fc=pem&T=80&j=0.85) – Drag the operating point: when is the voltage 0.7 V? How large is the efficiency then?
6. [Losses](?mode=kennlinie&lvl=adv&fc=pem&T=80&j=1.15) – Which loss is largest at small current, which grows most with the current?
7. [Air or oxygen](?mode=kennlinie&lvl=adv&fc=pem&T=80&j=0.85&air=0&p=2) – Switch between air and pure oxygen. What changes?
8. [Energy](?mode=energie&fc=pem&T=25&basis=hhv&j=0.3) – Which part of ΔH becomes heat even in the ideal case?
9. [Carnot](?mode=energie&lvl=adv&fc=sofc&T=800&basis=lhv) – At what temperature would a heat engine in theory be just as good?
10. [Stack in a car](?mode=stapel&app=car&n=330&A=300&I=300&tank=5.6) – Play: how long does the tank last? How much water forms per hour?
11. [Store](?mode=kreislauf&ph=store&sun=1) – Play: in what ratio do the stores for H₂ and O₂ fill up?
12. [Use](?mode=kreislauf&ph=use&lvl=adv) – How much of the energy put in comes out again?

## How to use it

- **View:** Structure (cross-section with particles), Characteristic (voltage and power against current density), Energy (energy balance per mole), Stack (many cells, application, tank), Cycle (school experiment with solar module, electrolyser, gas stores and fuel cell).
- **Level "Advanced":** states in the equations, breakdown of the losses, maximum power, gas pressure and air, efficiency against temperature with the Carnot curve.
- **Cell type:** PEM, alkaline, solid oxide or direct methanol. When you change it, the temperature jumps to the usual value for that type.
- **Structure:** "Play" starts the particles; tapping a part shows its name and job. "Gas supply open" turns the fuel off and on again.
- **Characteristic:** drag the point on the curve or set the current density. "Keep curve" holds the curve for comparison with another temperature, pressure or cell type.
- **Stack:** choosing an application sets the number of cells, area, current and tank to typical values (**typical values**, not data of a specific product); after that everything can be changed one by one. "Play" empties the tank in time-lapse.
- **Cycle:** choose Store or Use, or tap the solar module or the fan; the sunlight sets the current of the electrolyser.
- **Display:** label anode and cathode, oxidation numbers, numbers. Values can be hidden for tasks.

## Model limits

- The characteristic is a simple loss model (activation, ohmic, concentration, gas crossing the membrane) with **typical values** of common cells. It shows the shape, not the measured values of a particular device.
- ΔH and ΔS are treated as independent of temperature (**model assumption**). Above 100 °C the simulation calculates with water as gas.
- Gases are treated as ideal (24.47 L/mol at 25 °C and 1.013 bar). Every electron is used (Faraday efficiency 100 %).
- The efficiencies of electrolyser, fuel cell and battery in the large-scale chain (70 %, 50 %, 90 %) are rounded **typical values**. Compressing, liquefying and transporting hydrogen cost extra energy and are left out.
- The particles in the cross-section are greatly enlarged. The number ratios are right; distances and speeds are not. In the PEM cell water occurs as liquid and vapour; molecules are drawn.
- The values of the applications (number of cells, area, tank) are **typical values**, not data from a particular manufacturer.

## Tasks

### Task 1: Reactions of the PEM cell (basic level)

Write the half equations at the negative and positive pole and the overall equation. Where does oxidation take place, where reduction? [Load task](?mode=aufbau&fc=pem&roles=0&_hide=1)

<details>
<summary>Show solution</summary>

Negative pole (anode, oxidation): $\text{H}_2 \rightarrow 2\,\text{H}^+ + 2\,\text{e}^-$. Positive pole (cathode, reduction): $\text{O}_2 + 4\,\text{H}^+ + 4\,\text{e}^- \rightarrow 2\,\text{H}_2\text{O}$. The first equation is doubled so that the same number of electrons is given off and taken up: $2\,\text{H}_2 + \text{O}_2 \rightarrow 2\,\text{H}_2\text{O}$. [Show in the simulation](?mode=aufbau&fc=pem&roles=1&ox=1)

</details>

### Task 2: Not a combustion (basic level)

The overall reaction is the same as in the oxyhydrogen reaction. Use the structure of the cell to explain why there is still no flame in the fuel cell. [Load task](?mode=aufbau&fc=pem&gas=1&_hide=1)

<details>
<summary>Show solution</summary>

The membrane separates hydrogen and oxygen; the two gases never meet. Hydrogen gives off its electrons at the anode, oxygen takes them up at the cathode. The electrons go outside through the wire, the H⁺ ions inside through the membrane. Much of the energy is therefore released as electrical energy and not as the heat and light of a flame. [Show in the simulation](?mode=aufbau&fc=pem&gas=1&roles=1)

</details>

### Task 3: Electrolysis as the reverse (basic level)

Compare the overall equations of electrolysis and the fuel cell. Why does the hydrogen store fill twice as fast as the oxygen store during storing? [Load task](?mode=kreislauf&ph=store&sun=1&_hide=1)

<details>
<summary>Show solution</summary>

Electrolysis: $2\,\text{H}_2\text{O} \rightarrow 2\,\text{H}_2 + \text{O}_2$; fuel cell: $2\,\text{H}_2 + \text{O}_2 \rightarrow 2\,\text{H}_2\text{O}$. The reactions are exactly reversed. One molecule of H₂ needs 2 electrons, one molecule of O₂ needs 4. For the same charge, twice as many moles of hydrogen as oxygen form, and equal numbers of moles of gas take up the same volume: the ratio is 2 : 1. [Show in the simulation](?mode=kreislauf&ph=store&sun=1)

</details>

### Task 4: Gas used by the school cell (basic level)

The school fuel cell drives a fan with 0.3 A. How much hydrogen does it use in 10 minutes? Use 24.47 L/mol at 25 °C. [Load task](?mode=kreislauf&ph=use&_hide=1)

<details>
<summary>Show solution</summary>

$Q = I \cdot t = 0.3\,\text{A} \cdot 600\,\text{s} = 180\,\text{C}$. $n(\text{H}_2) = Q / (2 \cdot F) = 180 / 192\,970\,\text{mol} = 0.933\,\text{mmol}$. $V = n \cdot V_m = 0.933\,\text{mmol} \cdot 24.47\,\text{L/mol} \approx 22.8\,\text{mL}$. A 30 mL store therefore lasts a little over 13 minutes. [Show in the simulation](?mode=kreislauf&ph=use&num=1)

</details>

### Task 5: Stack for 230 V (basic level)

Under load a cell delivers about 0.7 V. How many cells are needed in series for 230 V? What power does the stack deliver at 100 A? [Load task](?mode=stapel&app=car&n=330&A=300&I=100&tank=5.6&_hide=1)

<details>
<summary>Show solution</summary>

$230\,\text{V} / 0.7\,\text{V} = 328.6$, so 329 cells. $P = U \cdot I = 230\,\text{V} \cdot 100\,\text{A} = 23\,\text{kW}$. In the car's stack (330 cells) the cell voltage at 100 A is a little higher than 0.7 V; the simulation shows about 276 V and 28 kW. [Show in the simulation](?mode=stapel&app=car&n=330&A=300&I=100&tank=5.6)

</details>

### Task 6: Hydrogen as a store (basic level)

Surplus solar electricity is turned into hydrogen with an electrolyser (efficiency 70 %) and later back into electricity in a fuel cell (50 %). What percentage comes back? Compare with a rechargeable battery (about 90 %). Is hydrogen a source of energy? [Load task](?mode=kreislauf&ph=use&lvl=adv&_hide=1)

<details>
<summary>Show solution</summary>

$0.70 \cdot 0.50 = 0.35$, so about 35 %. A battery returns about 90 %. Hydrogen is not a source of energy but an energy carrier: it first has to be made using energy. Its advantage is that it can be stored in large amounts and for a long time, for example from summer to winter. In the school experiment about half comes back (0.91 V / 1.8 V). [Show in the simulation](?mode=kreislauf&ph=use&lvl=adv)

</details>

### Task 7: Voltage from ΔG (higher level)

From $\Delta_r G° = -237.1\,\text{kJ/mol}$ and $\Delta_r H° = -285.8\,\text{kJ/mol}$ (per mole of H₂, liquid water) calculate the standard voltage, the thermoneutral voltage and the largest efficiency. Where does the rest go? [Load task](?mode=energie&lvl=adv&fc=pem&T=25&basis=hhv&_hide=1)

<details>
<summary>Show solution</summary>

$E° = 237\,100 / (2 \cdot 96\,485)\,\text{V} = 1.23\,\text{V}$; $U_{th} = 285\,800 / (2 \cdot 96\,485)\,\text{V} = 1.48\,\text{V}$; $\eta_{max} = 237.1 / 285.8 = 83\,\%$. The rest, $T \cdot \Delta S = 48.7\,\text{kJ/mol}$, is released as heat even in the ideal case, because the entropy falls when 1.5 moles of gas become 1 mole of liquid. [Show in the simulation](?mode=energie&lvl=adv&fc=pem&T=25&basis=hhv)

</details>

### Task 8: Alkaline cell (higher level)

Write the half equations of the alkaline cell. Which ion moves in which direction? Why is the overall reaction the same as in the PEM cell? [Load task](?mode=aufbau&lvl=adv&fc=afc&roles=0&_hide=1)

<details>
<summary>Show solution</summary>

Negative pole: $\text{H}_2 + 2\,\text{OH}^- \rightarrow 2\,\text{H}_2\text{O} + 2\,\text{e}^-$; positive pole: $\text{O}_2 + 2\,\text{H}_2\text{O} + 4\,\text{e}^- \rightarrow 4\,\text{OH}^-$. OH⁻ forms at the positive pole and moves through the potassium hydroxide solution to the negative pole. Adding twice the anode equation and the cathode equation, 4 OH⁻ and 2 H₂O cancel out: $2\,\text{H}_2 + \text{O}_2 \rightarrow 2\,\text{H}_2\text{O}$. The ions only carry the charge; they are not used up. [Show in the simulation](?mode=aufbau&lvl=adv&fc=afc&roles=1&ox=1)

</details>

### Task 9: Losses at the operating point (higher level)

The PEM cell works at 80 °C with 1.15 A/cm². Read off the losses. Calculate the efficiency (higher heating value) and the heat per square centimetre. [Load task](?mode=kennlinie&lvl=adv&fc=pem&T=80&j=1.15&air=1&p=1&_hide=1)

<details>
<summary>Show solution</summary>

From $E \approx 1.17\,\text{V}$ (air, 80 °C) about 0.31 V go to activation, 0.17 V to ohmic loss and 0.09 V to concentration loss: $U \approx 0.60\,\text{V}$. $\eta = 0.60\,\text{V} / 1.48\,\text{V} \approx 41\,\%$. Heat: $(1.48\,\text{V} - 0.60\,\text{V}) \cdot 1.15\,\text{A/cm}^2 \approx 1.0\,\text{W/cm}^2$, which is more than the electrical power of 0.69 W/cm². The point lies just before the maximum power. [Show in the simulation](?mode=kennlinie&lvl=adv&fc=pem&T=80&j=1.15&air=1&p=1)

</details>

### Task 10: Fuel cell and Carnot (higher level)

A solid oxide cell works at 800 °C (water as gas, $\Delta H = -241.8\,\text{kJ/mol}$, $\Delta S = -44.5\,\text{J/(mol·K)}$). Calculate its largest efficiency and compare it with the Carnot efficiency of a heat engine between 800 °C and 25 °C. [Load task](?mode=energie&lvl=adv&fc=sofc&T=800&basis=lhv&_hide=1)

<details>
<summary>Show solution</summary>

$\Delta G = -241.8 + 1073.15 \cdot 0.0445 = -194.0\,\text{kJ/mol}$; $\eta_{max} = 194.0 / 241.8 = 80.3\,\%$, $E = 1.006\,\text{V}$. Carnot: $1 - 298.15 / 1073.15 = 72.2\,\%$. The fuel cell is not a heat engine; the Carnot limit does not apply to it. As the temperature rises, its maximum falls and the Carnot value rises. Both become equal at about 1000 °C. Real heat engines reach only part of the Carnot value. [Show in the simulation](?mode=energie&lvl=adv&fc=sofc&T=800&basis=lhv)

</details>

### Task 11: Range of a car (higher level)

A stack with 330 cells delivers 300 A. How much hydrogen does it use per hour? How long do 5.6 kg last? [Load task](?mode=stapel&app=car&n=330&A=300&I=300&tank=5.6&_hide=1)

<details>
<summary>Show solution</summary>

Each cell uses $n = I / (2F) = 300 / 192\,970\,\text{mol/s} = 1.555\,\text{mmol/s}$; all 330 together $0.513\,\text{mol/s}$. That is $0.513 \cdot 2.016\,\text{g/mol} \cdot 3600\,\text{s/h} \approx 3.72\,\text{kg/h}$. 5.6 kg last $5.6 / 3.72 \approx 1.5\,\text{h}$ at full power (about 65 kW). When driving gently the car needs much less power and gets correspondingly further. [Show in the simulation](?mode=stapel&app=car&n=330&A=300&I=300&tank=5.6)

</details>

### Task 12: Direct methanol cell (higher level)

At the anode methanol is oxidised with water to CO₂. Write the half equation and find the change in the oxidation number of carbon. Calculate $E°$ from $\Delta_r G° = -701.8\,\text{kJ/mol}$ (per mole of methanol). [Load task](?mode=aufbau&lvl=adv&fc=dmfc&ox=0&_hide=1)

<details>
<summary>Show solution</summary>

$\text{CH}_3\text{OH} + \text{H}_2\text{O} \rightarrow \text{CO}_2 + 6\,\text{H}^+ + 6\,\text{e}^-$. Carbon goes from −II to +IV, so it gives off 6 electrons. $E° = 701\,800 / (6 \cdot 96\,485)\,\text{V} \approx 1.21\,\text{V}$. Overall reaction: $2\,\text{CH}_3\text{OH} + 3\,\text{O}_2 \rightarrow 2\,\text{CO}_2 + 4\,\text{H}_2\text{O}$. In operation the voltage is much lower, because methanol reacts slowly at the anode and some of it passes through the membrane to the cathode. [Show in the simulation](?mode=aufbau&lvl=adv&fc=dmfc&ox=1)

</details>

## Curriculum

In many upper secondary curricula the fuel cell is part of electrochemistry, often as an application next to batteries, rechargeable cells and electrolysis; simple experiments with school fuel cells are already done in grade 9 or 10. Depending on the curriculum this includes:

- structure and function of the hydrogen–oxygen fuel cell, electrode reactions, ion migration
- comparison with batteries, rechargeable cells and electrolysis; hydrogen as an energy carrier and store
- redox reactions and oxidation numbers, anode and cathode, negative and positive pole
- Faraday's laws, amount of substance and gas volume from current and time
- at higher level: the relation $\Delta G = -z \cdot F \cdot E$, efficiency, energy balance, characteristic and losses, cell types, evaluating hydrogen technology

## Ideas for the classroom

- **Real experiment and simulation together:** with a school fuel cell kit (solar module, electrolyser, gas stores, fuel cell, fan) first make hydrogen and read off the volumes, then run the fan and measure current and voltage. The "Cycle" view makes the Faraday calculation visible.
- **Measure the characteristic:** with a load resistor, measure current and voltage of the school fuel cell in steps and compare with the characteristic in the simulation. Where is the maximum power?
- **Clear up misconceptions:** "The fuel cell burns hydrogen", "electrons move through the membrane", "hydrogen is a source of energy": have each statement checked with one view.
- **Evaluation:** hydrogen car, battery car, combustion engine – efficiency of the whole chain, refuelling time, range, origin of the hydrogen. The "Stack" and "Cycle" views provide numbers.
- **Safety:** hydrogen forms explosive mixtures with air. In the experiment use only the small amounts from the electrolyser, no open flames nearby, oxyhydrogen test only as instructed by the teacher. Potassium hydroxide solution (alkaline cell) is corrosive: wear safety goggles. Risk assessment according to the school's current rules.
