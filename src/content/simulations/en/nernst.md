---
description: Nernst equation interactive – electrode potential at any concentration, concentration cells, cells running to equilibrium, pH dependence and the solubility product from a voltage.
---

## What is it about?

The electrochemical series applies to standard conditions: 25 °C, 1 bar and concentrations of 1 mol/L. In real solutions the concentrations are hardly ever exactly 1 mol/L. Then the potential of a half-cell changes. The **Nernst equation** describes by how much.

For a redox couple $\text{Ox} + z\,\text{e}^- \rightleftharpoons \text{Red}$ at 25 °C:

$$
E = E° + \frac{0.059\,\text{V}}{z} \cdot \lg \frac{c(\text{Ox})}{c(\text{Red})} .
$$

For a metal/metal ion couple the reduced form is the solid metal. A solid has no concentration; it counts as 1. What remains is

$$
E = E° + \frac{0.059\,\text{V}}{z} \cdot \lg c(\text{M}^{z+}) .
$$

Example copper at $c(\text{Cu}^{2+}) = 0.01\,\tfrac{\text{mol}}{\text{L}}$:

$$
E = 0.34\,\text{V} + \frac{0.059\,\text{V}}{2} \cdot \lg 0.01 = 0.34\,\text{V} - 0.059\,\text{V} = 0.28\,\text{V} .
$$

**The rule behind it.** If the solution becomes ten times more dilute, the potential falls by $0.059\,\text{V}/z$: by 59 mV for silver ($z = 1$), by 30 mV for copper and zinc ($z = 2$). Plotting $E$ against $\lg c$ gives a **straight line**. It passes through $E°$ at $c = 1\,\tfrac{\text{mol}}{\text{L}}$, and its slope reveals $z$.

**Why? A particle picture.** Two processes take place at a metal electrode at the same time: metal atoms go into solution as ions and leave electrons behind in the metal, and ions from the solution are deposited as atoms. How often ions are deposited depends on how many ions are nearby. In a dilute solution, ions are deposited less often. Until both processes balance, more electrons stay behind in the metal. The electrode becomes more negative, its potential falls. The particle lens in the simulation shows this model (not to scale).

**Where does 0.059 V come from?** The factor is $\frac{R \cdot T \cdot \ln 10}{F}$ with the gas constant $R = 8.314\,\tfrac{\text{J}}{\text{mol·K}}$, the Faraday constant $F = 96\,485\,\tfrac{\text{C}}{\text{mol}}$ and $T = 298.15\,\text{K}$. So it depends on temperature: at 60 °C it is 0.066 V.

### Concentration cells

Two half-cells of the **same metal** but with different concentrations produce a voltage. Both have the same $E°$; only the difference in concentration remains:

$$
U = \frac{0.059\,\text{V}}{z} \cdot \lg \frac{c(\text{concentrated})}{c(\text{dilute})} .
$$

The **dilute** half-cell has the lower potential. It is the **negative pole (anode)**: metal goes into solution there, and the solution becomes more concentrated. In the concentrated half-cell (positive pole, cathode) metal is deposited and the solution becomes more dilute. When current flows, the concentrations even out until the voltage is zero. A copper concentration cell with 1 mol/L and 0.001 mol/L supplies only 0.089 V and discharges over weeks.

### Cells with any concentrations

For any galvanic cell, calculate both electrode potentials with the Nernst equation and take the difference:

$$
\Delta E = E(\text{cathode}) - E(\text{anode}) .
$$

For a Daniell cell with $c(\text{Zn}^{2+}) = 0.1\,\tfrac{\text{mol}}{\text{L}}$ and $c(\text{Cu}^{2+}) = 0.001\,\tfrac{\text{mol}}{\text{L}}$ the voltage falls from 1.10 V to 1.04 V.

**In operation the voltage falls.** While the cell works, Cu²⁺ ions are used up and Zn²⁺ ions are formed. So $E(\text{cathode})$ falls and $E(\text{anode})$ rises. The voltage decreases until both potentials are equal. Then the cell is at **equilibrium**, even though plenty of substance is left.

**Reversal of polarity.** If the concentrations are very far from standard, the direction can reverse. Copper (1 mol/L) against silver at $c(\text{Ag}^+) = 10^{-8}\,\tfrac{\text{mol}}{\text{L}}$: $E(\text{Ag}^+/\text{Ag}) = 0.80\,\text{V} - 8 \cdot 0.059\,\text{V} = 0.33\,\text{V}$, less than $E(\text{Cu}^{2+}/\text{Cu}) = 0.34\,\text{V}$. Now silver is the negative pole.

### Advanced: Nernst for the whole cell, equilibrium

Combining both half-cells gives

$$
\Delta E = \Delta E° - \frac{0.059\,\text{V}}{z} \cdot \lg Q
$$

with the reaction quotient $Q$ of the overall reaction (formed like the equilibrium law, solids count as 1). For the Daniell cell $Q = \frac{c(\text{Zn}^{2+})}{c(\text{Cu}^{2+})}$. At equilibrium $\Delta E = 0$ and $Q = K$:

$$
\lg K = \frac{z \cdot \Delta E°}{0.059\,\text{V}} .
$$

For the Daniell cell $\lg K = 2 \cdot 1.10/0.059 \approx 37.2$. The reaction goes practically to completion. If $Q > K$, $\Delta E$ becomes negative: the reaction runs backwards (reversal). The Gibbs energy of reaction at the given concentrations is $\Delta_r G = -z \cdot F \cdot \Delta E$.

### Advanced: pH dependence

If $\text{H}^+$ appears in the half-equation, the potential depends on the pH. For the hydrogen half-cell ($2\,\text{H}^+ + 2\,\text{e}^- \rightleftharpoons \text{H}_2$, 1 bar):

$$
E = -0.059\,\text{V} \cdot \text{pH} .
$$

If a hydrogen half-cell in the sample is connected to the standard hydrogen half-cell, the meter shows $0.059\,\text{V} \cdot \text{pH}$. That is the principle of electrochemical pH measurement; modern glass pH electrodes follow the same law.

For permanganate there are 8 H⁺ in the equation but only 5 electrons:

$$
\text{MnO}_4^- + 8\,\text{H}^+ + 5\,\text{e}^- \rightleftharpoons \text{Mn}^{2+} + 4\,\text{H}_2\text{O}, \qquad E = 1.51\,\text{V} - \frac{8}{5} \cdot 0.059\,\text{V} \cdot \text{pH} .
$$

The potential falls by 0.095 V per pH unit. At pH 3 it is only 1.23 V, less than $E°(\text{Cl}_2/\text{Cl}^-) = 1.36\,\text{V}$. This is why permanganate oxidises chloride only in strongly acidic solution.

### Advanced: solubility product from a voltage

In a saturated silver chloride solution above solid AgCl with $c(\text{Cl}^-) = 0.1\,\tfrac{\text{mol}}{\text{L}}$, only $1.8 \cdot 10^{-9}\,\tfrac{\text{mol}}{\text{L}}$ of silver ions are dissolved. That little cannot be titrated. A silver concentration cell against $c(\text{Ag}^+) = 0.1\,\tfrac{\text{mol}}{\text{L}}$, however, gives a clearly measurable 0.46 V. From this:

$$
c(\text{Ag}^+) = 0.1\,\tfrac{\text{mol}}{\text{L}} \cdot 10^{-U/0.059\,\text{V}} \qquad \text{and} \qquad K_L = c(\text{Ag}^+) \cdot c(\text{Cl}^-) .
$$

**Limits.** The simulation calculates with concentrations. Strictly, activities belong in the equation; above about 0.1 mol/L real measurements deviate noticeably. Very small concentrations settle only slowly at real electrodes. The standard potentials themselves change a little with temperature; the simulation changes only the factor 0.059 V.

## Try it

1. Dilute the copper solution step by step and record each value. Do the points lie on a straight line? [Copper half-cell](?mode=halb&pair=cu)
2. Compare the measurement series of silver and copper. Which line is steeper, and why? [Silver](?mode=halb&pair=ag&pts=1) · [Copper](?mode=halb&pair=cu&pts=1)
3. Switch on the particle lens and dilute the zinc solution. What changes at the surface? [Zinc lens](?mode=halb&pair=zn&c=-5&lens=1)
4. For the silver concentration cell, predict the negative pole and tap the electrode. [Prediction](?mode=konz&metal=ag&cl=0&cr=-2&ask=1&lens=1)
5. Connect the resistor and play the discharge of the copper concentration cell. Roughly how long does it take until the voltage is almost zero? [Operation](?mode=konz&R=10)
6. Let the Daniell cell run to equilibrium. What are the concentrations at the end? [Daniell advanced](?mode=zelle&lvl=adv&cl=0&cr=0)
7. Find the silver concentration at which the copper/silver cell reverses. [Reversal](?mode=zelle&lvl=adv&l=cu&r=ag&cl=0&cr=-7)
8. Move the pH slider. Which lines stay horizontal, which fall, and which falls most steeply? [pH](?mode=ph&lvl=adv)
9. Determine the solubility product of silver bromide from the voltage and compare it with the table value. [Solubility](?mode=loes&lvl=adv&salt=agbr)

## Exercises

### Exercise 1: Dilute copper solution (basic level)

Calculate the potential of a copper half-cell with $c(\text{Cu}^{2+}) = 0.01\,\tfrac{\text{mol}}{\text{L}}$ at 25 °C. [Load exercise](?mode=halb&pair=cu&c=-2&_hide=1)

<details>
<summary>Show solution</summary>

$E = 0.34\,\text{V} + \frac{0.059\,\text{V}}{2} \cdot \lg 0.01 = 0.34\,\text{V} + 0.0296\,\text{V} \cdot (-2) = 0.28\,\text{V}$.

A hundredfold dilution means two powers of ten, so twice 30 mV less. [Show in the simulation](?mode=halb&pair=cu&c=-2)

</details>

### Exercise 2: Silver reacts more sensitively (basic level)

Calculate the potential of a silver half-cell with $c(\text{Ag}^+) = 0.001\,\tfrac{\text{mol}}{\text{L}}$. Why does the silver potential change more on dilution than the copper potential? [Load exercise](?mode=halb&pair=ag&c=-3&_hide=1)

<details>
<summary>Show solution</summary>

$E = 0.80\,\text{V} + 0.059\,\text{V} \cdot \lg 0.001 = 0.80\,\text{V} - 0.177\,\text{V} = 0.62\,\text{V}$.

Silver ions carry only one charge ($z = 1$). So the factor $0.059\,\text{V}/z$ is twice as large as for Cu²⁺ ($z = 2$). The Nernst line is twice as steep. [Show in the simulation](?mode=halb&pair=ag&pts=1&c=-3)

</details>

### Exercise 3: Copper concentration cell (basic level)

A copper half-cell with $c(\text{Cu}^{2+}) = 1\,\tfrac{\text{mol}}{\text{L}}$ is connected to a second one with $c(\text{Cu}^{2+}) = 0.001\,\tfrac{\text{mol}}{\text{L}}$. Calculate the voltage. Where is the negative pole? What happens at the electrodes? [Load exercise](?mode=konz&metal=cu&cl=-3&cr=0&_hide=1)

<details>
<summary>Show solution</summary>

$U = \frac{0.059\,\text{V}}{2} \cdot \lg \frac{1}{0.001} = 0.0296\,\text{V} \cdot 3 = 0.089\,\text{V}$.

The negative pole (anode) is the dilute half-cell. Copper is oxidised there: $\text{Cu} \rightarrow \text{Cu}^{2+} + 2\,\text{e}^-$. In the concentrated half-cell (positive pole, cathode) Cu²⁺ ions are reduced: $\text{Cu}^{2+} + 2\,\text{e}^- \rightarrow \text{Cu}$. [Show in the simulation](?mode=konz&metal=cu&cl=-3&cr=0&lens=1)

</details>

### Exercise 4: The concentration cell in operation (basic level)

The copper concentration cell from exercise 3 is discharged through a resistor. Describe how the concentrations and the voltage change. When does the current stop? [Load exercise](?mode=konz&metal=cu&cl=-3&cr=0&R=10&_hide=1)

<details>
<summary>Show solution</summary>

The dilute solution becomes more concentrated because copper dissolves there. The concentrated solution becomes more dilute because copper is deposited. The ratio of the concentrations approaches 1 and the voltage falls. When both concentrations are equal (here about 0.5 mol/L each), $U = 0$ and no more current flows. [Show in the simulation](?mode=konz&metal=cu&cl=-3&cr=0&R=10)

</details>

### Exercise 5: Daniell cell away from standard conditions (basic level)

Calculate the voltage of a Daniell cell with $c(\text{Zn}^{2+}) = 0.1\,\tfrac{\text{mol}}{\text{L}}$ and $c(\text{Cu}^{2+}) = 0.001\,\tfrac{\text{mol}}{\text{L}}$. [Load exercise](?mode=zelle&l=zn&r=cu&cl=-1&cr=-3&_hide=1)

<details>
<summary>Show solution</summary>

$E(\text{Zn}^{2+}/\text{Zn}) = -0.76\,\text{V} + 0.0296\,\text{V} \cdot (-1) = -0.79\,\text{V}$

$E(\text{Cu}^{2+}/\text{Cu}) = 0.34\,\text{V} + 0.0296\,\text{V} \cdot (-3) = 0.25\,\text{V}$

$\Delta E = 0.25\,\text{V} - (-0.79\,\text{V}) = 1.04\,\text{V}$. Copper remains the positive pole; the voltage is a little smaller than 1.10 V. [Show in the simulation](?mode=zelle&l=zn&r=cu&cl=-1&cr=-3)

</details>

### Exercise 6: Hydrogen half-cell at pH 7 (basic level)

What is the potential of a hydrogen half-cell (1 bar) in neutral solution? Why can it be used to measure pH? [Load exercise](?mode=ph&pH=7&_hide=1)

<details>
<summary>Show solution</summary>

$E = -0.059\,\text{V} \cdot 7 = -0.41\,\text{V}$.

The potential depends only on the pH and changes by 59 mV per pH unit. Measured against a reference half-cell, the voltage gives the pH directly: $\text{pH} = U/0.059\,\text{V}$. [Show in the simulation](?mode=ph&pH=7)

</details>

### Exercise 7: Iron(III) and iron(II) (advanced level)

A platinum electrode dips into a solution with $c(\text{Fe}^{3+}) = 0.1\,\tfrac{\text{mol}}{\text{L}}$ and $c(\text{Fe}^{2+}) = 0.01\,\tfrac{\text{mol}}{\text{L}}$. Calculate the potential. [Load exercise](?mode=halb&lvl=adv&pair=fe3&c=-1&cred=-2&_hide=1)

<details>
<summary>Show solution</summary>

Here both forms are dissolved:

$E = 0.77\,\text{V} + 0.059\,\text{V} \cdot \lg \frac{0.1}{0.01} = 0.77\,\text{V} + 0.059\,\text{V} = 0.83\,\text{V}$.

Platinum takes no part in the reaction; it only conducts the electrons. What matters is the ratio, not the individual concentrations. [Show in the simulation](?mode=halb&lvl=adv&pair=fe3&c=-1&cred=-2)

</details>

### Exercise 8: When does the cell reverse? (advanced level)

A cell consists of a copper half-cell ($c(\text{Cu}^{2+}) = 1\,\tfrac{\text{mol}}{\text{L}}$) and a silver half-cell. Below which silver ion concentration does silver become the negative pole? What voltage results at $c(\text{Ag}^+) = 10^{-8}\,\tfrac{\text{mol}}{\text{L}}$? [Load exercise](?mode=zelle&lvl=adv&l=cu&r=ag&cl=0&cr=-8&_hide=1)

<details>
<summary>Show solution</summary>

Reversal when $E(\text{Ag}^+/\text{Ag}) < 0.34\,\text{V}$:

$0.80\,\text{V} + 0.059\,\text{V} \cdot \lg c(\text{Ag}^+) < 0.34\,\text{V} \;\Rightarrow\; \lg c(\text{Ag}^+) < -7.8 \;\Rightarrow\; c(\text{Ag}^+) < 1.7 \cdot 10^{-8}\,\tfrac{\text{mol}}{\text{L}}$.

At $10^{-8}\,\tfrac{\text{mol}}{\text{L}}$: $E(\text{Ag}^+/\text{Ag}) = 0.80\,\text{V} - 0.47\,\text{V} = 0.33\,\text{V}$, $\Delta E = 0.34\,\text{V} - 0.33\,\text{V} = 0.013\,\text{V}$. Now silver dissolves and copper is deposited. [Show in the simulation](?mode=zelle&lvl=adv&l=cu&r=ag&cl=0&cr=-8)

</details>

### Exercise 9: Equilibrium constant of the Daniell cell (advanced level)

Calculate $\lg K$ for $\text{Zn} + \text{Cu}^{2+} \rightarrow \text{Zn}^{2+} + \text{Cu}$. What is $c(\text{Cu}^{2+})$ at equilibrium if $c(\text{Zn}^{2+}) = 2\,\tfrac{\text{mol}}{\text{L}}$ at the end? [Load exercise](?mode=zelle&lvl=adv&l=zn&r=cu&cl=0&cr=0&_hide=1)

<details>
<summary>Show solution</summary>

$\lg K = \frac{2 \cdot 1.10\,\text{V}}{0.059\,\text{V}} \approx 37.2$, so $K \approx 1.5 \cdot 10^{37}$.

At equilibrium $Q = \frac{c(\text{Zn}^{2+})}{c(\text{Cu}^{2+})} = K$, so $c(\text{Cu}^{2+}) = \frac{2}{1.5 \cdot 10^{37}} \approx 1.3 \cdot 10^{-37}\,\tfrac{\text{mol}}{\text{L}}$. Practically all Cu²⁺ ions are used up; still, the reaction ends at equilibrium, not because a substance is completely missing. [Show in the simulation](?mode=zelle&lvl=adv&l=zn&r=cu&cl=0&cr=0)

</details>

### Exercise 10: Permanganate and chloride (advanced level)

Calculate the potential of the couple MnO₄⁻/Mn²⁺ at pH 3 (all other species 1 mol/L). Can permanganate oxidise chloride to chlorine at this pH? Above which pH does this no longer work? [Load exercise](?mode=ph&lvl=adv&pH=3&_hide=1)

<details>
<summary>Show solution</summary>

$E = 1.51\,\text{V} - \frac{8}{5} \cdot 0.059\,\text{V} \cdot 3 = 1.51\,\text{V} - 0.28\,\text{V} = 1.23\,\text{V}$.

That is less than $E°(\text{Cl}_2/\text{Cl}^-) = 1.36\,\text{V}$: chloride is not oxidised. Limit: $1.51\,\text{V} - 0.095\,\text{V} \cdot \text{pH} = 1.36\,\text{V}$ gives $\text{pH} \approx 1.6$. Chlorine forms only in more strongly acidic solution. [Show in the simulation](?mode=ph&lvl=adv&pH=3)

</details>

### Exercise 11: Solubility product of silver chloride (advanced level)

On the left a silver sheet dips into potassium chloride solution with $c(\text{Cl}^-) = 0.1\,\tfrac{\text{mol}}{\text{L}}$ above solid silver chloride; on the right into silver nitrate solution with $c(\text{Ag}^+) = 0.1\,\tfrac{\text{mol}}{\text{L}}$. The measured voltage is 0.459 V. Determine $c(\text{Ag}^+)$ on the left and $K_L$. [Load exercise](?mode=loes&lvl=adv&salt=agcl&ag=-1&x=-1&_hide=1)

<details>
<summary>Show solution</summary>

$\lg \frac{0.1}{c(\text{Ag}^+)} = \frac{0.459\,\text{V}}{0.059\,\text{V}} = 7.76$, so $c(\text{Ag}^+) = 0.1 \cdot 10^{-7.76}\,\tfrac{\text{mol}}{\text{L}} \approx 1.7 \cdot 10^{-9}\,\tfrac{\text{mol}}{\text{L}}$.

$K_L = c(\text{Ag}^+) \cdot c(\text{Cl}^-) \approx 1.7 \cdot 10^{-9} \cdot 0.1 = 1.7 \cdot 10^{-10}\,\tfrac{\text{mol}^2}{\text{L}^2}$. The table value is $1.8 \cdot 10^{-10}\,\tfrac{\text{mol}^2}{\text{L}^2}$. The small difference comes from rounding the voltage to one millivolt. [Show in the simulation](?mode=loes&lvl=adv&salt=agcl&ag=-1&x=-1)

</details>

### Exercise 12: pH measurement at 60 °C (advanced level)

Calculate the factor $\frac{R \cdot T \cdot \ln 10}{F}$ at 60 °C. A hydrogen measuring chain shows 0.463 V at 60 °C. Which pH is read if the instrument calculates with 0.059 V per pH unit? Which pH is correct? [Load exercise](?mode=halb&lvl=adv&pair=ag&pts=1&T=60&_hide=1)

<details>
<summary>Show solution</summary>

$\frac{8.314 \cdot 333.15 \cdot 2.303}{96\,485}\,\text{V} \approx 0.066\,\text{V}$.

Calculated with 0.059 V: $\text{pH} = 0.463/0.059 \approx 7.8$. Correct is $\text{pH} = 0.463/0.066 \approx 7.0$. This is why pH meters need temperature compensation. The measurement series at 60 °C shows the steeper line. [Show in the simulation](?mode=halb&lvl=adv&pair=ag&pts=1&T=60)

</details>

## Curriculum

The Nernst equation appears in almost all upper-secondary curricula, usually at the advanced level. Depending on the curriculum this includes:

- the school form of the Nernst equation $E = E° + \frac{0.059\,\text{V}}{z} \cdot \lg \frac{c(\text{Ox})}{c(\text{Red})}$
- concentration dependence of electrode potentials, concentration cells
- cell voltages under non-standard conditions, decrease of the voltage during operation
- pH dependence of redox potentials, principle of pH measurement
- at advanced level: connection with $K$ and $\Delta_r G$, determination of solubility products, temperature dependence

## Ideas for the classroom

- **Real experiment:** A copper concentration cell (copper sulfate solutions 1 mol/L, 0.1 mol/L, 0.01 mol/L, two copper sheets, salt bridge, high-resistance voltmeter) is quick to set up. The measured values are usually a little below the calculation because activities are smaller than concentrations – a good opportunity to talk about the limits of the model.
- **Predict first:** Switch on “Predict first” for the concentration cell. Many choose the concentrated side as the negative pole (“more ions”). The particle lens clears this up.
- **Line before formula:** Record the measurement series in the “Half-cell” view, read off the slope and determine $z$ before the formula is on the board.
- **Link to the electrochemical series:** The copper/silver reversal shows that the electrochemical series applies only to standard conditions.
- **Safety:** Safety goggles. Copper sulfate is harmful and dangerous to the environment (GHS07, GHS09), silver nitrate corrosive and dangerous to the environment (GHS05, GHS09), potassium permanganate oxidising and dangerous to the environment. Potassium dichromate is carcinogenic and does not belong in school experiments. Collect heavy-metal residues separately.
- **Typical misconceptions:**
  - “The potential of a half-cell is a fixed number.” – Only at 1 mol/L is $E = E°$; the slider moves the voltmeter.
  - “Two identical half-cells give no voltage.” – With different concentrations they do.
  - “The concentrated side is the negative pole.” – The dilute side gives up electrons.
  - “The voltage stays constant until a substance is used up.” – It falls steadily until equilibrium.
  - “The direction is fixed by the electrochemical series.” – At extreme concentrations it reverses.
  - “0.059 V is a natural constant.” – The factor applies only at 25 °C.
- **Further:** The galvanic cell shows how a cell is built and operated; the electrochemical series shows how standard potentials are ordered.
