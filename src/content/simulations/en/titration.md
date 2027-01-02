---
description: "Carry out an acid–base titration yourself: burette, pH meter and particle lens, the titration curve builds up point by point. Read off the equivalence point, half-equivalence point and pKa, choose an indicator, polyprotic acids and practice tasks."
---

## What is it about?

A **titration** determines the unknown concentration of an acid or base. An exactly measured volume of the **sample** is placed in a beaker, and a solution of known concentration, the **titrant**, is added from a **burette**. For an acid you use sodium hydroxide solution, for a base hydrochloric acid. The pH is measured throughout. Plotting it against the volume added gives the **titration curve**.

### Neutralisation

With every addition the hydroxide ions of the sodium hydroxide solution react with the acid:

$$
\text{HA} + \text{OH}^- \longrightarrow \text{A}^- + \text{H}_2\text{O}
$$

For hydrochloric acid, HA is really the oxonium ion: $\text{H}_3\text{O}^+ + \text{OH}^- \to 2\,\text{H}_2\text{O}$. With acetic acid the acetic acid molecule itself reacts: $\text{CH}_3\text{COOH} + \text{OH}^- \to \text{CH}_3\text{COO}^- + \text{H}_2\text{O}$.

### The equivalence point

At the **equivalence point** (EP) exactly as much titrant has been added as there was acid – the same number of particles, i.e. the same **amount of substance**:

$$
n(\text{acid}) = n(\text{OH}^-) \quad\Longrightarrow\quad c(\text{sample}) \cdot V(\text{sample}) = c(\text{titrant}) \cdot V(\text{EP})
$$

This gives the unknown concentration:

$$
c(\text{sample}) = \frac{c(\text{titrant}) \cdot V(\text{EP})}{V(\text{sample})}
$$

For a diprotic acid such as oxalic acid you need twice as much sodium hydroxide up to the last equivalence point; then there is an extra factor 2 in the denominator.

At the equivalence point the curve is **steepest**: a single drop changes the pH by several units. This **jump** is what you look for in a titration.

### Strong and weak acids

| | hydrochloric acid (strong) | acetic acid (weak) |
|---|---|---|
| start pH at 0.1 mol/L | 1.0 | 2.9 |
| before the EP | flat, steep only just before the EP | first a rise, then a flat **buffer region** |
| volume at the EP | 20 mL | **20 mL – the same!** |
| pH at the EP | 7 | 8.7 |
| jump | large (about pH 4 to 10) | smaller (about pH 7 to 10) |

The weak acid needs **just as much** sodium hydroxide as the strong one, because in the end every molecule gives up its proton. Only the start pH, the shape of the curve and the pH at the equivalence point differ.

### Why is the pH at the equivalence point not always 7?

At the equivalence point of acetic acid the beaker contains sodium ions and **acetate ions**. Acetate is the conjugate base of acetic acid and takes a few protons from water:

$$
\text{CH}_3\text{COO}^- + \text{H}_2\text{O} \rightleftharpoons \text{CH}_3\text{COOH} + \text{OH}^-
$$

The solution is therefore slightly **basic** (pH 8.7). Conversely, when ammonia is titrated with hydrochloric acid, the solution at the equivalence point is slightly **acidic** (pH 5.3) because ammonium ions are present. Only for a strong acid with a strong base is the equivalence point at the **neutral point**, pH 7.

### Half-equivalence point: pH = pKa

After half of the equivalence volume, exactly half of the acetic acid has been converted into acetate: $c(\text{HA}) = c(\text{A}^-)$. The **Henderson–Hasselbalch equation**

$$
\text{pH} = \text{p}K_\text{a} + \lg \frac{c(\text{A}^-)}{c(\text{HA})}
$$

then gives $\text{pH} = \text{p}K_\text{a} + \lg 1 = \text{p}K_\text{a}$. This is how you find the **pKa of an unknown acid**: find the equivalence point, halve the volume, read off the pH. Around the half-equivalence point (about pKa ± 1) the curve is flat – here the solution acts as a **buffer**.

### School approximations

| point | strong acid | weak acid |
|---|---|---|
| start | $\text{pH} = -\lg c$ | $\text{pH} = \tfrac12\,(\text{p}K_\text{a} - \lg c)$ |
| half-equivalence point | – | $\text{pH} = \text{p}K_\text{a}$ |
| equivalence point | $\text{pH} = 7$ | $\text{pOH} = \tfrac12\,(\text{p}K_\text{b} - \lg c(\text{A}^-))$ |
| after the EP | $\text{pH} = 14 + \lg c(\text{OH}^-)_\text{excess}$ | the same |

The formula for weak acids assumes that only a small part of the acid is protolysed (degree of protolysis below about 5 %). In very dilute solutions this no longer holds – in the view “Analyse the curve” with “Compare school approximations” you can see when the approximation fails. The simulation itself calculates **without approximations** from the charge balance of the solution.

### Adding water

If you add water to the beaker before the titration, the **amount** of acid does not change. The equivalence point therefore stays at the same volume. The start pH rises a little, and the jump gets smaller because everything is more dilute.

### Indicators

An **indicator** is itself a weak acid whose acidic form HInd has a different colour from its basic form Ind⁻. The colour changes when $\text{pH} \approx \text{p}K_\text{a}(\text{HInd})$; the **colour-change range** extends about one pH unit on either side.

An indicator is **suitable** if its colour-change range lies in the steep jump around the equivalence point:

- Hydrochloric acid with sodium hydroxide (EP pH 7, large jump): bromothymol blue, but also methyl red or phenolphthalein.
- Acetic acid with sodium hydroxide (EP pH 8.7): **phenolphthalein**. Methyl orange changes after barely 1 mL – a huge titration error.
- Ammonia with hydrochloric acid (EP pH 5.3): **methyl red**.

So the indicator does **not change exactly at the equivalence point**, but where the pH reaches its pKa. If that lies in the jump, the difference is only a fraction of a drop.

### Polyprotic acids and carbonate

Phosphoric acid $\text{H}_3\text{PO}_4$ gives up its three protons one after another (pKa 2.16; 7.21; 12.32). You see **two jumps**: at $V(\text{EP})$ and at $2\,V(\text{EP})$. The third proton is too weakly acidic – there is no jump. With **oxalic acid** the two pKa values (1.25 and 3.81) are so close that only one jump appears after both protons. **Sodium carbonate** (soda) takes up two protons one after the other from hydrochloric acid: $\text{CO}_3^{2-} \to \text{HCO}_3^- \to \text{H}_2\text{CO}_3$ (pH about 8.3 and 3.9). The distribution diagram below the curve shows which particles are predominant.

### Limits of the model

- Concentrations are used instead of activities. From about 0.1 mol/L real readings differ slightly.
- All values apply at 25 °C.
- Carbon dioxide from the air is not taken into account. Real sodium hydroxide solution always contains some carbonate, which distorts titrations with phenolphthalein.
- The particle lens shows **ratios**, not real numbers of particles. H₃O⁺ and OH⁻ ions are usually far rarer than drawn; their number is only hinted (one more particle per pH unit).
- The indicator colour is a mixture of the colours of both forms; the indicator's own colour intensity and concentration are not taken into account.

## Try it out

- [Acetic acid with sodium hydroxide](?mode=labor&s=acetic&cs=0.1&vs=20&ct=0.1&v=0&ind=phenolphthalein&lens=1): add 2 mL at a time, and drop by drop shortly before 20 mL. When does the solution turn pink?
- [Hydrochloric acid just before the equivalence point](?mode=labor&s=hcl&cs=0.1&vs=20&ct=0.1&v=19.5&ind=bromothymol-blue): how many drops are needed until the colour changes?
- [Ammonia with hydrochloric acid](?mode=labor&s=nh3&cs=0.1&vs=20&ct=0.1&v=10&ind=methyl-red): here the pH falls. Which particles do you see in the lens?
- [Vinegar from the shop](?mode=labor&s=acetic&cs=0.083&vs=10&ct=0.1&v=0&aq=40&ind=phenolphthalein&lens=0&sc=1): the vinegar was diluted 1 : 10, 10 mL of it are in the beaker. Find the acid content.
- [pH at the equivalence point](?mode=kurve&s=acetic&cs=0.1&vs=20&ct=0.1): why is the equivalence point above the neutral point?
- [Guess first](?mode=kurve&s=formic&cs=0.075&vs=20&ct=0.1&gs=1&gv=10): drag the line to where you expect the equivalence point, then reveal.
- [Steepest point](?mode=kurve&s=hcl&cs=0.1&vs=20&ct=0.1&dv=1): the slope dpH/dV has its maximum at the equivalence point.
- [School approximations at 0.001 mol/L](?mode=kurve&s=acetic&cs=0.001&vs=20&ct=0.001&ap=1): where does the approximation fail?
- [Dilute with water](?mode=kurve&s=acetic&cs=0.1&vs=20&ct=0.1&aq=80): change the amount of water. What stays the same?
- [Wrong indicator](?mode=indikator&s=acetic&cs=0.1&vs=20&ct=0.1&v=8&ind=methyl-orange) and [suitable indicator](?mode=indikator&s=acetic&cs=0.1&vs=20&ct=0.1&v=20&ind=phenolphthalein): how large is the titration error?
- [Strong vs weak](?mode=vergleich&cmp=sw&cs=0.1&vs=20&ct=0.1) and [three concentrations](?mode=vergleich&cmp=conc&s=hcl&cs=0.1&vs=20&ct=0.1).
- [Phosphoric acid](?mode=mehr&sp=h3po4&cs=0.1&vs=20&ct=0.1) and [soda with hydrochloric acid](?mode=mehr&sp=na2co3&cs=0.1&vs=20&ct=0.1): how many jumps do you see – and why?
- [Unknown sample](?mode=labor&s=hcl&vs=20&ct=0.1&v=0&ind=bromothymol-blue&lens=0&sc=1&tab=1&uk=1&un=1): Titrate hydrochloric acid of unknown concentration, note the readings in the table, find c and check your result (at most 3 % off). “New sample” gives a new concentration.
- [Buffer capacity](?mode=kurve&s=acetic&cs=0.1&vs=20&ct=0.1&bc=1): The β curve shows how strongly the solution resists an addition. Where is it largest, where smallest?
- [Practice](?mode=ueben&qn=1): twelve kinds of tasks, six at basic level and six at advanced level.

## Tasks

**1. Find the concentration.** 20 mL of hydrochloric acid are titrated with sodium hydroxide solution (c = 0.1 mol/L). The equivalence point is at 14.6 mL. What is the concentration of the hydrochloric acid? [Load task](?mode=labor&s=hcl&uk=1&un=73&vs=20&ct=0.1&v=0&ind=bromothymol-blue&_hide=1)

<details><summary>Show solution</summary>

$c(\text{HCl}) = \dfrac{0.1\,\tfrac{\text{mol}}{\text{L}} \cdot 14.6\,\text{mL}}{20\,\text{mL}} = 0.073\,\tfrac{\text{mol}}{\text{L}}$.

</details>

**2. Strong or weak?** Two acids have the same concentration. Acid A starts at pH 1, acid B at pH 2.9. Which needs more sodium hydroxide up to the equivalence point? [Load task](?mode=vergleich&cmp=sw&cs=0.1&vs=20&ct=0.1&_hide=1)

<details><summary>Show solution</summary>

Both need **the same amount**. What matters is the amount of acid, not its strength. The weak acid also gives up all its protons as soon as OH⁻ is added.

</details>

**3. Find the pKa.** In the titration of an unknown acid the equivalence point is at 12.5 mL. At 6.25 mL the pH meter shows 3.75. What is the pKa? Which acid could it be? [Load task](?mode=kurve&s=formic&cs=0.05&vs=25&ct=0.1&_hide=1)

<details><summary>Show solution</summary>

6.25 mL is the half-equivalence point, where pH = pKa = 3.75. That fits **formic acid**.

</details>

**4. pH at the equivalence point.** 20 mL of acetic acid (c = 0.1 mol/L, pKa = 4.75) are titrated with sodium hydroxide solution (c = 0.1 mol/L). Calculate the pH at the equivalence point. [Load task](?mode=kurve&s=acetic&cs=0.1&vs=20&ct=0.1&ap=1&_hide=1)

<details><summary>Show solution</summary>

At the EP there are 2 mmol of acetate in 40 mL: $c(\text{A}^-) = 0.05\,\tfrac{\text{mol}}{\text{L}}$. With $\text{p}K_\text{b} = 14 - 4.75 = 9.25$:
$\text{pOH} = \tfrac12\,(9.25 - \lg 0.05) = 5.28$, so $\text{pH} = 8.72$.

</details>

**5. Choose an indicator.** Ammonia solution is titrated with hydrochloric acid. Which indicator fits: methyl red, bromothymol blue or phenolphthalein? Give a reason. [Load task](?mode=indikator&s=nh3&cs=0.1&vs=20&ct=0.1&v=20&ind=methyl-red&_hide=1)

<details><summary>Show solution</summary>

At the equivalence point there are ammonium ions, the pH is 5.3. **Methyl red** (change 4.2–6.2) lies in the jump. Phenolphthalein would change long before the equivalence point (at about 8 mL), while plenty of ammonia is still left.

</details>

**6. Vinegar.** Vinegar is diluted 1 : 10. 10 mL of the dilution require 8.3 mL of sodium hydroxide solution (c = 0.1 mol/L). How many grams of acetic acid (M = 60.05 g/mol) are in 100 mL of vinegar? [Load task](?mode=labor&s=acetic&cs=0.083&vs=10&ct=0.1&v=0&aq=40&ind=phenolphthalein&_hide=1)

<details><summary>Show solution</summary>

$c(\text{diluted}) = \dfrac{0.1 \cdot 8.3}{10}\,\tfrac{\text{mol}}{\text{L}} = 0.083\,\tfrac{\text{mol}}{\text{L}}$, undiluted $0.83\,\tfrac{\text{mol}}{\text{L}}$. In 100 mL: $0.083\,\text{mol} \cdot 60.05\,\tfrac{\text{g}}{\text{mol}} \approx 5.0\,\text{g}$ – about 5 % acid.

</details>

**7. Phosphoric acid (advanced level).** 20 mL of phosphoric acid (c = 0.1 mol/L) are titrated with sodium hydroxide solution (c = 0.1 mol/L). At which volumes are the jumps? Why is there no third one? [Load task](?mode=mehr&sp=h3po4&cs=0.1&vs=20&ct=0.1&_hide=1)

<details><summary>Show solution</summary>

At 20 mL ($\text{H}_3\text{PO}_4 \to \text{H}_2\text{PO}_4^-$) and 40 mL ($\text{H}_2\text{PO}_4^- \to \text{HPO}_4^{2-}$). The third step has pKa 12.32: $\text{HPO}_4^{2-}$ is such a weak acid that its reaction with OH⁻ no longer goes to completion at pH 12. The pH is rising there anyway because of the sodium hydroxide – no jump can be seen.

</details>

## Ideas for teaching

- **Starter:** let students guess first (“Where is the equivalence point?”, “Is the pH 7 there?”), then check in the simulation.
- **Before the practical:** run the titration in the lab view with scatter until students reliably switch to single drops before the jump.
- **After the practical:** compare your own readings with the curve of the simulation. Differences come from reading errors, CO₂ and activities.
- **Particle level:** have students describe the lens at the half-equivalence point and at the equivalence point.
- **Common misconceptions:** “the pH at the equivalence point is 7”, “weak acids need less base”, “water in the flask spoils the result”, “the indicator shows the equivalence point exactly”, “at the half-equivalence point the pH is half as large”.
- **Links:** pH and acid strength, buffers, conductometric titration.
