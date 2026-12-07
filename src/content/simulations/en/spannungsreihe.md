---
description: Interactive electrochemical series – measure standard potentials against the hydrogen half-cell, order redox couples and predict whether metals react with salt solutions and acids or halogens with halides.
---

## What is it about?

Put a zinc strip into copper sulfate solution and it becomes coated with copper. A copper strip in zinc sulfate solution, on the other hand, stays shiny. Zinc gives electrons to copper ions, but not the other way round. Observations like these can be put in order for many substances. The result is the **electrochemical series**.

Each line of the series is a **redox couple**: an oxidised form that can accept electrons and the matching reduced form. It is always written as a reduction:

$$
\text{Ox} + z\,\text{e}^- \rightleftharpoons \text{Red} \qquad \text{for example} \quad \text{Cu}^{2+} + 2\,\text{e}^- \rightleftharpoons \text{Cu}
$$

Each couple has a **standard electrode potential** $E°$. It states how strongly the oxidised form attracts electrons.

**How is a standard potential measured?** A single potential cannot be measured, because a meter always needs two terminals. Every half-cell is therefore connected to the same **reference half-cell**. By convention this is the **standard hydrogen half-cell**: a platinised platinum plate bathed in hydrogen (1 bar) in an acid with $c(\text{H}^+) = 1\,\tfrac{\text{mol}}{\text{L}}$. Its potential is **defined** as $E° = 0\,\text{V}$. This zero is an agreement, not a property of hydrogen.

The COM terminal of the meter goes to the reference, the V terminal to the test half-cell. The reading is then

$$
U = E°(\text{test half-cell}) - E°(\text{reference}) .
$$

Zinc reads $-0.76\,\text{V}$: the zinc plate is the negative pole, zinc gives up electrons more easily than hydrogen. Copper reads $+0.34\,\text{V}$: here the hydrogen half-cell is the negative pole. All values apply to **standard conditions** (25 °C, 1 mol/L, 1 bar).

**Reading the series.** If the couples are ordered by $E°$, they form a ladder:

- **Upper left** are the **strongest oxidising agents**: fluorine, permanganate, chlorine. They accept electrons very easily.
- **Lower right** are the **strongest reducing agents**: lithium, potassium, magnesium. They give up electrons very easily.
- Metals below hydrogen are called **base** metals ($E° < 0$), metals above it **noble** metals ($E° > 0$).

A strong oxidising agent always has a weak reducing agent as its partner. Fluorine accepts electrons extremely easily, and in return the fluoride ion hardly ever gives them back.

**Predicting with the series.** A redox reaction runs on its own when the **oxidised form of the upper couple** meets the **reduced form of the lower couple**. On the ladder the arrow therefore points from upper left to lower right. The driving voltage is

$$
\Delta E° = E°(\text{couple of the oxidising agent}) - E°(\text{couple of the reducing agent}) > 0 .
$$

Example zinc in copper sulfate solution: $\Delta E° = 0.34\,\text{V} - (-0.76\,\text{V}) = 1.10\,\text{V} > 0$, so

$$
\text{Zn(s)} + \text{Cu}^{2+}\text{(aq)} \rightarrow \text{Zn}^{2+}\text{(aq)} + \text{Cu(s)} .
$$

For copper in zinc sulfate solution $\Delta E°$ would be $-1.10\,\text{V}$: no reaction.

**Metals and acids.** In hydrochloric acid, $\text{H}^+$ is the oxidising agent ($E° = 0$). Metals with $E° < 0$ can dissolve in it and give off hydrogen, copper and silver cannot. In nitric acid, however, the **nitrate ion** ($E° = 0.96\,\text{V}$) is the oxidising agent. That is why copper dissolves in it.

**Non-metals.** The series is not only for metals. For the halogens the oxidising strength decreases down the group: $E°(\text{Cl}_2/\text{Cl}^-) = 1.36\,\text{V}$, $E°(\text{Br}_2/\text{Br}^-) = 1.07\,\text{V}$, $E°(\text{I}_2/\text{I}^-) = 0.54\,\text{V}$. Chlorine therefore oxidises bromide and iodide, bromine only iodide, iodine neither. Shaking with heptane shows the free halogen clearly: bromine turns the heptane orange-brown, iodine violet.

**Whether, not how fast.** The series only says **whether** a reaction can run, not **how fast**. Aluminium is far down the series and still hardly reacts with copper sulfate solution, because a thin oxide layer protects it. According to the series, lead should dissolve in hydrochloric acid ($\Delta E° = 0.13\,\text{V}$). But poorly soluble lead chloride forms on the surface, and hydrogen forms on lead only very slowly. The simulation lets all reactions run equally fast and names such inhibitions explicitly.

The values come from tables (here: CRC Handbook, rounded to two decimal places). Textbooks sometimes differ in the second decimal place.

### Advanced: energy and equilibrium

$\Delta E°$ gives the standard Gibbs energy of reaction and the equilibrium constant:

$$
\Delta_r G° = -z \cdot F \cdot \Delta E°, \qquad K = e^{\frac{z \cdot F \cdot \Delta E°}{R \cdot T}}
$$

with the number $z$ of electrons transferred, $F = 96\,485\,\tfrac{\text{C}}{\text{mol}}$, $R = 8.314\,\tfrac{\text{J}}{\text{mol·K}}$ and $T = 298.15\,\text{K}$. Even $\Delta E° = 0.46\,\text{V}$ (copper and silver ions, $z = 2$) gives $K \approx 3.6 \cdot 10^{15}$: the reaction goes practically to completion.

For couples with hydrogen ions in the equation (permanganate, dichromate, nitrate), $E°$ applies to $c(\text{H}^+) = 1\,\tfrac{\text{mol}}{\text{L}}$. At other pH values the potential shifts. This is described by the Nernst equation.

## Try it

1. Tap two redox couples on the ladder. Where does the arrow point, and how large is $\Delta E°$? [Series of metals](?set=metals)
2. Measure zinc, iron, copper and silver against the hydrogen half-cell and record the values. Does the series appear? [Measure](?mode=messen)
3. Switch the reference to copper and record the same half-cells again. What changes, what stays the same? [Copper reference](?mode=messen&ref=cu)
4. Predict whether zinc reacts with copper sulfate solution, then play the experiment. Compare with copper in zinc sulfate solution. [Zinc in CuSO₄](?mode=metalle&metal=zn&sol=cuso4) · [Copper in ZnSO₄](?mode=metalle&metal=cu&sol=znso4)
5. Fill in the table of experiments: which metals react with hydrochloric acid? [Metals in hydrochloric acid](?mode=metalle&sol=hcl&ask=0)
6. Add chlorine water to potassium bromide and potassium iodide solution and shake with heptane. [Chlorine and bromide](?mode=halogene&hal=cl2&halide=br2&hep=1)
7. Look at the non-metals. Why is fluorine at the very top, but the fluoride ion at the lower right as the weakest reducing agent? [Non-metals](?set=nonmetals&a=f2&b=cl2)
8. Advanced: calculate $\Delta_r G°$ and $K$ for permanganate and iron(II). [Mixed table](?lvl=adv&set=all&a=mno4&b=fe3-fe2)

## Exercises

### Exercise 1: Base and noble (basic level)

Order zinc, copper, silver and magnesium from the most base to the most noble metal. Give reasons using the electrochemical series. [Load exercise](?a=mg&b=ag&_hide=1)

<details>
<summary>Show solution</summary>

Magnesium ($-2.37\,\text{V}$) < zinc ($-0.76\,\text{V}$) < copper ($+0.34\,\text{V}$) < silver ($+0.80\,\text{V}$). The smaller $E°$, the more easily the metal gives up electrons and the more base it is. Magnesium and zinc are below hydrogen (base), copper and silver above it (noble). [Show in the simulation](?a=mg&b=ag)

</details>

### Exercise 2: Iron against hydrogen (basic level)

An iron half-cell is connected to the standard hydrogen half-cell (COM on hydrogen). What does the meter show? What does the sign mean? [Load exercise](?mode=messen&cell=fe2&_hide=1)

<details>
<summary>Show solution</summary>

The meter shows $-0.44\,\text{V}$. The minus sign means: the iron half-cell is the negative pole. Iron gives up electrons more easily than hydrogen and is oxidised ($\text{Fe} \rightarrow \text{Fe}^{2+} + 2\,\text{e}^-$). So $E°(\text{Fe}^{2+}/\text{Fe}) = -0.44\,\text{V}$. [Show in the simulation](?mode=messen&cell=fe2)

</details>

### Exercise 3: Iron nail in copper sulfate solution (basic level)

Does iron react with copper sulfate solution? If so, write the equation and calculate $\Delta E°$. [Load exercise](?mode=metalle&metal=fe&sol=cuso4&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

Yes. Cu²⁺ is upper left, iron lower right: $\Delta E° = 0.34\,\text{V} - (-0.44\,\text{V}) = 0.78\,\text{V} > 0$.

$\text{Fe(s)} + \text{Cu}^{2+}\text{(aq)} \rightarrow \text{Fe}^{2+}\text{(aq)} + \text{Cu(s)}$

The nail becomes coated with copper, the blue solution fades and finally turns pale green. [Show in the simulation](?mode=metalle&metal=fe&sol=cuso4&ask=0)

</details>

### Exercise 4: Copper in zinc sulfate solution (basic level)

A copper sheet stands in zinc sulfate solution for an hour. What do you observe? Explain using the series. [Load exercise](?mode=metalle&metal=cu&sol=znso4&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

Nothing. The oxidising agent would be Zn²⁺ ions with $E° = -0.76\,\text{V}$. They are **below** the couple Cu²⁺/Cu ($+0.34\,\text{V}$) and cannot oxidise copper: $\Delta E° = -1.10\,\text{V} < 0$. The other way round (zinc in copper sulfate) the reaction runs. [Show in the simulation](?mode=metalle&metal=cu&sol=znso4&ask=0)

</details>

### Exercise 5: Metals in hydrochloric acid (basic level)

According to the series, which of the metals magnesium, zinc, iron, tin, lead, copper and silver dissolve in hydrochloric acid? What is special about lead? [Load exercise](?mode=metalle&metal=mg&sol=hcl&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

All with $E° < 0$: magnesium, zinc, iron, tin and lead. For example $\text{Mg(s)} + 2\,\text{H}^+\text{(aq)} \rightarrow \text{Mg}^{2+}\text{(aq)} + \text{H}_2\text{(g)}$. Copper and silver are above hydrogen and do not dissolve. Lead hardly reacts despite $\Delta E° = 0.13\,\text{V}$: poorly soluble lead chloride covers the surface, and hydrogen forms only slowly on lead. The series says nothing about speed. [Show in the simulation](?mode=metalle&metal=pb&sol=hcl&ask=0)

</details>

### Exercise 6: Chlorine water and potassium iodide (basic level)

Chlorine water is added to potassium iodide solution, then the mixture is shaken with heptane. What do you observe? Write the equation. [Load exercise](?mode=halogene&hal=cl2&halide=i2&hep=1&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

The solution turns brown, the heptane layer violet: iodine forms.

$\text{Cl}_2\text{(aq)} + 2\,\text{I}^-\text{(aq)} \rightarrow 2\,\text{Cl}^-\text{(aq)} + \text{I}_2\text{(aq)}$

$\Delta E° = 1.36\,\text{V} - 0.54\,\text{V} = 0.82\,\text{V}$. Chlorine is the stronger oxidising agent and takes the electrons from the iodide ions. [Show in the simulation](?mode=halogene&hal=cl2&halide=i2&hep=1&ask=0)

</details>

### Exercise 7: The reference does not matter (higher level)

Measured against the copper half-cell, silver reads $+0.46\,\text{V}$. Measured against the hydrogen half-cell, copper reads $+0.34\,\text{V}$ and silver $+0.80\,\text{V}$. What is the voltage of the copper/silver cell? Show that the result does not depend on the reference. [Load exercise](?mode=messen&ref=cu&cell=ag&_hide=1)

<details>
<summary>Show solution</summary>

With hydrogen as reference: $\Delta E° = 0.80\,\text{V} - 0.34\,\text{V} = 0.46\,\text{V}$. With copper as reference: $\Delta E° = 0.46\,\text{V} - 0\,\text{V} = 0.46\,\text{V}$. Another reference shifts all values by the same amount (here $-0.34\,\text{V}$). Differences stay the same. The zero is a convention. [Show in the simulation](?mode=messen&ref=cu&cell=ag)

</details>

### Exercise 8: Energy and equilibrium for copper and silver (higher level)

For $\text{Cu} + 2\,\text{Ag}^+ \rightarrow \text{Cu}^{2+} + 2\,\text{Ag}$, calculate the standard Gibbs energy of reaction and the equilibrium constant at 25 °C. [Load exercise](?lvl=adv&a=cu&b=ag&_hide=1)

<details>
<summary>Show solution</summary>

$z = 2$, $\Delta E° = 0.46\,\text{V}$.

$\Delta_r G° = -2 \cdot 96\,485\,\tfrac{\text{C}}{\text{mol}} \cdot 0.46\,\text{V} \approx -88.8\,\tfrac{\text{kJ}}{\text{mol}}$

$K = e^{\frac{2 \cdot 96\,485 \cdot 0.46}{8.314 \cdot 298.15}} \approx 3.6 \cdot 10^{15}$

The equilibrium lies practically entirely on the side of Cu²⁺ and silver. [Show in the simulation](?lvl=adv&a=cu&b=ag)

</details>

### Exercise 9: Copper in nitric acid (higher level)

Copper does not dissolve in hydrochloric acid, but it does in nitric acid. Colourless nitrogen monoxide forms. Write the equation and calculate $\Delta E°$. [Load exercise](?mode=metalle&lvl=adv&metal=cu&sol=hno3&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

The oxidising agent is the nitrate ion: $\text{NO}_3^- + 4\,\text{H}^+ + 3\,\text{e}^- \rightarrow \text{NO} + 2\,\text{H}_2\text{O}$ with $E° = 0.96\,\text{V}$. Balancing electrons with the factors 3 (copper) and 2 (nitrate), $z = 6$:

$3\,\text{Cu(s)} + 2\,\text{NO}_3^-\text{(aq)} + 8\,\text{H}^+\text{(aq)} \rightarrow 3\,\text{Cu}^{2+}\text{(aq)} + 2\,\text{NO(g)} + 4\,\text{H}_2\text{O(l)}$

$\Delta E° = 0.96\,\text{V} - 0.34\,\text{V} = 0.62\,\text{V}$, $\Delta_r G° \approx -358.9\,\tfrac{\text{kJ}}{\text{mol}}$. In air, NO is oxidised to brown NO₂. [Show in the simulation](?mode=metalle&lvl=adv&metal=cu&sol=hno3&ask=0)

</details>

### Exercise 10: Bromine, chloride and iodide (higher level)

Why does bromine water oxidise iodide ions but not chloride ions? Explain using the standard potentials. [Load exercise](?mode=halogene&hal=br2&halide=i2&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

Bromine with iodide: $\Delta E° = 1.07\,\text{V} - 0.54\,\text{V} = 0.53\,\text{V} > 0$, so $\text{Br}_2 + 2\,\text{I}^- \rightarrow 2\,\text{Br}^- + \text{I}_2$. Bromine with chloride: $\Delta E° = 1.07\,\text{V} - 1.36\,\text{V} = -0.29\,\text{V} < 0$, no reaction. Chlorine is a stronger oxidising agent than bromine, so chloride does not give its electrons to bromine. [Show in the simulation](?mode=halogene&hal=br2&halide=cl2&ask=0)

</details>

### Exercise 11: Aluminium and copper sulfate (higher level)

Aluminium has $E° = -1.66\,\text{V}$. Yet an aluminium sheet in copper sulfate solution shows almost no change for a long time. If some table salt is added, the reaction starts. Explain. [Load exercise](?a=al&b=cu&_hide=1)

<details>
<summary>Show solution</summary>

According to the series the reaction should run: $2\,\text{Al} + 3\,\text{Cu}^{2+} \rightarrow 2\,\text{Al}^{3+} + 3\,\text{Cu}$ with $\Delta E° = 0.34\,\text{V} - (-1.66\,\text{V}) = 2.00\,\text{V}$. But aluminium is covered by a dense, firm oxide layer. It separates the metal from the solution (passivation). Chloride ions attack the oxide layer, after which the sheet reacts vigorously. The series says **whether** a reaction is possible, not **how fast** it runs. [Show in the simulation](?a=al&b=cu)

</details>

### Exercise 12: Permanganate and iron(II) (higher level)

Potassium permanganate solution is added dropwise to an acidic iron(II) sulfate solution. Write the equation and calculate $\Delta E°$. [Load exercise](?lvl=adv&set=all&a=mno4&b=fe3-fe2&_hide=1)

<details>
<summary>Show solution</summary>

Reduction: $\text{MnO}_4^- + 8\,\text{H}^+ + 5\,\text{e}^- \rightarrow \text{Mn}^{2+} + 4\,\text{H}_2\text{O}$ ($E° = 1.51\,\text{V}$). Oxidation: $\text{Fe}^{2+} \rightarrow \text{Fe}^{3+} + \text{e}^-$, times 5 ($E° = 0.77\,\text{V}$).

$\text{MnO}_4^-\text{(aq)} + 8\,\text{H}^+\text{(aq)} + 5\,\text{Fe}^{2+}\text{(aq)} \rightarrow \text{Mn}^{2+}\text{(aq)} + 4\,\text{H}_2\text{O(l)} + 5\,\text{Fe}^{3+}\text{(aq)}$

$\Delta E° = 1.51\,\text{V} - 0.77\,\text{V} = 0.74\,\text{V}$, $z = 5$. The violet colour disappears as long as Fe²⁺ is still present. This is the basis of permanganate titration. [Show in the simulation](?lvl=adv&set=all&a=mno4&b=fe3-fe2)

</details>

## Curriculum

The electrochemical series is part of the compulsory upper-secondary chemistry content almost everywhere. A qualitative redox series of metals (“metal in salt solution”) sometimes appears as early as grade 9 or 10. Depending on the curriculum it includes:

- the standard hydrogen half-cell as reference, measuring standard potentials
- ordering redox couples, base and noble metals, oxidising and reducing agents
- predicting spontaneous redox reactions and writing their equations
- metals in acids, halogens and halides
- at the higher level: $\Delta_r G° = -z \cdot F \cdot \Delta E°$, equilibrium constant, pH-dependent redox couples, limits of the prediction (passivation, inhibition)

## Ideas for the classroom

- **Real experiment as a starter:** the series of tests “metal in salt solution” (spotting tile or test tubes with zinc, iron, copper and their sulfate solutions) is quick to set up. Enter the results in the table of the simulation and compare.
- **Prediction first:** “Predict first” is switched on by default. Everyone commits before the experiment is played. The feedback gives the reason.
- **Measure instead of looking up:** in “Measure”, record several half-cells one after the other. The table orders itself into the series. Then switch the reference to copper.
- **Safety:** safety goggles. Silver nitrate is corrosive and hazardous to the environment (GHS05, GHS09), copper sulfate harmful and hazardous to the environment (GHS07, GHS09). Lead nitrate is toxic and harmful to fertility and should be replaced in the real experiment. Hydrochloric acid is corrosive. Concentrated nitric acid, chlorine water and bromine water only in the fume cupboard. Heptane is highly flammable. Collect heavy-metal residues separately.
- **Typical misconceptions:**
  - “Hydrogen has 0 V because it has no voltage.” – The zero is a convention. With copper as reference all values shift, the gaps stay the same.
  - “A metal reacts with the solution of a metal that is lower down.” – The ladder shows the arrow from upper left to lower right. Zinc reacts in copper sulfate, copper does not react in zinc sulfate.
  - “The larger $\Delta E°$, the faster the reaction.” – Aluminium and lead are counter-examples. The series says nothing about speed.
  - “The electrochemical series is only for metals.” – Halogens, oxygen and ions such as permanganate are part of the series as well.
  - “Fluorine is reactive, so the fluoride ion is too.” – Strong oxidising agent, weak reducing agent: the ladder colours both sides accordingly.
  - “Copper does not dissolve in any acid.” – It does in nitric acid, because nitrate is the oxidising agent.
- **Further:** the galvanic cell shows how a cell is built from two half-cells. How potentials change with concentration is described by the Nernst equation.
