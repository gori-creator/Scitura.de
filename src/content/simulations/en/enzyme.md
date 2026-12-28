---
description: Enzymes to try out – lock-and-key model and induced fit, effect of temperature, pH and amount of substrate, competitive and non-competitive inhibition, an experiment on breaking down starch with the iodine test, and tasks.
---

## What is it about?

**Enzymes** are biological catalysts. Most of them are **proteins**, long chains of amino acids folded into a particular three-dimensional shape. They speed up reactions in living things and are **not used up**. Why a reaction is faster with a catalyst is shown in the simulation on catalysis with its energy diagram. Here the focus is on the enzyme itself.

### Lock and key

The substance an enzyme converts is called the **substrate**. It binds in a pocket of the enzyme, the **active site**. The sequence is always the same:

$$\text{E} + \text{S} \rightleftharpoons \text{ES} \rightarrow \text{E} + \text{P}$$

Enzyme (E) and substrate (S) form the **enzyme–substrate complex** (ES). The product (P) forms in it. It leaves, and the enzyme is free again.

- **Substrate specificity:** an enzyme only converts certain substances. Lactase splits milk sugar but not table sugar.
- **Reaction specificity:** an enzyme only speeds up one particular reaction of its substrate.

Lock and key are rigid, enzymes are not. During binding the active site closes around the substrate. This is called **induced fit**.

### Temperature

The warmer it is, the faster the particles move and the more often enzyme and substrate meet with enough energy. A rule of thumb (**Q₁₀ rule**) says that 10 °C more makes the reaction about two to three times as fast. The simulation uses a factor of 2.

If it gets too hot, enzymes lose their folding: they **denature**. The chain of amino acids stays whole, but the matching active site is gone. The same happens to the proteins in egg white when an egg sets.

| | Cold | Heat |
|---|---|---|
| What happens? | particles become slow | folding is lost |
| Enzyme intact? | yes | no |
| Back at 30 °C | works normally again | usually no longer works |

### pH

The pH changes charges in the enzyme. Far from the optimum the substrate binds less well, and the enzyme may even lose its folding. Every enzyme has its own **pH optimum** (approximate values):

| Enzyme | Place | pH optimum | splits |
|---|---|---|---|
| salivary amylase | mouth | about 6.8 | starch |
| pepsin | stomach | about 2 | proteins |
| trypsin | small intestine | about 8 | proteins |

### Amount of substrate

With little substrate many active sites are free, so more substrate makes the reaction clearly faster. With a lot of substrate almost all sites are occupied: the curve levels off and approaches the **maximum rate** $v_\text{max}$. This is called **saturation**. More enzyme raises the upper limit.

### Advanced: Michaelis–Menten and inhibition

$$v = v_\text{max} \cdot \frac{S}{K_M + S}$$

The **Michaelis constant** $K_M$ is the substrate concentration at which half the maximum rate is reached. A small value means that half the sites are occupied even at a low concentration.

| Inhibition | Where does the inhibitor bind? | $v_\text{max}$ | $K_M$ | Does a lot of substrate help? |
|---|---|---|---|---|
| competitive | in the active site | stays the same | increases | yes, it displaces the inhibitor |
| non-competitive | at a different site | decreases | stays the same | no |

Both types shown here are **reversible**: the inhibitor also leaves again.

## How to use it

- **Lock and key:** drag the substrate into the active site, tap a step or choose “Move substrate in”. The switch “Show induced fit” changes the model.
- **Temperature and pH:** drag in the graph or use the slider. “Before, for 10 minutes” cools or heats the solution before the measurement.
- **Amount of substrate and inhibition:** drag in the graph. The particle picture shows how many sites are occupied.
- **Breaking down starch:** set the conditions, “Start experiment” and read from which sample on the iodine solution stays yellow-brown. Finished measurements are collected in the list (on wide screens).
- **Practice:** tasks on two levels.

## Limits of the model

- **Colours and shapes are a model.** A real enzyme is much larger than a sugar particle, and the units of the sugars are not spheres or hexagons.
- The temperature curve belongs to a **model enzyme** with an optimum at about 48 °C and a fixed exposure time. In reality denaturation also depends on the duration, and the optimum differs from enzyme to enzyme. The experiment uses the same curve.
- The pH curves are simplified and equally wide. The pH values in the body vary, in the stomach for example after a meal.
- $K_M$ = 2 mmol/L, the inhibition constant 1 mmol/L and the 8 minutes in the experiment at 20 °C are model values.
- The model has no inhibition by the product and no enzymes with several cooperating sites.
- The samples drip onto a cold plate. In a hot solution the blue colour disappears even without an enzyme.

## Try it out

1. Bring all three sugars to the lactase one after the other. Which one fits? [Load example](?mode=modell&sub=lactose&ab=0)
2. Let the enzyme work several times. What does the counter tell you about whether it is used up? [Load example](?mode=modell&sub=lactose&ip=0&ab=65)
3. Find the temperature at which the model enzyme works fastest. [Load example](?mode=temp&T=30)
4. What does salivary amylase do in the stomach? [Load example](?mode=ph&enz=amylase&pH=6.8)
5. Increase the substrate from 0 to 20 mmol/L. From when on does more hardly help? [Load example](?mode=menge&S=0&E=10)

## Tasks

### Task 1: Does the sugar fit?

Malt sugar consists of two identical units. Compare it with the pocket of lactase and predict what happens. [Load task](?mode=modell&sub=maltose&ab=0&_hide=1)

<details>
<summary>Show solution</summary>

It does not fit. The left part of the pocket has a different shape from the left unit. The sugar bumps against it and drifts away unchanged. This is substrate specificity.

</details>

### Task 2: It was too hot

An enzyme solution was kept at 80 °C for 10 minutes and is then measured at 30 °C. A second one was in iced water before. Compare. [Load task](?mode=temp&T=30&vor=heiss&_hide=1)

<details>
<summary>Show solution</summary>

After 80 °C the enzyme hardly works at all: it is denatured, and the folding does not come back on cooling. After the iced water it works normally again, because cold only slows the particles down.

</details>

### Task 3: Calculating with the rule of thumb

At 10 °C an enzyme converts 6 mg of substrate per minute. About how much is it at 30 °C if the rate doubles every 10 °C? Does this also hold for 90 °C?

<details>
<summary>Show solution</summary>

20 °C more means doubling twice: 6 mg · 4 = 24 mg. The calculation does not hold for 90 °C, because most enzymes are denatured then.

</details>

### Task 4: Pepsin in the small intestine

The food passes from the stomach (pH about 2) into the small intestine (pH about 8). What does this mean for pepsin and for trypsin? [Load task](?mode=ph&enz=pepsin&pH=8&_hide=1)

<details>
<summary>Show solution</summary>

Pepsin practically stops working at pH 8, its optimum is at about pH 2. Trypsin has its optimum there and goes on splitting the proteins.

</details>

### Task 5: Measuring starch

At 20 °C it takes 8 minutes until the iodine sample stays yellow-brown. Predict the time at 30 °C and measure it. [Load task](?mode=versuch&T=30&pH=6.8&takt=60&zeit=0&_hide=1)

<details>
<summary>Show solution</summary>

About 4 minutes. 10 °C more doubles the rate, so the time is halved.

</details>

### Task 6: Interpreting the curve (advanced)

What percentage of $v_\text{max}$ does the enzyme with $K_M$ = 2 mmol/L reach at S = 6 mmol/L? Why does it never reach exactly 100%? [Load task](?mode=menge&S=6&E=10&_hide=1)

<details>
<summary>Show solution</summary>

$6 \div (2 + 6) = 0.75$, so 75%. There are always moments when a site is free, because a product has just left and no new substrate has arrived yet. With more substrate they get shorter, but never zero.

</details>

### Task 7: Which inhibition? (advanced)

At S = 18 mmol/L an inhibitor (1 mmol/L) lowers the rate from 90% to 45%. More substrate does not help. Which type of inhibition is it? [Load task](?mode=hemm&art=nicht&I=1&S=18&_hide=1)

<details>
<summary>Show solution</summary>

Non-competitive inhibition. $v_\text{max}$ is halved, $K_M$ stays the same. With competitive inhibition it would still be 81.8% here, because a lot of substrate displaces the inhibitor almost completely.

</details>

## Ideas for lessons

- **Real experiment and simulation together:** starch solution with purchased amylase in a water bath, one drop per minute onto the spot plate with iodine solution. Measure times at different temperatures and compare with the simulation.
- **Safety:** wear safety goggles. Iodine solution stains and must not go down the drain. Use packaged amylase instead of saliva and do not inhale enzyme powder.
- **Typical misconceptions:**
  - “Enzymes are used up.” – The counter shows that one enzyme works again and again.
  - “Cold destroys enzymes.” – It only slows them down.
  - “Denaturing means falling apart.” – The chain stays whole, only the folding is lost.
  - “All enzymes work best at pH 7.” – Pepsin has its optimum at about pH 2.
  - “More substrate always helps.” – Once all sites are occupied, only more enzyme helps.
- **Further topics:** digestion, lactose intolerance (little lactase in the small intestine), detergents with enzymes, regulation of metabolism.
