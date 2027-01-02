---
description: Hess's law, interactive – compare reaction enthalpies along two routes, multiply and add equations, calculate with standard enthalpies of formation, estimate with bond enthalpies and run the Born–Haber cycle step by step.
---

## What is it about?

When carbon burns in plenty of oxygen, carbon dioxide forms and $393.5\,\text{kJ}$ per mole are released. The same change can also happen in two steps: first carbon monoxide forms, then it burns on to carbon dioxide. Together, the two steps release exactly as much energy as the direct route:

$$
\underbrace{-110.5\,\tfrac{\text{kJ}}{\text{mol}}}_{\text{C} \rightarrow \text{CO}} + \underbrace{(-283.0\,\tfrac{\text{kJ}}{\text{mol}})}_{\text{CO} \rightarrow \text{CO}_2} = -393.5\,\tfrac{\text{kJ}}{\text{mol}}
$$

This is no coincidence. **Hess's law** (Germain Henri Hess, 1840) states:

> The reaction enthalpy depends only on the initial and the final state, not on the route in between.

The reason: **enthalpy** $H$ is a **state function**. Every state has a fixed value, just as every place in the mountains has a fixed altitude. Walking from one hut to another, you always climb the same difference in height, whether you go over the summit or through the valley. A round trip back to the start has a height difference of zero. In the same way, for every closed cycle the sum of all $\Delta H$ is zero.

**The enthalpy level diagram.** In the simulation every state is a horizontal line on a vertical enthalpy axis. An arrow pointing down means energy is released and the reaction is **exothermic** ($\Delta H < 0$). An arrow pointing up means energy has to be supplied and the reaction is **endothermic** ($\Delta H > 0$). If levels lie very close together, the axis is stretched; the diagram is then "not to scale".

**Why is this useful?** Many reaction enthalpies cannot be measured directly. Carbon and hydrogen, for example, do not react cleanly to methane, and graphite turns into diamond only at enormous pressure. Combustions, on the other hand, go to completion and are easy to measure in a calorimeter. With Hess's law, you build the equation you are looking for from measurable equations.

### Combining equations

You may calculate with chemical equations as with equations in mathematics. For the enthalpy this means:

- **Reversing:** If a reaction runs backwards, the sign of $\Delta H$ changes.
- **Multiplying:** Twice the amounts means twice $\Delta H$, half the amounts half $\Delta H$.
- **Adding:** Equations are added, and so are their $\Delta H$ values. Particles that appear equally often on both sides cancel.

Example carbon monoxide: take the combustion of carbon once and the combustion of CO reversed:

$$
\begin{aligned}
\text{C(s)} + \text{O}_2\text{(g)} &\rightarrow \text{CO}_2\text{(g)} & \Delta H &= -393.5\,\tfrac{\text{kJ}}{\text{mol}} \\
\text{CO}_2\text{(g)} &\rightarrow \text{CO(g)} + \tfrac{1}{2}\,\text{O}_2\text{(g)} & \Delta H &= +283.0\,\tfrac{\text{kJ}}{\text{mol}} \\ \hline
\text{C(s)} + \tfrac{1}{2}\,\text{O}_2\text{(g)} &\rightarrow \text{CO(g)} & \Delta H &= -110.5\,\tfrac{\text{kJ}}{\text{mol}}
\end{aligned}
$$

### Standard enthalpies of formation

The **standard enthalpy of formation** $\Delta_f H°$ of a substance is the reaction enthalpy when one mole of it forms from the elements. All substances are in their standard state (25 °C, 1 bar). For **elements in their most stable form** (graphite, $\text{O}_2$, $\text{H}_2$, iron …), $\Delta_f H° = 0$ by definition. The elements thus form the common zero line of all substances.

This gives a simple rule for every reaction:

$$
\Delta_r H° = \sum \nu \cdot \Delta_f H°(\text{products}) - \sum \nu \cdot \Delta_f H°(\text{reactants})
$$

In the level diagram this is a detour via the elements: decompose the reactants (arrow to the zero line), then form the products (arrow from the zero line). $\nu$ are the coefficients of the balanced equation.

**Gross and net heating value.** If a combustion produces water, its state matters. Liquid water has $\Delta_f H° = -285.8\,\tfrac{\text{kJ}}{\text{mol}}$, steam $-241.8\,\tfrac{\text{kJ}}{\text{mol}}$. With liquid water you get the **gross heating value**, with steam the smaller **net heating value**. Condensing boilers use the difference by letting the steam in the flue gas condense.

### Advanced: bond enthalpies

For reactions of gases you can also estimate $\Delta_r H$ from bonds. Imagine all bonds of the reactants broken. This costs energy, and the atoms are then separate. Then the bonds of the products form, which releases energy:

$$
\Delta_r H \approx \sum \text{bond enthalpies (broken)} - \sum \text{bond enthalpies (formed)}
$$

The table values are **mean bond enthalpies**: averages over many molecules. A C–H bond in methane is slightly different from one in ethane. So the result is only an estimate. For hydrogen chloride ($-184$ instead of $-184.6\,\tfrac{\text{kJ}}{\text{mol}}$) it fits well, for the combustion of methane ($-696$ instead of $-802.5\,\tfrac{\text{kJ}}{\text{mol}}$) much less so.

### Advanced: the Born–Haber cycle

The **lattice enthalpy** $\Delta_{latt} H$ is the enthalpy change when gaseous ions come together to form the ionic lattice. It cannot be measured directly. Max Born and Fritz Haber (1919) determined it with a cycle. For sodium chloride the detour goes like this:

1. Vaporise sodium (sublimation): $+107.5\,\tfrac{\text{kJ}}{\text{mol}}$
2. Split ½ chlorine molecule: $+121.3\,\tfrac{\text{kJ}}{\text{mol}}$
3. Ionise the sodium atom: $+495.8\,\tfrac{\text{kJ}}{\text{mol}}$
4. Attach an electron to the chlorine atom (electron affinity): $-348.6\,\tfrac{\text{kJ}}{\text{mol}}$
5. Bring the ions together to form the lattice: $\Delta_{latt} H$

All steps together must give the enthalpy of formation of sodium chloride, $-411.2\,\tfrac{\text{kJ}}{\text{mol}}$. So

$$
\Delta_{latt} H = -411.2 - (107.5 + 121.3 + 495.8 - 348.6) = -787.2\,\tfrac{\text{kJ}}{\text{mol}} .
$$

Ionising costs more energy than the electron affinity returns. Only the formation of the lattice makes the reaction of sodium with chlorine strongly exothermic. In magnesium oxide the ions carry double charges. The attraction is much stronger, and the lattice enthalpy is about $-3790\,\tfrac{\text{kJ}}{\text{mol}}$. The second electron affinity of oxygen is positive and can only be determined indirectly; the simulation therefore calls it a guide value.

## Try it

1. Press play: the marker first walks route A, then route B, and adds up $\Delta H$. Do both end at the same value? [Burning carbon](?cy=co2&path=ab)
2. For methane, route B goes via the elements. Which step is endothermic? [Methane via the elements](?cy=ch4&path=ab)
3. For nitrogen dioxide one step goes uphill and one downhill. Is the overall reaction exothermic or endothermic? [Nitrogen dioxide](?cy=no2&path=ab)
4. Choose the factors so that the sum is the target equation. What happens to $\text{CO}_2$? [Enthalpy of formation of CO](?mode=kombinieren&pz=co)
5. The thermite reaction needs only two formation reactions. Which equation stays at 0? [Thermite reaction](?mode=kombinieren&pz=thermite)
6. For methane, switch between liquid water and steam. How do $\Delta_r H°$ and the value per gram change? [Burning methane](?mode=bildung&rx=ch4)
7. Press play: first all bonds break, then new ones form. How close is the estimate to the table value? [Hydrogen chloride](?mode=bindungen&lvl=adv&bd=hcl)
8. Play the Born–Haber cycle, then tap the bars of the other salts. Which salts have the strongest lattices? [Born–Haber for NaCl](?mode=bornhaber&lvl=adv&salt=nacl)

## Exercises

### Exercise 1: Enthalpy of formation of carbon monoxide (basic level)

Carbon always partly burns to $\text{CO}_2$, so $\Delta_f H°(\text{CO})$ cannot be measured directly. Combine the given equations and calculate the enthalpy of formation of CO. [Load exercise](?mode=kombinieren&pz=co&_hide=1)

<details>
<summary>Show solution</summary>

Take equation (1) once and equation (2) reversed (factor −1). Equation (3) stays at 0. $\text{CO}_2$ then appears on both sides and cancels, as does half an $\text{O}_2$:

$\Delta_f H°(\text{CO}) = -393.5\,\tfrac{\text{kJ}}{\text{mol}} + 283.0\,\tfrac{\text{kJ}}{\text{mol}} = -110.5\,\tfrac{\text{kJ}}{\text{mol}}$. [Show in the simulation](?mode=kombinieren&pz=co&f1=1&f2=-1&f3=0)

</details>

### Exercise 2: Water as liquid or steam (basic level)

Hydrogen burns to steam ($-241.8\,\tfrac{\text{kJ}}{\text{mol}}$), and the steam condenses ($-44.0\,\tfrac{\text{kJ}}{\text{mol}}$). What is $\Delta H$ for the formation of liquid water? Why is its magnitude larger than for steam? [Load exercise](?cy=h2o&path=ab&_hide=1)

<details>
<summary>Show solution</summary>

$\Delta H = -241.8 + (-44.0) = -285.8\,\tfrac{\text{kJ}}{\text{mol}}$. When steam condenses, hydrogen bonds hold the water molecules together, and additional energy is released. Liquid water therefore lies lower in the level diagram than steam. [Show in the simulation](?cy=h2o&path=ab)

</details>

### Exercise 3: Methane from the elements (basic level)

Calculate the enthalpy of formation of methane from the three enthalpies of combustion. State the factors and explain why $\text{CO}_2$, $\text{H}_2\text{O}$ and $\text{O}_2$ cancel. [Load exercise](?mode=kombinieren&pz=ch4&_hide=1)

<details>
<summary>Show solution</summary>

Factors: (1) once, (2) twice, (3) reversed.

$\Delta_f H°(\text{CH}_4) = -393.5 + 2 \cdot (-285.8) - (-890.5) = -393.5 - 571.6 + 890.5 = -74.6\,\tfrac{\text{kJ}}{\text{mol}}$.

In the reversed combustion of methane, one $\text{CO}_2$ and two $\text{H}_2\text{O}$ are on the left and two $\text{O}_2$ on the right. Together, equations (1) and (2·2) have exactly these particles on the opposite sides. [Show in the simulation](?mode=kombinieren&pz=ch4&f1=1&f2=2&f3=-1)

</details>

### Exercise 4: Propane in a gas grill (basic level)

Propane burns according to $\text{C}_3\text{H}_8 + 5\,\text{O}_2 \rightarrow 3\,\text{CO}_2 + 4\,\text{H}_2\text{O(l)}$. Calculate $\Delta_r H°$ with $\Delta_f H°(\text{C}_3\text{H}_8) = -103.8\,\tfrac{\text{kJ}}{\text{mol}}$. [Load exercise](?mode=bildung&rx=c3h8&wz=l&_hide=1)

<details>
<summary>Show solution</summary>

Products: $3 \cdot (-393.5) + 4 \cdot (-285.8) = -1180.5 - 1143.2 = -2323.7\,\tfrac{\text{kJ}}{\text{mol}}$.

Reactants: $-103.8 + 5 \cdot 0 = -103.8\,\tfrac{\text{kJ}}{\text{mol}}$ (oxygen is an element).

$\Delta_r H° = -2323.7 - (-103.8) = -2219.9\,\tfrac{\text{kJ}}{\text{mol}}$. [Show in the simulation](?mode=bildung&rx=c3h8&wz=l)

</details>

### Exercise 5: Lime burning (basic level)

In a lime kiln, limestone turns into quicklime: $\text{CaCO}_3 \rightarrow \text{CaO} + \text{CO}_2$. Calculate $\Delta_r H°$. Why does the kiln have to be heated all the time? [Load exercise](?mode=bildung&rx=caco3&_hide=1)

<details>
<summary>Show solution</summary>

$\Delta_r H° = (-634.9) + (-393.5) - (-1207.6) = +179.2\,\tfrac{\text{kJ}}{\text{mol}}$.

The reaction is endothermic: the products lie higher than the reactant. The energy has to be supplied from outside, otherwise the decomposition stops. When lime mortar sets, the reverse reaction with $\text{CO}_2$ from the air slowly releases the energy again. [Show in the simulation](?mode=bildung&rx=caco3)

</details>

### Exercise 6: Gross and net heating value of natural gas (basic level)

Calculate $\Delta_r H°$ for methane once with liquid water and once with steam as product. Convert both values to kJ per gram ($M = 16.04\,\tfrac{\text{g}}{\text{mol}}$). Where does the difference come from? [Load exercise](?mode=bildung&rx=ch4&wz=g&_hide=1)

<details>
<summary>Show solution</summary>

With liquid water: $-890.5\,\tfrac{\text{kJ}}{\text{mol}}$, so $890.5 / 16.04 \approx 55.5\,\tfrac{\text{kJ}}{\text{g}}$ (gross heating value).

With steam: $-393.5 + 2 \cdot (-241.8) + 74.6 = -802.5\,\tfrac{\text{kJ}}{\text{mol}}$, so $\approx 50.0\,\tfrac{\text{kJ}}{\text{g}}$ (net heating value).

The difference of $88.0\,\tfrac{\text{kJ}}{\text{mol}}$ is the enthalpy of condensation of two moles of water ($2 \cdot 44.0$). A condensing boiler cools the flue gas until the steam condenses and uses this energy. [Show in the simulation](?mode=bildung&rx=ch4&wz=l)

</details>

### Exercise 7: Graphite becomes diamond (higher level)

Graphite burns with $-393.5\,\tfrac{\text{kJ}}{\text{mol}}$, diamond with $-395.4\,\tfrac{\text{kJ}}{\text{mol}}$. Calculate the enthalpy of conversion graphite → diamond. Why can it not be measured directly, and what does the result say about stability? [Load exercise](?cy=diamond&lvl=adv&path=ab&_hide=1)

<details>
<summary>Show solution</summary>

Route B: burn graphite, then reverse the combustion of diamond.

$\Delta H = -393.5 + 395.4 = +1.9\,\tfrac{\text{kJ}}{\text{mol}}$.

The conversion needs very high pressure and temperature and is still slow. A calorimeter cannot capture it. The positive sign shows: under standard conditions, graphite is the lower-energy, stable form. Diamond still practically does not change, because the reaction is extremely hindered. [Show in the simulation](?cy=diamond&lvl=adv&path=ab)

</details>

### Exercise 8: Ethyne – an endothermic compound (higher level)

Calculate the enthalpy of formation of ethyne (acetylene) from the enthalpies of combustion of carbon, hydrogen and ethyne ($-1300.2\,\tfrac{\text{kJ}}{\text{mol}}$). Why is ethyne especially suited for hot welding flames? [Load exercise](?mode=kombinieren&pz=c2h2&_hide=1)

<details>
<summary>Show solution</summary>

Factors: (1) twice, (2) once, (3) reversed.

$\Delta_f H°(\text{C}_2\text{H}_2) = 2 \cdot (-393.5) + (-285.8) + 1300.2 = +227.4\,\tfrac{\text{kJ}}{\text{mol}}$.

Ethyne lies well above its elements. On combustion, this stored energy is released in addition. Also, only one mole of water forms per mole of fuel and has to be heated. Both make the flame very hot (above 3000 °C). The high enthalpy of formation also explains why ethyne can decompose under pressure and is stored dissolved in gas cylinders. [Show in the simulation](?mode=kombinieren&pz=c2h2&f1=2&f2=1&f3=-1)

</details>

### Exercise 9: Burning methane – counting bonds (higher level)

Estimate $\Delta_r H$ for $\text{CH}_4 + 2\,\text{O}_2 \rightarrow \text{CO}_2 + 2\,\text{H}_2\text{O(g)}$ with mean bond enthalpies: C–H 412, O=O 497, C=O 743, O–H 463 (in kJ/mol). Compare with the value from enthalpies of formation, $-802.5\,\tfrac{\text{kJ}}{\text{mol}}$. [Load exercise](?mode=bindungen&lvl=adv&bd=ch4&_hide=1)

<details>
<summary>Show solution</summary>

Broken: $4 \cdot 412 + 2 \cdot 497 = 2642\,\tfrac{\text{kJ}}{\text{mol}}$.

Formed: $2 \cdot 743 + 4 \cdot 463 = 3338\,\tfrac{\text{kJ}}{\text{mol}}$.

$\Delta_r H \approx 2642 - 3338 = -696\,\tfrac{\text{kJ}}{\text{mol}}$. The estimate is about $107\,\tfrac{\text{kJ}}{\text{mol}}$ too high. The mean value 743 for C=O comes from many molecules. In $\text{CO}_2$ the two C=O bonds are much stronger, about $804\,\tfrac{\text{kJ}}{\text{mol}}$. [Show in the simulation](?mode=bindungen&lvl=adv&bd=ch4)

</details>

### Exercise 10: Ammonia – estimate and table value (higher level)

Estimate $\Delta_r H$ for $\text{N}_2 + 3\,\text{H}_2 \rightarrow 2\,\text{NH}_3$ with N≡N 944, H–H 436 and N–H 388 (kJ/mol). Compare with $2 \cdot \Delta_f H°(\text{NH}_3) = -91.8\,\tfrac{\text{kJ}}{\text{mol}}$. Why does nitrogen hardly react with hydrogen despite the exothermic balance? [Load exercise](?mode=bindungen&lvl=adv&bd=nh3&_hide=1)

<details>
<summary>Show solution</summary>

Broken: $944 + 3 \cdot 436 = 2252\,\tfrac{\text{kJ}}{\text{mol}}$. Formed: $6 \cdot 388 = 2328\,\tfrac{\text{kJ}}{\text{mol}}$.

$\Delta_r H \approx 2252 - 2328 = -76\,\tfrac{\text{kJ}}{\text{mol}}$; the table value is $-91.8\,\tfrac{\text{kJ}}{\text{mol}}$. The direction is right, the amount differs by about $16\,\tfrac{\text{kJ}}{\text{mol}}$.

The triple bond in nitrogen is very strong at $944\,\tfrac{\text{kJ}}{\text{mol}}$. It has to break before new bonds can form, so the activation energy is high. The Haber–Bosch process needs a catalyst, high pressure and about 400 to 500 °C. [Show in the simulation](?mode=bindungen&lvl=adv&bd=nh3)

</details>

### Exercise 11: Lattice enthalpy of sodium chloride (higher level)

Calculate the lattice enthalpy of sodium chloride with the Born–Haber cycle. Given: $\Delta_f H°(\text{NaCl}) = -411.2$, sublimation of Na $+107.5$, splitting ½ $\text{Cl}_2$ $+121.3$, ionisation of Na $+495.8$, electron affinity of Cl $-348.6$ (all in kJ/mol). [Load exercise](?mode=bornhaber&lvl=adv&salt=nacl&_hide=1)

<details>
<summary>Show solution</summary>

The sum of the steps from the elements to the gaseous ions is $107.5 + 121.3 + 495.8 - 348.6 = +376.0\,\tfrac{\text{kJ}}{\text{mol}}$.

The cycle requires: steps plus lattice enthalpy give the enthalpy of formation. So

$\Delta_{latt} H = -411.2 - 376.0 = -787.2\,\tfrac{\text{kJ}}{\text{mol}}$.

Without the lattice, forming the ions would be endothermic. Only the strong attraction in the lattice makes the reaction exothermic. [Show in the simulation](?mode=bornhaber&lvl=adv&salt=nacl)

</details>

### Exercise 12: Magnesium oxide and sodium chloride (higher level)

The lattice enthalpy of magnesium oxide is about $-3789\,\tfrac{\text{kJ}}{\text{mol}}$, that of sodium chloride $-787\,\tfrac{\text{kJ}}{\text{mol}}$. Explain the difference with the charge and size of the ions. What does it mean for the melting points (MgO: 2825 °C, NaCl: 801 °C)? [Load exercise](?mode=bornhaber&lvl=adv&salt=mgo&_hide=1)

<details>
<summary>Show solution</summary>

Magnesium oxide is held together about five times as strongly. The attraction between two ions grows with the product of their charges: $2 \cdot 2 = 4$ for $\text{Mg}^{2+}$ and $\text{O}^{2-}$, but $1 \cdot 1 = 1$ for $\text{Na}^+$ and $\text{Cl}^-$. In addition, $\text{Mg}^{2+}$ and $\text{O}^{2-}$ are smaller than $\text{Na}^+$ and $\text{Cl}^-$; the ions come closer and the attraction becomes even stronger.

To melt, the lattice has to break up partly. The stronger the lattice, the higher the melting point. Magnesium oxide is therefore used as a refractory material, for example to line furnaces in steelworks. [Show in the simulation](?mode=bornhaber&lvl=adv&salt=mgo)

</details>

## Curriculum

The energetics of chemical reactions is part of the core content at upper secondary level almost everywhere. Depending on the curriculum this includes:

- reaction enthalpy, exothermic and endothermic reactions, energy diagrams
- Hess's law, enthalpy as a state function
- standard enthalpies of formation, calculating reaction enthalpies from table values
- gross and net heating value of fuels
- at higher level: mean bond enthalpies, Born–Haber cycle and lattice enthalpy

## Ideas for the classroom

- **Start with the hike:** The picture of two huts in the mountains shows why the route does not matter. Only then play the level diagram for burning carbon.
- **Calorimetry first:** The enthalpies of combustion used here are measured in a calorimeter. Students who have measured themselves see why detours are needed.
- **Combining as a puzzle:** In pairs, search for the factors without "Show solution". The crossed-out particles in the sum show what already cancels.
- **Working with tables:** After calculating with enthalpies of formation, compare the result with the route via the equations. Both give the same value because both use the same table values.
- **Safety:** The thermite reaction is a teacher demonstration outdoors with a large safety distance. Ethyne and methane are extremely flammable. Quicklime is corrosive and reacts vigorously with water.
- **Common misconceptions:**
  - "Reversing keeps $\Delta H$ the same." – The sign changes. Downhill becomes uphill.
  - "Elements have no energy." – The zero is a convention, like sea level. Only differences count.
  - "$\Delta_r H°$ = reactants minus products." – It is always products minus reactants, as for every change: end minus start.
  - "Forming bonds costs energy." – Forming releases energy; breaking needs energy.
  - "Bond enthalpies give exact values." – They are averages; the error can exceed 100 kJ/mol.
  - "Exothermic means the reaction runs quickly by itself." – Methane and nitrogen/hydrogen show: without ignition or a catalyst nothing happens.
- **Further reading:** How reaction enthalpies are measured is shown by calorimetry. Whether a reaction is spontaneous is decided only by the Gibbs energy $\Delta G = \Delta H - T \cdot \Delta S$.
