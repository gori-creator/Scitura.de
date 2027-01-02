---
description: Interactive catalysis – decompose hydrogen peroxide with manganese dioxide, iodide and potato, energy diagram with and without catalyst, catalytic converter with light-off temperature and lead poisoning, enzymes with optimum and inhibitor, esterification at equilibrium.
---

## What is it about?

Hydrogen peroxide solution from the pharmacy keeps for weeks. Add a spatula tip of **manganese dioxide** (MnO₂) and it foams up, and a glowing splint bursts into flame in the gas: oxygen is formed.

$$
2\,\text{H}_2\text{O}_2 \rightarrow 2\,\text{H}_2\text{O} + \text{O}_2 \qquad \Delta_r H = -196.0\,\tfrac{\text{kJ}}{\text{mol}}
$$

After the experiment the manganese dioxide is filtered off, dried and weighed: its mass is the same as before. Added to fresh hydrogen peroxide solution, it makes it foam just as strongly. A **catalyst** speeds up a reaction and is present unchanged at the end.

### What a catalyst does

- It **speeds up** both the forward and the back reaction.
- It is **not used up**, but it takes part in the reaction: it forms an **intermediate** with the reactants and is formed again in the last step.
- It does **not** change how much product forms, nor the enthalpy of reaction.

5 mL of hydrogen peroxide solution (3 %) always give about 53 mL of oxygen, whether with manganese dioxide, iodide or potato. Only the time differs.

### A different route, a lower hill

A catalyst opens a **different reaction route** whose highest transition state is lower. With iodide ions the decomposition runs in two steps:

$$
\begin{aligned}
\text{H}_2\text{O}_2 + \text{I}^- &\rightarrow \text{H}_2\text{O} + \text{IO}^- \\
\text{H}_2\text{O}_2 + \text{IO}^- &\rightarrow \text{H}_2\text{O} + \text{O}_2 + \text{I}^-
\end{aligned}
$$

Adding both steps, I⁻ and IO⁻ cancel and the overall equation remains. In the energy diagram the catalysed route has two smaller hills with a valley between them (the intermediate). Start and end are at the same height as without the catalyst.

| Route | $E_A$ in kJ/mol | faster at 20 °C by a factor of |
|---|---|---|
| no catalyst | 75 | – |
| with iodide | 56 | $e^{19\,000/(8.314 \cdot 293.15)} \approx 2.4 \cdot 10^3$ |
| with catalase | 23 | $\approx 1.8 \cdot 10^9$ |

The factor follows from the Arrhenius equation if the pre-exponential factor stays the same: $\tfrac{k_{\text{cat}}}{k} = e^{\Delta E_A/(R T)}$.

### Homogeneous, heterogeneous, biocatalysis

- **Homogeneous catalysis:** catalyst and reactants are in the same phase, e.g. iodide ions in the hydrogen peroxide solution, or acid in esterification.
- **Heterogeneous catalysis:** the catalyst is a solid and the reaction happens at its **surface**: manganese dioxide, platinum in the catalytic converter, iron in ammonia synthesis. The finer it is divided, the more active sites.
- **Biocatalysis:** enzymes are proteins that catalyse a reaction in their **active site**. Catalase in potatoes or liver decomposes hydrogen peroxide, which forms as a by-product in cells.

### The catalytic converter

The honeycomb of a car's catalytic converter carries finely divided platinum and rhodium particles. They convert toxic carbon monoxide and nitrogen oxides:

$$
2\,\text{CO} + \text{O}_2 \rightarrow 2\,\text{CO}_2 \qquad 2\,\text{NO} + 2\,\text{CO} \rightarrow \text{N}_2 + 2\,\text{CO}_2
$$

The particles are **adsorbed** on the surface, react there and leave again as CO₂. Below about 250 °C the converter is still too cold; then the conversion rises steeply (**light-off temperature**). Without a catalyst more than 600 °C would be needed. Lead from leaded petrol occupies the active sites permanently: it is a **catalyst poison**.

### Enzymes: optimum and saturation

Enzymes work in a narrow range of temperature and pH:

- Up to the **temperature optimum** (about 44 °C in the model) they get faster as the temperature rises. Above it they lose their three-dimensional structure (**denaturation**), the active site no longer fits and the rate collapses.
- pH values far from the optimum also destroy the structure.
- With a lot of substrate all active sites are occupied: the rate approaches a maximum $v_{\max}$ (**saturation**). The **Michaelis–Menten equation** describes this:

$$
v = v_{\max} \cdot \frac{[\text{S}]}{K_M + [\text{S}]}
$$

At $[\text{S}] = K_M$, $v = \tfrac{1}{2} v_{\max}$; at $[\text{S}] = 3 K_M$, $v = \tfrac{3}{4} v_{\max}$. A **competitive inhibitor** occupies the active site without reacting. It slows the enzyme down, but a lot of substrate pushes it out.

### Catalyst and equilibrium

In the esterification of acetic acid with ethanol, sulfuric acid acts as the catalyst. It speeds up forward and back reaction by **the same factor**. Equilibrium is reached sooner, but its position stays the same: with $K = 4$ and 1 mol of each reactant,

$$
\frac{x^2}{(1-x)^2} = 4 \;\Rightarrow\; x = \tfrac{2}{3}\,\text{mol of ester}
$$

– with and without catalyst. More ester can only be obtained through the equilibrium itself, e.g. with an excess of ethanol.

## How to use it

- **Experiment:** choose catalyst, amount, temperature and volume of solution; optionally a comparison run B. "Start" runs the experiment in time-lapse; the slider "Time since the start" jumps to any moment. On the left flask, gas syringe, splint, balance (manganese dioxide) and particle zoom; on the right the volume–time curve. "Second portion" shows the run with the same catalyst portion once more.
- **Energy diagram:** choose reaction and temperature. On the right steps, a table of activation energies, the speed-up factor and the energy distribution with both $E_A$.
- **Surface:** set exhaust temperature, share of sites blocked by lead and size of the platinum surface.
- **Enzyme:** set substrate concentration, temperature, pH and (advanced) an inhibitor.
- **Equilibrium:** choose the amount of ethanol and the point in time.
- **Basic** shows fewer numbers; **advanced** shows all calculations. **Practice:** 12 tasks, the first six basic, the others advanced.

## Limits of the model

- The activation energies 75, 56 and 23 kJ/mol are rounded textbook values; for manganese dioxide and platinum there is no single value, so model values are used. Rate constants are model values so that the experiment takes seconds to minutes. The decomposition is treated as first order.
- Heat of reaction and foaming are ignored; the temperature is fixed.
- Surface: equivalent sites; the catalytic converter as a tube with fixed residence time.
- Enzyme: Michaelis–Menten, denaturation as a two-state model, pH curve as a bell curve; all values for catalase are model values.
- Equilibrium: $K = 4$ (textbook value), volume taken as constant, rate constants are model values.

## Try it

1. Manganese dioxide, then no catalyst: what happens to the final volume? [Load example](?mode=versuch&cat=mno2&amt=1&T=20&vol=5&cmp=none&sec=0)
2. Catalase against iodide: which curve is steeper? [Load example](?mode=versuch&cat=katalase&amt=1&T=20&vol=5&cmp=ki&sec=0)
3. Energy diagram with iodide: point out the intermediate. [Load example](?mode=energie&pa=iodid&Te=20)
4. Catalytic converter with 90 % lead: how far does the light-off temperature shift? [Load example](?mode=oberflaeche&Ts=275&poi=90&sit=mittel)
5. Compare the enzyme at 44 °C and at 60 °C. [Load example](?mode=enzym&S=100&Tz=44&ph=7&inh=0)
6. Esterification: when is equilibrium reached, with and without acid? [Load example](?mode=gleichgewicht&alc=1&tq=120)

## Tasks

### Task 1: Is the catalyst used up?

After the decomposition, add a second portion of hydrogen peroxide to the same manganese dioxide. What do you expect for the curve, and what does the balance show? [Load task](?mode=versuch&cat=mno2&amt=1&T=20&vol=5&cmp=aus&sec=0&_hide=1)

<details>
<summary>Show solution</summary>

The second portion decomposes just as fast (half-life 23 s); the curves lie on top of each other. The balance shows 0.20 g before and after. The manganese dioxide is not used up. [Show in the simulation](?mode=versuch&cat=mno2&amt=1&T=20&vol=5&cmp=aus&sec=1)

</details>

### Task 2: Volume of oxygen

Calculate the volume of oxygen from 5 mL of hydrogen peroxide solution ($w = 3\,\%$, $\rho = 1.0\,\tfrac{\text{g}}{\text{mL}}$) at 20 °C ($V_m = 24.06\,\tfrac{\text{L}}{\text{mol}}$). Does another catalyst change the result? [Load task](?mode=versuch&lvl=vertieft&cat=ki&amt=1&T=20&vol=5&cmp=aus&nums=0&_hide=1)

<details>
<summary>Show solution</summary>

$m(\text{H}_2\text{O}_2) = 5\,\text{g} \cdot 0.03 = 0.15\,\text{g}$; $n = 0.15 / 34.01\,\text{mol} = 4.41\,\text{mmol}$; $n(\text{O}_2) = 2.205\,\text{mmol}$; $V = 2.205\,\text{mmol} \cdot 24.06\,\tfrac{\text{L}}{\text{mol}} = 53.0\,\text{mL}$. Every catalyst gives the same volume, just at different speeds. [Show in the simulation](?mode=versuch&lvl=vertieft&cat=ki&amt=1&T=20&vol=5&cmp=mno2&nums=1)

</details>

### Task 3: Reading the energy diagram

Read off $E_A$ with and without catalyst and $\Delta_r H$ in the energy diagram with iodide. Which quantity does the catalyst not change? [Load task](?mode=energie&lvl=vertieft&pa=iodid&Te=20&nums=1)

<details>
<summary>Show solution</summary>

$E_A = 75\,\tfrac{\text{kJ}}{\text{mol}}$ without, $56\,\tfrac{\text{kJ}}{\text{mol}}$ with iodide; $\Delta_r H = -196\,\tfrac{\text{kJ}}{\text{mol}}$ in both cases. Reactants and products are the same, so the enthalpy of reaction is too. [Show in the simulation](?mode=energie&lvl=vertieft&pa=iodid&Te=20&nums=1)

</details>

### Task 4: Homogeneous or heterogeneous?

Classify: manganese dioxide in H₂O₂ solution, iodide ions in H₂O₂ solution, platinum in exhaust gas, sulfuric acid in esterification, catalase. [Load task](?mode=versuch&cat=ki&amt=1&T=20&vol=5&cmp=mno2&_hide=1)

<details>
<summary>Show solution</summary>

Heterogeneous: manganese dioxide, platinum (solid, reaction at the surface). Homogeneous: iodide, sulfuric acid (dissolved like the reactants). Biocatalysis: catalase. [Show in the simulation](?mode=oberflaeche&Ts=300&poi=0&sit=mittel)

</details>

### Task 5: Enzyme too warm

A student says: "If I warm the potato to 70 °C, it decomposes the hydrogen peroxide even faster." Check in the "Enzyme" view. [Load task](?mode=enzym&S=100&Tz=70&ph=7&inh=0)

<details>
<summary>Show solution</summary>

Wrong. Up to about 44 °C the rate rises; above that the enzymes are denatured. At 70 °C almost all are destroyed and the rate is close to zero. The particle picture shows the destroyed enzymes without an active site. [Show in the simulation](?mode=enzym&S=100&Tz=44&ph=7&inh=0)

</details>

### Task 6: Catalytic converter

At what temperature does the catalytic converter reach 50 % conversion, and how does this change if lead blocks 90 % of the sites? [Load task](?mode=oberflaeche&lvl=vertieft&Ts=250&poi=0&sit=mittel&nums=0&_hide=1)

<details>
<summary>Show solution</summary>

Without lead it lights off at about 252 °C; without catalyst only at about 625 °C. With 90 % of the sites blocked the light-off temperature rises to about 311 °C; in cold city traffic a lot of CO remains in the exhaust. [Show in the simulation](?mode=oberflaeche&lvl=vertieft&Ts=300&poi=90&sit=mittel&nums=1)

</details>

### Task 7: Speed-up factor (advanced)

By what factor does iodide speed up the decomposition at 20 °C ($E_A$ falls from 75 to $56\,\tfrac{\text{kJ}}{\text{mol}}$) if the pre-exponential factor stays the same? How large is the factor at 60 °C? [Load task](?mode=energie&lvl=vertieft&pa=iodid&Te=20&nums=0&_hide=1)

<details>
<summary>Show solution</summary>

20 °C: $e^{19\,000/(8.314 \cdot 293.15)} = e^{7.80} \approx 2.4 \cdot 10^3$. 60 °C: $e^{19\,000/(8.314 \cdot 333.15)} = e^{6.86} \approx 9.5 \cdot 10^2$. At higher temperature the catalyst helps less, because more particles have enough energy anyway. [Show in the simulation](?mode=energie&lvl=vertieft&pa=iodid&Te=60&nums=1)

</details>

### Task 8: Michaelis–Menten (advanced)

For catalase in the model, $K_M = 25\,\tfrac{\text{mmol}}{\text{L}}$. What fraction of $v_{\max}$ does the enzyme reach at $75\,\tfrac{\text{mmol}}{\text{L}}$? What does a competitive inhibitor with $[\text{I}]/K_i = 2$ change? [Load task](?mode=enzym&lvl=vertieft&S=75&Tz=20&ph=7&inh=0&nums=0&_hide=1)

<details>
<summary>Show solution</summary>

$v / v_{\max} = 75 / (25 + 75) = 0.75$. With inhibitor, $K_M$ acts three times as large: $75 / (75 + 75) = 0.50$. With very much substrate the enzyme still reaches $v_{\max}$. [Show in the simulation](?mode=enzym&lvl=vertieft&S=75&Tz=20&ph=7&inh=1&nums=1)

</details>

### Task 9: Catalyst and equilibrium (advanced)

1 mol of acetic acid and 1 mol of ethanol react ($K = 4$). Calculate the amount of ester at equilibrium. How do sulfuric acid and an excess of 2 mol of ethanol change the result? [Load task](?mode=gleichgewicht&lvl=vertieft&alc=1&tq=120&nums=0&_hide=1)

<details>
<summary>Show solution</summary>

$x^2 / (1 - x)^2 = 4 \Rightarrow x = 2/3\,\text{mol} \approx 0.67\,\text{mol}$, with and without acid. The acid only shortens the time to 95 % of equilibrium from about 650 to about 110 min. With 2 mol of ethanol: $x^2 / ((1-x)(2-x)) = 4 \Rightarrow x \approx 0.85\,\text{mol}$. [Show in the simulation](?mode=gleichgewicht&lvl=vertieft&alc=2&tq=300&nums=1)

</details>

### Task 10: Steps (advanced)

Add the two steps of iodide catalysis. Which particles cancel? Which is the catalyst, which the intermediate? [Load task](?mode=energie&lvl=vertieft&pa=iodid&Te=20&nums=1&_hide=1)

<details>
<summary>Show solution</summary>

$2\,\text{H}_2\text{O}_2 + \text{I}^- + \text{IO}^- \rightarrow 2\,\text{H}_2\text{O} + \text{O}_2 + \text{IO}^- + \text{I}^-$; I⁻ and IO⁻ appear on both sides and cancel. I⁻ is the catalyst (used at the start, formed again at the end), IO⁻ the intermediate (formed and used up again). [Show in the simulation](?mode=energie&lvl=vertieft&pa=iodid&Te=20&nums=1)

</details>

More tasks with changing numbers: [Practice](?mode=ueben&qn=1)

## Curriculum

In many curricula catalysts already appear in lower secondary school (energy diagram, catalytic converter, enzymes) and are revisited at upper secondary level with reaction kinetics, equilibrium and industrial processes. Depending on the curriculum this includes:

- a catalyst lowers the activation energy, is not used up and does not change the enthalpy of reaction
- decomposition of hydrogen peroxide as a school experiment, test for oxygen
- homogeneous, heterogeneous and biocatalysis; catalytic converter, catalyst poisons
- enzymes: temperature and pH optimum, substrate specificity, inhibition
- catalyst and chemical equilibrium, industrial processes (Haber–Bosch, contact process)

## Ideas for teaching

- **Real experiment and simulation together:** hydrogen peroxide solution (3 %) with manganese dioxide, potassium iodide solution and a piece of raw potato; collect the gas in a gas syringe, glowing splint test. Then compare the half-lives in the simulation.
- **Safety:** goggles; only dilute hydrogen peroxide solution, never close the flask without a gas syringe. Risk assessment according to the school's current rules.
- **Prediction:** before starting, have students estimate how much oxygen forms with twice the amount of manganese dioxide.
- **Typical misconceptions:**
  - "The catalyst is used up." – The balance and the second portion show the opposite.
  - "The catalyst does not take part in the reaction." – It forms intermediates (IO⁻, adsorbed particles) and is formed again.
  - "A catalyst gives more product." – The final volume is always 53 mL.
  - "The catalyst supplies energy." – Reactants and products are at the same height in the energy diagram; only the hill becomes lower.
  - "A catalyst shifts the equilibrium." – Both directions are sped up equally.
  - "Enzymes get faster and faster the warmer it is." – Above the optimum they are destroyed.
- **Further topics:** collision theory and activation energy, reaction rate, chemical equilibrium, Haber–Bosch process.
