---
description: Interactive galvanic cell – Daniell cell and other half-cells, negative and positive pole, electrons in the wire, ions in the salt bridge, cell voltage, discharge to equilibrium and Gibbs energy.
---

## What is it about?

If you dip a zinc strip into copper sulfate solution, it becomes coated with copper: zinc gives off electrons, copper ions take them up. The energy of this redox reaction is lost as heat. In a **galvanic cell**, oxidation and reduction take place **in separate places**. The electrons then have to flow through a wire, where they can power a bulb or a motor.

A galvanic cell consists of

- two **half-cells**, each made of an electrode material and a solution (for example a zinc strip in zinc sulfate solution, a copper strip in copper sulfate solution),
- an **electronic conductor** (wire with a meter or load) between the electrodes,
- an **ionic conductor** between the solutions: a salt bridge (U-tube with potassium nitrate solution) or a porous wall (diaphragm).

**Anode and cathode** are defined by the process, not by the side:

- At the **anode**, oxidation takes place. In the Daniell cell: $\text{Zn(s)} \rightarrow \text{Zn}^{2+}\text{(aq)} + 2\,\text{e}^-$. Electrons are released here, so in a galvanic cell the anode is the **negative pole**.
- At the **cathode**, reduction takes place: $\text{Cu}^{2+}\text{(aq)} + 2\,\text{e}^- \rightarrow \text{Cu(s)}$. Electrons are used up here, so the cathode is the **positive pole**.
- Overall reaction: $\text{Zn(s)} + \text{Cu}^{2+}\text{(aq)} \rightarrow \text{Zn}^{2+}\text{(aq)} + \text{Cu(s)}$

In the wire, electrons flow from the anode to the cathode. In the salt bridge **only ions** move: nitrate ions towards the anode, where positive zinc ions are added, and potassium ions towards the cathode, where copper ions disappear. Each solution stays electrically neutral and the circuit is closed.

In short, the cell is written as a **cell diagram** (anode on the left, single bar = phase boundary, double bar = salt bridge):

$$
\text{Zn} \mid \text{Zn}^{2+} \parallel \text{Cu}^{2+} \mid \text{Cu}
$$

**Why is there a voltage?** At every metal surface an equilibrium is set up, for example $\text{Zn} \rightleftharpoons \text{Zn}^{2+} + 2\,\text{e}^-$. Some ions go into solution while the electrons stay in the metal: an **electrochemical double layer** forms. Base metals such as zinc give off ions more readily and become more negatively charged than noble metals such as copper. Only the **difference** between two half-cells can be measured, because a meter needs two terminals. The common reference is the standard hydrogen half-cell with $E° = 0$.

**Cell voltage under standard conditions** (25 °C, 1 mol/L, 1 bar):

$$
\Delta E° = E°(\text{cathode}) - E°(\text{anode})
$$

For the Daniell cell: $\Delta E° = 0.34\,\text{V} - (-0.76\,\text{V}) = 1.10\,\text{V}$. The cathode is always the half-cell with the higher potential. If a half-equation is multiplied by a factor (Zn/Ag: $2\,\text{Ag}^+ + 2\,\text{e}^- \rightarrow 2\,\text{Ag}$), its potential does **not** change.

The standard potentials come from tables (here: CRC Handbook, rounded to two decimal places). Textbooks sometimes give slightly different values, for example $0.35\,\text{V}$ instead of $0.34\,\text{V}$ for copper. A difference in the second decimal place is therefore not a calculation error.

### Advanced: concentrations, operation and energy

If the concentrations differ from 1 mol/L, the **Nernst equation** applies to each half-cell, for example at 25 °C

$$
E = E° + \frac{0.059\,\text{V}}{z} \cdot \lg c(\text{Me}^{z+}) .
$$

When the cell delivers current, $c(\text{Zn}^{2+})$ rises and $c(\text{Cu}^{2+})$ falls. The voltage therefore drops, but because of the logarithm only slightly for a long time. It collapses only when one reactant is almost used up. At the end $U = 0$: the cell has reached **chemical equilibrium**, even though plenty of zinc is left.

The amount of substance converted follows from the charge that has flowed (**Faraday**):

$$
n = \frac{Q}{z \cdot F}, \qquad Q = I \cdot t, \qquad F = 96\,485\,\tfrac{\text{C}}{\text{mol}} .
$$

The current depends on the load and on the **internal resistance** $R_i$ of the cell: $I = \frac{U}{R + R_i}$. A larger electrode lowers $R_i$ and increases the current; the open-circuit voltage stays the same.

The electrical work per formula conversion is the **Gibbs energy of reaction**

$$
\Delta_r G = -z \cdot F \cdot \Delta E, \qquad K = e^{\frac{z \cdot F \cdot \Delta E°}{R \cdot T}} .
$$

Daniell cell: $\Delta_r G° = -2 \cdot 96\,485\,\tfrac{\text{C}}{\text{mol}} \cdot 1.10\,\text{V} \approx -212\,\tfrac{\text{kJ}}{\text{mol}}$ and $K \approx 1.5 \cdot 10^{37}$. The reaction goes practically to completion. Unlike $\Delta E$, $\Delta_r G$ grows with $z$.

**About the display:**

- **Set-up:** beakers, salt bridge, meter or load; alongside, the cell diagram, half-equations and the overall equation. Tapping an electrode shows its half-equation at the top. With "Predict first", the poles stay hidden until you have tapped the electrode you think is the negative pole.
- **Particles:** a close-up with metal lattices, ions, electrons in the wire and ions in the salt bridge. The counters at the bottom show which charge carriers pass through the wire and the salt bridge. There are never electrons in the solution.
- **Double layer:** two separate half-cells without a connection, as a model (not to scale).
- **Operation:** discharge in time-lapse with charts for voltage, current and concentrations. The time axis is real; only the animation is sped up.
- **Energy:** potential ladder with $\Delta E$ and the calculation of $\Delta_r G$, $\Delta_r G°$, $K$ and $Q$.

**Limits of the model:** the calculation uses concentrations instead of activities, so measured values in the experiment often differ a little. The standard potentials apply at 25 °C; temperature enters only through the Nernst factor. The internal resistance is a fixed model value. Overpotentials and the diffusion potential of the salt bridge are left out.

## Try it

1. Where is the negative pole? Tap first, then reveal. [Prediction](?ask=1)
2. Take out the salt bridge. What does the meter show, and what happens to the particles? [Without salt bridge](?bridge=0&mode=teilchen&load=motor)
3. Swap the half-cells. Do anode and cathode move too? Connect the meter the other way round. [Swapped](?l=cu&r=zn) · [Meter reversed](?flip=1)
4. Replace copper by silver. Why is there a 2 in the half-equation while the potential stays 0.80 V? [Zinc/silver](?r=ag)
5. Watch the particles: which ions move where in the salt bridge? [Particles](?mode=teilchen&load=motor)
6. Compare a small and a large electrode. What changes, what stays the same? [2 cm²](?mode=betrieb&load=motor&area=2) · [50 cm²](?mode=betrieb&load=motor&area=50)
7. Let the cell run to equilibrium. When does the voltage collapse, and which substance is used up then? [Operation](?mode=betrieb&lvl=adv&load=resistor&R=10&speed=36000)
8. How are $\Delta E$, $\Delta_r G$ and $K$ related? [Energy](?mode=energie&lvl=adv)

## Exercises

### Exercise 1: Negative pole and electron flow (basic)

In the Daniell cell the zinc half-cell is on the left and the copper half-cell on the right. Which electrode is the negative pole? In which direction do electrons flow in the wire? [Load exercise](?ask=1&_hide=1)

<details>
<summary>Show solution</summary>

Zinc is less noble ($E° = -0.76\,\text{V}$) and is oxidised: $\text{Zn} \rightarrow \text{Zn}^{2+} + 2\,\text{e}^-$. So the zinc electrode is the anode and the negative pole. Electrons flow in the wire from left (zinc) to right (copper). [Show in the simulation](?mode=aufbau)

</details>

### Exercise 2: Zinc–silver cell (basic)

Write the half-equations and the overall equation for the cell made of zinc and silver. Calculate the cell voltage under standard conditions. [Load exercise](?r=ag&_hide=1)

<details>
<summary>Show solution</summary>

Oxidation (anode): $\text{Zn} \rightarrow \text{Zn}^{2+} + 2\,\text{e}^-$. Reduction (cathode): $2\,\text{Ag}^+ + 2\,\text{e}^- \rightarrow 2\,\text{Ag}$. Overall: $\text{Zn} + 2\,\text{Ag}^+ \rightarrow \text{Zn}^{2+} + 2\,\text{Ag}$. $\Delta E° = 0.80\,\text{V} - (-0.76\,\text{V}) = 1.56\,\text{V}$. The factor 2 does not change the potential. [Show in the simulation](?r=ag)

</details>

### Exercise 3: Lead and copper (basic)

Calculate the cell voltage of the lead/copper cell. Which metal is the anode? [Load exercise](?l=pb&r=cu&_hide=1)

<details>
<summary>Show solution</summary>

$E°(\text{Pb}^{2+}/\text{Pb}) = -0.13\,\text{V}$ is lower than $E°(\text{Cu}^{2+}/\text{Cu}) = +0.34\,\text{V}$, so lead is the anode. $\Delta E° = 0.34\,\text{V} - (-0.13\,\text{V}) = 0.47\,\text{V}$. With $0.35\,\text{V}$ for copper, as in some tables, you get $0.48\,\text{V}$. [Show in the simulation](?l=pb&r=cu)

</details>

### Exercise 4: Cell diagram (basic)

Write the cell diagram of the cell made of nickel and chlorine. Give the cell voltage. [Load exercise](?lvl=adv&l=ni&r=cl2&_hide=1)

<details>
<summary>Show solution</summary>

$\text{Ni} \mid \text{Ni}^{2+} \parallel \text{Cl}^- \mid \text{Cl}_2 \mid \text{Pt}$. Chlorine needs a platinum electrode, which only conducts the electrons. $\Delta E° = 1.36\,\text{V} - (-0.26\,\text{V}) = 1.62\,\text{V}$. Chlorine is toxic: this half-cell is a calculation example, not a student experiment. [Show in the simulation](?lvl=adv&l=ni&r=cl2)

</details>

### Exercise 5: Without a salt bridge (basic)

Explain why no current flows without a salt bridge, even though both half-cells and the wire are there. [Load exercise](?bridge=0&mode=teilchen&load=motor&_hide=1)

<details>
<summary>Show solution</summary>

The circuit is open: ions cannot get from one solution to the other. If zinc were oxidised anyway, the left solution would gain a surplus of positive charge and the right one a deficit. Less than $10^{-16}$ mol of electrons would already build up a counter-voltage as large as the cell voltage, so the reaction does not even start. [Show in the simulation](?bridge=0&mode=teilchen&load=motor)

</details>

### Exercise 6: Ions in the salt bridge (basic)

The salt bridge contains potassium nitrate solution. In the Daniell cell, which ions move where, and why? [Load exercise](?mode=teilchen&load=motor&roles=0&_hide=1)

<details>
<summary>Show solution</summary>

$\text{NO}_3^-$ moves to the zinc half-cell (anode), because $\text{Zn}^{2+}$ is formed there. $\text{K}^+$ moves to the copper half-cell (cathode), because $\text{Cu}^{2+}$ disappears there. Both solutions stay neutral. [Show in the simulation](?mode=teilchen&load=motor)

</details>

### Exercise 7: Gibbs energy of reaction (advanced)

Calculate $\Delta_r G°$ for the Daniell cell. What does the sign mean? [Load exercise](?mode=energie&lvl=adv&_hide=1)

<details>
<summary>Show solution</summary>

$\Delta_r G° = -z \cdot F \cdot \Delta E° = -2 \cdot 96\,485\,\tfrac{\text{C}}{\text{mol}} \cdot 1.10\,\text{V} = -212\,300\,\tfrac{\text{J}}{\text{mol}} \approx -212.3\,\tfrac{\text{kJ}}{\text{mol}}$ (1 C · 1 V = 1 J). The negative sign shows that the reaction is spontaneous and can do work. [Show in the simulation](?mode=energie&lvl=adv)

</details>

### Exercise 8: Other concentrations (advanced)

Calculate the voltage of the Daniell cell for (a) $c(\text{Zn}^{2+}) = 0.1\,\tfrac{\text{mol}}{\text{L}}$, $c(\text{Cu}^{2+}) = 1\,\tfrac{\text{mol}}{\text{L}}$ and (b) $c(\text{Zn}^{2+}) = 1\,\tfrac{\text{mol}}{\text{L}}$, $c(\text{Cu}^{2+}) = 0.01\,\tfrac{\text{mol}}{\text{L}}$. [Load exercise](?lvl=adv&cl=-1&_hide=1)

<details>
<summary>Show solution</summary>

$U = \Delta E° - \frac{0.059\,\text{V}}{2} \cdot \lg \frac{c(\text{Zn}^{2+})}{c(\text{Cu}^{2+})}$. (a) $U = 1.10\,\text{V} - 0.0296\,\text{V} \cdot (-1) \approx 1.13\,\text{V}$. (b) $U = 1.10\,\text{V} - 0.0296\,\text{V} \cdot 2 \approx 1.04\,\text{V}$. [Show (a)](?lvl=adv&cl=-1) · [Show (b)](?lvl=adv&cr=-2)

</details>

### Exercise 9: Change in mass (advanced)

A Daniell cell delivers 1 A for one hour. By how much does the zinc electrode lose mass and the copper electrode gain mass?

<details>
<summary>Show solution</summary>

$Q = 1\,\text{A} \cdot 3600\,\text{s} = 3600\,\text{C}$, $n(\text{e}^-) = \frac{3600\,\text{C}}{96\,485\,\text{C/mol}} \approx 0.0373\,\text{mol}$, so $n = 0.0187\,\text{mol}$ of zinc or copper. $\Delta m(\text{Zn}) = -0.0187\,\text{mol} \cdot 65.38\,\tfrac{\text{g}}{\text{mol}} \approx -1.22\,\text{g}$, $\Delta m(\text{Cu}) = +0.0187\,\text{mol} \cdot 63.55\,\tfrac{\text{g}}{\text{mol}} \approx +1.19\,\text{g}$. Less current flows in the simulation; the "Operation" readout gives the charge $Q$, which you can use in the same way. [Show in the simulation](?mode=betrieb&lvl=adv&load=resistor&R=1&speed=36000)

</details>

### Exercise 10: Voltage during operation (advanced)

Why does the voltage stay almost the same for a long time during discharge and then suddenly collapse? Is the cell "empty" at the end? [Load exercise](?mode=betrieb&lvl=adv&load=resistor&R=10&speed=36000&_hide=1)

<details>
<summary>Show solution</summary>

The voltage depends only logarithmically on the concentration ratio. Only when the ratio changes by several powers of ten, that is when $\text{Cu}^{2+}$ is almost used up, does it fall sharply. At the end $U = 0$: the cell is at equilibrium ($Q = K$), but there is still plenty of zinc. [Show in the simulation](?mode=betrieb&lvl=adv&load=resistor&R=10&speed=36000)

</details>

### Exercise 11: Equilibrium constant (advanced)

Calculate $K$ for the Daniell cell at 25 °C and interpret the result. [Load exercise](?mode=energie&lvl=adv&_hide=1)

<details>
<summary>Show solution</summary>

$K = e^{\frac{2 \cdot 96\,485 \cdot 1.10}{8.314 \cdot 298.15}} = e^{85.6} \approx 1.5 \cdot 10^{37}$. At equilibrium, $c(\text{Zn}^{2+})$ is about $10^{37}$ times $c(\text{Cu}^{2+})$: the reaction goes practically to completion. [Show in the simulation](?mode=energie&lvl=adv)

</details>

### Exercise 12: Largest voltage (advanced)

Which combination of the available half-cells gives the largest cell voltage? Give reasons. [Load exercise](?lvl=adv&_hide=1)

<details>
<summary>Show solution</summary>

The largest voltage comes from the lowest and the highest standard potential: magnesium ($-2.37\,\text{V}$) as anode and chlorine ($+1.36\,\text{V}$) as cathode, $\Delta E° = 3.73\,\text{V}$. With metals only, it is magnesium/silver with $3.17\,\text{V}$. [Show in the simulation](?lvl=adv&l=mg&r=cl2)

</details>

## Curriculum

The galvanic cell is a compulsory upper-secondary topic in almost all German states. A qualitative introduction with the Daniell cell sometimes comes as early as year 9 or 10. Depending on the curriculum, it includes:

- structure and function: half-cells, salt bridge or diaphragm, cell diagram
- anode and cathode, negative and positive pole, movement of electrons and ions
- the model of the electrochemical double layer
- cell voltage as a potential difference, calculated from standard potentials
- in several states as a compulsory experiment: build a galvanic cell and measure its voltage

The dependence on concentration (Nernst), $\Delta_r G = -z \cdot F \cdot \Delta E$ and $K$ usually belong to the advanced level.

## Ideas for the classroom

- **Real experiment first or alongside:** the Daniell cell can be built quickly from zinc and copper strips, zinc sulfate and copper sulfate solutions (1 mol/L each) and a filter-paper strip soaked in potassium nitrate solution as the salt bridge. Compare the measured voltage (usually slightly below or around 1.1 V) with the simulation and discuss the difference (activities, surfaces, meter).
- **Safety:** wear safety goggles. Copper sulfate is harmful and hazardous to the environment (GHS07, GHS09); zinc sulfate causes serious eye damage, is harmful and hazardous to the environment (GHS05, GHS07, GHS09). Dispose of residues as heavy-metal waste. Use half-cells with chlorine only as calculation examples.
- **Use the prediction:** with "Predict first" and hidden labels, everyone taps the electrode they think is the negative pole before the answer is revealed.
- **Common misconceptions:**
  - "The electrons flow back through the salt bridge." – The particle view and its counters show electrons only in the wire, and only ions in the salt bridge and the solution.
  - "The anode is always the positive pole." – In a galvanic cell the anode (oxidation) is the negative pole. When the half-cells are swapped, the roles move with them. In electrolysis, however, the anode is the positive pole.
  - "Larger electrodes or more solution give more voltage." – Area and volume change the current and the running time; the open-circuit voltage stays 1.10 V.
  - "The voltage falls steadily" and "the cell is empty when the zinc is gone." – The "Operation" view shows the late collapse and the equilibrium with zinc left over.
  - "You can measure the potential of a single half-cell directly." – A meter has two terminals. It always measures a difference; the reference is the standard hydrogen half-cell.
  - "With the factor 2 the potential doubles." – $E°$ is an intensive quantity. Only $\Delta_r G$ grows with $z$.
  - "The solutions become charged." – Without a salt bridge the reaction stops after tiny amounts of substance. With a salt bridge the solutions stay neutral.
- **Further topics:** ordering many redox pairs and predicting reactions in the electrochemical series; concentration cells and pH dependence with the Nernst equation; reversing the reaction with an external voltage in electrolysis.
