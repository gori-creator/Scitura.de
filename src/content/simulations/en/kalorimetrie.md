---
description: Interactive calorimetry – measure neutralisation and dissolving in a calorimeter, calculate heat and molar enthalpy of reaction, determine the calorimeter constant, extrapolate ΔT and compare fuels under a can and in a bomb calorimeter.
---

## What is it about?

Pour hydrochloric acid and sodium hydroxide solution together and the solution gets warm. Dissolve ammonium nitrate in water and it gets cold – that is how an instant cold pack works. How much energy a reaction releases or needs is measured with a **calorimeter**: a well-insulated vessel with a thermometer and a stirrer. What you measure is a temperature change; what you calculate from it is the **enthalpy of reaction**.

### System and surroundings

The reacting substances are the **system**, the water in the calorimeter is the **surroundings**. In an **exothermic** process the system releases heat to the surroundings: the water warms up, the enthalpy of the system falls, so $\Delta_r H < 0$. In an **endothermic** process the system takes heat from the water: the water cools down, $\Delta_r H > 0$.

The sign always refers to the system. “It gets warm” therefore means $\Delta_r H$ is **negative**.

### The heat in the calorimeter

The heat absorbed by the water depends on its mass, its specific heat capacity and the temperature change:

$$
Q = m \cdot c \cdot \Delta T, \qquad c(\text{water}) = 4.18\,\tfrac{\text{J}}{\text{g} \cdot \text{K}}
$$

Dilute solutions are treated like water (density 1 g/mL, same heat capacity). The vessel, thermometer and stirrer warm up too. This share is summed up in the **calorimeter constant** $C_K$ (in J/K):

$$
Q = (m \cdot c + C_K) \cdot \Delta T
$$

### From heat to molar enthalpy of reaction

The heat belongs to a particular amount of substance. To compare values, it is related to one mole of reaction – the amount of the **limiting** reactant:

$$
\Delta_r H = -\frac{Q}{n}
$$

The minus sign comes from the point of view: what the water absorbs ($Q > 0$), the system has released.

**Example:** 50 mL of hydrochloric acid and 50 mL of sodium hydroxide solution (1 mol/L each) are mixed in a foam cup; the temperature rises by 6.7 K.

- $n = c \cdot V = 1\,\tfrac{\text{mol}}{\text{L}} \cdot 0.050\,\text{L} = 0.050\,\text{mol}$
- $Q = 100\,\text{g} \cdot 4.18\,\tfrac{\text{J}}{\text{g} \cdot \text{K}} \cdot 6.7\,\text{K} = 2.80\,\text{kJ}$
- $\Delta_r H = -2.80\,\text{kJ} / 0.050\,\text{mol} = -56.0\,\tfrac{\text{kJ}}{\text{mol}}$

The table value for $\text{H}^+(\text{aq}) + \text{OH}^-(\text{aq}) \rightarrow \text{H}_2\text{O}(\text{l})$ is $-55.8\,\tfrac{\text{kJ}}{\text{mol}}$. It holds for any strong acid with any strong base, because the same reaction always takes place.

### Temperature change is not enthalpy of reaction

$\Delta T$ depends on how much substance reacts in how much water. Take twice as much of both solutions (same concentration) and $n$ and $m$ double: $\Delta T$ stays almost the same, $Q$ doubles, $\Delta_r H$ stays the same. Dissolve the same amount in twice as much water and $\Delta T$ roughly halves. The enthalpy of reaction is a property of the substances; the temperature change is a property of the experiment.

### Enthalpies of solution

Dissolving a salt has an enthalpy too. The ionic lattice is broken up (costs energy) and the ions are surrounded by water molecules (releases energy). Which share is larger decides the sign:

| Salt | $\Delta_r H$ in kJ/mol | Use |
| --- | --- | --- |
| NaOH | −44.3 | – |
| CaCl₂ | −81.8 | heat packs, self-heating cans |
| NH₄NO₃ | +25.7 | cold pack |
| KNO₃ | +34.8 | – |
| NH₄Cl | +14.7 | – |

The table values apply to very dilute solutions; at higher concentrations slightly different values are measured.

### Determining the calorimeter constant

Warm water ($m_1$, $\vartheta_1$) is poured into cold water ($m_2$, $\vartheta_2$) already in the calorimeter, and the mixing temperature $\vartheta_M$ is measured. The heat released by the warm water is absorbed by the cold water and the calorimeter:

$$
m_1 c (\vartheta_1 - \vartheta_M) = (m_2 c + C_K)(\vartheta_M - \vartheta_2)
\quad\Rightarrow\quad
C_K = \frac{m_1 c (\vartheta_1 - \vartheta_M)}{\vartheta_M - \vartheta_2} - m_2 c
$$

Without a calorimeter, 100 g at 50 °C and 100 g at 20 °C would mix to exactly 35 °C. About 34.6 °C is measured, which gives $C_K \approx 23\,\text{J/K}$. The foam cup behaves like an extra 5.5 g of water.

### Advanced: heat loss and extrapolation

No calorimeter is perfectly insulated. If the water is warmer than the room, it cools down – even while the reaction is still running. The highest temperature read off is therefore too low. So you record a **fore period** (a few minutes before the addition) and an **after period** (after the reaction has finished), draw best-fit lines through both and extrapolate the after period back to the **time of addition**. The gap between the two lines there is the extrapolated $\Delta T$ – as if the reaction had happened instantly and without loss.

The poorer the insulation and the slower the reaction, the larger the difference: in a beaker without a lid it can exceed 10 %; in a Dewar flask it is hardly visible.

### Advanced: enthalpy of combustion and energy value

Fuels are usually described by their **energy value** in kJ/g. In the simple school experiment a spirit burner burns under a drinks can containing water. The burner is weighed before and after, and the temperature of the water is measured. But the flame also heats the air, the can and the stand: only about 30 to 50 % of the heat reaches the water (**efficiency**, a guide value).

$$
\eta = \frac{Q_\text{water}}{|\Delta_c H^\circ| \cdot n}
$$

Accurate values come from the **bomb calorimeter**: the sample burns in pure oxygen in a sealed steel vessel standing in a water bath. Almost all the heat goes to the bomb and the water, whose heat capacity $C$ has been determined beforehand. This is also how the energy values of food are measured.

## How to use it

- **View:** Experiment, Evaluation, Calorimeter constant, Combustion and Energy. Evaluation (after period), limiting reactant, bomb calorimeter and wind shield belong to the advanced level.
- **Experiment:** choose the process, amounts and vessel, then **Play**. The stopwatch runs in time-lapse; after a 2 min fore period the second solution is poured in or the salt is added. Thermometer and graph show the temperature, the lens shows the particles (faster when warming, slower when cooling – exaggerated). After the measurement, **Record result** adds the result to the table; with several measurements of the same reaction the mean appears.
- **Predict first:** before the experiment, tap whether it will get warmer or colder.
- **Stirring** off: the heat is released more slowly and the heat loss grows. **Reading scatter** on: the readings scatter by a few hundredths of a kelvin.
- **Include calorimeter constant** off: the calculation leaves out $C_K$ – the measured enthalpy is then too small in magnitude.
- **Evaluation:** the same measurement with best-fit lines; at the advanced level the start of the after period can be moved.
- **Calorimeter constant:** choose the masses and temperatures of the warm and cold water; **Play** pours them together. The heat balance shows how much the calorimeter absorbs.
- **Combustion:** choose the fuel, the mass burnt and the amount of water; the balance shows the mass of the burner. The advanced level adds a wind shield and the bomb calorimeter.
- **Energy:** tap a bar to see that process in the energy diagram; bars per mole or per gram.
- **Numbers** hides results so that you can calculate first.

## Model limits

- Solutions are treated like water (1 g/mL, 4.18 J/(g·K)); the mass of a dissolved solid is counted, that of a metal is not.
- The calorimeter constants and cooling constants of the vessels are **model assumptions** (estimated orders of magnitude), not measured values of particular devices. Heat loss follows Newton's law of cooling; evaporation and stirring heat are left out.
- In the model a reaction releases its heat with a fixed time constant (neutralisation a few seconds, dissolving about half a minute, zinc in copper sulfate solution about a minute); 2.5 times slower without stirring.
- Table values apply to standard conditions and infinite dilution.
- The efficiency under the can (42 %, 60 % with a wind shield) is a **guide value**. The heat capacity of the can is neglected.
- In the bomb calorimeter the internal energy is measured at constant volume. For glucose and carbon it equals the enthalpy because the amount of gas does not change; for other substances the difference is small.

## Tasks

### Task 1: Exothermic or endothermic?

Sodium hydroxide and ammonium nitrate are each dissolved in water. Predict what the thermometer shows and give the sign of $\Delta_r H$. Explain using system and surroundings. [Load task](?mode=versuch&rx=nh4no3&ms=8&mw=100&ves=foam&ask=1&_hide=1)

<details>
<summary>Show solution</summary>

Sodium hydroxide: the solution gets warm. The system releases heat to the surroundings, its enthalpy falls: $\Delta_r H < 0$ (exothermic, −44.3 kJ/mol). Ammonium nitrate: the solution gets cold. The system takes heat from the surroundings: $\Delta_r H > 0$ (endothermic, +25.7 kJ/mol). [Show in the simulation](?mode=energie&ex=nh4no3)

</details>

### Task 2: Heat from a temperature change

100 g of water warm up by 6.7 K. How much heat has the water absorbed? [Load task](?mode=versuch&rx=neut&V=50&c=1&ves=foam&ck=0&_hide=1)

<details>
<summary>Show solution</summary>

$Q = m \cdot c \cdot \Delta T = 100\,\text{g} \cdot 4.18\,\tfrac{\text{J}}{\text{g} \cdot \text{K}} \cdot 6.7\,\text{K} = 2801\,\text{J} \approx 2.80\,\text{kJ}$. [Show in the simulation](?mode=versuch&rx=neut&V=50&c=1&ves=foam&ck=0)

</details>

### Task 3: Enthalpy of neutralisation

50 mL of hydrochloric acid and 50 mL of sodium hydroxide solution (1 mol/L each, both at 20.0 °C) are mixed. The temperature rises by 6.7 K. Calculate $\Delta_r H$ without the calorimeter constant and compare with the table value. Then carry out the experiment in the simulation. [Load task](?mode=versuch&rx=neut&V=50&c=1&ves=foam&_hide=1)

<details>
<summary>Show solution</summary>

$n = 1\,\tfrac{\text{mol}}{\text{L}} \cdot 0.050\,\text{L} = 0.050\,\text{mol}$, $Q = 2.80\,\text{kJ}$ (task 2), $\Delta_r H = -2.80\,\text{kJ} / 0.050\,\text{mol} = -56.0\,\tfrac{\text{kJ}}{\text{mol}}$. Table value $-55.8\,\tfrac{\text{kJ}}{\text{mol}}$, less than 1 % off. In the simulation the temperature in the foam cup only rises by 6.3 K because the cup absorbs heat too; with $C_K = 23\,\text{J/K}$ you again get about −55.6 kJ/mol. [Show in the simulation](?mode=versuch&rx=neut&V=50&c=1&ves=foam)

</details>

### Task 4: Twice the amount

Instead of 50 mL each, 100 mL each of the same solutions are mixed. What happens to $\Delta T$, $Q$, $n$ and $\Delta_r H$? Predict, then measure both experiments (Record result). [Load task](?mode=versuch&rx=neut&V=100&c=1&ves=foam&_hide=1)

<details>
<summary>Show solution</summary>

$n$ and the mass of solution double, so $Q$ doubles as well. $\Delta T = Q/(m \cdot c)$ stays the same, and so does $\Delta_r H = -Q/n$. In the simulation $\Delta T$ is even slightly larger with 200 g (6.5 K instead of 6.3 K), because the cup absorbs less heat relative to the solution. The enthalpy of reaction agrees in both measurements. [Show in the simulation](?mode=versuch&rx=neut&V=100&c=1&ves=foam)

</details>

### Task 5: Enthalpy of solution of sodium hydroxide

2.00 g of sodium hydroxide are dissolved in 100 g of water; the temperature rises by 5.2 K. Calculate the molar enthalpy of solution. Use the mass of the solution. [Load task](?mode=versuch&rx=naoh&ms=2&mw=100&ves=foam&ck=0&_hide=1)

<details>
<summary>Show solution</summary>

$n = 2.00\,\text{g} / 40.00\,\tfrac{\text{g}}{\text{mol}} = 0.0500\,\text{mol}$. $Q = 102\,\text{g} \cdot 4.18\,\tfrac{\text{J}}{\text{g} \cdot \text{K}} \cdot 5.2\,\text{K} = 2.22\,\text{kJ}$. $\Delta_r H = -2.22\,\text{kJ} / 0.0500\,\text{mol} = -44.3\,\tfrac{\text{kJ}}{\text{mol}}$, exactly the table value. The simulation measures only 4.8 K in the foam cup: the cup absorbs heat, and dissolving takes time, so some heat is already lost. [Show in the simulation](?mode=versuch&rx=naoh&ms=2&mw=100&ves=foam)

</details>

### Task 6: Calorimeter constant

A foam cup contains 100 g of water at 20 °C. 100 g of water at 50 °C are poured in and 34.6 °C is measured. Calculate the calorimeter constant. [Load task](?mode=konstante&ves=foam&m1=100&T1=50&m2=100&T2=20&_hide=1)

<details>
<summary>Show solution</summary>

Released: $100\,\text{g} \cdot 4.18 \cdot (50 - 34.6)\,\text{J} = 6437\,\text{J}$. Absorbed by the cold water: $100\,\text{g} \cdot 4.18 \cdot (34.6 - 20)\,\text{J} = 6103\,\text{J}$. The rest, 334 J, went into the cup: $C_K = 334\,\text{J} / 14.6\,\text{K} = 22.9\,\text{J/K}$. [Show in the simulation](?mode=konstante&ves=foam&m1=100&T1=50&m2=100&T2=20)

</details>

### Task 7: Read off or extrapolated? (advanced)

4.00 g of sodium hydroxide are dissolved in 100 g of water in a beaker without a lid. Evaluate the temperature–time graph: determine $\Delta T$ once read off ($\vartheta_\text{max} - \vartheta_0$) and once extrapolated. Which value is better, and why? [Load task](?mode=auswertung&lvl=adv&rx=naoh&ms=4&mw=100&ves=beaker&stir=1&post=4&_hide=1)

<details>
<summary>Show solution</summary>

Read off about 8.4 K, extrapolated about 9.1 K. With $C_K = 50\,\text{J/K}$ this gives −40.7 and −43.9 kJ/mol (table −44.3). While the salt dissolves, the warm water is already losing heat to the air, so the curve never reaches the value it would reach without loss. The line through the after period, extrapolated back to the time of addition, removes this loss. [Show in the simulation](?mode=auswertung&lvl=adv&rx=naoh&ms=4&mw=100&ves=beaker&stir=1&post=4)

</details>

### Task 8: With calorimeter constant (advanced)

The neutralisation from task 3 is carried out in the foam cup ($C_K = 23\,\text{J/K}$); 6.3 K is measured. Calculate $\Delta_r H$ with and without $C_K$. How large is the error if the cup is forgotten? [Load task](?mode=versuch&lvl=adv&rx=neut&V=50&c=1&ves=foam&_hide=1)

<details>
<summary>Show solution</summary>

With $C_K$: $Q = (100 \cdot 4.18 + 23)\,\tfrac{\text{J}}{\text{K}} \cdot 6.3\,\text{K} = 2.78\,\text{kJ}$, $\Delta_r H = -55.6\,\tfrac{\text{kJ}}{\text{mol}}$. Without $C_K$: $Q = 2.63\,\text{kJ}$, $\Delta_r H = -52.7\,\tfrac{\text{kJ}}{\text{mol}}$ – a good 5 % too small in magnitude. The error grows the smaller the amount of water is compared with the vessel. [Show in the simulation](?mode=versuch&lvl=adv&rx=neut&V=50&c=1&ves=foam&ck=0)

</details>

### Task 9: Cold pack (advanced)

In a cold pack, 8.00 g of ammonium nitrate dissolve in 100 g of water at 20 °C. Calculate the temperature after dissolving (no heat exchange, no calorimeter). Why does the process run by itself even though it needs heat? [Load task](?mode=versuch&lvl=adv&rx=nh4no3&ms=8&mw=100&ves=dewar&_hide=1)

<details>
<summary>Show solution</summary>

$n = 8.00\,\text{g} / 80.04\,\tfrac{\text{g}}{\text{mol}} = 0.0999\,\text{mol}$, heat absorbed $Q = 0.0999\,\text{mol} \cdot 25.7\,\tfrac{\text{kJ}}{\text{mol}} = 2.57\,\text{kJ}$. It comes from 108 g of solution: $\Delta T = -2570\,\text{J} / (108\,\text{g} \cdot 4.18\,\tfrac{\text{J}}{\text{g} \cdot \text{K}}) = -5.7\,\text{K}$, so about 14.3 °C. The process still runs by itself because disorder (entropy) increases strongly as the lattice breaks up; the sign of $\Delta_r H$ alone does not decide. [Show in the simulation](?mode=versuch&lvl=adv&rx=nh4no3&ms=8&mw=100&ves=dewar)

</details>

### Task 10: Ethanol under the can (advanced)

1.00 g of ethanol burns under a can containing 200 g of water; the water warms up by 15.0 K. Calculate the measured enthalpy of combustion and the efficiency ($\Delta_c H^\circ = -1367\,\tfrac{\text{kJ}}{\text{mol}}$). Give reasons for the difference. [Load task](?mode=verbrennung&lvl=adv&fu=ethanol&mb=1&mwc=200&setup=can&shield=0&_hide=1)

<details>
<summary>Show solution</summary>

$Q = 200\,\text{g} \cdot 4.18\,\tfrac{\text{J}}{\text{g} \cdot \text{K}} \cdot 15.0\,\text{K} = 12.5\,\text{kJ}$. $n = 1.00\,\text{g} / 46.07\,\tfrac{\text{g}}{\text{mol}} = 0.0217\,\text{mol}$. Measured: $\Delta_c H = -12.5\,\text{kJ} / 0.0217\,\text{mol} \approx -578\,\tfrac{\text{kJ}}{\text{mol}}$. Efficiency $578 / 1367 \approx 42\,\%$. The flame also heats the air, the can and the stand; hot exhaust gases rise past the can; combustion is partly incomplete (soot). A wind shield improves the result. [Show in the simulation](?mode=verbrennung&lvl=adv&fu=ethanol&mb=1&mwc=200&setup=can&shield=1)

</details>

### Task 11: Glucose in the bomb calorimeter (advanced)

0.500 g of glucose burn in a bomb calorimeter with $C = 10.0\,\text{kJ/K}$. The temperature rises by 0.778 K. Calculate the energy value in kJ/g and $\Delta_c H$. Compare with the figure of 17 kJ per gram of carbohydrate on food labels. [Load task](?mode=verbrennung&lvl=adv&fu=glucose&mb=0.5&setup=bomb&_hide=1)

<details>
<summary>Show solution</summary>

$Q = 10.0\,\tfrac{\text{kJ}}{\text{K}} \cdot 0.778\,\text{K} = 7.78\,\text{kJ}$, energy value $7.78\,\text{kJ} / 0.500\,\text{g} = 15.6\,\tfrac{\text{kJ}}{\text{g}}$. $n = 0.500\,\text{g} / 180.16\,\tfrac{\text{g}}{\text{mol}} = 2.78\,\text{mmol}$, $\Delta_c H = -2800\,\tfrac{\text{kJ}}{\text{mol}}$ (table −2802.5). The food label value of 17 kJ/g is a rounded average for all digestible carbohydrates; starch gives slightly more per gram than glucose, because water is split off when the glucose units are joined. [Show in the simulation](?mode=verbrennung&lvl=adv&fu=glucose&mb=0.5&setup=bomb)

</details>

### Task 12: Zinc in copper sulfate solution (advanced)

5 g of zinc powder are added to 100 mL of copper sulfate solution ($c = 0.50\,\text{mol/L}$) in a Dewar flask. Which reactant is limiting? The temperature rises by 23.8 K; $C_K = 35\,\text{J/K}$. Calculate $\Delta_r H$ per mole of zinc and explain why zinc is used in excess. [Load task](?mode=versuch&lvl=adv&rx=zncu&Vs=100&c=0.5&mm=5&ves=dewar&_hide=1)

<details>
<summary>Show solution</summary>

$n(\text{Cu}^{2+}) = 0.050\,\text{mol}$, $n(\text{Zn}) = 5\,\text{g} / 65.38\,\tfrac{\text{g}}{\text{mol}} = 0.076\,\text{mol}$: the copper ions are limiting, 0.050 mol of zinc react. $Q = (100 \cdot 4.18 + 35)\,\tfrac{\text{J}}{\text{K}} \cdot 23.8\,\text{K} = 10.8\,\text{kJ}$, $\Delta_r H = -10.8\,\text{kJ} / 0.050\,\text{mol} = -216\,\tfrac{\text{kJ}}{\text{mol}}$ (table −218.7). With zinc in excess, all the copper ions are sure to react; their amount is known exactly from concentration and volume, whereas zinc powder may be oxidised on the surface. The solution loses its colour and brown copper settles. [Show in the simulation](?mode=versuch&lvl=adv&rx=zncu&Vs=100&c=0.5&mm=5&ves=dewar)

</details>

## Curriculum links

Calorimetry and enthalpy of reaction are part of energetics at upper secondary level almost everywhere; a calorimetric experiment is often planned as a student practical. Depending on the curriculum this includes:

- exothermic and endothermic reactions, system and surroundings, sign of $\Delta_r H$
- determining an enthalpy of reaction in a calorimeter: $Q = (m \cdot c + C_K) \cdot \Delta T$, $\Delta_r H = -Q/n$
- enthalpies of neutralisation, solution and combustion, energy values
- at the advanced level: calorimeter constant, error analysis, extrapolation, bomb calorimeter; outlook on Hess's law and entropy

## Ideas for teaching

- **Real experiment and simulation together:** neutralisation in a foam cup with a lid is a quick student practical (digital thermometer, 50 mL + 50 mL). The simulation helps with the evaluation and shows what a beaker without a lid changes.
- **Safety:** eye protection. Sodium hydroxide solution and solid sodium hydroxide are corrosive, hydrochloric acid from 1 mol/L is irritant; ammonium nitrate is oxidising, copper sulfate harmful and hazardous to the environment. Flammable liquids only in small amounts, never refill a burner while it is lit; methanol is toxic and best avoided in school experiments. Risk assessment according to your school's current rules.
- **Use the prediction:** before each experiment, let the class vote with “Predict first”; afterwards explain the sign of $\Delta_r H$.
- **Jigsaw on vessels:** groups measure the same process in a beaker, a foam cup and a Dewar flask and compare $\Delta T$ and the deviation.
- **Common misconceptions:**
  - “Exothermic means $\Delta H$ is positive because it gets warm.” – The sign refers to the system, which releases heat.
  - “The temperature change is the enthalpy of reaction.” – $\Delta T$ depends on the amounts, $\Delta_r H$ does not.
  - “More substance gives a bigger temperature rise, however much water there is.” – The amount of water counts too.
  - “The vessel absorbs no heat.” – Without $C_K$, $\Delta_r H$ comes out too small.
  - “The highest temperature measured is the right one.” – Heat loss; extrapolation.
  - “Endothermic processes do not run by themselves.” – Cold pack.
  - “Under the can you measure the enthalpy of combustion.” – Only part of it (efficiency).
- **Further:** Hess's law (calculating enthalpies of reaction instead of measuring them), entropy and Gibbs free energy, energy content of food and fuels.
