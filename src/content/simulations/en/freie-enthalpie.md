---
description: "Gibbs free energy and the Gibbs–Helmholtz equation: ΔG = ΔH − T · ΔS as a straight line, limiting temperature, exergonic and endergonic, ΔG° and the equilibrium constant, cell voltage, Ellingham diagram, practice tasks."
---

## What is it about?

Whether a reaction runs by itself depends on two things: the **enthalpy** (is heat released?) and the **entropy** (in how many ways can particles and energy be spread out?). Josiah Willard Gibbs combined both into one quantity, the **Gibbs free energy** G. For a reaction at constant temperature and pressure the **Gibbs–Helmholtz equation** holds:

$$\Delta G = \Delta H - T \cdot \Delta S$$

- **ΔG < 0: exergonic.** The reaction can run by itself.
- **ΔG > 0: endergonic.** The reaction does not run by itself; the reverse reaction does.
- **ΔG = 0:** the system is at equilibrium.

Watch the units: ΔH is usually given in kJ/mol, ΔS in J/(mol·K). Divide ΔS by 1000 before substituting!

**Example ammonia synthesis** N₂ + 3 H₂ → 2 NH₃ at 25 °C: ΔH = −91.8 kJ/mol, ΔS = −198.1 J/(mol·K).

$$\Delta G = -91.8 - 298 \cdot (-0.1981) = -32.8\ \text{kJ/mol}$$

The reaction is exergonic at room temperature.

### Where does the equation come from?

By the second law, a process runs by itself if the entropy of system and surroundings together increases. The heat −ΔH released by the system raises the entropy of the surroundings by −ΔH / T. So:

$$\Delta S_\text{total} = \Delta S - \frac{\Delta H}{T} > 0 \quad\Longleftrightarrow\quad \Delta H - T \cdot \Delta S < 0$$

ΔG is simply −T · ΔS(total). The advantage: you only need quantities of the system.

### ΔG as a straight line against temperature

Because ΔH and ΔS change only a little with temperature, ΔG(T) is approximately a **straight line**: it starts at ΔH for T = 0 and has the slope −ΔS. Where it crosses zero lies the **limiting temperature**

$$T_\text{L} = \frac{\Delta H}{\Delta S}$$

For ammonia: T = 91.8 / 0.1981 = 463 K. Above it the synthesis is endergonic.

The signs of ΔH and ΔS give four cases:

| ΔH | ΔS | ΔG | Example |
|---|---|---|---|
| < 0 | > 0 | always negative: runs at every temperature | respiration of glucose, iron oxide with CO |
| > 0 | < 0 | always positive: never runs by itself | the reverse of these |
| < 0 | < 0 | negative only **below** T_L | ammonia synthesis, contact process |
| > 0 | > 0 | negative only **above** T_L | lime burning (from 1119 K), evaporating water |

The cold pack shows the fourth case already at room temperature: ammonium nitrate dissolves endothermically (ΔH = +25.7 kJ/mol), but T · ΔS = 298 · 0.1087 = 32.4 kJ/mol is larger. ΔG = −6.7 kJ/mol.

**T · ΔS** is also called the **bound energy**: this part of ΔH is not available as work but is tied to how particles and energy are spread out.

### Exergonic does not mean fast

A mixture of hydrogen and oxygen has ΔG ≈ −474 kJ (for 2 mol of water). Yet it can stand for years without reacting. Only a spark supplies the **activation energy**. ΔG tells **whether** a reaction can run, not **how fast**. Conversely, the industrial ammonia synthesis runs at about 700 K although it would be endergonic there – high pressure shifts the equilibrium, and at room temperature the reaction is far too slow even with a catalyst.

### ΔG° and the equilibrium constant (advanced)

ΔG° refers to the standard state (all substances at 1 bar or 1 mol/L). In a mixture, G changes with the composition. At equilibrium G is smallest, and

$$\Delta G^\circ = -R \cdot T \cdot \ln K \qquad K = e^{-\Delta G^\circ / (R \cdot T)}$$

| ΔG° in kJ/mol (298 K) | K | Position of equilibrium |
|---|---|---|
| −60 | 3 · 10¹⁰ | almost only products |
| −10 | 57 | products predominate |
| 0 | 1 | balanced |
| +10 | 0.018 | reactants predominate |
| +60 | 3 · 10⁻¹¹ | almost only reactants |

So just a few kilojoules decide where the equilibrium lies. Examples:

- **N₂O₄ ⇌ 2 NO₂:** ΔG°(298 K) = +2.91 kJ/mol, K = 0.309. At 1 bar, 26.8 % of the N₂O₄ has dissociated.
- **Dissolving silver chloride:** ΔG° = +55.6 kJ/mol gives K = 1.8 · 10⁻¹⁰ – the solubility product.
- **Neutralisation H⁺ + OH⁻ → H₂O:** K = 10¹⁴ = 1 / K_w.

**Why is some reactant always left over?** For gas reactions the simulation shows G of the mixture against the extent of reaction ξ, and beside it a particle picture of the equilibrium mixture. If G were just a straight line from 0 to ΔG°, the minimum would always lie at one end. But **mixing** itself raises the entropy and lowers G. That is why the minimum lies in between – at equilibrium.

Water also evaporates at 25 °C although ΔG° = +8.6 kJ/mol: the standard state would be water vapour at 1 bar. At the much lower vapour pressure of water in the air, ΔG is negative.

### ΔG and cell voltage (advanced)

In a galvanic cell the free energy is released as **electrical work**. For z transferred electrons

$$\Delta G = -z \cdot F \cdot \Delta E \qquad F = 96\,485\ \text{C/mol}$$

Daniell cell Zn + Cu²⁺ → Zn²⁺ + Cu: ΔG° = −212.5 kJ/mol, z = 2:

$$\Delta E = \frac{212\,500\ \text{J/mol}}{2 \cdot 96\,485\ \text{C/mol}} = 1.10\ \text{V}$$

That is exactly the difference of the standard potentials (+0.34 V − (−0.76 V)). A cell can give out **at most** ΔG as electrical work, not ΔH. The rest, T · ΔS, is heat. In the hydrogen fuel cell (ΔS < 0) that is about 17 % of ΔH at 25 °C. If ΔS is positive, a cell can even deliver more work than ΔH; it then cools down.

This also gives the temperature dependence: dΔE/dT = ΔS / (z · F). For the Daniell cell the voltage drops by about 0.1 mV per kelvin.

### Coupled reactions

An endergonic reaction does not run by itself. It can run, however, if it is **coupled** to a strongly exergonic reaction – that is, if both take place together as one overall reaction. Because G is a state function, the ΔG values **add up** (as in Hess’s law):

$$\Delta G_\text{total} = \Delta G_1 + \Delta G_2$$

- **Extracting metals:** 2 ZnO → 2 Zn + O₂ still needs +420 kJ at 1400 K. Coupled with 2 C + O₂ → 2 CO (−471 kJ), the overall reaction is exergonic at −52 kJ. Carbon “takes the oxygen away”.
- **In the cell:** glucose + phosphate → glucose 6-phosphate needs +13.8 kJ/mol. Splitting ATP supplies −30.5 kJ/mol; coupled, the result is −16.7 kJ/mol. An enzyme makes sure both steps really run together – two separate reactions in the same vessel do not couple by themselves.

### Ellingham diagram: extracting metals (advanced)

For metal extraction, ΔG° of oxide formation **per mol of O₂** is plotted against T. The lines can then be compared directly:

- **The lower a line, the more stable the oxide.** Calcium, magnesium and aluminium oxide are at the very bottom.
- A substance whose line lies **lower** can reduce the oxide of a substance with a **higher** line.
- Almost all metal lines **rise**: oxygen gas is bound when the oxide forms, ΔS < 0.
- The line 2 C + O₂ → 2 CO **falls** because gas is formed (ΔS > 0). That is why coke can reduce many oxides at a high enough temperature: iron oxide from about 900 K, zinc oxide from about 1260 K.

Aluminium cannot be extracted this way: its line lies below the carbon line up to about 2300 K. Fused-salt electrolysis is needed.

### Limits of the model

- In reality ΔH and ΔS depend slightly on temperature; the straight lines are an approximation. Real Ellingham lines have kinks where the metals melt and boil.
- For solutions, concentrations are used instead of activities.
- ΔG says nothing about the rate.

## Try it

- [Ammonia synthesis](?mode=diagramm&rx=nh3&t=298): drag the temperature marker. Above which temperature does ΔG become positive?
- [Lime burning](?mode=diagramm&rx=caco3&t=1200): why does a lime kiln need more than 1100 K?
- [Cold pack](?mode=diagramm&rx=nh4no3&t=298): compare the bars ΔH and −T · ΔS.
- [Guess first: Boudouard](?mode=diagramm&rx=boudouard&t=800&gs=1): how does the line run? Then reveal.
- [Oxyhydrogen](?mode=diagramm&rx=h2o&t=298): strongly exergonic – why does the mixture not explode by itself?
- [Blast furnace](?mode=diagramm&rx=hochofen&t=1000): which of the four cases is this?
- [N₂O₄ ⇌ 2 NO₂](?mode=gleichgewicht&rx=n2o4&t=298): where is the minimum of G? Heat to 350 K.
- [Ammonia and K](?mode=gleichgewicht&rx=nh3&t=700): how large is K at the industrial temperature?
- [Solubility product](?mode=gleichgewicht&rx=agcl&t=298): compare K with the Ksp value from the table.
- [Esterification](?mode=gleichgewicht&rx=ester&t=298): small ΔG° – a true equilibrium.
- [Daniell cell](?mode=zelle&cx=daniell&t=298): work out ΔE from ΔG.
- [Fuel cell](?mode=zelle&cx=h2o&t=298): what percentage of ΔH can at most become electricity?
- [Coupling: zinc oxide and carbon](?mode=kopplung&kp=zno&t=1400): from which temperature is the coupling enough?
- [Coupling with ATP](?mode=kopplung&kp=g6p&t=310): how much free energy is left over?
- [Copper oxide and hydrogen](?mode=kopplung&kp=cuo&t=600): why does this work even at low temperature?
- [Zinc oxide with carbon](?mode=ellingham&me=zn&re=c-co&t=1400): from which temperature does it work?
- [Iron in the blast furnace](?mode=ellingham&me=fe&re=co&t=1000): carbon monoxide as reducing agent.
- [Aluminium](?mode=ellingham&me=al&re=c-co&t=2000): why is carbon not enough here?
- [Practice](?mode=ueben&qn=1): twelve kinds of task, six at basic and six at advanced level.

## Tasks

**1. Calculating ΔG.** For burning methane CH₄ + 2 O₂ → CO₂ + 2 H₂O(l), ΔH = −890.5 kJ/mol and ΔS = −242.9 J/(mol·K). Calculate ΔG at 25 °C. Why is ΔG almost as large as ΔH? [Load task](?mode=diagramm&rx=ch4&t=298&_hide=1)

<details>
<summary>Solution</summary>

ΔG = −890.5 − 298 · (−0.2429) = −890.5 + 72.4 = −818.1 kJ/mol. The entropy term T · ΔS is small compared with ΔH: the reaction is dominated by the enthalpy term.

</details>

**2. Limiting temperature.** Lime burning: CaCO₃ → CaO + CO₂ with ΔH = +179.2 kJ/mol and ΔS = +160.2 J/(mol·K). Above which temperature does the reaction run by itself? Which of the four cases is it? [Load task](?mode=diagramm&rx=caco3&t=800&gs=1&_hide=1)

<details>
<summary>Solution</summary>

T = ΔH / ΔS = 179.2 / 0.1602 = 1119 K (846 °C). ΔH > 0 and ΔS > 0: the reaction is exergonic only above this temperature. Lime kilns therefore run at about 1200 K.

</details>

**3. Cold pack.** Ammonium nitrate dissolves: ΔH = +25.7 kJ/mol, ΔS = +108.7 J/(mol·K). Show that the process runs by itself at 25 °C. Below which temperature would this no longer be the case? [Load task](?mode=diagramm&rx=nh4no3&t=298&_hide=1)

<details>
<summary>Solution</summary>

ΔG = 25.7 − 298 · 0.1087 = 25.7 − 32.4 = −6.7 kJ/mol < 0: exergonic. Limiting temperature T = 25.7 / 0.1087 = 236 K (−37 °C); below it ΔG would be positive (in this model, in which the solution would long since have frozen).

</details>

**4. Equilibrium constant (advanced).** For N₂O₄ → 2 NO₂, ΔG°(298 K) = +2.91 kJ/mol. Calculate K. Does the equilibrium lie on the side of the reactants or the products? [Load task](?mode=gleichgewicht&rx=n2o4&t=298&_hide=1)

<details>
<summary>Solution</summary>

K = e^(−2910 / (8.314 · 298)) = e^(−1.175) = 0.309. K < 1: the equilibrium lies somewhat on the side of the reactants, but both gases are clearly present. At 1 bar, ξ = 0.268, i.e. 57.8 % N₂O₄ and 42.2 % NO₂ (mole fractions).

</details>

**5. Cell voltage (advanced).** In the hydrogen fuel cell, 2 H₂ + O₂ → 2 H₂O(l), ΔG° = −474.3 kJ/mol, z = 4. Calculate the cell voltage. What percentage of ΔH = −571.6 kJ/mol can the cell at most give out as electrical work? [Load task](?mode=zelle&cx=h2o&t=298&_hide=1)

<details>
<summary>Solution</summary>

ΔE = 474 300 / (4 · 96 485) = 1.23 V. At most 474.3 / 571.6 = 83 % of ΔH becomes electrical work; the rest (T · ΔS ≈ −97 kJ/mol) is given off as heat.

</details>

**6. Ellingham (advanced).** Read from the Ellingham diagram above which temperature carbon reduces zinc oxide (2 C + O₂ → 2 CO). Why does this not work for aluminium oxide? [Load task](?mode=ellingham&me=zn&re=c-co&t=1000&_hide=1)

<details>
<summary>Solution</summary>

The lines cross at about 1260 K (just under 1000 °C); above that the carbon line lies lower and the reduction is exergonic. The aluminium line lies so low that the carbon line only reaches it at about 2300 K – furnaces that hot with coke are not practical. Aluminium is therefore extracted by electrolysis.

</details>

## Ideas for teaching

- **Start with the cold pack:** a process that takes in heat and still runs by itself contradicts the expectation “exothermic = spontaneous”. The simulation shows how T · ΔS overtakes the enthalpy term.
- **Guess first:** with “hide the line” students first sketch the line ΔG(T) themselves (intercept ΔH, slope −ΔS) and then reveal it.
- **Sorting the four cases:** students assign every reaction in the list to one of the four cases and check with the simulation.
- **Industry:** ammonia synthesis (equilibrium versus rate), lime kiln, blast furnace (Boudouard equilibrium and Ellingham diagram), fuel cell (efficiency).
- **Link to biology:** coupled reactions with ATP show how cells drive endergonic steps (glycolysis, building amino acids).
- **Link to electrochemistry:** ΔG = −zFΔE connects energetics and the electrochemical series; compare the calculated voltages with standard potentials.
