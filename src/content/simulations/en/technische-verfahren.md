---
description: "Industrial processes at lower-secondary level: yield from mass ratios, the energy balance of a kiln with heat recovery and the countercurrent principle at a heat exchanger; lime kiln, blast furnace, tasks."
---

## What is it about?

In a test tube it is enough that a reaction “works”. In a factory it also matters: **How much of the wanted substance actually comes out? How much energy does it take? How can the heat be used well?** This simulation shows three ideas found in almost every industrial process. Equilibrium plays no role here (see the simulations on the Haber–Bosch process and Le Chatelier’s principle for that).

### 1 · Yield

The reaction equation tells you the **most** product that can form: the **theoretical mass**. In practice you get less. The **yield** compares the two:

$$\text{yield} = \frac{m(\text{actually obtained})}{m(\text{theoretically possible})} \cdot 100\,\%$$

Calculation (burning lime, CaCO₃ → CaO + CO₂, 1000 kg of limestone):

1. $n(\text{CaCO}_3) = m \div M = 1000\,\text{kg} \div 100.09\,\text{g/mol} = 9.99\,\text{kmol}$
2. The equation says: 1 mol of limestone gives 1 mol of quicklime, so $n(\text{CaO}) = 9.99\,\text{kmol}$.
3. $m(\text{CaO}) = n \cdot M = 9.99\,\text{kmol} \cdot 56.08\,\text{g/mol} \approx 560\,\text{kg}$.

More than 560 kg of quicklime is **not possible** from 1000 kg of pure limestone: the rest is the gas carbon dioxide, which escapes.

Why is the yield usually below 100 %? Three typical reasons, offered as sliders:

- **Not fully converted:** part of the starting material does not react (too short, too cold, poorly mixed).
- **Side reaction:** part becomes a different, unwanted substance.
- **Loss in separation:** product stays on the equipment, is lost as dust or in the slag.

The yield is the product of the three shares: $0.90 \cdot 0.95 \cdot 0.98 = 0.838$, i.e. 83.8 %.

### 2 · Energy balance

A kiln receives energy (supplied, usually as fuel). Part is **used** (here: the heat the reaction itself needs), the rest leaves **unused**: through the wall and with the hot exhaust gas. Energy is never lost; it just leaves the kiln as waste heat:

$$E_\text{supplied} = E_\text{useful} + E_\text{wall} + E_\text{exhaust}$$

The reaction heat of burning lime follows from the enthalpies of formation: $\Delta_rH^\circ = -634.9 - 393.5 + 1207.6 = +179.2\,\text{kJ/mol}$, about 3.2 MJ per kg of quicklime. The **efficiency** is useful energy ÷ energy supplied. Two ways improve it: **insulate** (less wall loss) and **recover heat** (hot exhaust preheats limestone or air). This saves fuel although the reaction itself needs no less energy.

### 3 · Countercurrent principle

A **heat exchanger** transfers heat from a hot to a cold stream through a pipe wall. There are two ways:

- **Cocurrent:** both streams flow in the same direction. At the start the temperature difference is large, at the end small; both temperatures approach each other. The cold stream gets at most as warm as the mixing temperature.
- **Countercurrent:** the streams flow in opposite directions. A temperature difference remains along the whole length. The cold stream can almost reach the inlet temperature of the hot one.

The diagram shows both temperatures along the pipe. **This is a model:** constant heat capacities, heat flow proportional to the temperature difference. Real devices have tube bundles, turbulence and fouling.

**Technical examples:** In the **blast furnace** ore and coke sink from top to bottom while the hot gas rises: the ore is preheated and the gas cools down before it leaves at the top. In the **lime shaft kiln** the stone moves down while air and gas rise. In **heating and industrial heat exchangers** water or air flow past each other in separate pipes.

### Continuous or batch?

| | Batch | continuous |
|---|---|---|
| Procedure | fill, let react, empty, start again | starting materials flow in constantly, product flows out constantly |
| Example | soap in a kettle, medicines in small amounts | blast furnace, lime shaft kiln, ammonia plant |
| Advantage | flexible for many products, small amounts | steady quality, good for large amounts, heat can be recovered |
| Disadvantage | idle time for filling, heating and cooling | plant must keep running, changing over is costly |

## Try it

1. **No losses:** all sliders at 100 % or 0 %. Then yield = 100 %. [Load example](?mode=ausbeute&re=kalk&m=1000&u=100&ne=0&vl=0)
2. **Burning lime with losses:** see in which colour the losses fall. [Load example](?mode=ausbeute&re=kalk&m=1000&u=92&ne=4&vl=3)
3. **Iron in the blast furnace:** the ratio 1 mol Fe₂O₃ to 2 mol Fe changes the calculation. [Load example](?mode=ausbeute&re=eisen&m=1000&u=88&ne=6&vl=5)
4. **Poorly insulated kiln:** how much energy goes through the wall? [Load example](?mode=energie&wd=25&rg=0)
5. **With recovery:** how much coal do you save? [Load example](?mode=energie&wd=8&rg=70)
6. **Cocurrent:** both temperatures approach each other. [Load example](?mode=gegenstrom&fl=gleich&ex=tauscher&k=3&rr=1&thI=90&tcI=20)
7. **Countercurrent:** the difference remains along the whole length. [Load example](?mode=gegenstrom&fl=gegen&ex=tauscher&k=3&rr=1&thI=90&tcI=20)
8. **Lime shaft kiln:** gas rises, stone sinks. [Load example](?mode=gegenstrom&fl=gegen&ex=kalkofen&k=4&rr=1&thI=1000&tcI=20)
9. **Blast furnace:** the gas heats the ore in countercurrent. [Load example](?mode=gegenstrom&fl=gegen&ex=hochofen&k=5&rr=1&thI=1200&tcI=20)

## How to use the simulation

- **Yield:** choose the reaction and the mass. Set the three loss sliders. The picture shows the equation, the calculation, bars (used, theoretical, obtained) and 20 portions of the starting material coloured by what happened to them.
- **Energy balance:** set wall loss and recovery. The width of the bands shows the amount of energy per kg of quicklime.
- **Countercurrent principle:** switch between cocurrent and countercurrent, change length and flow. With the play button the dots stream through the pipes.
- **Practice:** tasks on two levels; enter the number or the number of the right answer.
- With the “Numbers” switch you hide the results, so you can estimate first and check afterwards.

## Tasks

**1. Theoretical mass.** Quicklime is to be made from 1000 kg of limestone. How many kg of CaO are theoretically possible? [Load task](?mode=ausbeute&re=kalk&m=1000&u=100&ne=0&vl=0&_hide=1)

<details>
<summary>Solution</summary>

$n(\text{CaCO}_3) = 1000\,\text{kg} \div 100.09\,\text{g/mol} = 9.99\,\text{kmol}$. The ratio is 1 : 1, so $n(\text{CaO}) = 9.99\,\text{kmol}$ and $m = 9.99 \cdot 56.08 = 560\,\text{kg}$ (more exactly 560.3 kg).

</details>

**2. Calculate the yield.** Conversion is 90 %, 5 % of what is converted goes into by-products, 2 % is lost in separation. What is the yield, and how many kg of quicklime do you get from 1000 kg of limestone? [Load task](?mode=ausbeute&re=kalk&m=1000&u=90&ne=5&vl=2&_hide=1)

<details>
<summary>Solution</summary>

$0.90 \cdot 0.95 \cdot 0.98 = 0.838$, the yield is 83.8 %. You obtain $0.838 \cdot 560.3\,\text{kg} \approx 470\,\text{kg}$ of CaO.

</details>

**3. Iron from iron oxide.** Iron is made from 1000 kg of iron(III) oxide (conversion 88 %, side reaction 6 %, loss 5 %). How many kg of iron do you get? [Load task](?mode=ausbeute&re=eisen&m=1000&u=88&ne=6&vl=5&_hide=1)

<details>
<summary>Solution</summary>

Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂: 1 mol Fe₂O₃ gives 2 mol Fe. $n(\text{Fe}_2\text{O}_3) = 6.26\,\text{kmol}$, $n(\text{Fe}) = 12.52\,\text{kmol}$, theoretically $m = 12.52 \cdot 55.85 = 699\,\text{kg}$. Yield $0.88 \cdot 0.94 \cdot 0.95 = 0.786$, obtained $\approx 550\,\text{kg}$ of iron.

</details>

**4. Which loss?** In the quicklime delivery you still find limestone residues. Which reason for loss does that show? Load the example and think about which slider fits this observation. [Load example](?mode=ausbeute&re=kalk&m=1000&u=70&ne=0&vl=0)

<details>
<summary>Solution</summary>

The starting material did not react completely: the “Conversion” slider is below 100 % (here 30 % is not converted). Remedy: burn longer or hotter, smaller stones so that the core of the stones also gets hot.

</details>

**5. Energy sum.** A kiln receives 100 MJ, uses 45 MJ and loses 12 MJ through the wall. How many MJ leave with the exhaust? What is the efficiency?

<details>
<summary>Solution</summary>

$100 - 45 - 12 = 43\,\text{MJ}$ with the exhaust. Efficiency $= 45 \div 100 = 45\,\%$.

</details>

**6. Insulate and recover.** Compare the poorly insulated kiln (wall loss 25 %, no recovery) with the good one (8 %, 70 % recovery). How many kg of coal per tonne of quicklime are saved? [Load task](?mode=energie&wd=25&rg=0&_hide=1)

<details>
<summary>Solution</summary>

Poor: $(3.2 + 2.4) \div 0.75 = 7.46\,\text{MJ/kg}$, about 257 kg of coal per tonne (heating value 29 MJ/kg). Good: $(3.2 + 2.4 \cdot 0.3) \div 0.92 = 4.26\,\text{MJ/kg}$, about 147 kg of coal. Saving about 110 kg per tonne, i.e. roughly 43 %. The efficiency rises from 43 % to 75 %.

</details>

**7. Cocurrent or countercurrent?** Hot water (90 °C) heats cold water (20 °C), equal flows, equal length. How warm does the cold water get in cocurrent and in countercurrent? [Load task](?mode=gegenstrom&fl=gleich&ex=tauscher&k=3&rr=1&thI=90&tcI=20&_hide=1)

<details>
<summary>Solution</summary>

Cocurrent: about 55 °C (at most the mixing temperature, 55 °C). Countercurrent: $90 - 70 \div (1 + 3) = 72.5\,\text{°C}$. Countercurrent transfers about 75 % of the largest possible heat, cocurrent only about 50 %.

</details>

**8. Lime kiln as countercurrent.** In the model 1000 °C hot gas flows against 20 °C cold stone. How hot is the stone when it reaches the burning zone (length 4)? Why is that good? [Load task](?mode=gegenstrom&fl=gegen&ex=kalkofen&k=4&rr=1&thI=1000&tcI=20&_hide=1)

<details>
<summary>Solution</summary>

$1000 - 980 \div 5 = 804\,\text{°C}$. The burning only has to heat the stone from about 800 °C to the reaction temperature; the exhaust gas, in contrast, leaves the kiln cool. This saves fuel.

</details>

**9. Practice tasks.** [Load task](?mode=ueben&qn=1&_hide=1)

## Ideas for teaching

- **Introduction:** students estimate how much quicklime is made from 1000 kg of limestone. Most say “almost all of it” (misconception: gas has no mass). Then follow the calculation in the “Yield” view.
- **Separate yield and purity:** the simulation assumes a pure starting material. Impurities in limestone (clay, quartz) act like an additional loss.
- **Energy is conserved:** heat is not lost, it is just not used. You can recover heat, but never more than was supplied.
- **Act out countercurrent:** two students walk along the board as “hot” and “cold” water in the same or in opposite directions and note the temperature at measuring points. Then compare with the simulation.
- **School experiment on countercurrent:** a Liebig condenser or two hoses inside each other with water; let the cooling water run once in cocurrent and once in countercurrent and measure the outlet temperature. Wear safety glasses and handle hot water carefully.
- **Company visit:** where does the plant use waste heat, countercurrent and yield? The simulation provides the terms for the questions.

### Typical misconceptions

- “The yield is 100 % if you use everything.” Even clean starting material is lost or does not fully react.
- “Heat the kiln does not use is gone.” It leaves the kiln as waste heat and can be partly recovered.
- “Cocurrent and countercurrent transfer the same amount of heat.” Countercurrent keeps the temperature difference along the whole length.

### Limits of the model

- The three kinds of loss are independent factors; in plants they depend on temperature, time and equilibrium.
- The kiln values (exhaust heat 2.4 MJ per kg of quicklime, wall loss 5 to 30 %) are typical magnitudes of modern lime kilns, not measurements. Heating value of hard coal about 29 MJ/kg (typical value).
- The heat exchanger has constant heat capacities and a heat flow proportional to the temperature difference. Tube bundles, flow pattern and fouling are missing.
- Molar masses and enthalpies of formation come from the tables of the chemistry core (IUPAC, CRC Handbook).

**Safety:** in the real experiment with burner flames and hot water wear safety glasses; burning lime is possible in school only in small amounts and under supervision (quicklime reacts strongly caustic with water).
