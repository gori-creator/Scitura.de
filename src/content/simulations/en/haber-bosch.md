---
description: "Haber–Bosch process: ammonia synthesis with the position of equilibrium at different temperatures and pressures, particle view, compromise between position and rate, catalyst, plant with recycle loop, practice tasks."
---

## What is it about?

Plants need nitrogen to grow. The air contains almost 80 % nitrogen, but as N₂ molecules with a very stable **triple bond** N≡N. Plants cannot take it up in this form. Around 1900 it was clear: without new nitrogen fertiliser, harvests would soon no longer be enough for the growing world population.

**Fritz Haber** succeeded in synthesising ammonia from nitrogen and hydrogen in the laboratory in 1909. **Carl Bosch** turned it into an industrial process at BASF; the first plant started in Oppau in 1913. Both received the Nobel Prize for it (Haber 1918, Bosch 1931).

$$\text{N}_2(g) + 3\ \text{H}_2(g) \rightleftharpoons 2\ \text{NH}_3(g) \qquad \Delta_r H = -91.8\ \text{kJ/mol}$$

Today well over 100 million tonnes of ammonia are produced worldwide every year, most of it is turned into fertiliser. Without the process only part of today's population could be fed. The downsides: the process needs a lot of energy, the hydrogen mostly comes from natural gas (which produces CO₂), and too much fertiliser pollutes waters. Haber also played a leading role in the use of poison gas in the First World War.

The simulation shows which conditions are chosen and **why** – an application of Le Chatelier's principle, the law of mass action and reaction rate.

### Position of equilibrium: temperature and pressure

The reaction has two features that can be analysed with **Le Chatelier's principle**:

| Feature | Consequence | Favourable for ammonia |
|---|---|---|
| exothermic (ΔH < 0) | heating favours the reverse reaction, K_p gets smaller | **low** temperature |
| 4 gas particles → 2 gas particles | raising the pressure favours the side with fewer particles | **high** pressure |

In the **Position of equilibrium** view you see the amount fraction of NH₃ at equilibrium against temperature, for five pressures from 50 to 400 bar. All curves fall with temperature; the higher the pressure, the higher the curve. On the right a bar and a **particle view** with 40 particles show the composition of the equilibrium mixture.

The simulation calculates the equilibrium constant from ΔG = ΔH − T · ΔS with ΔS = −198.1 J/(mol·K):

$$K_p = e^{-\Delta G / (R T)}, \qquad K_p = \frac{p^2(\text{NH}_3)}{p(\text{N}_2) \cdot p^3(\text{H}_2)}$$

K_p has the unit bar⁻². At 25 °C ΔG = −32.7 kJ/mol and K_p ≈ 5 · 10⁵ bar⁻² – the equilibrium lies far to the right. Above about **190 °C** ΔG becomes positive, K_p < 1. At 450 °C K_p is only 1.9 · 10⁻⁴ bar⁻².

**Why does pressure help although K_p stays the same?** With the amount fractions x and the total pressure p:

$$\frac{x^2(\text{NH}_3)}{x(\text{N}_2) \cdot x^3(\text{H}_2)} = K_p \cdot p^2$$

If you double the pressure, the quotient of the fractions has to become four times as large: more ammonia in the gas.

| Condition (model) | NH₃ at equilibrium |
|---|---|
| 200 °C, 200 bar | 87 % |
| 400 °C, 200 bar | 46 % |
| 450 °C, 100 bar | 25 % |
| 450 °C, 200 bar | 36 % |
| 450 °C, 300 bar | 43 % |

**Ratio H₂ : N₂:** the largest ammonia fraction is obtained with the ratio of the equation, 3 : 1. An excess of one gas dilutes the product (at 450 °C and 200 bar: 1 : 1 → 25 %, 3 : 1 → 36 %, 5 : 1 → 32 %).

**Inert gas:** the synthesis gas also contains argon (from the air) and methane (from natural gas). They do not react but lower the partial pressures of the reactants. 10 % inert gas lowers the fraction from 36 % to 30 %.

### Compromise: position versus rate

From the equilibrium alone you would work at room temperature. But then the reaction practically does not take place: splitting the N≡N bond needs a high **activation energy**.

In the **Position versus rate** view two curves show:

- **dashed:** what would be possible at equilibrium (falls with temperature),
- **solid:** what has actually formed after a fixed **residence time** in the reactor.

At low temperature the solid curve is almost zero – the reaction is too slow. At high temperature the gas reaches equilibrium quickly, but it lies unfavourably. In between there is a **maximum**: the best temperature.

With 200 bar and 30 s residence time the optimum in the model is at about **470 °C**. The longer the gas stays in the reactor, the lower the optimum (5 s: 555 °C, 60 s: 444 °C). The industrial conditions of **400–500 °C** and **150–300 bar** are therefore a compromise:

- Temperature: as low as possible, but high enough for a useful rate.
- Pressure: as high as sensible; even higher pressure costs more energy for the compressors and needs thicker-walled, more expensive plants.

The rate model is simple: dx/dt = k(T) · (x_eq − x) with an Arrhenius constant k(T). The numbers are model values; the shape of the curves is right.

### The catalyst

Without a catalyst the reaction would hardly run even at 800 °C. Alwin Mittasch tested catalysts at BASF in thousands of experiments. To this day **iron** with small additions (promoters) such as aluminium oxide and potassium oxide is used. On the iron surface the N≡N bond is weakened and split; the activation energy drops sharply.

Switch off the catalyst in the "Position versus rate" view: the solid curve stays at zero. Important: **the dashed curve does not change.** A catalyst speeds up forward and reverse reactions equally and does not shift the equilibrium. It only makes sure it is reached faster – and therefore at a lower temperature, where it lies more favourably.

### The plant: recycle loop

Even under the best conditions only part of the gas reacts in one pass. That is why an ammonia plant works in a **loop**:

1. **Synthesis gas:** nitrogen from the air, hydrogen today mostly from natural gas (steam reforming: CH₄ + H₂O → CO + 3 H₂, the CO is converted further to CO₂).
2. **Compressor:** the gas is brought to 150–300 bar.
3. **Reactor:** several catalyst beds at 400–500 °C. The gas is cooled between the beds because the reaction releases heat.
4. **Cooler and separator:** ammonia becomes **liquid** (boiling point −33 °C at 1 bar; at high pressure it condenses at much higher temperatures) and is removed.
5. **Recycling:** the remaining N₂/H₂ mixture flows back into the reactor. A small part is **purged** so that argon and methane do not build up.

Removing the ammonia is again **Le Chatelier**: the product is taken away, and in the next pass another part reacts. In the **Plant and recycle loop** view you see the total conversion of nitrogen after 1, 2, 3, … passes. Without purging it approaches 100 %, with purging a limit just below.

The **heat of reaction** is used: about 2.7 GJ are released per tonne of ammonia. It preheats the incoming gas and raises steam.

### The industrial process: yield and energy

The **Industrial process** view shows the plant as a flow diagram: compressor, heat exchanger, preheater, reactor with catalyst beds, cooler with separator, and recycle. The chart below shows the temperatures in the heat exchanger.

**Yield.** The yield compares what forms with the most that could form. From 25 mol N₂ and 75 mol H₂ at most 50 mol NH₃ can form. If 12.5 mol form, the yield per pass is 12.5 mol / 50 mol = 25 %. With recycling almost all of the nitrogen is converted (about 94 % with 2 % purge).

**The reactor heats itself.** There is hardly any cooling in the reactor; the heat of reaction warms the gas. At 450 °C, 200 bar and 10 s residence time the gas enters at about 357 °C and leaves the reactor at about 543 °C. The temperature rise depends only on how much ammonia forms: the more reacts, the hotter it gets. With 25 s residence time the outlet temperature rises above 600 °C. This damages the iron catalyst (it "sinters"), and the equilibrium shifts back towards the reactants. That is why the catalyst is split into several beds with cooling **between** them.

**Countercurrent heat exchanger.** The hot gas from the reactor preheats the cold feed gas. In **countercurrent** the two gases flow in opposite directions. The cold gas then meets the hottest gas at its end, and the temperature difference stays roughly the same everywhere. So the cold gas can be heated almost to the inlet temperature of the hot gas. In **co-current** both flow in the same direction; both temperatures approach an average, and no more than half of the difference can be transferred.

**Autothermal.** If the heat of reaction is enough to bring the feed gas to the inlet temperature, the plant needs no heating. This is called **autothermal**. In countercurrent this is the case with the default values. In co-current almost 1 GJ per tonne of ammonia is missing and must be supplied by a preheater.

**Energy balance.** About 2.7 GJ of heat of reaction are released per tonne of ammonia. In countercurrent about 1.1 GJ of it raise steam (for turbines and compressors); the rest goes to the cooling water in the cooler. No energy is lost: heat of reaction + heating = steam + cooling.

### Limits of the simulation

- ΔH and ΔS are assumed to be independent of temperature, the gas ideal. The trends are right; the fractions at 400–500 °C are higher in the model than measured values.
- The rate follows a model approach with model activation energies (100 kJ/mol with, 230 kJ/mol without catalyst). Real reactors have temperature profiles along the catalyst beds.
- In the "Plant" view the gas at the reactor outlet contains more ammonia than in real plants (there often about 15–25 %).
- Costs, energy demand of the compressors and the production of hydrogen are not calculated.
- In the "Industrial process" view the reactor is a single bed without heat removal, the heat capacity of the gas is fixed (31 J/(mol·K)), and the heat exchanger transfers equally well everywhere. Real plants cool between the beds and so reach higher conversions.

## Try it out

- [Industrial conditions](?mode=lage&tc=450&pb=200): What percentage of ammonia does the gas contain at equilibrium? How many NH₃ particles do you see in the particle view?
- [Cold](?mode=lage&tc=250&pb=200): Compare with 450 °C. Why is 250 °C still not used?
- [Low pressure](?mode=lage&tc=450&pb=50): Raise the pressure step by step up to 400 bar.
- [Change the ratio](?mode=lage&tc=450&pb=200&ra=1): At which ratio H₂ : N₂ is the fraction largest?
- [Inert gas](?mode=lage&tc=450&pb=200&ig=10): What does argon in the feed do?
- [Best temperature](?mode=kompromiss&pb=200&vt=30): Change the residence time. Where does the maximum move?
- [Without catalyst](?mode=kompromiss&pb=200&vt=30&cat=0): What happens to the dashed curve, what to the solid one?
- [Plant](?mode=anlage&tc=450&pb=200&vt=30&pg=2): How many passes are needed for 90 % conversion?
- [Purge a lot](?mode=anlage&tc=450&pb=200&vt=30&pg=10): How does the limit change?
- [Industrial process](?mode=verfahren&tc=450&pb=200&vt=10&pg=2&gg=1&wt=3): Does the plant need a preheater? How hot does the gas get in the reactor?
- [Co-current](?mode=verfahren&tc=450&pb=200&vt=10&pg=2&gg=0&wt=3): Compare the temperature profiles in the heat exchanger with countercurrent.
- [Too hot](?mode=verfahren&tc=450&pb=200&vt=25&pg=2&gg=1&wt=3): The yield rises – but what happens to the catalyst?
- [Practice](?mode=ueben&qn=1): Fifteen kinds of task at basic and advanced level.

## Tasks

**1. Justify the conditions.** Use Le Chatelier's principle to explain at which temperature and pressure the ammonia yield is largest. [Load task](?mode=lage&tc=450&pb=200&_hide=1)

<details>
<summary>Solution</summary>

The reaction is exothermic: low temperature favours the forward reaction. 4 gas particles become 2: high pressure favours the side with fewer particles. So low temperature and high pressure.

</details>

**2. Compromise.** At 200 °C the gas at equilibrium would contain 87 % ammonia, at 450 °C only 36 %. Why is about 450 °C used anyway? [Load task](?mode=kompromiss&pb=200&vt=30&_hide=1)

<details>
<summary>Solution</summary>

At low temperature the reaction is too slow even with a catalyst; the equilibrium would not nearly be reached within the residence time. At 450 °C it is fast enough. A less favourable position is accepted in order to get a lot of ammonia in a short time.

</details>

**3. Catalyst.** A student says: "The iron catalyst increases the yield of ammonia." Comment. [Load task](?mode=kompromiss&pb=200&vt=30&cat=0&_hide=1)

<details>
<summary>Solution</summary>

A catalyst lowers the activation energy for forward and reverse reactions and does not shift the equilibrium; the equilibrium yield stays the same. But it makes the equilibrium be reached quickly and already at a lower temperature. In practice this gives more ammonia per unit of time – not more per equilibrium.

</details>

**4. Recycle loop.** 20 % of the nitrogen reacts per pass. The ammonia is removed and the remaining gas recycled. What percentage of the nitrogen has reacted after 5 passes? [Load task](?mode=anlage&tc=450&pb=200&vt=30&pg=0&_hide=1)

<details>
<summary>Solution</summary>

After each pass 80 % is left: after 5 passes 0.8⁵ = 0.328. Converted: 1 − 0.328 = 67.2 %.

</details>

**5. Calculating K_p (advanced level).** Calculate K_p at 500 °C (773 K) with ΔH = −91.8 kJ/mol and ΔS = −198.1 J/(mol·K). [Load task](?mode=lage&tc=500&pb=200&_hide=1)

<details>
<summary>Solution</summary>

ΔG = −91.8 kJ/mol + 773 K · 0.1981 kJ/(mol·K) = 61.3 kJ/mol. K_p = e^(−61 300 / (8.314 · 773)) = e^(−9.54) = 7.2 · 10⁻⁵ bar⁻².

</details>

**6. Amounts and heat (advanced level).** a) At least how much hydrogen is needed for 1 t of ammonia? b) How much heat is released? [Load task](?mode=ueben&qn=144&_hide=1)

<details>
<summary>Solution</summary>

a) n(NH₃) = 10⁶ g / 17.03 g/mol = 58 700 mol. 2 mol NH₃ need 3 mol H₂: n(H₂) = 88 100 mol, m(H₂) = 88 100 mol · 2.016 g/mol = 178 kg.
b) 45.9 kJ are released per mol NH₃: Q = 58 700 mol · 45.9 kJ/mol = 2.7 GJ.

</details>

**7. Countercurrent.** Explain why the feed gas is preheated in countercurrent rather than co-current. [Load task](?mode=verfahren&tc=450&pb=200&vt=10&pg=2&gg=0&wt=3&_hide=1)

<details>
<summary>Solution</summary>

In countercurrent the cold gas meets the hottest gas from the reactor at its outlet. The temperature difference is kept along the whole length, so the cold gas gets almost to the temperature of the hot gas. In co-current both temperatures approach an average; after that no more heat is transferred. In the simulation the plant needs a preheater in co-current (about 1 GJ per tonne), in countercurrent it does not.

</details>

**8. Yield.** 25 mol N₂ and 75 mol H₂ flow into the reactor. 12 mol NH₃ come out. Calculate the yield per pass. [Load task](?mode=ueben&qn=29&_hide=1)

<details>
<summary>Solution</summary>

At most 2 · 25 mol = 50 mol NH₃ are possible. Yield = 12 mol / 50 mol = 24 %.

</details>

**9. Temperature rise in the reactor (advanced level).** Without cooling, 14 mol NH₃ form from 100 mol of gas (ΔH = −45.9 kJ per mol NH₃, c_p = 31 J/(mol·K)). a) By how many kelvin does the gas warm up? b) Why is the catalyst split into several beds with cooling between them? [Load task](?mode=verfahren&tc=450&pb=200&vt=25&pg=2&gg=1&wt=3&_hide=1)

<details>
<summary>Solution</summary>

a) Q = 14 mol · 45.9 kJ/mol = 642.6 kJ. Heat capacity of the gas: 100 mol · 31 J/(mol·K) = 3.1 kJ/K. ΔT = 642.6 kJ / 3.1 kJ/K ≈ 207 K.
b) If the reaction continued, the temperature would rise above 600 °C. The iron catalyst would be damaged, and the equilibrium would shift towards the reactants (exothermic reaction). Cooling between the beds keeps the temperature in the favourable range, so more ammonia can form overall.

</details>

## Ideas for teaching

- **Start with the problem:** around 1900 nitrogen fertiliser came almost only from Chile saltpetre, and the deposits were limited. Students collect what is needed to make N₂ from the air usable.
- **Position first, then rate:** first let students find the ideal conditions in the "Position" view (cold, high pressure). Then show in the "Position versus rate" view why that is not enough. The compromise follows naturally.
- **Use the particle view:** students count NH₃ particles under different conditions and use the particle number to explain why pressure helps.
- **Misconception about the catalyst:** switch off the catalyst to show that the dashed curve stays the same.
- **Evaluation:** compare benefits (food) and consequences (energy, CO₂, over-fertilisation); outlook on "green" hydrogen from electrolysis. Haber's role in the First World War can also be discussed.
- **Further:** Le Chatelier's principle, chemical equilibrium, reaction rate and catalysis, the contact process for sulfuric acid (also a compromise).
